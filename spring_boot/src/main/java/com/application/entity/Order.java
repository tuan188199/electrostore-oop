package com.application.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Order Entity - Represents customer orders (each order contains 1 product
 * only)
 */
@Entity
@Table(name = "ORDERS")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @NotBlank(message = "Tên khách hàng không được để trống")
    @Size(max = 255, message = "Tên khách hàng không được vượt quá 255 ký tự")
    @Column(name = "CUSTOMER_NAME", nullable = false)
    private String customerName;

    @Email(message = "Email không hợp lệ")
    @Size(max = 255, message = "Email không được vượt quá 255 ký tự")
    @Column(name = "CUSTOMER_EMAIL")
    private String customerEmail;

    @Pattern(regexp = "^[0-9+\\-\\s()]*$", message = "Số điện thoại không hợp lệ")
    @Size(max = 20, message = "Số điện thoại không được vượt quá 20 ký tự")
    @Column(name = "CUSTOMER_PHONE")
    private String customerPhone;

    @Lob
    @Column(name = "CUSTOMER_ADDRESS")
    private String customerAddress;

    @NotNull(message = "Sản phẩm không được để trống")
    @Column(name = "PRODUCT_ID", nullable = false)
    private Long productId;

    // Relationship with Product entity
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PRODUCT_ID", insertable = false, updatable = false)
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
    private Product product;

    @NotNull(message = "Số lượng không được để trống")
    @Min(value = 1, message = "Số lượng phải >= 1")
    @Column(name = "QUANTITY", nullable = false)
    private Integer quantity;

    @NotNull(message = "Đơn giá không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Đơn giá phải lớn hơn 0")
    @Digits(integer = 8, fraction = 2, message = "Đơn giá không hợp lệ")
    @Column(name = "UNIT_PRICE", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @NotNull(message = "Tổng tiền không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Tổng tiền phải lớn hơn 0")
    @Digits(integer = 10, fraction = 2, message = "Tổng tiền không hợp lệ")
    @Column(name = "TOTAL_AMOUNT", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "ORDER_STATUS")
    private OrderStatus orderStatus = OrderStatus.PENDING;

    @Column(name = "ORDER_DATE", updatable = false)
    private LocalDateTime orderDate;

    /**
     * JPA lifecycle callback gán ngày đặt hàng, trạng thái mặc định PENDING
     * và tự động tính tổng tiền nếu chưa được thiết lập.
     */
    @PrePersist
    protected void onCreate() {
        orderDate = LocalDateTime.now();
        if (orderStatus == null) {
            orderStatus = OrderStatus.PENDING;
        }
        // Calculate total amount if not set
        if (totalAmount == null && unitPrice != null && quantity != null) {
            totalAmount = unitPrice.multiply(BigDecimal.valueOf(quantity));
        }
    }

    /**
     * Calculate and update total amount
     */
    public void calculateTotalAmount() {
        if (unitPrice != null && quantity != null) {
            this.totalAmount = unitPrice.multiply(BigDecimal.valueOf(quantity));
        }
    }

    /**
     * Order Status Enum
     */
    public enum OrderStatus {
        PENDING("Chờ xử lý"),
        PROCESSING("Đang xử lý"),
        SHIPPED("Đã giao hàng"),
        DELIVERED("Đã nhận hàng"),
        COMPLETED("Hoàn thành"),
        CANCELLED("Đã hủy");

        private final String displayName;

        /**
         * Khởi tạo trạng thái đơn hàng kèm nhãn hiển thị tiếng Việt.
         *
         * @param displayName tên trạng thái hiển thị
         */
        OrderStatus(String displayName) {
            this.displayName = displayName;
        }

        /**
         * Lấy tên hiển thị tiếng Việt của trạng thái đơn hàng.
         *
         * @return chuỗi mô tả trạng thái
         */
        public String getDisplayName() {
            return displayName;
        }
    }
}