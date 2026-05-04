<?php
// ===================================
// SIR HUMPHREY'S — api/orders.php
// Order Processing API
// ===================================

require_once '../php/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// =====================
// PLACE ORDER
// =====================
if ($method === 'POST' && $action === 'place') {
    $data = json_decode(file_get_contents('php://input'), true);

    // Validate cart
    $items = $data['items'] ?? [];
    if (empty($items)) {
        jsonResponse(['success' => false, 'message' => 'Cart is empty'], 400);
    }

    // Shipping details
    $email     = filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL);
    $shipFirst = trim($data['ship_first_name'] ?? '');
    $shipLast  = trim($data['ship_last_name']  ?? '');
    $addr1     = trim($data['address1'] ?? '');
    $city      = trim($data['city']     ?? '');
    $zip       = trim($data['zip']      ?? '');
    $country   = trim($data['country']  ?? 'US');
    $method2   = in_array($data['shipping_method'] ?? '', ['standard','express','overnight'])
                 ? $data['shipping_method'] : 'standard';

    if (!$email || !$shipFirst || !$addr1 || !$city || !$zip) {
        jsonResponse(['success' => false, 'message' => 'Shipping details are incomplete'], 422);
    }

    // Coupon validation
    $couponCode = strtoupper(trim($data['coupon_code'] ?? ''));
    $discount   = 0;
    $couponObj  = null;

    $db = getDB();

    if ($couponCode) {
        $cs = $db->prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND (expires_at IS NULL OR expires_at > NOW())');
        $cs->execute([$couponCode]);
        $couponObj = $cs->fetch();
    }

    // Calculate totals (server-side pricing — never trust client)
    $subtotal = 0;
    $orderItems = [];
    foreach ($items as $item) {
        $productId = (int)($item['id'] ?? 0);
        $qty       = max(1, (int)($item['qty'] ?? 1));
        $size      = substr(trim($item['size'] ?? ''), 0, 20);

        $ps = $db->prepare('SELECT id, name, price, emoji FROM products WHERE id = ? AND is_active = 1');
        $ps->execute([$productId]);
        $product = $ps->fetch();

        if (!$product) continue; // skip invalid products

        $lineTotal = round($product['price'] * $qty, 2);
        $subtotal += $lineTotal;
        $orderItems[] = [
            'product_id'   => $product['id'],
            'product_name' => $product['name'],
            'product_emoji'=> $product['emoji'],
            'size'         => $size,
            'qty'          => $qty,
            'unit_price'   => $product['price'],
            'total_price'  => $lineTotal,
        ];
    }

    if (empty($orderItems)) {
        jsonResponse(['success' => false, 'message' => 'No valid items found'], 400);
    }

    // Apply coupon discount
    if ($couponObj) {
        if ($couponObj['type'] === 'percent') {
            $discount = round($subtotal * $couponObj['value'] / 100, 2);
        } elseif ($couponObj['type'] === 'fixed') {
            $discount = min($couponObj['value'], $subtotal);
        }
    }

    // Shipping cost
    $shippingRates = ['standard' => 9.99, 'express' => 24.99, 'overnight' => 49.99];
    $shippingCost  = $shippingRates[$method2];
    if ($couponObj && $couponObj['type'] === 'shipping') { $shippingCost = 0; }
    if ($subtotal - $discount >= 75 && $method2 === 'standard') { $shippingCost = 0; }

    $total = max(0, $subtotal - $discount + $shippingCost);

    // Estimated delivery
    $daysAhead = ['standard' => 7, 'express' => 3, 'overnight' => 1];
    $eta = date('Y-m-d', strtotime('+' . $daysAhead[$method2] . ' days'));

    // Get user if authenticated
    $userId = null;
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if ($authHeader) {
        $token = str_replace('Bearer ', '', $authHeader);
        // Simple JWT decode (reuse from auth.php via require_once)
        $parts = explode('.', $token);
        if (count($parts) === 3) {
            $payload = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
            if ($payload && isset($payload['sub'])) $userId = $payload['sub'];
        }
    }

    // Simulate payment processing
    $paymentRef = 'SH_PAY_' . strtoupper(bin2hex(random_bytes(8)));
    $orderNum   = 'SH-' . strtoupper(substr(uniqid(), -6));

    // Insert order
    $db->beginTransaction();
    try {
        $stmt = $db->prepare("
            INSERT INTO orders
            (order_number, user_id, email, status,
             ship_first_name, ship_last_name, ship_address1, ship_address2,
             ship_city, ship_zip, ship_country, shipping_method,
             subtotal, discount, shipping_cost, total, coupon_code,
             payment_method, payment_ref, paid_at, estimated_delivery)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NOW(),?)
        ");
        $stmt->execute([
            $orderNum, $userId, $email, 'paid',
            $shipFirst, $shipLast, $addr1, $data['address2'] ?? null,
            $city, $zip, $country, $method2,
            $subtotal, $discount, $shippingCost, $total, $couponCode ?: null,
            $data['payment_method'] ?? 'card', $paymentRef, $eta,
        ]);
        $orderId = $db->lastInsertId();

        // Insert line items
        $itemStmt = $db->prepare("
            INSERT INTO order_items
            (order_id, product_id, product_name, product_emoji, size, qty, unit_price, total_price)
            VALUES (?,?,?,?,?,?,?,?)
        ");
        foreach ($orderItems as $oi) {
            $itemStmt->execute([
                $orderId, $oi['product_id'], $oi['product_name'], $oi['product_emoji'],
                $oi['size'], $oi['qty'], $oi['unit_price'], $oi['total_price'],
            ]);
        }

        // Update coupon usage
        if ($couponCode) {
            $db->prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?')->execute([$couponCode]);
        }

        $db->commit();

        jsonResponse([
            'success'       => true,
            'order_number'  => $orderNum,
            'total'         => $total,
            'eta'           => date('D, M j', strtotime($eta)),
            'payment_ref'   => $paymentRef,
            'message'       => 'Order placed successfully!',
        ], 201);

    } catch (Exception $e) {
        $db->rollBack();
        jsonResponse(['success' => false, 'message' => 'Order failed: ' . $e->getMessage()], 500);
    }
}

// =====================
// GET USER ORDERS
// =====================
if ($method === 'GET' && $action === 'list') {
    // Require auth (simplified inline)
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    $token = str_replace('Bearer ', '', $authHeader);
    $parts = explode('.', $token);
    if (count($parts) !== 3) { jsonResponse(['success' => false, 'message' => 'Unauthorized'], 401); }
    $payload = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
    if (!$payload) { jsonResponse(['success' => false, 'message' => 'Unauthorized'], 401); }
    $userId = $payload['sub'];

    $db   = getDB();
    $stmt = $db->prepare("
        SELECT o.id, o.order_number, o.status, o.total, o.created_at, o.estimated_delivery,
               COUNT(oi.id) as item_count
        FROM orders o
        LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE o.user_id = ?
        GROUP BY o.id
        ORDER BY o.created_at DESC
        LIMIT 20
    ");
    $stmt->execute([$userId]);
    $orders = $stmt->fetchAll();

    jsonResponse(['success' => true, 'orders' => $orders]);
}

// =====================
// VALIDATE COUPON
// =====================
if ($method === 'POST' && $action === 'validate-coupon') {
    $data = json_decode(file_get_contents('php://input'), true);
    $code = strtoupper(trim($data['code'] ?? ''));

    if (!$code) { jsonResponse(['success' => false, 'message' => 'No code provided'], 400); }

    $db   = getDB();
    $stmt = $db->prepare("SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND (expires_at IS NULL OR expires_at > NOW())");
    $stmt->execute([$code]);
    $coupon = $stmt->fetch();

    if (!$coupon) {
        jsonResponse(['success' => false, 'message' => 'Invalid or expired promo code']);
    }

    jsonResponse([
        'success'     => true,
        'code'        => $coupon['code'],
        'type'        => $coupon['type'],
        'value'       => $coupon['value'],
        'description' => $coupon['description'],
        'message'     => "✓ {$coupon['description']} applied!",
    ]);
}

jsonResponse(['success' => false, 'message' => 'Unknown action'], 400);
