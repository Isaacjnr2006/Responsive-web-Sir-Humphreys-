<?php
// ===================================
// SIR HUMPHREY'S — api/products.php
// Products API
// ===================================

require_once '../php/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'list';

// =====================
// LIST / SEARCH PRODUCTS
// =====================
if ($method === 'GET' && $action === 'list') {
    $db = getDB();

    $category = $_GET['category'] ?? null;
    $gender   = $_GET['gender']   ?? null;
    $search   = $_GET['search']   ?? null;
    $sort     = $_GET['sort']     ?? 'default';
    $sale     = isset($_GET['sale']) ? (bool)$_GET['sale'] : null;
    $limit    = min(50, max(1, (int)($_GET['limit'] ?? 20)));
    $offset   = max(0, (int)($_GET['offset'] ?? 0));

    $where  = ['p.is_active = 1'];
    $params = [];

    if ($category && $category !== 'all') {
        $where[]  = 'c.slug = ?';
        $params[] = $category;
    }
    if ($gender && $gender !== 'all') {
        $where[]  = "(p.gender = ? OR p.gender = 'unisex')";
        $params[] = $gender;
    }
    if ($search) {
        $where[]  = "(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)";
        $like = "%{$search}%";
        $params = array_merge($params, [$like, $like, $like]);
    }
    if ($sale) {
        $where[] = 'p.original_price IS NOT NULL';
    }

    $orderBy = match($sort) {
        'price-asc'  => 'p.price ASC',
        'price-desc' => 'p.price DESC',
        'discount'   => 'COALESCE(ROUND((1 - p.price/p.original_price)*100),0) DESC',
        'newest'     => 'p.created_at DESC',
        default      => 'p.id ASC',
    };

    $whereStr = 'WHERE ' . implode(' AND ', $where);
    $sql = "
        SELECT p.id, p.name, p.slug, p.description, p.price, p.original_price,
               p.gender, p.emoji, p.badge, p.rating, p.review_count, p.stock,
               c.slug AS category, c.name AS category_name,
               COALESCE(ROUND((1 - p.price/p.original_price)*100), 0) AS discount_pct
        FROM products p
        JOIN categories c ON c.id = p.category_id
        {$whereStr}
        ORDER BY {$orderBy}
        LIMIT {$limit} OFFSET {$offset}
    ";

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $products = $stmt->fetchAll();

    // Total count
    $countStmt = $db->prepare("SELECT COUNT(*) FROM products p JOIN categories c ON c.id = p.category_id {$whereStr}");
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    // Attach sizes
    foreach ($products as &$p) {
        $ss = $db->prepare('SELECT size_label, stock FROM product_sizes WHERE product_id = ? ORDER BY id');
        $ss->execute([$p['id']]);
        $p['sizes'] = $ss->fetchAll();
    }

    jsonResponse([
        'success'  => true,
        'products' => $products,
        'total'    => $total,
        'limit'    => $limit,
        'offset'   => $offset,
    ]);
}

// =====================
// GET SINGLE PRODUCT
// =====================
if ($method === 'GET' && $action === 'get') {
    $id = (int)($_GET['id'] ?? 0);
    if (!$id) jsonResponse(['success' => false, 'message' => 'Product ID required'], 400);

    $db = getDB();
    $stmt = $db->prepare("
        SELECT p.*, c.slug AS category, c.name AS category_name,
               COALESCE(ROUND((1 - p.price/p.original_price)*100),0) AS discount_pct
        FROM products p JOIN categories c ON c.id = p.category_id
        WHERE p.id = ? AND p.is_active = 1
    ");
    $stmt->execute([$id]);
    $product = $stmt->fetch();

    if (!$product) jsonResponse(['success' => false, 'message' => 'Product not found'], 404);

    // Sizes
    $ss = $db->prepare('SELECT size_label, stock FROM product_sizes WHERE product_id = ? ORDER BY id');
    $ss->execute([$id]);
    $product['sizes'] = $ss->fetchAll();

    // Reviews
    $rs = $db->prepare("
        SELECT r.rating, r.title, r.body, r.created_at,
               CONCAT(u.first_name, ' ', LEFT(u.last_name,1), '.') AS reviewer
        FROM reviews r
        LEFT JOIN users u ON u.id = r.user_id
        WHERE r.product_id = ?
        ORDER BY r.created_at DESC LIMIT 5
    ");
    $rs->execute([$id]);
    $product['reviews_list'] = $rs->fetchAll();

    jsonResponse(['success' => true, 'product' => $product]);
}

// =====================
// GET CATEGORIES
// =====================
if ($method === 'GET' && $action === 'categories') {
    $db   = getDB();
    $stmt = $db->query("
        SELECT c.slug, c.name, COUNT(p.id) AS product_count
        FROM categories c
        LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
        GROUP BY c.id
        ORDER BY c.sort_order
    ");
    jsonResponse(['success' => true, 'categories' => $stmt->fetchAll()]);
}

jsonResponse(['success' => false, 'message' => 'Unknown action'], 400);
