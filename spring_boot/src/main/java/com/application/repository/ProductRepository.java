package com.application.repository;

import com.application.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Product entity
 * Provides CRUD operations and custom queries for products
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * Find products by name containing the search term (case-insensitive)
     * 
     * @param name the search term
     * @return list of matching products
     */
    @Query("SELECT p FROM Product p WHERE UPPER(p.name) LIKE UPPER(CONCAT('%', :name, '%')) ORDER BY p.name")
    List<Product> findByNameContainingIgnoreCase(@Param("name") String name);

    /**
     * Find products by name containing the search term (case-insensitive) with
     * pagination
     * 
     * @param name     the search term
     * @param pageable pagination parameters
     * @return page of matching products
     */
    @Query("SELECT p FROM Product p WHERE UPPER(p.name) LIKE UPPER(CONCAT('%', :name, '%'))")
    Page<Product> findByNameContainingIgnoreCase(@Param("name") String name, Pageable pageable);

    /**
     * Find products by category
     * 
     * @param category the product category
     * @return list of products in the category
     */
    List<Product> findByCategoryOrderByName(String category);

    /**
     * Find all products ordered by name
     * 
     * @return list of all products ordered by name
     */
    List<Product> findAllByOrderByName();

    /**
     * Find products that are in stock (stock quantity > 0)
     * 
     * @return list of products in stock
     */
    @Query("SELECT p FROM Product p WHERE p.stockQuantity > 0 ORDER BY p.name")
    List<Product> findInStockProducts();

    /**
     * Find products by price range
     * 
     * @param minPrice minimum price
     * @param maxPrice maximum price
     * @return list of products in price range
     */
    @Query("SELECT p FROM Product p WHERE p.price BETWEEN :minPrice AND :maxPrice ORDER BY p.price")
    List<Product> findByPriceBetween(@Param("minPrice") Double minPrice, @Param("maxPrice") Double maxPrice);

    /**
     * Find all distinct categories
     * 
     * @return list of all categories
     */
    @Query("SELECT DISTINCT p.category FROM Product p WHERE p.category IS NOT NULL ORDER BY p.category")
    List<String> findAllCategories();

    /**
     * Check if product exists by name (case-insensitive)
     * 
     * @param name product name
     * @return true if exists
     */
    boolean existsByNameIgnoreCase(String name);

    /**
     * Find products by optional name and category (case-insensitive) with pagination
     *
     * @param name     optional search term
     * @param category optional category filter
     * @param pageable pagination parameters
     * @return page of matching products
     */
    @Query("SELECT p FROM Product p WHERE " +
            "(:name IS NULL OR :name = '' OR UPPER(p.name) LIKE UPPER(CONCAT('%', :name, '%'))) AND " +
            "(:category IS NULL OR :category = '' OR p.category = :category)")
    Page<Product> searchProducts(@Param("name") String name, @Param("category") String category, Pageable pageable);

    /**
     * Find product by ID with pessimistic write lock for concurrent stock updates
     *
     * @param id product ID
     * @return optional locked product
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);

    /**
     * Find product by ID with stock check
     * 
     * @param id product ID
     * @return optional product if exists and in stock
     */
    @Query("SELECT p FROM Product p WHERE p.id = :id AND p.stockQuantity > 0")
    Optional<Product> findByIdAndInStock(@Param("id") Long id);
}