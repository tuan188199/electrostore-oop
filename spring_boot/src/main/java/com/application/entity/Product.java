package com.application.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Product Entity - Represents electronic products in the store
 */
@Entity
@Table(name = "PRODUCT")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 255, message = "Tên sản phẩm không được vượt quá 255 ký tự")
    @Column(name = "NAME", nullable = false)
    private String name;

    @Lob
    @Column(name = "DESCRIPTION")
    private String description;

    @NotNull(message = "Giá sản phẩm không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Giá sản phẩm phải lớn hơn 0")
    @Digits(integer = 8, fraction = 2, message = "Giá sản phẩm không hợp lệ")
    @Column(name = "PRICE", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @NotNull(message = "Số lượng tồn kho không được để trống")
    @Min(value = 0, message = "Số lượng tồn kho phải >= 0")
    @Column(name = "STOCK_QUANTITY", nullable = false)
    private Integer stockQuantity;

    @Size(max = 100, message = "Danh mục không được vượt quá 100 ký tự")
    @Column(name = "CATEGORY")
    private String category;

    @Size(max = 500, message = "URL hình ảnh không được vượt quá 500 ký tự")
    @Column(name = "IMAGE_URL")
    private String imageUrl;

    @Column(name = "CREATED_DATE", updatable = false)
    private LocalDateTime createdDate;

    @Column(name = "UPDATED_DATE")
    private LocalDateTime updatedDate;

    /**
     * JPA lifecycle callback tự động gán thời gian tạo và cập nhật khi thêm mới sản phẩm.
     */
    @PrePersist
    protected void onCreate() {
        createdDate = LocalDateTime.now();
        updatedDate = LocalDateTime.now();
    }

    /**
     * JPA lifecycle callback tự động cập nhật thời gian chỉnh sửa khi cập nhật sản phẩm.
     */
    @PreUpdate
    protected void onUpdate() {
        updatedDate = LocalDateTime.now();
    }

    /**
     * Check if product is in stock
     */
    public boolean isInStock() {
        return stockQuantity != null && stockQuantity > 0;
    }

    /**
     * Check if requested quantity is available
     */
    public boolean isAvailable(Integer requestedQuantity) {
        return isInStock() && stockQuantity >= requestedQuantity;
    }

    /**
     * Reduce stock quantity
     */
    public void reduceStock(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Số lượng giảm phải lớn hơn 0");
        }
        if (isAvailable(quantity)) {
            this.stockQuantity -= quantity;
        } else {
            throw new IllegalStateException("Không đủ hàng tồn kho");
        }
    }

    /**
     * Restore stock quantity (used when an order is cancelled)
     */
    public void restoreStock(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Số lượng hoàn kho phải lớn hơn 0");
        }
        this.stockQuantity = (this.stockQuantity == null ? 0 : this.stockQuantity) + quantity;
    }
}