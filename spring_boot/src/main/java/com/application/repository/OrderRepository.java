package com.application.repository;

import com.application.entity.Order;
import com.application.entity.Order.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository interface for Order entity
 * Provides CRUD operations and custom queries for orders
 */
@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    /**
     * Find orders by customer name (case-insensitive)
     * 
     * @param customerName customer name
     * @return list of orders for the customer
     */
    @Query("SELECT o FROM Order o WHERE UPPER(o.customerName) LIKE UPPER(CONCAT('%', :customerName, '%')) ORDER BY o.orderDate DESC")
    List<Order> findByCustomerNameContainingIgnoreCase(@Param("customerName") String customerName);

    /**
     * Find orders by customer email
     * 
     * @param customerEmail customer email
     * @return list of orders for the customer email
     */
    List<Order> findByCustomerEmailOrderByOrderDateDesc(String customerEmail);

    /**
     * Find orders by customer phone
     * 
     * @param customerPhone customer phone number
     * @return list of orders for the customer phone
     */
    List<Order> findByCustomerPhoneOrderByOrderDateDesc(String customerPhone);

    /**
     * Find orders by status
     * 
     * @param status order status
     * @return list of orders with the status
     */
    List<Order> findByOrderStatus(OrderStatus status);

    /**
     * Find orders by status ordered by date
     * 
     * @param status order status
     * @return list of orders with the status
     */
    List<Order> findByOrderStatusOrderByOrderDateDesc(OrderStatus status);

    /**
     * Find orders by product ID
     * 
     * @param productId product ID
     * @return list of orders containing the product
     */
    List<Order> findByProductIdOrderByOrderDateDesc(Long productId);

    /**
     * Find orders within date range
     * 
     * @param startDate start date
     * @param endDate   end date
     * @return list of orders in date range
     */
    @Query("SELECT o FROM Order o WHERE o.orderDate BETWEEN :startDate AND :endDate ORDER BY o.orderDate DESC")
    List<Order> findByOrderDateBetween(@Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    /**
     * Find all orders ordered by date (newest first)
     * 
     * @return list of all orders
     */
    List<Order> findAllByOrderByOrderDateDesc();

    /**
     * Find recent orders (last N orders)
     * 
     * @param limit number of orders to retrieve
     * @return list of recent orders
     */
    @Query(value = "SELECT * FROM ORDERS ORDER BY ORDER_DATE DESC LIMIT :limit", nativeQuery = true)
    List<Order> findRecentOrders(@Param("limit") int limit);

    /**
     * Check if any orders reference the given product ID
     *
     * @param productId product ID
     * @return true if at least one order exists for the product
     */
    boolean existsByProductId(Long productId);

    /**
     * Count orders by status
     * 
     * @param status order status
     * @return count of orders with the status
     */
    long countByOrderStatus(OrderStatus status);

    /**
     * Find orders with product details using JOIN FETCH
     * 
     * @return list of orders with product information loaded
     */
    @Query("SELECT o FROM Order o JOIN FETCH o.product ORDER BY o.orderDate DESC")
    List<Order> findAllWithProducts();

    /**
     * Find order by ID with product details
     * 
     * @param id order ID
     * @return order with product information loaded
     */
    @Query("SELECT o FROM Order o JOIN FETCH o.product WHERE o.id = :id")
    Order findByIdWithProduct(@Param("id") Long id);
}