<?php
// ===================================
// SIR HUMPHREY'S — php/seed.php
// Run once to set up DB + seed data
// Usage: php seed.php  OR visit /php/seed.php in browser
// ===================================

require_once 'config.php';

$db = getDB();

// ---- Run schema ----
$schema = file_get_contents(__DIR__ . '/schema.sql');
// Split on semicolons (skip empty)
$statements = array_filter(array_map('trim', explode(';', $schema)));
foreach ($statements as $sql) {
    if ($sql) {
        try { $db->exec($sql); } catch (PDOException $e) { /* ignore if table exists */ }
    }
}
echo "✓ Schema created\n";

// ---- Seed products ----
$products = [
    // SHOES
    ['shoes', "Monaco Leather Oxford",     "Handcrafted full-grain leather with Goodyear welt construction. The gold standard of dress shoes.", 189.99, 249.99, 'men',    '👞', 'sale', 4.7, 234, ['7','7.5','8','8.5','9','9.5','10','10.5','11','12']],
    ['shoes', "Summit Trail Runner",        "Lightweight mesh upper with responsive foam cushioning. Built for both the trail and the street.", 134.99, null,   'unisex', '👟', 'new',  4.5,  87, ['6','7','8','9','10','11','12']],
    ['shoes', "Chelsea Boot — Suede",       "Premium suede Chelsea boots with elastic side gussets and a stacked leather heel. A wardrobe essential.", 159.99, 210.00, 'men',    '🥾', 'sale', 4.8, 312, ['7','8','9','10','11']],
    ['shoes', "Lux Platform Sneaker",       "Elevated platform sole meets sleek minimalist upper. Fashion-forward comfort for every occasion.", 109.99, null,   'women', '👠', 'hot',  4.6, 198, ['5','5.5','6','6.5','7','7.5','8','8.5','9']],
    ['shoes', "Desert Sand Loafer",         "Casual penny loafers in supple nubuck leather. Perfect for weekends and smart-casual settings.", 89.99,  120.00, 'unisex', '🥿', 'sale', 4.3, 145, ['6','7','8','9','10','11']],
    // PANTS
    ['pants', "Slim Tailor Trouser",        "Italian wool-blend slim-fit trousers with a high-rise waist and tapered leg. Machine washable.", 74.99,  99.00,  'men',    '👖', 'sale', 4.7, 407, ['28','30','32','34','36','38']],
    ['pants', "Wide Leg Palazzo",           "Flowing wide-leg trousers in premium crepe fabric. Effortlessly elegant for work or play.", 64.99,  null,   'women', '👘', 'new',  4.5,  89, ['XS','S','M','L','XL']],
    ['pants', "Cargo Tech Pants",           "Military-inspired cargo pants with multiple utility pockets and water-resistant finish.", 84.99,  null,   'men',    '🩳', 'hot',  4.4, 256, ['28','30','32','34','36','38']],
    ['pants', "High Waist Straight Jeans",  "Classic straight-leg jeans with a flattering high waist. Premium Japanese denim with just the right stretch.", 89.99, 115.00, 'women', '👖', 'sale', 4.8, 532, ['24','25','26','27','28','29','30','31']],
    // T-SHIRTS
    ['tshirts', "Heavyweight Classic Tee",  "280gsm organic cotton boxy tee. The perfect blank canvas — pre-washed to prevent shrinking.", 39.99,  null,   'unisex', '👕', 'hot',  4.9,1203, ['XS','S','M','L','XL','XXL']],
    ['tshirts', "Graphic Print Tee",        "Artist collaboration tee with oversized graphic print. Limited run — once it's gone, it's gone.", 44.99,  59.99,  'unisex', '🎨', 'sale', 4.5, 334, ['XS','S','M','L','XL']],
    ['tshirts', "Ribbed Crop Top",          "Stretch ribbed cotton crop top with a flattering waist-baring length.", 29.99,  null,   'women', '👚', 'new',  4.6, 178, ['XS','S','M','L']],
    ['tshirts', "Longline Linen Tee",       "Premium linen blend for ultimate breathability. Curved hem, relaxed silhouette.", 54.99,  null,   'men',    '🧵', null,   4.4,  91, ['S','M','L','XL','XXL']],
    // JACKETS
    ['jackets', "Washed Denim Jacket",      "Classic trucker jacket in acid-washed denim. Oversized fit, vintage-inspired hardware.", 119.99, 159.00, 'unisex', '🧥', 'sale', 4.7, 289, ['XS','S','M','L','XL','XXL']],
    ['jackets', "Merino Wool Blazer",       "Italian merino wool single-breasted blazer with a slim modern cut. Fully lined.", 229.99, null,   'men',    '🤵', 'new',  4.8,  64, ['36','38','40','42','44','46']],
    ['jackets', "Puffer Bomber Jacket",     "Lightweight puffer in satin-finish nylon. Packable into its own pocket. Available in 6 colors.", 149.99, 199.00, 'women', '🫧', 'sale', 4.5, 167, ['XS','S','M','L','XL']],
    // DRESSES
    ['dresses', "Asymmetric Slip Dress",    "Satin-finish slip dress with asymmetric hem and adjustable spaghetti straps.", 94.99,  null,   'women', '👗', 'new',  4.7, 112, ['XS','S','M','L','XL']],
    ['dresses', "Linen Wrap Maxi Dress",    "Breezy linen wrap maxi with a floral pattern. The go-to summer dress.", 79.99,  110.00, 'women', '🌺', 'sale', 4.6, 234, ['XS','S','M','L','XL']],
    // ACCESSORIES
    ['accessories', "Camel Wool Scarf",     "100% cashmere blend scarf in a generous 200cm length. Ultra-soft, ultra-warm.", 49.99,  null,   'unisex', '🧣', null,   4.8, 156, ['One Size']],
    ['accessories', "Structured Tote Bag",  "Full-grain leather structured tote with suede lining and brass hardware. Fits a 15\" laptop.", 139.99, 185.00, 'unisex', '👜', 'sale', 4.7, 203, ['One Size']],
    ['accessories', "Leather Belt — Braided","Braided genuine leather belt with a burnished silver buckle.", 34.99,  null,   'unisex', '🔗', null,   4.5,  88, ['S (28-32)','M (32-36)','L (36-40)','XL (40-44)']],
    ['accessories', "Baseball Cap — Logo",  "Six-panel structured cap in heavy brushed cotton with embroidered SH logo.", 39.99,  55.00,  'unisex', '🧢', 'sale', 4.6, 321, ['One Size']],
];

// Get category map
$catMap = [];
$cats = $db->query("SELECT id, slug FROM categories")->fetchAll();
foreach ($cats as $c) $catMap[$c['slug']] = $c['id'];

// Clear existing products for clean seed
$db->exec('SET FOREIGN_KEY_CHECKS=0');
$db->exec('TRUNCATE TABLE product_sizes');
$db->exec('TRUNCATE TABLE products');
$db->exec('SET FOREIGN_KEY_CHECKS=1');

$pStmt = $db->prepare("
    INSERT INTO products (category_id, name, slug, description, price, original_price, gender, emoji, badge, rating, review_count)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
");
$sStmt = $db->prepare("INSERT INTO product_sizes (product_id, size_label) VALUES (?,?)");

$count = 0;
foreach ($products as $p) {
    [$catSlug, $name, $desc, $price, $origPrice, $gender, $emoji, $badge, $rating, $reviews, $sizes] = $p;
    $catId = $catMap[$catSlug] ?? 1;
    $slug  = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name)) . '-' . $count;
    $pStmt->execute([$catId, $name, $slug, $desc, $price, $origPrice, $gender, $emoji, $badge, $rating, $reviews]);
    $pid = $db->lastInsertId();
    foreach ($sizes as $size) $sStmt->execute([$pid, $size]);
    $count++;
}

echo "✓ {$count} products seeded\n";

// ---- Seed demo user ----
$demoHash = password_hash('demo1234', PASSWORD_BCRYPT);
$db->prepare("INSERT IGNORE INTO users (first_name, last_name, email, password_hash) VALUES (?,?,?,?)")
   ->execute(['Demo', 'User', 'demo@sirhumphreys.com', $demoHash]);
echo "✓ Demo user: demo@sirhumphreys.com / demo1234\n";

echo "\n🎉 Sir Humphrey's database ready!\n";
