package com.application.service;

import com.application.entity.Order;
import com.application.entity.Order.OrderStatus;
import com.application.entity.Product;
import com.application.repository.OrderRepository;
import com.application.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Bộ kiểm thử đơn vị (Unit Tests) cho tầng Service và Domain Entity bằng JUnit 5 và Mockito.
 * Kiểm chứng tính đóng gói tồn kho trên Product, luồng đặt/hủy đơn hàng trên OrderService
 * và ràng buộc toàn vẹn khi xóa sản phẩm trên ProductService.
 */
@ExtendWith(MockitoExtension.class)
class StoreServiceTests {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private ProductService productService;

    /**
     * Kiểm tra tính đóng gói của Product: kiểm tra tồn kho, trừ kho, hoàn kho
     * và ném IllegalStateException khi yêu cầu vượt quá số lượng tồn.
     */
    @Test
    void productEncapsulation_reduceAndRestoreStock() {
        Product product = new Product();
        product.setName("Arduino Uno R3");
        product.setPrice(BigDecimal.valueOf(299000));
        product.setStockQuantity(10);

        assertTrue(product.isInStock());
        assertTrue(product.isAvailable(4));
        assertFalse(product.isAvailable(11));

        product.reduceStock(4);
        assertEquals(6, product.getStockQuantity());

        product.restoreStock(2);
        assertEquals(8, product.getStockQuantity());

        assertThrows(IllegalStateException.class, () -> product.reduceStock(9));
    }

    /**
     * Kiểm tra luồng tạo đơn hàng trừ tồn kho và hủy đơn hàng tự động hoàn lại tồn kho.
     */
    @Test
    void orderService_createOrderAndCancelRestoresStock() {
        ProductService realProductService = new ProductService(productRepository, orderRepository);
        OrderService orderService = new OrderService(orderRepository, realProductService);

        Product product = new Product();
        product.setId(1L);
        product.setName("ESP32 DevKit V1");
        product.setPrice(BigDecimal.valueOf(185000));
        product.setStockQuantity(10);

        Order orderRequest = new Order();
        orderRequest.setCustomerName("Nguyen Van A");
        orderRequest.setProductId(1L);
        orderRequest.setQuantity(3);

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(productRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order saved = inv.getArgument(0);
            saved.setId(100L);
            return saved;
        });

        Order created = orderService.createOrder(orderRequest);

        assertEquals(BigDecimal.valueOf(185000), created.getUnitPrice());
        assertEquals(BigDecimal.valueOf(555000), created.getTotalAmount());
        assertEquals(OrderStatus.PENDING, created.getOrderStatus());
        assertEquals(7, product.getStockQuantity());

        when(orderRepository.findById(100L)).thenReturn(Optional.of(created));
        Order cancelled = orderService.cancelOrder(100L);

        assertEquals(OrderStatus.CANCELLED, cancelled.getOrderStatus());
        assertEquals(10, product.getStockQuantity());
    }

    /**
     * Kiểm tra quy tắc không cho phép xóa sản phẩm đã phát sinh đơn hàng trong hệ thống.
     */
    @Test
    void productService_deleteProductWithExistingOrders_throwsIllegalState() {
        when(productRepository.existsById(1L)).thenReturn(true);
        when(orderRepository.existsByProductId(1L)).thenReturn(true);

        assertThrows(IllegalStateException.class, () -> productService.deleteProduct(1L));
        verify(productRepository, never()).deleteById(any());
    }
}
