package com.application.controller;

import com.application.entity.Product;
import com.application.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * REST Controller for Product operations
 * Provides API endpoints for product management
 */
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Slf4j
@Validated
@CrossOrigin(origins = "*") // Allow all origins for development
public class ProductController {

    private final ProductService productService;

    /**
     * Get all products with pagination
     * GET /api/products?page=0&size=10&sort=name,asc
     * 
     * @param pageable pagination parameters
     * @return page of products
     */
    @GetMapping
    public ResponseEntity<Page<Product>> getAllProducts(Pageable pageable) {
        log.info("REST: Getting all products with pagination - page: {}, size: {}",
                pageable.getPageNumber(), pageable.getPageSize());
        Page<Product> products = productService.getAllProducts(pageable);
        return ResponseEntity.ok(products);
    }

    /**
     * Get products in stock only
     * GET /api/products/in-stock
     * 
     * @return list of products in stock
     */
    @GetMapping("/in-stock")
    public ResponseEntity<List<Product>> getInStockProducts() {
        log.info("REST: Getting products in stock");
        List<Product> products = productService.getInStockProducts();
        return ResponseEntity.ok(products);
    }

    /**
     * Get product by ID
     * GET /api/products/{id}
     * 
     * @param id product ID
     * @return product if found
     */
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable @Min(1) Long id) {
        log.info("REST: Getting product by ID: {}", id);
        Optional<Product> product = productService.getProductById(id);
        return product.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Search products by name and optional category with pagination
     * GET /api/products/search?name=arduino&category=...&page=0&size=10
     * 
     * @param name     search keyword
     * @param category optional category filter
     * @param pageable pagination parameters
     * @return page of matching products
     */
    @GetMapping("/search")
    public ResponseEntity<Page<Product>> searchProducts(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            Pageable pageable) {
        log.info("REST: Searching products - name: {}, category: {}, page: {}, size: {}",
                name, category, pageable.getPageNumber(), pageable.getPageSize());
        Page<Product> products = productService.searchProducts(name, category, pageable);
        return ResponseEntity.ok(products);
    }

    /**
     * Get products by category
     * GET /api/products/category/{category}
     * 
     * @param category product category
     * @return list of products in category
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<List<Product>> getProductsByCategory(@PathVariable String category) {
        log.info("REST: Getting products by category: {}", category);
        List<Product> products = productService.getProductsByCategory(category);
        return ResponseEntity.ok(products);
    }

    /**
     * Get all categories
     * GET /api/products/categories
     * 
     * @return list of all categories
     */
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getAllCategories() {
        log.info("REST: Getting all categories");
        List<String> categories = productService.getAllCategories();
        return ResponseEntity.ok(categories);
    }

    /**
     * Get products by price range
     * GET /api/products/price-range?min={min}&max={max}
     * 
     * @param minPrice minimum price
     * @param maxPrice maximum price
     * @return list of products in price range
     */
    @GetMapping("/price-range")
    public ResponseEntity<List<Product>> getProductsByPriceRange(
            @RequestParam(defaultValue = "0") Double minPrice,
            @RequestParam(defaultValue = "999999999") Double maxPrice) {
        log.info("REST: Getting products by price range: {} - {}", minPrice, maxPrice);
        List<Product> products = productService.getProductsByPriceRange(minPrice, maxPrice);
        return ResponseEntity.ok(products);
    }

    /**
     * Check product availability
     * GET /api/products/{id}/availability?quantity={quantity}
     * 
     * @param id       product ID
     * @param quantity requested quantity
     * @return availability status
     */
    @GetMapping("/{id}/availability")
    public ResponseEntity<Boolean> checkProductAvailability(
            @PathVariable @Min(1) Long id,
            @RequestParam @Min(1) Integer quantity) {
        log.info("REST: Checking availability for product ID: {} with quantity: {}", id, quantity);
        boolean available = productService.isProductAvailable(id, quantity);
        return ResponseEntity.ok(available);
    }

    /**
     * Create new product (Admin function)
     * POST /api/products
     * 
     * @param product product to create
     * @return created product
     */
    @PostMapping
    public ResponseEntity<Product> createProduct(@Valid @RequestBody Product product) {
        log.info("REST: Creating new product: {}", product.getName());
        try {
            if (productService.isProductNameExists(product.getName())) {
                return ResponseEntity.status(HttpStatus.CONFLICT).build();
            }
            Product savedProduct = productService.saveProduct(product);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedProduct);
        } catch (Exception e) {
            log.error("Error creating product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Update product (Admin function)
     * PUT /api/products/{id}
     * 
     * @param id      product ID
     * @param product updated product data
     * @return updated product
     */
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable @Min(1) Long id,
            @Valid @RequestBody Product product) {
        log.info("REST: Updating product with ID: {}", id);
        try {
            Optional<Product> existingProduct = productService.getProductById(id);
            if (existingProduct.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            product.setId(id);
            Product updatedProduct = productService.saveProduct(product);
            return ResponseEntity.ok(updatedProduct);
        } catch (Exception e) {
            log.error("Error updating product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Delete product (Admin function)
     * DELETE /api/products/{id}
     * 
     * @param id product ID
     * @return success status
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable @Min(1) Long id) {
        log.info("REST: Deleting product with ID: {}", id);
        try {
            productService.deleteProduct(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            log.error("Error deleting product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Không thể xóa sản phẩm"));
        }
    }

    /**
     * Exception handler for validation errors
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleIllegalArgument(IllegalArgumentException e) {
        log.error("Validation error: {}", e.getMessage());
        return ResponseEntity.badRequest().body(e.getMessage());
    }

    /**
     * Exception handler for illegal state
     */
    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<String> handleIllegalState(IllegalStateException e) {
        log.error("Business logic error: {}", e.getMessage());
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}