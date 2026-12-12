-- ============================================
-- ELECTRONIC STORE DATABASE SCHEMA (Oracle)
-- ============================================

-- Drop tables if they exist (for reset)
DROP TABLE ORDERS CASCADE CONSTRAINTS;
DROP TABLE PRODUCT CASCADE CONSTRAINTS;

-- Drop sequences if they exist
DROP SEQUENCE PRODUCT_SEQ;
DROP SEQUENCE ORDERS_SEQ;

-- ============================================
-- CREATE SEQUENCES
-- ============================================

-- Sequence for PRODUCT table
CREATE SEQUENCE PRODUCT_SEQ
    START WITH 1
    INCREMENT BY 1
    NOCACHE
    NOCYCLE;

-- Sequence for ORDERS table
CREATE SEQUENCE ORDERS_SEQ
    START WITH 1
    INCREMENT BY 1
    NOCACHE
    NOCYCLE;

-- ============================================
-- CREATE TABLES
-- ============================================

-- PRODUCT table - Stores electronic product information
CREATE TABLE PRODUCT (
    ID NUMBER(19) PRIMARY KEY,
    NAME VARCHAR2(255) NOT NULL,
    DESCRIPTION CLOB,
    PRICE NUMBER(10,2) NOT NULL CHECK (PRICE >= 0),
    STOCK_QUANTITY NUMBER(10) NOT NULL CHECK (STOCK_QUANTITY >= 0),
    CATEGORY VARCHAR2(100),
    IMAGE_URL VARCHAR2(500),
    CREATED_DATE TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UPDATED_DATE TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ORDERS table - Stores order information (each order contains 1 product only)
CREATE TABLE ORDERS (
    ID NUMBER(19) PRIMARY KEY,
    CUSTOMER_NAME VARCHAR2(255) NOT NULL,
    CUSTOMER_EMAIL VARCHAR2(255),
    CUSTOMER_PHONE VARCHAR2(20),
    CUSTOMER_ADDRESS CLOB,
    PRODUCT_ID NUMBER(19) NOT NULL,
    QUANTITY NUMBER(10) NOT NULL CHECK (QUANTITY > 0),
    UNIT_PRICE NUMBER(10,2) NOT NULL CHECK (UNIT_PRICE >= 0),
    TOTAL_AMOUNT NUMBER(10,2) NOT NULL CHECK (TOTAL_AMOUNT >= 0),
    ORDER_STATUS VARCHAR2(50) DEFAULT 'PENDING',
    ORDER_DATE TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT FK_ORDERS_PRODUCT FOREIGN KEY (PRODUCT_ID) REFERENCES PRODUCT(ID)
);

-- ============================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================

-- Index on product name for search functionality
CREATE INDEX IDX_PRODUCT_NAME ON PRODUCT(NAME);

-- Index on product category
CREATE INDEX IDX_PRODUCT_CATEGORY ON PRODUCT(CATEGORY);

-- Index on order status
CREATE INDEX IDX_ORDERS_STATUS ON ORDERS(ORDER_STATUS);

-- Index on order date
CREATE INDEX IDX_ORDERS_DATE ON ORDERS(ORDER_DATE);

-- ============================================
-- CREATE TRIGGERS FOR AUTO-INCREMENT
-- ============================================

-- Trigger for PRODUCT table auto-increment ID
CREATE OR REPLACE TRIGGER TRG_PRODUCT_ID
    BEFORE INSERT ON PRODUCT
    FOR EACH ROW
BEGIN
    IF :NEW.ID IS NULL THEN
        :NEW.ID := PRODUCT_SEQ.NEXTVAL;
    END IF;
END;
/

-- Trigger for ORDERS table auto-increment ID
CREATE OR REPLACE TRIGGER TRG_ORDERS_ID
    BEFORE INSERT ON ORDERS
    FOR EACH ROW
BEGIN
    IF :NEW.ID IS NULL THEN
        :NEW.ID := ORDERS_SEQ.NEXTVAL;
    END IF;
END;
/

-- Trigger to update UPDATED_DATE on PRODUCT table
CREATE OR REPLACE TRIGGER TRG_PRODUCT_UPDATED_DATE
    BEFORE UPDATE ON PRODUCT
    FOR EACH ROW
BEGIN
    :NEW.UPDATED_DATE := CURRENT_TIMESTAMP;
END;
/

-- ============================================
-- SAMPLE DATA INSERT
-- ============================================

-- Insert sample products
INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('Arduino Uno R3', 'Bộ vi điều khiển Arduino Uno R3 chính hãng với ATmega328P', 299000, 50, 'Vi điều khiển', 'https://example.com/arduino-uno.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('Raspberry Pi 4 Model B 4GB', 'Máy tính nhỏ Raspberry Pi 4 với RAM 4GB, hỗ trợ WiFi và Bluetooth', 1890000, 30, 'Máy tính nhỏ', 'https://example.com/raspberry-pi4.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('Breadboard 830 điểm', 'Breadboard không hàn 830 điểm tiêu chuẩn cho thí nghiệm điện tử', 45000, 100, 'Linh kiện cơ bản', 'https://example.com/breadboard.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('Servo Motor SG90', 'Động cơ servo SG90 9g micro servo cho robot và mô hình', 65000, 80, 'Động cơ', 'https://example.com/servo-sg90.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('Cảm biến siêu âm HC-SR04', 'Cảm biến đo khoảng cách siêu âm HC-SR04 từ 2cm đến 4m', 55000, 60, 'Cảm biến', 'https://example.com/hc-sr04.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('LED RGB WS2812B', 'LED RGB thông minh WS2812B có thể điều khiển địa chỉ riêng', 12000, 200, 'LED & Display', 'https://example.com/ws2812b.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('ESP32 DevKit V1', 'Board phát triển ESP32 với WiFi và Bluetooth tích hợp', 185000, 40, 'Vi điều khiển', 'https://example.com/esp32.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('LCD 16x2 I2C', 'Màn hình LCD 16x2 với module I2C tiện lợi cho kết nối', 85000, 70, 'LED & Display', 'https://example.com/lcd-16x2.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('Relay Module 4 kênh', 'Module relay 4 kênh 5V để điều khiển thiết bị điện cao áp', 120000, 35, 'Module điều khiển', 'https://example.com/relay-4ch.jpg');

INSERT INTO PRODUCT (NAME, DESCRIPTION, PRICE, STOCK_QUANTITY, CATEGORY, IMAGE_URL) VALUES 
('Cảm biến nhiệt độ DHT22', 'Cảm biến nhiệt độ và độ ẩm DHT22 chính xác cao', 95000, 45, 'Cảm biến', 'https://example.com/dht22.jpg');

-- Insert sample orders
INSERT INTO ORDERS (CUSTOMER_NAME, CUSTOMER_EMAIL, CUSTOMER_PHONE, CUSTOMER_ADDRESS, PRODUCT_ID, QUANTITY, UNIT_PRICE, TOTAL_AMOUNT, ORDER_STATUS) VALUES 
('Nguyễn Văn An', 'an.nguyen@email.com', '0987654321', '123 Đường ABC, Quận 1, TP.HCM', 1, 2, 299000, 598000, 'COMPLETED');

INSERT INTO ORDERS (CUSTOMER_NAME, CUSTOMER_EMAIL, CUSTOMER_PHONE, CUSTOMER_ADDRESS, PRODUCT_ID, QUANTITY, UNIT_PRICE, TOTAL_AMOUNT, ORDER_STATUS) VALUES 
('Trần Thị Bình', 'binh.tran@email.com', '0912345678', '456 Đường XYZ, Quận 2, TP.HCM', 2, 1, 1890000, 1890000, 'PENDING');

INSERT INTO ORDERS (CUSTOMER_NAME, CUSTOMER_EMAIL, CUSTOMER_PHONE, CUSTOMER_ADDRESS, PRODUCT_ID, QUANTITY, UNIT_PRICE, TOTAL_AMOUNT, ORDER_STATUS) VALUES 
('Lê Minh Cường', 'cuong.le@email.com', '0909876543', '789 Đường DEF, Quận 3, TP.HCM', 5, 3, 55000, 165000, 'PROCESSING');

-- Commit the changes
COMMIT;

-- ============================================
-- VERIFY DATA
-- ============================================

-- Check products
SELECT 'PRODUCTS' AS TABLE_NAME, COUNT(*) AS RECORD_COUNT FROM PRODUCT
UNION ALL
SELECT 'ORDERS' AS TABLE_NAME, COUNT(*) AS RECORD_COUNT FROM ORDERS;

-- Display sample data
SELECT * FROM PRODUCT ORDER BY ID;
SELECT * FROM ORDERS ORDER BY ID;