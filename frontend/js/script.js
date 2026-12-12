/**
 * @file script.js
 * @description Logic trang chủ cửa hàng ElectroStore (index.html):
 * tải danh mục, hiển thị sản phẩm phân trang, tìm kiếm/lọc theo danh mục,
 * xem chi tiết sản phẩm qua Modal và quản lý giỏ hàng trên localStorage.
 */

// API Configuration
const API_BASE_URL = 'http://localhost:8080/api';
const CART_STORAGE_KEY = 'electrostore_cart';

// Global variables
let products = [];
let categories = [];
let currentPage = 0;
let totalPages = 0;
let pageSize = 9; // 9 products per page

// DOM Elements
const productGrid = document.getElementById('products-grid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const categoryFilter = document.getElementById('categoryFilter');
const clearFiltersBtn = document.getElementById('clearFilters');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const noResults = document.getElementById('no-results');
const retryBtn = document.getElementById('retry-btn');
const cartBadge = document.getElementById('cart-badge');

// Modal elements
const modal = document.getElementById('product-modal');
const modalClose = document.querySelector('.close');
const modalName = document.getElementById('modal-name');
const modalPrice = document.getElementById('modal-price');
const modalCategory = document.getElementById('modal-category');
const modalStock = document.getElementById('modal-stock');
const modalDescription = document.getElementById('modal-description');
const modalImage = document.getElementById('modal-image');
const modalImagePlaceholder = document.getElementById('modal-image-placeholder');
const quantityInput = document.getElementById('quantity');
const orderBtn = document.getElementById('order-btn');

// Cart Functions
function getCart() {
    const cartData = localStorage.getItem(CART_STORAGE_KEY);
    return cartData ? JSON.parse(cartData) : [];
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
}

function addToCart(product, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += quantity;
        if (existingItem.quantity > product.stockQuantity) {
            existingItem.quantity = product.stockQuantity;
            alert(`Chỉ còn ${product.stockQuantity} sản phẩm trong kho!`);
        }
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            category: product.category,
            imageUrl: product.imageUrl,
            stockQuantity: product.stockQuantity,
            quantity: quantity
        });
    }

    saveCart(cart);
    return cart;
}

function getCartCount() {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
}

function updateCartBadge() {
    if (cartBadge) {
        const count = getCartCount();
        cartBadge.textContent = count;
        cartBadge.style.display = count > 0 ? 'inline-block' : 'none';
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateCartBadge();
});

// Initialize application
async function initializeApp() {
    try {
        await loadCategories();
        await loadProducts();
    } catch (error) {
        showError();
        console.error('Failed to initialize app:', error);
    }
}

// Setup event listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleSearch();
    });
    
    categoryFilter.addEventListener('change', handleFilter);
    clearFiltersBtn.addEventListener('click', clearFilters);
    retryBtn.addEventListener('click', initializeApp);
    
    // Modal events
    modalClose.addEventListener('click', closeModal);
    window.addEventListener('click', function(e) {
        if (e.target === modal) closeModal();
    });
}

/**
 * Gọi API lấy danh sách danh mục sản phẩm duy nhất từ Backend.
 * API: GET /api/products/categories
 */
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/products/categories`);
        if (!response.ok) throw new Error('Failed to load categories');
        
        categories = await response.json();
        console.log("Categories", categories);
        populateCategoryFilter();
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Populate category filter dropdown
function populateCategoryFilter() {
    categoryFilter.innerHTML = '<option value="">Tất cả danh mục</option>';
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

/**
 * Gọi API tải danh sách sản phẩm có phân trang (hỗ trợ lọc theo tên và danh mục).
 * API: GET /api/products hoặc GET /api/products/search
 * @param {number} [page=0] - Chỉ số trang cần tải (bắt đầu từ 0)
 */
async function loadProducts(page = 0) {
    showLoading();
    
    try {
        const searchTerm = searchInput.value.trim();
        const selectedCategory = categoryFilter.value.trim();
        let url = `${API_BASE_URL}/products`;
        
        if (searchTerm || selectedCategory) {
            const params = new URLSearchParams({
                page: page,
                size: pageSize,
                sort: 'name,asc'
            });
            if (searchTerm) params.append('name', searchTerm);
            if (selectedCategory) params.append('category', selectedCategory);
            url += `/search?${params.toString()}`;
        } else {
            url += `?page=${page}&size=${pageSize}&sort=name,asc`;
        }
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to load products');
        
        const pageData = await response.json();
        products = pageData.content; // Products in current page
        currentPage = pageData.number;
        totalPages = pageData.totalPages;
        
        displayProducts(products);
        displayPagination(pageData);
        hideLoading();
    } catch (error) {
        hideLoading();
        showError();
        console.error('Error loading products:', error);
    }
}

// Display products in grid
function displayProducts(productsToShow) {
    productGrid.innerHTML = '';
    
    if (productsToShow.length === 0) {
        showNoResults();
        return;
    }
    
    hideNoResults();
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productGrid.appendChild(productCard);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.onclick = () => showProductModal(product);
    
    card.innerHTML = `
        <div class="product-image">
            ${product.imageUrl ? 
                `<img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}" onerror="this.parentElement.innerHTML='📱'">` : 
                '📱'
            }
        </div>
        <div class="product-info">
            <h3 class="product-name">${escapeHtml(product.name)}</h3>
            <p class="product-price">${formatPrice(product.price)}</p>
            <p class="product-category">${escapeHtml(product.category || 'Không phân loại')}</p>
            <p class="product-stock ${product.stockQuantity > 0 ? 'in-stock' : 'out-of-stock'}">
                ${product.stockQuantity > 0 ? `Còn ${product.stockQuantity} sản phẩm` : 'Hết hàng'}
            </p>
            <p class="product-description">${escapeHtml(product.description || 'Không có mô tả')}</p>
            <div class="product-actions">
                <button class="btn btn-primary" onclick="event.stopPropagation(); showProductModal(${product.id})">
                    Chi tiết
                </button>
                <button class="btn btn-secondary" 
                        ${product.stockQuantity <= 0 ? 'disabled' : ''}
                        onclick="event.stopPropagation(); addToCartQuick(${product.id})">
                    <svg class="icon-inline" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    Thêm vào giỏ
                </button>
            </div>
        </div>
    `;
    
    return card;
}

/**
 * Mở Modal hiển thị thông tin chi tiết sản phẩm và cho phép chọn số lượng mua.
 * @param {number|Object} productIdOrObject - ID sản phẩm hoặc đối tượng sản phẩm
 */
function showProductModal(productIdOrObject) {
    let product;
    
    if (typeof productIdOrObject === 'object') {
        product = productIdOrObject;
    } else {
        product = products.find(p => p.id === productIdOrObject);
    }
    
    if (!product) return;
    
    modalName.textContent = product.name;
    modalPrice.textContent = formatPrice(product.price);
    modalCategory.textContent = `Danh mục: ${product.category || 'Không phân loại'}`;
    modalStock.textContent = `Tồn kho: ${product.stockQuantity} sản phẩm`;
    modalStock.className = product.stockQuantity > 0 ? 'in-stock' : 'out-of-stock';
    modalDescription.textContent = product.description || 'Không có mô tả chi tiết';
    
    // Handle image display
    if (product.imageUrl) {
        modalImage.style.display = 'block';
        if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'none';
        modalImage.src = product.imageUrl;
        modalImage.alt = product.name;
        modalImage.onerror = function() {
            this.style.display = 'none';
            if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'flex';
        };
    } else {
        modalImage.style.display = 'none';
        if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'flex';
    }
    
    quantityInput.value = 1;
    quantityInput.max = product.stockQuantity;
    
    orderBtn.disabled = product.stockQuantity <= 0;
    orderBtn.onclick = () => handleAddToCart(product);
    orderBtn.innerHTML = '<svg class="icon-inline" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg> Thêm vào giỏ hàng';
    
    modal.style.display = 'block';
}

// Add to cart from product card (quick add)
function addToCartQuick(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || product.stockQuantity <= 0) return;
    
    addToCart(product, 1);
    showNotification('Đã thêm sản phẩm vào giỏ hàng!');
}

// Handle add to cart from modal
function handleAddToCart(product) {
    const quantity = parseInt(quantityInput.value) || 1;
    
    if (quantity > product.stockQuantity) {
        alert(`Chỉ còn ${product.stockQuantity} sản phẩm trong kho!`);
        return;
    }
    
    addToCart(product, quantity);
    showNotification(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
    closeModal();
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(39, 174, 96, 0.4);
        z-index: 10000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Close modal
function closeModal() {
    modal.style.display = 'none';
}

// Handle search
function handleSearch() {
    currentPage = 0; // Reset to first page when searching
    loadProducts(currentPage);
}

// Handle filter change
function handleFilter() {
    handleSearch();
}

// Clear all filters
function clearFilters() {
    searchInput.value = '';
    categoryFilter.value = '';
    currentPage = 0;
    loadProducts(0);
}

// Quick order function
function quickOrder(productId) {
    const product = products.find(p => p.id === productId);
    if (product && product.stockQuantity > 0) {
        showOrderForm(product, 1);
    }
}


// Utility functions
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showLoading() {
    loading.style.display = 'block';
    productGrid.style.display = 'none';
    errorMessage.style.display = 'none';
    noResults.style.display = 'none';
}

function hideLoading() {
    loading.style.display = 'none';
    productGrid.style.display = 'grid';
}

function showError() {
    errorMessage.style.display = 'block';
    productGrid.style.display = 'none';
    loading.style.display = 'none';
    noResults.style.display = 'none';
}

function showNoResults() {
    noResults.style.display = 'block';
    productGrid.style.display = 'none';
}

function hideNoResults() {
    noResults.style.display = 'none';
    productGrid.style.display = 'grid';
}

// Display pagination controls
function displayPagination(pageData) {
    // Check if pagination container already exists
    let paginationContainer = document.getElementById('pagination-container');
    
    if (!paginationContainer) {
        // Create pagination container if it doesn't exist
        paginationContainer = document.createElement('div');
        paginationContainer.id = 'pagination-container';
        paginationContainer.className = 'pagination-container';
        
        // Insert after product grid
        productGrid.parentNode.insertBefore(paginationContainer, productGrid.nextSibling);
    }
    
    // Clear existing pagination
    paginationContainer.innerHTML = '';
    
    if (pageData.totalPages <= 1) {
        // Hide pagination if only one page
        paginationContainer.style.display = 'none';
        return;
    }
    
    paginationContainer.style.display = 'flex';
    
    // Create pagination HTML
    let paginationHTML = '<div class="pagination">';
    
    // Previous button
    paginationHTML += `
        <button class="page-btn" 
                ${pageData.first ? 'disabled' : ''} 
                onclick="loadProducts(${pageData.number - 1})">
            ◀ Trước
        </button>
    `;
    
    // Page numbers
    const startPage = Math.max(0, pageData.number - 2);
    const endPage = Math.min(pageData.totalPages - 1, pageData.number + 2);
    
    // First page
    if (startPage > 0) {
        paginationHTML += `
            <button class="page-btn" onclick="loadProducts(0)">1</button>
        `;
        if (startPage > 1) {
            paginationHTML += '<span class="page-dots">...</span>';
        }
    }
    
    // Page number buttons
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="page-btn ${i === pageData.number ? 'active' : ''}" 
                    onclick="loadProducts(${i})">
                ${i + 1}
            </button>
        `;
    }
    
    // Last page
    if (endPage < pageData.totalPages - 1) {
        if (endPage < pageData.totalPages - 2) {
            paginationHTML += '<span class="page-dots">...</span>';
        }
        paginationHTML += `
            <button class="page-btn" onclick="loadProducts(${pageData.totalPages - 1})">
                ${pageData.totalPages}
            </button>
        `;
    }
    
    // Next button
    paginationHTML += `
        <button class="page-btn" 
                ${pageData.last ? 'disabled' : ''} 
                onclick="loadProducts(${pageData.number + 1})">
            Sau ▶
        </button>
    `;
    
    // Page info
    paginationHTML += `
        <div class="page-info">
            Trang ${pageData.number + 1} / ${pageData.totalPages} 
            (Tổng: ${pageData.totalElements} sản phẩm)
        </div>
    `;
    
    paginationHTML += '</div>';
    
    paginationContainer.innerHTML = paginationHTML;
}