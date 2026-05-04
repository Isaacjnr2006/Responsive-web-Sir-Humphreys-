<?php
// ===================================
// SIR HUMPHREY'S — api/wishlist.php
// Wishlist Management
// ===================================

require_once '../php/config.php';

// Auth helper (inline since we can't import from auth.php easily)
function getAuthUser(): ?array {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!$authHeader) return null;
    $token  = str_replace('Bearer ', '', $authHeader);
    $parts  = explode('.', $token);
    if (count($parts) !== 3) return null;
    $payload = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
    if (!$payload || ($payload['exp'] ?? 0) < time()) return null;
    return $payload;
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$user   = getAuthUser();

if (!$user) {
    jsonResponse(['success' => false, 'message' => 'You must be logged in to use your wishlist'], 401);
}

$userId = $user['sub'];
$db     = getDB();

// =====================
// GET WISHLIST
// =====================
if ($method === 'GET' && $action === 'list') {
    $stmt = $db->prepare("
        SELECT p.id, p.name, p.price, p.original_price, p.emoji, p.badge, c.slug AS category,
               COALESCE(ROUND((1 - p.price/p.original_price)*100),0) AS discount_pct
        FROM wishlist w
        JOIN products p ON p.id = w.product_id
        JOIN categories c ON c.id = p.category_id
        WHERE w.user_id = ?
        ORDER BY w.created_at DESC
    ");
    $stmt->execute([$userId]);
    jsonResponse(['success' => true, 'items' => $stmt->fetchAll()]);
}

// =====================
// ADD TO WISHLIST
// =====================
if ($method === 'POST' && $action === 'add') {
    $data      = json_decode(file_get_contents('php://input'), true);
    $productId = (int)($data['product_id'] ?? 0);
    if (!$productId) jsonResponse(['success' => false, 'message' => 'Product ID required'], 400);

    // Verify product exists
    $ps = $db->prepare('SELECT id, name FROM products WHERE id = ? AND is_active = 1');
    $ps->execute([$productId]);
    $product = $ps->fetch();
    if (!$product) jsonResponse(['success' => false, 'message' => 'Product not found'], 404);

    try {
        $db->prepare('INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?,?)')->execute([$userId, $productId]);
        jsonResponse(['success' => true, 'message' => "{$product['name']} saved to wishlist ♡"]);
    } catch (Exception $e) {
        jsonResponse(['success' => false, 'message' => 'Could not add to wishlist'], 500);
    }
}

// =====================
// REMOVE FROM WISHLIST
// =====================
if ($method === 'DELETE' && $action === 'remove') {
    $productId = (int)($_GET['product_id'] ?? 0);
    if (!$productId) jsonResponse(['success' => false, 'message' => 'Product ID required'], 400);

    $db->prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?')->execute([$userId, $productId]);
    jsonResponse(['success' => true, 'message' => 'Removed from wishlist']);
}

// =====================
// TOGGLE
// =====================
if ($method === 'POST' && $action === 'toggle') {
    $data      = json_decode(file_get_contents('php://input'), true);
    $productId = (int)($data['product_id'] ?? 0);

    $check = $db->prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?');
    $check->execute([$userId, $productId]);
    $exists = $check->fetch();

    if ($exists) {
        $db->prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?')->execute([$userId, $productId]);
        jsonResponse(['success' => true, 'action' => 'removed', 'message' => 'Removed from wishlist']);
    } else {
        $db->prepare('INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?,?)')->execute([$userId, $productId]);
        jsonResponse(['success' => true, 'action' => 'added', 'message' => 'Saved to wishlist ♡']);
    }
}

jsonResponse(['success' => false, 'message' => 'Unknown action'], 400);
