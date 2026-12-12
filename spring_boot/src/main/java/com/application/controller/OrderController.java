package com.application.controller;

import com.application.entity.Order;
import com.application.entity.Order.OrderStatus;
import com.application.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * REST Controller for Order operations
 * Provides API endpoints for order management
 */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Slf4j
@Validated
@CrossOrigin(origins = "*") // Allow all origins for development
public class OrderController {

    private final OrderService orderService;

    /**
     * Get all orders
     * GET /api/orders
     * 
     * @return list of all orders
     */
    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        log.info("REST: Getting all orders");
        List<Order> orders = orderService.getAllOrdersWithProducts();
        return ResponseEntity.ok(orders);
    }

    /**
     * Get recent orders
     * GET /api/orders/recent?limit={limit}
     * 
     * @param limit number of orders to retrieve (default 10)
     * @return list of recent orders
     */
    @GetMapping("/recent")
    public ResponseEntity<List<Order>> getRecentOrders(@RequestParam(defaultValue = "10") @Min(1) int limit) {
        log.info("REST: Getting {} recent orders", limit);
        List<Order> orders = orderService.getRecentOrders(limit);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get order by ID
     * GET /api/orders/{id}
     * 
     * @param id order ID
     * @return order if found
     */
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable @Min(1) Long id) {
        log.info("REST: Getting order by ID: {}", id);
        Order order = orderService.getOrderWithProduct(id);
        if (order != null) {
            return ResponseEntity.ok(order);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Get orders by customer name
     * GET /api/orders/customer?name={name}
     * 
     * @param name customer name
     * @return list of orders for the customer
     */
    @GetMapping("/customer")
    public ResponseEntity<List<Order>> getOrdersByCustomer(@RequestParam String name) {
        log.info("REST: Getting orders by customer name: {}", name);
        List<Order> orders = orderService.getOrdersByCustomerName(name);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get orders by customer email
     * GET /api/orders/email/{email}
     * 
     * @param email customer email
     * @return list of orders for the customer email
     */
    @GetMapping("/email/{email}")
    public ResponseEntity<List<Order>> getOrdersByEmail(@PathVariable String email) {
        log.info("REST: Getting orders by customer email: {}", email);
        List<Order> orders = orderService.getOrdersByCustomerEmail(email);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get orders by customer phone
     * GET /api/orders/phone/{phone}
     * 
     * @param phone customer phone number
     * @return list of orders for the customer phone
     */
    @GetMapping("/phone/{phone}")
    public ResponseEntity<List<Order>> getOrdersByPhone(@PathVariable String phone) {
        log.info("REST: Getting orders by customer phone: {}", phone);
        List<Order> orders = orderService.getOrdersByCustomerPhone(phone);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get orders by status
     * GET /api/orders/status/{status}
     * 
     * @param status order status
     * @return list of orders with the status
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<Order>> getOrdersByStatus(@PathVariable OrderStatus status) {
        log.info("REST: Getting orders by status: {}", status);
        List<Order> orders = orderService.getOrdersByStatus(status);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get order count by status
     * GET /api/orders/count/{status}
     * 
     * @param status order status
     * @return count of orders
     */
    @GetMapping("/count/{status}")
    public ResponseEntity<Long> getOrderCountByStatus(@PathVariable OrderStatus status) {
        log.info("REST: Getting order count by status: {}", status);
        long count = orderService.getOrderCountByStatus(status);
        return ResponseEntity.ok(count);
    }

    /**
     * Get total revenue from completed orders
     * GET /api/orders/revenue/completed
     * 
     * @return total revenue from completed orders
     */
    @GetMapping("/revenue/completed")
    public ResponseEntity<java.math.BigDecimal> getCompletedOrdersRevenue() {
        log.info("REST: Getting total revenue from completed orders");
        java.math.BigDecimal revenue = orderService.getCompletedOrdersRevenue();
        return ResponseEntity.ok(revenue);
    }

    /**
     * Create new order
     * POST /api/orders
     * 
     * @param order order to create
     * @return created order
     */
    @PostMapping
    public ResponseEntity<?> createOrder(@Valid @RequestBody Order order) {
        log.info("REST: Creating new order for customer: {}", order.getCustomerName());
        try {
            Order createdOrder = orderService.createOrder(order);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdOrder);
        } catch (IllegalArgumentException e) {
            log.error("Invalid order data: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        } catch (IllegalStateException e) {
            log.error("Order creation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error creating order", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Có lỗi xảy ra khi tạo đơn hàng"));
        }
    }

    /**
     * Update order status
     * PUT /api/orders/{id}/status
     * 
     * @param id            order ID
     * @param statusRequest status update request
     * @return updated order
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable @Min(1) Long id,
            @Valid @RequestBody StatusUpdateRequest statusRequest) {
        log.info("REST: Updating order status for order ID: {} to status: {}", id, statusRequest.getStatus());
        try {
            Order updatedOrder = orderService.updateOrderStatus(id, statusRequest.getStatus());
            return ResponseEntity.ok(updatedOrder);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            log.error("Error updating order status", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Có lỗi xảy ra khi cập nhật trạng thái đơn hàng"));
        }
    }

    /**
     * Cancel order
     * PUT /api/orders/{id}/cancel
     * 
     * @param id order ID
     * @return cancelled order
     */
    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable @Min(1) Long id) {
        log.info("REST: Cancelling order with ID: {}", id);
        try {
            Order cancelledOrder = orderService.cancelOrder(id);
            return ResponseEntity.ok(cancelledOrder);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            log.error("Error cancelling order", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Có lỗi xảy ra khi hủy đơn hàng"));
        }
    }

    /**
     * Get orders within date range
     * GET /api/orders/date-range?start={start}&end={end}
     * 
     * @param start start date (ISO format: 2023-01-01T00:00:00)
     * @param end   end date (ISO format: 2023-12-31T23:59:59)
     * @return list of orders in date range
     */
    @GetMapping("/date-range")
    public ResponseEntity<List<Order>> getOrdersByDateRange(
            @RequestParam LocalDateTime start,
            @RequestParam LocalDateTime end) {
        log.info("REST: Getting orders between {} and {}", start, end);
        List<Order> orders = orderService.getOrdersByDateRange(start, end);
        return ResponseEntity.ok(orders);
    }

    /**
     * Delete order
     * DELETE /api/orders/{id}
     * 
     * @param id order ID
     * @return no content if successful
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable @Min(1) Long id) {
        log.info("REST: Deleting order with ID: {}", id);
        try {
            orderService.deleteOrder(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error deleting order", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Có lỗi xảy ra khi xóa đơn hàng"));
        }
    }

    /**
     * Status update request DTO
     */
    public static class StatusUpdateRequest {
        @jakarta.validation.constraints.NotNull(message = "Status is required")
        private OrderStatus status;

        public OrderStatus getStatus() {
            return status;
        }

        public void setStatus(OrderStatus status) {
            this.status = status;
        }
    }

    /**
     * Error response DTO
     */
    public static class ErrorResponse {
        private final String message;
        private final LocalDateTime timestamp;

        public ErrorResponse(String message) {
            this.message = message;
            this.timestamp = LocalDateTime.now();
        }

        public String getMessage() {
            return message;
        }

        public LocalDateTime getTimestamp() {
            return timestamp;
        }
    }

    /**
     * Exception handler for validation errors
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgument(IllegalArgumentException e) {
        log.error("Validation error: {}", e.getMessage());
        return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
    }

    /**
     * Exception handler for illegal state
     */
    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErrorResponse> handleIllegalState(IllegalStateException e) {
        log.error("Business logic error: {}", e.getMessage());
        return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
    }
}