-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th10 21, 2025 lúc 08:47 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `electronic_store`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `orders`
--

CREATE TABLE `orders` (
  `id` bigint(20) NOT NULL,
  `customer_name` varchar(255) NOT NULL,
  `customer_email` varchar(255) DEFAULT NULL,
  `customer_phone` varchar(20) DEFAULT NULL,
  `customer_address` tinytext DEFAULT NULL,
  `product_id` bigint(20) NOT NULL,
  `quantity` int(11) NOT NULL CHECK (`quantity` > 0),
  `unit_price` decimal(10,2) NOT NULL CHECK (`unit_price` >= 0),
  `total_amount` decimal(12,2) NOT NULL,
  `order_status` varchar(50) DEFAULT 'PENDING',
  `order_date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `orders`
--

INSERT INTO `orders` (`id`, `customer_name`, `customer_email`, `customer_phone`, `customer_address`, `product_id`, `quantity`, `unit_price`, `total_amount`, `order_status`, `order_date`) VALUES
(1, 'Nguyễn Văn An', 'an.nguyen@email.com', '0987654321', '123 Đường ABC, Quận 1, TP.HCM', 1, 2, 299000.00, 598000.00, 'COMPLETED', '2025-10-19 18:39:54'),
(2, 'Trần Thị Bình', 'binh.tran@email.com', '0912345678', '456 Đường XYZ, Quận 2, TP.HCM', 2, 1, 1890000.00, 1890000.00, 'PENDING', '2025-10-19 18:39:54'),
(3, 'Lê Minh Cường', 'cuong.le@email.com', '0909876543', '789 Đường DEF, Quận 3, TP.HCM', 5, 3, 55000.00, 165000.00, 'PROCESSING', '2025-10-19 18:39:54'),
(4, 'Phạm Thu Hà', 'ha.pham@email.com', '0938765432', '321 Đường GHI, Quận 5, TP.HCM', 7, 1, 185000.00, 185000.00, 'SHIPPED', '2025-10-19 18:39:54'),
(5, 'Hoàng Văn Nam', 'nam.hoang@email.com', '0967123456', '654 Đường JKL, Quận 7, TP.HCM', 10, 2, 95000.00, 190000.00, 'COMPLETED', '2025-10-19 18:39:54'),
(6, 'Thắng Cung Văn Thắng', 'cungvanthang2k3@gmail.com', '0363472708', 'sdsdsds', 3, 1, 45000.00, 45000.00, 'PENDING', '2025-10-21 06:15:04'),
(8, 'sdsds', 'cungvanthang2k3@gmail.com', '0363472708', 'dsds', 1, 1, 299000.00, 299000.00, 'PENDING', '2025-10-21 14:15:15'),
(9, 'sdsds', 'cungvanthang2k3@gmail.com', '0363472708', 'dsds', 10, 1, 95000.00, 95000.00, 'PENDING', '2025-10-21 14:15:15'),
(10, 'csds', 'cungvanthang2k3@gmail.com', '0363472708', 'sdsds', 7, 2, 185000.00, 370000.00, 'PROCESSING', '2025-10-21 14:18:33'),
(11, 'Cung Văn Thắng', 'cungvanthang2k3@gmail.com', '0363472708', 'Cầu Giấy, Hà Nội', 3, 2, 45000.00, 90000.00, 'DELIVERED', '2025-10-21 18:44:04'),
(12, 'Cung Văn Thắng', 'cungvanthang2k3@gmail.com', '0363472708', 'Cầu Giấy, Hà Nội', 9, 1, 120000.00, 120000.00, 'PENDING', '2025-10-21 18:44:04');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `product`
--

CREATE TABLE `product` (
  `id` bigint(20) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` tinytext DEFAULT NULL,
  `price` decimal(10,2) NOT NULL CHECK (`price` >= 0),
  `stock_quantity` int(11) NOT NULL CHECK (`stock_quantity` >= 0),
  `category` varchar(100) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `created_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_date` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `product`
--

INSERT INTO `product` (`id`, `name`, `description`, `price`, `stock_quantity`, `category`, `image_url`, `created_date`, `updated_date`) VALUES
(1, 'Arduino Uno R3', 'Bộ vi điều khiển Arduino Uno R3 chính hãng với ATmega328P', 299000.00, 49, 'Vi điều khiển', 'https://asset.conrad.com/media10/isa/160267/c1/-/en/191789_LB_01_FB/image.jpg', '2025-10-19 18:39:54', '2025-10-21 14:15:15'),
(2, 'Raspberry Pi 4 Model B 4GB', 'Máy tính nhỏ Raspberry Pi 4 với RAM 4GB, hỗ trợ WiFi và Bluetooth', 1890000.00, 30, 'Máy tính nhỏ', 'https://www.robot-advance.com/EN/ori-raspberry-pi-4-model-b-4go-2640.jpg', '2025-10-19 18:39:54', '2025-10-21 12:15:25'),
(3, 'Breadboard 830 điểm', 'Breadboard không hàn 830 điểm tiêu chuẩn cho thí nghiệm điện tử', 45000.00, 96, 'Linh kiện cơ bản', 'https://down-vn.img.susercontent.com/file/46e873545387ee44c03702151c4629b6', '2025-10-19 18:39:54', '2025-10-21 18:44:05'),
(4, 'Servo Motor SG90', 'Động cơ servo SG90 9g micro servo cho robot và mô hình', 65000.00, 80, 'Động cơ', 'https://th.bing.com/th/id/R.f122f0d2a1121cb6038db1119ed1d076?rik=XEeYlaZ5ck3SaA&pid=ImgRaw&r=0', '2025-10-19 18:39:54', '2025-10-21 12:15:53'),
(5, 'Cảm biến siêu âm HC-SR04', 'Cảm biến đo khoảng cách siêu âm HC-SR04 từ 2cm đến 4m', 55000.00, 60, 'Cảm biến', 'https://cf.shopee.vn/file/a280c312e478c60913931d3fd4fab95b', '2025-10-19 18:39:54', '2025-10-21 12:17:26'),
(6, 'LED RGB WS2812B', 'LED RGB thông minh WS2812B có thể điều khiển địa chỉ riêng', 12000.00, 200, 'LED & Display', 'https://th.bing.com/th/id/R.1b457d50c8f11973be5cf446194d80cf?rik=rywONGprAUWRKg&pid=ImgRaw&r=0', '2025-10-19 18:39:54', '2025-10-21 12:17:51'),
(7, 'ESP32 DevKit V1', 'Board phát triển ESP32 với WiFi và Bluetooth tích hợp', 185000.00, 38, 'Vi điều khiển', 'https://tse2.mm.bing.net/th/id/OIP.qEflwGrjNcPydouWJfEiugHaFa?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3', '2025-10-19 18:39:54', '2025-10-21 14:18:33'),
(8, 'LCD 16x2 I2C', 'Màn hình LCD 16x2 với module I2C tiện lợi cho kết nối', 85000.00, 70, 'LED & Display', 'https://th.bing.com/th/id/R.fb7e99b0a4468e804ad936fc2b402e33?rik=6ENeorVDgtOS7w&pid=ImgRaw&r=0', '2025-10-19 18:39:54', '2025-10-21 12:19:03'),
(9, 'Relay Module 4 kênh', 'Module relay 4 kênh 5V để điều khiển thiết bị điện cao áp', 120000.00, 34, 'Module điều khiển', 'https://salt.tikicdn.com/cache/w1200/ts/product/3d/0d/37/646719e11fb3216f3b6730d98eccc010.jpg', '2025-10-19 18:39:54', '2025-10-21 18:44:05'),
(10, 'Cảm biến nhiệt độ DHT22', 'Cảm biến nhiệt độ và độ ẩm DHT22 chính xác cao', 95000.00, 44, 'Cảm biến', 'https://nshopvn.com/wp-content/uploads/2019/03/module-cam-bien-do-am-nhiet-do-dht22-5cl3-6.jpg', '2025-10-19 18:39:54', '2025-10-21 14:15:15'),
(11, 'Module Bluetooth HC-05', 'Module Bluetooth HC-05 cho kết nối không dây Arduino/Raspberry Pi', 75000.00, 55, 'Module truyền thông', 'https://tse1.mm.bing.net/th/id/OIP.n9CIjGTeB1pFDhr7_ZqUVwHaHZ?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3', '2025-10-19 18:39:54', '2025-10-21 12:20:43'),
(12, 'OLED Display 0.96 inch', 'Màn hình OLED 0.96 inch I2C 128x64 pixel màu trắng', 110000.00, 60, 'LED & Display', 'https://www.majju.pk/assets/uploads/2020/08/0.96-OLED-Display-1536x1536.jpg', '2025-10-19 18:39:54', '2025-10-21 12:21:07'),
(13, 'Motor Driver L298N', 'Driver điều khiển động cơ DC L298N 2 kênh, dòng tối đa 2A', 95000.00, 40, 'Module điều khiển', 'https://ik.imagekit.io/ulxd3enf7/wp-content/uploads/2020/09/l298n1.png', '2025-10-19 18:39:54', '2025-10-21 12:21:32'),
(14, 'Jumper Wires (40 cái)', 'Bộ dây jumper đực-đực 40 sợi 20cm đa màu', 25000.00, 150, 'Linh kiện cơ bản', 'https://down-vn.img.susercontent.com/file/83e3a95b2d7e3b769bfc66c92307f4c9', '2025-10-19 18:39:54', '2025-10-21 12:21:59'),
(15, 'Nguồn 5V 2A', 'Nguồn adapter 5V 2A cho Arduino, Raspberry Pi và các module', 55000.00, 55, 'Nguồn điện', 'https://nshopvn.com/wp-content/uploads/2019/03/nguon-adapter-5v-2a-I8LB-2020.jpg', '2025-10-19 18:39:54', '2025-10-21 12:36:14'),
(16, 'STM32', 'Vi điều khiển nhúng', 100000.00, 50, 'Vi điều khiển', 'https://einstronic.com/wp-content/uploads/2021/07/STM32-Blue-Pill-1.jpg', '2025-10-21 12:37:18', '2025-10-21 12:37:18');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_orders_product` (`product_id`),
  ADD KEY `idx_orders_status` (`order_status`),
  ADD KEY `idx_orders_date` (`order_date`),
  ADD KEY `idx_orders_customer_email` (`customer_email`);

--
-- Chỉ mục cho bảng `product`
--
ALTER TABLE `product`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_product_name` (`name`),
  ADD KEY `idx_product_category` (`category`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `orders`
--
ALTER TABLE `orders`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `product`
--
ALTER TABLE `product`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_orders_product` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
