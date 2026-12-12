-- ============================================
-- ELECTRONIC STORE DATABASE SCHEMA (MySQL)
-- ============================================

-- Drop database if exists and create new one
DROP DATABASE IF EXISTS electronic_store;
CREATE DATABASE electronic_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE electronic_store;

-- ============================================
-- CREATE TABLES
-- ============================================

-- PRODUCT table - Stores electronic product information
CREATE TABLE PRODUCT (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    stock_quantity INT NOT NULL CHECK (stock_quantity >= 0),
    category VARCHAR(100),
    image_url VARCHAR(500),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_product_name (name),
    INDEX idx_product_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ORDERS table - Stores order information (each order contains 1 product only)
CREATE TABLE ORDERS (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255),
    customer_phone VARCHAR(20),
    customer_address TEXT,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
    order_status VARCHAR(50) DEFAULT 'PENDING',
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_orders_product FOREIGN KEY (product_id) REFERENCES PRODUCT(id),
    
    -- Indexes for performance
    INDEX idx_orders_status (order_status),
    INDEX idx_orders_date (order_date),
    INDEX idx_orders_customer_email (customer_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SAMPLE DATA INSERT
-- ============================================

-- Insert sample products
INSERT INTO PRODUCT (name, description, price, stock_quantity, category, image_url) VALUES 
('Arduino Uno R3', 'Bộ vi điều khiển Arduino Uno R3 chính hãng với ATmega328P', 299000, 50, 'Vi điều khiển', 'https://example.com/arduino-uno.jpg'),
('Raspberry Pi 4 Model B 4GB', 'Máy tính nhỏ Raspberry Pi 4 với RAM 4GB, hỗ trợ WiFi và Bluetooth', 1890000, 30, 'Máy tính nhỏ', 'https://example.com/raspberry-pi4.jpg'),
('Breadboard 830 điểm', 'Breadboard không hàn 830 điểm tiêu chuẩn cho thí nghiệm điện tử', 45000, 100, 'Linh kiện cơ bản', 'https://example.com/breadboard.jpg'),
('Servo Motor SG90', 'Động cơ servo SG90 9g micro servo cho robot và mô hình', 65000, 80, 'Động cơ', 'https://example.com/servo-sg90.jpg'),
('Cảm biến siêu âm HC-SR04', 'Cảm biến đo khoảng cách siêu âm HC-SR04 từ 2cm đến 4m', 55000, 60, 'Cảm biến', 'https://example.com/hc-sr04.jpg'),
('LED RGB WS2812B', 'LED RGB thông minh WS2812B có thể điều khiển địa chỉ riêng', 12000, 200, 'LED & Display', 'https://example.com/ws2812b.jpg'),
('ESP32 DevKit V1', 'Board phát triển ESP32 với WiFi và Bluetooth tích hợp', 185000, 40, 'Vi điều khiển', 'https://example.com/esp32.jpg'),
('LCD 16x2 I2C', 'Màn hình LCD 16x2 với module I2C tiện lợi cho kết nối', 85000, 70, 'LED & Display', 'https://example.com/lcd-16x2.jpg'),
('Relay Module 4 kênh', 'Module relay 4 kênh 5V để điều khiển thiết bị điện cao áp', 120000, 35, 'Module điều khiển', 'https://example.com/relay-4ch.jpg'),
('Cảm biến nhiệt độ DHT22', 'Cảm biến nhiệt độ và độ ẩm DHT22 chính xác cao', 95000, 45, 'Cảm biến', 'https://example.com/dht22.jpg'),
('Module Bluetooth HC-05', 'Module Bluetooth HC-05 cho kết nối không dây Arduino/Raspberry Pi', 75000, 55, 'Module truyền thông', 'https://example.com/hc-05.jpg'),
('OLED Display 0.96 inch', 'Màn hình OLED 0.96 inch I2C 128x64 pixel màu trắng', 110000, 60, 'LED & Display', 'https://example.com/oled-096.jpg'),
('Motor Driver L298N', 'Driver điều khiển động cơ DC L298N 2 kênh, dòng tối đa 2A', 95000, 40, 'Module điều khiển', 'https://example.com/l298n.jpg'),
('Jumper Wires (40 cái)', 'Bộ dây jumper đực-đực 40 sợi 20cm đa màu', 25000, 150, 'Linh kiện cơ bản', 'https://example.com/jumper-wires.jpg'),
('Nguồn 5V 2A', 'Nguồn adapter 5V 2A cho Arduino, Raspberry Pi và các module', 55000, 45, 'Nguồn điện', 'https://example.com/power-5v-2a.jpg');

-- Insert sample orders
INSERT INTO ORDERS (customer_name, customer_email, customer_phone, customer_address, product_id, quantity, unit_price, total_amount, order_status) VALUES 
('Nguyễn Văn An', 'an.nguyen@email.com', '0987654321', '123 Đường ABC, Quận 1, TP.HCM', 1, 2, 299000, 598000, 'COMPLETED'),
('Trần Thị Bình', 'binh.tran@email.com', '0912345678', '456 Đường XYZ, Quận 2, TP.HCM', 2, 1, 1890000, 1890000, 'PENDING'),
('Lê Minh Cường', 'cuong.le@email.com', '0909876543', '789 Đường DEF, Quận 3, TP.HCM', 5, 3, 55000, 165000, 'PROCESSING'),
('Phạm Thu Hà', 'ha.pham@email.com', '0938765432', '321 Đường GHI, Quận 5, TP.HCM', 7, 1, 185000, 185000, 'SHIPPED'),
('Hoàng Văn Nam', 'nam.hoang@email.com', '0967123456', '654 Đường JKL, Quận 7, TP.HCM', 10, 2, 95000, 190000, 'COMPLETED');

-- ============================================
-- VERIFY DATA
-- ============================================

-- Check record counts
SELECT 'PRODUCTS' AS table_name, COUNT(*) AS record_count FROM PRODUCT
UNION ALL
SELECT 'ORDERS' AS table_name, COUNT(*) AS record_count FROM ORDERS;

-- Display sample data
SELECT * FROM PRODUCT ORDER BY id;
SELECT * FROM ORDERS ORDER BY id;