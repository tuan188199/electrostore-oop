SET NAMES utf8mb4;

-- 16 sản phẩm linh kiện điện tử mẫu (đủ 2 trang phân trang trên trang chủ)
INSERT INTO `product` (`id`, `name`, `description`, `price`, `stock_quantity`, `category`, `image_url`, `created_date`, `updated_date`) VALUES
(1, 'Arduino Uno R3', 'Bộ vi điều khiển Arduino Uno R3 chính hãng với chip ATmega328P, phù hợp học tập và làm đồ án nhúng.', 299000.00, 48, 'Vi điều khiển', 'https://asset.conrad.com/media10/isa/160267/c1/-/en/191789_LB_01_FB/image.jpg', NOW(), NOW()),
(2, 'Raspberry Pi 4 Model B 4GB', 'Máy tính nhúng Raspberry Pi 4 RAM 4GB, tích hợp WiFi băng tần kép và Bluetooth 5.0.', 1890000.00, 29, 'Máy tính nhỏ', 'https://www.robot-advance.com/EN/ori-raspberry-pi-4-model-b-4go-2640.jpg', NOW(), NOW()),
(3, 'Breadboard 830 điểm', 'Breadboard không hàn 830 điểm tiêu chuẩn dùng để lắp mạch thử nghiệm điện tử.', 45000.00, 95, 'Linh kiện cơ bản', 'https://down-vn.img.susercontent.com/file/46e873545387ee44c03702151c4629b6', NOW(), NOW()),
(4, 'Servo Motor SG90', 'Động cơ servo SG90 9g góc quay 180 độ cho robot và mô hình tự động hóa.', 65000.00, 80, 'Động cơ', 'https://th.bing.com/th/id/R.f122f0d2a1121cb6038db1119ed1d076?rik=XEeYlaZ5ck3SaA&pid=ImgRaw&r=0', NOW(), NOW()),
(5, 'Cảm biến siêu âm HC-SR04', 'Cảm biến đo khoảng cách bằng sóng siêu âm phạm vi 2cm - 400cm, độ chính xác cao.', 55000.00, 57, 'Cảm biến', 'https://cf.shopee.vn/file/a280c312e478c60913931d3fd4fab95b', NOW(), NOW()),
(6, 'LED RGB WS2812B', 'LED RGB thông minh WS2812B hỗ trợ điều khiển màu từng bóng độc lập.', 12000.00, 200, 'LED & Display', 'https://th.bing.com/th/id/R.1b457d50c8f11973be5cf446194d80cf?rik=rywONGprAUWRKg&pid=ImgRaw&r=0', NOW(), NOW()),
(7, 'ESP32 DevKit V1', 'Board phát triển IoT ESP32 tích hợp WiFi và Bluetooth hai chế độ.', 185000.00, 38, 'Vi điều khiển', 'https://tse2.mm.bing.net/th/id/OIP.qEflwGrjNcPydouWJfEiugHaFa?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3', NOW(), NOW()),
(8, 'LCD 16x2 I2C', 'Màn hình LCD 16x2 kèm module giao tiếp I2C giúp tiết kiệm chân kết nối.', 85000.00, 70, 'LED & Display', 'https://th.bing.com/th/id/R.fb7e99b0a4468e804ad936fc2b402e33?rik=6ENeorVDgtOS7w&pid=ImgRaw&r=0', NOW(), NOW()),
(9, 'Relay Module 4 kênh', 'Module relay 4 kênh 5V cách ly quang dùng để đóng cắt thiết bị điện.', 120000.00, 34, 'Module điều khiển', 'https://salt.tikicdn.com/cache/w1200/ts/product/3d/0d/37/646719e11fb3216f3b6730d98eccc010.jpg', NOW(), NOW()),
(10, 'Cảm biến nhiệt độ DHT22', 'Cảm biến đo nhiệt độ và độ ẩm không khí DHT22 độ chính xác cao.', 95000.00, 43, 'Cảm biến', 'https://nshopvn.com/wp-content/uploads/2019/03/module-cam-bien-do-am-nhiet-do-dht22-5cl3-6.jpg', NOW(), NOW()),
(11, 'Module Bluetooth HC-05', 'Module truyền nhận không dây Bluetooth HC-05 cho Arduino và STM32.', 75000.00, 55, 'Module truyền thông', 'https://tse1.mm.bing.net/th/id/OIP.n9CIjGTeB1pFDhr7_ZqUVwHaHZ?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3', NOW(), NOW()),
(12, 'OLED Display 0.96 inch', 'Màn hình OLED 0.96 inch chuẩn I2C độ phân giải 128x64 sắc nét.', 110000.00, 60, 'LED & Display', 'https://www.majju.pk/assets/uploads/2020/08/0.96-OLED-Display-1536x1536.jpg', NOW(), NOW()),
(13, 'Motor Driver L298N', 'Mạch cầu H L298N điều khiển 2 động cơ DC hoặc 1 động cơ bước, dòng tối đa 2A.', 95000.00, 40, 'Module điều khiển', 'https://ik.imagekit.io/ulxd3enf7/wp-content/uploads/2020/09/l298n1.png', NOW(), NOW()),
(14, 'Jumper Wires (40 sợi)', 'Bộ 40 dây cắm testboard đực-đực dài 20cm nhiều màu sắc.', 25000.00, 150, 'Linh kiện cơ bản', 'https://down-vn.img.susercontent.com/file/83e3a95b2d7e3b769bfc66c92307f4c9', NOW(), NOW()),
(15, 'Nguồn Adapter 5V 2A', 'Nguồn adapter 5V 2A ổn định cho Arduino, ESP32 và các module ngoại vi.', 55000.00, 55, 'Nguồn điện', 'https://nshopvn.com/wp-content/uploads/2019/03/nguon-adapter-5v-2a-I8LB-2020.jpg', NOW(), NOW()),
(16, 'STM32F103C8T6 Blue Pill', 'Board vi điều khiển ARM Cortex-M3 32-bit tốc độ 72MHz.', 100000.00, 50, 'Vi điều khiển', 'https://einstronic.com/wp-content/uploads/2021/07/STM32-Blue-Pill-1.jpg', NOW(), NOW());

-- 8 đơn hàng mẫu đủ các trạng thái để demo Dashboard, Doanh thu, Tra cứu & Hủy đơn hoàn kho
INSERT INTO `orders` (`id`, `customer_name`, `customer_email`, `customer_phone`, `customer_address`, `product_id`, `quantity`, `unit_price`, `total_amount`, `order_status`, `order_date`) VALUES
(1, 'Nguyễn Văn An', 'an.nguyen@email.com', '0987654321', '123 Đường Láng, Đống Đa, Hà Nội', 1, 2, 299000.00, 598000.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 'Trần Thị Bình', 'binh.tran@email.com', '0912345678', '456 Xuân Thủy, Cầu Giấy, Hà Nội', 2, 1, 1890000.00, 1890000.00, 'PENDING', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 'Lê Minh Cường', 'cuong.le@email.com', '0909876543', '789 Giải Phóng, Hai Bà Trưng, Hà Nội', 5, 3, 55000.00, 165000.00, 'PROCESSING', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(4, 'Phạm Thu Hà', 'ha.pham@email.com', '0938765432', '321 Nguyễn Trãi, Thanh Xuân, Hà Nội', 7, 2, 185000.00, 370000.00, 'SHIPPED', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 'Hoàng Văn Nam', 'nam.hoang@email.com', '0967123456', '654 Trần Duy Hưng, Cầu Giấy, Hà Nội', 10, 2, 95000.00, 190000.00, 'COMPLETED', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(6, 'Trần Anh Tuấn', 'tuan.tran@email.com', '0978112233', '12 Hoàng Quốc Việt, Cầu Giấy, Hà Nội', 3, 2, 45000.00, 90000.00, 'DELIVERED', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(7, 'Trần Anh Tuấn', 'tuan.tran@email.com', '0978112233', '12 Hoàng Quốc Việt, Cầu Giấy, Hà Nội', 9, 1, 120000.00, 120000.00, 'PENDING', NOW()),
(8, 'Vũ Minh Đức', 'duc.vu@email.com', '0945667788', '88 Kim Mã, Ba Đình, Hà Nội', 12, 1, 110000.00, 110000.00, 'CANCELLED', DATE_SUB(NOW(), INTERVAL 1 DAY));
