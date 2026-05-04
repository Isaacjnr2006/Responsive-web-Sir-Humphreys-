-- ===================================
-- SIR HUMPHREY'S — schema.sql
-- Full Database Schema
-- ===================================

CREATE DATABASE IF NOT EXISTS sir_humphreys CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sir_humphreys;

-- =====================
-- USERS
-- =====================
CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(80)  NOT NULL,
    last_name     VARCHAR(80)  NOT NULL,
    email         VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    newsletter    TINYINT(1)   DEFAULT 1,
    role          ENUM('customer','admin') DEFAULT 'customer',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- =====================
-- ADDRESSES
-- =====================
CREATE TABLE IF NOT EXISTS addresses (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     INT UNSIGNED NOT NULL,
    label       VARCHAR(50) DEFAULT 'Home',
    first_name  VARCHAR(80),
    last_name   VARCHAR(80),
    address1    VARCHAR(200) NOT NULL,
    address2    VARCHAR(200),
    city        VARCHAR(100) NOT NULL,
    zip         VARCHAR(20)  NOT NULL,
    country     CHAR(2)      NOT NULL DEFAULT 'US',
    is_default  TINYINT(1)   DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================
-- CATEGORIES
-- =====================
CREATE TABLE IF NOT EXISTS categories (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug  VARCHAR(60)  NOT NULL UNIQUE,
    name  VARCHAR(100) NOT NULL,
    sort_order INT DEFAULT 0
);

INSERT IGNORE INTO categories (slug, name, sort_order) VALUES
('shoes',       'Shoes',        1),
('pants',       'Pants',        2),
('tshirts',     'T-Shirts',     3),
('jackets',     'Jackets',      4),
('dresses',     'Dresses',      5),
('accessories', 'Accessories',  6);

-- =====================
-- PRODUCTS
-- =====================
CREATE TABLE IF NOT EXISTS products (
    id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id    INT UNSIGNED NOT NULL,
    name           VARCHAR(200) NOT NULL,
    slug           VARCHAR(220) NOT NULL UNIQUE,
    description    TEXT,
    price          DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),
    gender         ENUM('men','women','unisex') DEFAULT 'unisex',
    emoji          VARCHAR(10),
    badge          ENUM('sale','new','hot'),
    rating         DECIMAL(2,1) DEFAULT 0,
    review_count   INT DEFAULT 0,
    stock          INT DEFAULT 100,
    is_active      TINYINT(1) DEFAULT 1,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    INDEX idx_category (category_id),
    INDEX idx_active   (is_active)
);

-- =====================
-- PRODUCT SIZES
-- =====================
CREATE TABLE IF NOT EXISTS product_sizes (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id INT UNSIGNED NOT NULL,
    size_label VARCHAR(20) NOT NULL,
    stock      INT DEFAULT 50,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- =====================
-- COUPONS
-- =====================
CREATE TABLE IF NOT EXISTS coupons (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code            VARCHAR(50) NOT NULL UNIQUE,
    type            ENUM('percent','fixed','shipping') NOT NULL,
    value           DECIMAL(10,2) NOT NULL,
    description     VARCHAR(200),
    min_order       DECIMAL(10,2) DEFAULT 0,
    max_uses        INT,
    used_count      INT DEFAULT 0,
    expires_at      DATETIME,
    is_active       TINYINT(1) DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO coupons (code, type, value, description, min_order) VALUES
('WELCOME20', 'percent',  20,  '20% off your order',        0),
('SUMMER15',  'percent',  15,  '15% off summer styles',     0),
('FREESHIP',  'shipping', 100, 'Free shipping on this order', 0),
('SH10',      'fixed',    10,  '$10 off your order',         30),
('SALE50',    'percent',  50,  '50% off everything',         0);

-- =====================
-- ORDERS
-- =====================
CREATE TABLE IF NOT EXISTS orders (
    id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_number      VARCHAR(20) NOT NULL UNIQUE,
    user_id           INT UNSIGNED,                 -- NULL for guests
    email             VARCHAR(180) NOT NULL,
    status            ENUM('pending','paid','processing','shipped','delivered','cancelled','refunded')
                      DEFAULT 'pending',
    -- Shipping
    ship_first_name   VARCHAR(80),
    ship_last_name    VARCHAR(80),
    ship_address1     VARCHAR(200),
    ship_address2     VARCHAR(200),
    ship_city         VARCHAR(100),
    ship_zip          VARCHAR(20),
    ship_country      CHAR(2),
    shipping_method   ENUM('standard','express','overnight') DEFAULT 'standard',
    -- Pricing
    subtotal          DECIMAL(10,2) NOT NULL,
    discount          DECIMAL(10,2) DEFAULT 0,
    shipping_cost     DECIMAL(10,2) DEFAULT 0,
    total             DECIMAL(10,2) NOT NULL,
    coupon_code       VARCHAR(50),
    -- Payment
    payment_method    ENUM('card','paypal','applepay') DEFAULT 'card',
    payment_ref       VARCHAR(100),               -- Simulated transaction ID
    paid_at           DATETIME,
    -- Timestamps
    estimated_delivery DATE,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user  (user_id),
    INDEX idx_email (email),
    INDEX idx_status (status)
);

-- =====================
-- ORDER ITEMS
-- =====================
CREATE TABLE IF NOT EXISTS order_items (
    id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id     INT UNSIGNED NOT NULL,
    product_id   INT UNSIGNED,
    product_name VARCHAR(200) NOT NULL,
    product_emoji VARCHAR(10),
    size         VARCHAR(20),
    qty          INT NOT NULL,
    unit_price   DECIMAL(10,2) NOT NULL,
    total_price  DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- =====================
-- WISHLIST
-- =====================
CREATE TABLE IF NOT EXISTS wishlist (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_product (user_id, product_id),
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- =====================
-- REVIEWS
-- =====================
CREATE TABLE IF NOT EXISTS reviews (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id INT UNSIGNED NOT NULL,
    user_id    INT UNSIGNED,
    rating     TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title      VARCHAR(200),
    body       TEXT,
    is_verified TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE SET NULL
);
