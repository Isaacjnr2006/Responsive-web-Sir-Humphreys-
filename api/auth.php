<?php
// ===================================
// SIR HUMPHREY'S — api/auth.php
// User Authentication API
// ===================================

require_once '../php/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// =====================
// REGISTER
// =====================
if ($method === 'POST' && $action === 'register') {
    $data = json_decode(file_get_contents('php://input'), true);

    $firstName  = trim($data['first_name']  ?? '');
    $lastName   = trim($data['last_name']   ?? '');
    $email      = strtolower(trim($data['email']   ?? ''));
    $password   = $data['password'] ?? '';
    $newsletter = (bool)($data['newsletter'] ?? true);

    // Validation
    $errors = [];
    if (empty($firstName))       $errors[] = 'First name is required';
    if (empty($lastName))        $errors[] = 'Last name is required';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Valid email is required';
    if (strlen($password) < 6)   $errors[] = 'Password must be at least 6 characters';

    if (!empty($errors)) {
        jsonResponse(['success' => false, 'errors' => $errors], 422);
    }

    $db = getDB();

    // Check existing email
    $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        jsonResponse(['success' => false, 'message' => 'An account with this email already exists'], 409);
    }

    // Create user
    $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    $stmt = $db->prepare('INSERT INTO users (first_name, last_name, email, password_hash, newsletter) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$firstName, $lastName, $email, $hash, $newsletter ? 1 : 0]);
    $userId = $db->lastInsertId();

    $token = generateToken($userId, $email);
    jsonResponse([
        'success' => true,
        'message' => "Welcome to Sir Humphrey's, {$firstName}!",
        'token'   => $token,
        'user'    => ['id' => $userId, 'first_name' => $firstName, 'last_name' => $lastName, 'email' => $email],
    ], 201);
}

// =====================
// LOGIN
// =====================
if ($method === 'POST' && $action === 'login') {
    $data     = json_decode(file_get_contents('php://input'), true);
    $email    = strtolower(trim($data['email']    ?? ''));
    $password = $data['password'] ?? '';

    if (empty($email) || empty($password)) {
        jsonResponse(['success' => false, 'message' => 'Email and password are required'], 400);
    }

    $db   = getDB();
    $stmt = $db->prepare('SELECT id, first_name, last_name, email, password_hash FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        jsonResponse(['success' => false, 'message' => 'Invalid email or password'], 401);
    }

    $token = generateToken($user['id'], $user['email']);
    jsonResponse([
        'success' => true,
        'message' => "Welcome back, {$user['first_name']}!",
        'token'   => $token,
        'user'    => [
            'id'         => $user['id'],
            'first_name' => $user['first_name'],
            'last_name'  => $user['last_name'],
            'email'      => $user['email'],
        ],
    ]);
}

// =====================
// ME (get current user)
// =====================
if ($method === 'GET' && $action === 'me') {
    $user = requireAuth();
    $db   = getDB();
    $stmt = $db->prepare('SELECT id, first_name, last_name, email, newsletter, created_at FROM users WHERE id = ?');
    $stmt->execute([$user['id']]);
    $userData = $stmt->fetch();
    jsonResponse(['success' => true, 'user' => $userData]);
}

// =====================
// JWT HELPERS
// =====================
function generateToken(int $userId, string $email): string {
    $header  = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64url_encode(json_encode([
        'sub'   => $userId,
        'email' => $email,
        'iat'   => time(),
        'exp'   => time() + 86400 * 30, // 30 days
    ]));
    $sig = base64url_encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    return "$header.$payload.$sig";
}

function verifyToken(string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$header, $payload, $sig] = $parts;
    $expected = base64url_encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    if (!hash_equals($expected, $sig)) return null;
    $data = json_decode(base64_decode(strtr($payload, '-_', '+/')), true);
    if (!$data || $data['exp'] < time()) return null;
    return $data;
}

function requireAuth(): array {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    $token = str_replace('Bearer ', '', $authHeader);
    $data  = verifyToken($token);
    if (!$data) {
        jsonResponse(['success' => false, 'message' => 'Unauthorized'], 401);
    }
    return $data;
}

function base64url_encode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

jsonResponse(['success' => false, 'message' => 'Unknown action'], 400);
