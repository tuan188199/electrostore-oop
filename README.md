# ElectroStore - Hệ thống bán linh kiện điện tử trực tuyến

Bài tập lớn môn **Kỹ thuật lập trình hướng đối tượng** — Học viện Công nghệ Bưu chính Viễn thông (PTIT).

- **Sinh viên thực hiện:** Trần Anh Tuấn (`K24DTCN032`)
- **Lớp:** `D24TXCN01-K`
- **Giảng viên hướng dẫn:** Nguyễn Hoàng Anh

## Cấu trúc thư mục

- `spring_boot/`: Mã nguồn Backend (Java 25, Spring Boot 3.5.6, Spring Data JPA, MySQL, JUnit 5 + Mockito)
- `frontend/`: Giao diện người dùng và quản trị (HTML5, CSS3, Vanilla JS)
- `database/`: Kịch bản khởi tạo CSDL (`schema_mysql.sql`, `schema.sql`, `seed_demo_data.sql`)
- `Bao_cao_OOP_ElectroStore_TranAnhTuan.docx`: Báo cáo kỹ thuật hoàn chỉnh của dự án

## Hướng dẫn chạy nhanh

1. Khởi động MySQL (cổng `3306`) và import `database/schema_mysql.sql` (hoặc `database/seed_demo_data.sql`).
2. Kiểm tra cấu hình trong `spring_boot/src/main/resources/application.properties`.
3. Chạy kiểm thử đơn vị và khởi động Backend:
   ```powershell
   cd spring_boot
   .\mvnw.cmd test -Dtest=StoreServiceTests
   .\mvnw.cmd spring-boot:run
   ```
4. Mở `frontend/index.html` (hoặc `frontend/admin.html`) bằng Live Server hoặc trình duyệt.
