package com.application.service;

import com.application.entity.Order;
import com.application.entity.Order.OrderStatus;
import com.application.entity.Product;
import com.application.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service class for Order operations
 * Contains business logic for order management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductService productService;

    /**
     * Get all orders ordered by date (newest first)
     * 
     * @return list of all orders
     */
    public List<Order> getAllOrders() {
        log.info("Fetching all orders");
        return orderRepository.findAllByOrderByOrderDateDesc();
    }

    /**
     * Get order by ID
     * 
     * @param id order ID
     * @return optional order
     */
    public Optional<Order> getOrderById(Long id) {
        log.info("Fetching order by ID: {}", id);
        return orderRepository.findById(id);
    }

    /**
     * Get order by ID with product details
     * 
     * @param id order ID
     * @return order with product information
     */
    public Order getOrderWithProduct(Long id) {
        log.info("Fetching order by ID with product details: {}", id);
        return orderRepository.findByIdWithProduct(id);
    }

    /**
     * Get all orders with product details
     * 
     * @return list of orders with product information
     */
    public List<Order> getAllOrdersWithProducts() {
        log.info("Fetching all orders with product details");
        return orderRepository.findAllWithProducts();
    }

    /**
     * Get orders by customer name
     * 
     * @param customerName customer name
     * @return list of orders for the customer
     */
    public List<Order> getOrdersByCustomerName(String customerName) {
        log.info("Fetching orders by customer name: {}", customerName);
        return orderRepository.findByCustomerNameContainingIgnoreCase(customerName);
    }

    /**
     * Get orders by customer email
     * 
     * @param customerEmail customer email
     * @return list of orders for the customer email
     */
    public List<Order> getOrdersByCustomerEmail(String customerEmail) {
        log.info("Fetching orders by customer email: {}", customerEmail);
        return orderRepository.findByCustomerEmailOrderByOrderDateDesc(customerEmail);
    }

    /**
     * Get orders by customer phone
     * 
     * @param customerPhone customer phone number
     * @return list of orders for the customer phone
     */
    public List<Order> getOrdersByCustomerPhone(String customerPhone) {
        log.info("Fetching orders by customer phone: {}", customerPhone);
        return orderRepository.findByCustomerPhoneOrderByOrderDateDesc(customerPhone);
    }

    /**
     * Get orders by status
     * 
     * @param status order status
     * @return list of orders with the status
     */
    public List<Order> getOrdersByStatus(OrderStatus status) {
        log.info("Fetching orders by status: {}", status);
        return orderRepository.findByOrderStatusOrderByOrderDateDesc(status);
    }

    /**
     * Get recent orders
     * 
     * @param limit number of orders to retrieve
     * @return list of recent orders
     */
    public List<Order> getRecentOrders(int limit) {
        log.info("Fetching {} recent orders", limit);
        return orderRepository.findRecentOrders(limit);
    }

    /**
     * Create a new order
     * 
     * @param order order to create
     * @return created order
     * @throws IllegalArgumentException if product not found or not available
     * @throws IllegalStateException    if not enough stock
     */
    @Transactional
    public Order createOrder(Order order) {
        log.info("Creating new order for customer: {}", order.getCustomerName());

        // Validate product exists and is available
        Product product = productService.getProductById(order.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Sản phẩm không tồn tại"));

        if (!productService.isProductAvailable(order.getProductId(), order.getQuantity())) {
            throw new IllegalStateException("Sản phẩm không đủ số lượng trong kho");
        }

        // Set unit price from product
        order.setUnitPrice(product.getPrice());

        // Calculate total amount
        order.calculateTotalAmount();

        // Set default status if not provided
        if (order.getOrderStatus() == null) {
            order.setOrderStatus(OrderStatus.PENDING);
        }

        // Save the order first
        Order savedOrder = orderRepository.save(order);

        // Reduce product stock (throws IllegalStateException on failure, rolling back transaction)
        productService.reduceProductStock(order.getProductId(), order.getQuantity());
        log.info("Order created successfully with ID: {}", savedOrder.getId());

        return savedOrder;
    }

    /**
     * Update order status
     * 
     * @param orderId order ID
     * @param status  new status
     * @return updated order
     */
    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus status) {
        log.info("Updating order status for order ID: {} to status: {}", orderId, status);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        OrderStatus previousStatus = order.getOrderStatus();
        if (previousStatus == OrderStatus.CANCELLED && status != OrderStatus.CANCELLED) {
            throw new IllegalStateException("Không thể khôi phục đơn hàng đã hủy");
        }

        order.setOrderStatus(status);
        Order updatedOrder = orderRepository.save(order);

        if (previousStatus != OrderStatus.CANCELLED && status == OrderStatus.CANCELLED) {
            productService.restoreProductStock(order.getProductId(), order.getQuantity());
        }

        log.info("Order status updated successfully");
        return updatedOrder;
    }

    /**
     * Cancel order
     * 
     * @param orderId order ID
     * @return cancelled order
     */
    @Transactional
    public Order cancelOrder(Long orderId) {
        log.info("Cancelling order with ID: {}", orderId);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        // Only allow cancellation of PENDING orders
        if (order.getOrderStatus() != OrderStatus.PENDING) {
            throw new IllegalStateException("Chỉ có thể hủy đơn hàng đang chờ xử lý");
        }

        order.setOrderStatus(OrderStatus.CANCELLED);
        Order cancelledOrder = orderRepository.save(order);

        // Restore product stock when order is cancelled
        productService.restoreProductStock(order.getProductId(), order.getQuantity());

        log.info("Order cancelled and stock restored successfully");
        return cancelledOrder;
    }

    /**
     * Get order count by status
     * 
     * @param status order status
     * @return count of orders
     */
    public long getOrderCountByStatus(OrderStatus status) {
        return orderRepository.countByOrderStatus(status);
    }

    /**
     * Get orders within date range
     * 
     * @param startDate start date
     * @param endDate   end date
     * @return list of orders in date range
     */
    public List<Order> getOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        log.info("Fetching orders between {} and {}", startDate, endDate);
        return orderRepository.findByOrderDateBetween(startDate, endDate);
    }

    /**
     * Delete order
     * 
     * @param orderId order ID to delete
     */
    @Transactional
    public void deleteOrder(Long orderId) {
        log.info("Deleting order with ID: {}", orderId);

        if (!orderRepository.existsById(orderId)) {
            throw new IllegalArgumentException("Order not found: " + orderId);
        }

        orderRepository.deleteById(orderId);
        log.info("Order deleted successfully");
    }

    /**
     * Get total revenue from completed orders
     * 
     * @return total revenue from completed orders
     */
    public BigDecimal getCompletedOrdersRevenue() {
        log.info("Calculating total revenue from completed orders");
        List<Order> completedOrders = orderRepository.findByOrderStatus(OrderStatus.COMPLETED);

        BigDecimal totalRevenue = completedOrders.stream()
                .map(Order::getTotalAmount)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        log.info("Total revenue from {} completed orders: {}", completedOrders.size(), totalRevenue);
        return totalRevenue;
    }
}