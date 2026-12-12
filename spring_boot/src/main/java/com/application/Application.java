package com.application;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Điểm khởi chạy chính của ứng dụng ElectroStore (Spring Boot).
 * Kích hoạt cấu hình tự động, quét component trong package com.application
 * và khởi động máy chủ web nhúng.
 */
@SpringBootApplication
public class Application {

	/**
	 * Phương thức main khởi chạy ứng dụng Spring Boot.
	 *
	 * @param args tham số dòng lệnh khi khởi động
	 */
	public static void main(String[] args) {
		SpringApplication.run(Application.class, args);
	}

}
