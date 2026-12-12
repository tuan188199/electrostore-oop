package com.application.service;

import com.application.entity.Product;
import com.application.repository.OrderRepository;
import com.application.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Service class for Product operations
 * Contains business logic for product management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    /**
     * Get all products with pagination
     * 
     * @param pageable pagination parameters
     * @return page of products
     */
    public Page<Product> getAllProducts(Pageable pageable) {
        log.info("Fetching all products with pagination - page: {}, size: {}",
                pageable.getPageNumber(), pageable.getPageSize());
        return productRepository.findAll(pageable);
    }

    /**
     * Get product by ID
     * 
     * @param id product ID
     * @return optional product
     */
    public Optional<Product> getProductById(Long id) {
        log.info("Fetching product by ID: {}", id);
        return productRepository.findById(id);
    }

    /**
     * Get products that are in stock
     * 
     * @return list of products in stock
     */
    public List<Product> getInStockProducts() {
        log.info("Fetching products in stock");
        return productRepository.findInStockProducts();
    }

    /**
     * Search products by name with pagination
     * 
     * @param name     search term
     * @param pageable pagination parameters
     * @return page of matching products
     */
    public Page<Product> searchProductsByName(String name, Pageable pageable) {
        return searchProducts(name, null, pageable);
    }

    /**
     * Search products by optional name and category with pagination
     *
     * @param name     optional search term
     * @param category optional category filter
     * @param pageable pagination parameters
     * @return page of matching products
     */
    public Page<Product> searchProducts(String name, String category, Pageable pageable) {
        String normalizedName = (name == null || name.trim().isEmpty()) ? null : name.trim();
        String normalizedCategory = (category == null || category.trim().isEmpty()) ? null : category.trim();
        log.info("Searching products - name: {}, category: {}", normalizedName, normalizedCategory);
        if (normalizedName == null && normalizedCategory == null) {
            return productRepository.findAll(pageable);
        }
        return productRepository.searchProducts(normalizedName, normalizedCategory, pageable);
    }

    /**
     * Get products by category
     * 
     * @param category product category
     * @return list of products in category
     */
    public List<Product> getProductsByCategory(String category) {
        log.info("Fetching products by category: {}", category);
        return productRepository.findByCategoryOrderByName(category);
    }

    /**
     * Get all product categories
     * 
     * @return list of all categories
     */
    public List<String> getAllCategories() {
        log.info("Fetching all categories");
        return productRepository.findAllCategories();
    }

    /**
     * Get products by price range
     * 
     * @param minPrice minimum price
     * @param maxPrice maximum price
     * @return list of products in price range
     */
    public List<Product> getProductsByPriceRange(Double minPrice, Double maxPrice) {
        log.info("Fetching products by price range: {} - {}", minPrice, maxPrice);
        return productRepository.findByPriceBetween(minPrice, maxPrice);
    }

    /**
     * Check if product is available for order
     * 
     * @param productId product ID
     * @param quantity  requested quantity
     * @return true if available
     */
    public boolean isProductAvailable(Long productId, Integer quantity) {
        log.info("Checking availability for product ID: {} with quantity: {}", productId, quantity);
        Optional<Product> productOpt = productRepository.findById(productId);
        return productOpt.map(product -> product.isAvailable(quantity)).orElse(false);
    }

    /**
     * Reduce product stock (used when order is placed)
     * 
     * @param productId product ID
     * @param quantity  quantity to reduce
     * @throws IllegalStateException if not enough stock
     */
    @Transactional
    public void reduceProductStock(Long productId, Integer quantity) {
        log.info("Reducing stock for product ID: {} by quantity: {}", productId, quantity);
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));

        if (!product.isAvailable(quantity)) {
            throw new IllegalStateException("Không đủ hàng tồn kho cho sản phẩm: " + product.getName());
        }

        product.reduceStock(quantity);
        productRepository.save(product);
        log.info("Stock reduced successfully for product: {}", product.getName());
    }

    /**
     * Restore product stock (used when order is cancelled)
     *
     * @param productId product ID
     * @param quantity  quantity to restore
     */
    @Transactional
    public void restoreProductStock(Long productId, Integer quantity) {
        log.info("Restoring stock for product ID: {} by quantity: {}", productId, quantity);
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));
        product.restoreStock(quantity);
        productRepository.save(product);
        log.info("Stock restored successfully for product: {}", product.getName());
    }

    /**
     * Save or update product
     * 
     * @param product product to save
     * @return saved product
     */
    @Transactional
    public Product saveProduct(Product product) {
        log.info("Saving product: {}", product.getName());
        return productRepository.save(product);
    }

    /**
     * Delete product by ID
     * 
     * @param id product ID
     */
    @Transactional
    public void deleteProduct(Long id) {
        log.info("Deleting product with ID: {}", id);
        if (!productRepository.existsById(id)) {
            throw new IllegalArgumentException("Product not found: " + id);
        }
        if (orderRepository.existsByProductId(id)) {
            throw new IllegalStateException("Không thể xóa sản phẩm vì đã có đơn hàng liên quan");
        }
        productRepository.deleteById(id);
    }

    /**
     * Check if product name already exists
     * 
     * @param name product name
     * @return true if exists
     */
    public boolean isProductNameExists(String name) {
        return productRepository.existsByNameIgnoreCase(name);
    }
}