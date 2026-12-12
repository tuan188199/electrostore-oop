/**
 * @file admin.js
 * @description Logic trang quản trị Admin Panel (admin.html):
 * thống kê Dashboard, quản lý sản phẩm (CRUD) và quản lý/cập nhật trạng thái đơn hàng.
 */

// API Base URL
const API_URL = 'http://localhost:8080/api';

// Current page and filters
let currentSection = 'dashboard';
let currentProductPage = 0;
let currentOrderPage = 0;
let productSearchTerm = '';
let categoryFilter = '';
let orderSearchTerm = '';
let statusFilter = '';
let dateFilter = '';
let startDate = null;
let endDate = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initProductModal();
    loadDashboardData();
    loadProducts();
    loadOrders();
    setupEventListeners();
});

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            if (section) {
                switchSection(section);
            }
        });
    });
}

function switchSection(section) {
    currentSection = section;
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
    });
    
    // Update content sections
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}-section`).classList.add('active');
    
    // Update header
    const titles = {
        dashboard: 'Dashboard',
        products: 'Quản lý sản phẩm',
        orders: 'Quản lý đơn hàng'
    };
    document.getElementById('page-title').textContent = titles[section] || section;
    
    // Show/hide add product button
    document.getElementById('add-product-btn').style.display = 
        section === 'products' ? 'inline-flex' : 'none';
    
    // Load data for section
    if (section === 'dashboard') {
        loadDashboardData();
    } else if (section === 'products') {
        loadProducts();
    } else if (section === 'orders') {
        loadOrders();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Add product button
    document.getElementById('add-product-btn').addEventListener('click', () => {
        openProductModal();
    });
    
    // Product search
    document.getElementById('product-search').addEventListener('input', (e) => {
        productSearchTerm = e.target.value;
        currentProductPage = 0;
        loadProducts();
    });
    
    // Category filter
    document.getElementById('category-filter').addEventListener('change', (e) => {
        categoryFilter = e.target.value;
        currentProductPage = 0;
        loadProducts();
    });
    
    // Order search
    document.getElementById('order-search').addEventListener('input', (e) => {
        orderSearchTerm = e.target.value;
        currentOrderPage = 0;
        loadOrders();
    });
    
    // Status filter
    document.getElementById('status-filter').addEventListener('change', (e) => {
        statusFilter = e.target.value;
        currentOrderPage = 0;
        loadOrders();
    });
    
    // Date filter
    document.getElementById('date-filter').addEventListener('change', (e) => {
        dateFilter = e.target.value;
        const dateRangeGroup = document.getElementById('date-range-group');
        
        if (dateFilter === 'custom') {
            dateRangeGroup.style.display = 'flex';
        } else {
            dateRangeGroup.style.display = 'none';
            currentOrderPage = 0;
            loadOrders();
        }
    });
    
    // Apply custom date range
    document.getElementById('apply-date-range').addEventListener('click', () => {
        startDate = document.getElementById('start-date').value;
        endDate = document.getElementById('end-date').value;
        
        if (startDate && endDate) {
            currentOrderPage = 0;
            loadOrders();
        } else {
            showNotification('Vui lòng chọn cả ngày bắt đầu và ngày kết thúc', 'error');
        }
    });
    
    // Product form submit
    document.getElementById('product-form').addEventListener('submit', handleProductSubmit);
}

/**
 * Tải dữ liệu tổng quan cho Dashboard (tổng sản phẩm, tổng đơn, tồn kho, doanh thu COMPLETED).
 * API: GET /api/products?size=1000, GET /api/orders, GET /api/orders/revenue/completed
 */
async function loadDashboardData() {
    try {
        console.log('Loading dashboard data...');
        // Load products for stats
        const productsRes = await fetch(`${API_URL}/products?size=1000`);
        const productsData = await productsRes.json();
        const products = productsData.content || [];
        console.log('Products loaded:', products.length);
        
        // Load orders from API
        const ordersRes = await fetch(`${API_URL}/orders?size=1000`);
        const ordersData = await ordersRes.json();
        console.log('Orders response:', ordersData);
        console.log('Orders content:', ordersData.content);
        console.log('Is array?', Array.isArray(ordersData.content));
        
        const orders = ordersData.content || ordersData || [];
        console.log('Orders loaded:', orders.length);
        console.log('Orders data:', orders);
        
        // Calculate stats
        const totalProducts = products.length;
        const totalOrders = orders.length;
        
        // Get revenue from completed orders via API
        let totalRevenue = 0;
        try {
            const revenueRes = await fetch(`${API_URL}/orders/revenue/completed`);
            totalRevenue = await revenueRes.json();
            console.log('Completed orders revenue:', totalRevenue);
        } catch (error) {
            console.error('Error fetching revenue:', error);
            // Fallback: calculate from all orders
            totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
        }
        
        const totalStock = products.reduce((sum, p) => sum + (p.stockQuantity || 0), 0);
        
        // Update stats display
        document.getElementById('total-products').textContent = totalProducts;
        document.getElementById('total-orders').textContent = totalOrders;
        document.getElementById('total-revenue').textContent = formatPrice(totalRevenue);
        document.getElementById('total-stock').textContent = totalStock;
        
        // Show recent orders
        displayRecentOrders(orders.slice(0, 10));
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Không thể tải dữ liệu dashboard', 'error');
    }
}

function displayRecentOrders(orders) {
    const tbody = document.getElementById('recent-orders');
    
    console.log('displayRecentOrders called with:', orders.length, 'orders');
    console.log('First order:', orders[0]);
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Không có đơn hàng nào</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => {
        const productName = order.product ? order.product.name : (order.productName || 'N/A');
        console.log('Order', order.id, 'product:', productName);
        return `
            <tr>
                <td>${order.id || 'N/A'}</td>
                <td>${escapeHtml(order.customerName || 'N/A')}</td>
                <td>${escapeHtml(productName)}</td>
                <td>${order.quantity || 0}</td>
                <td>${formatPrice(order.totalAmount || 0)}</td>
                <td>${formatDate(order.orderDate)}</td>
            </tr>
        `;
    }).join('');
    
    console.log('Recent orders displayed:', tbody.innerHTML.length, 'chars');
}

// Products Management
async function loadAdminCategories() {
    try {
        const response = await fetch(`${API_URL}/products/categories`);
        if (!response.ok) return;
        const categories = await response.json();
        updateCategoryFilter(categories);
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

/**
 * Tải danh sách sản phẩm phân trang và lọc theo từ khóa/danh mục cho bảng quản trị.
 * API: GET /api/products hoặc GET /api/products/search
 */
async function loadProducts() {
    const tbody = document.getElementById('products-table');
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Đang tải...</td></tr>';
    
    try {
        const searchTerm = productSearchTerm.trim();
        let url;
        if (searchTerm || categoryFilter) {
            const params = new URLSearchParams({
                page: currentProductPage,
                size: 10,
                sort: 'id,desc'
            });
            if (searchTerm) params.append('name', searchTerm);
            if (categoryFilter) params.append('category', categoryFilter);
            url = `${API_URL}/products/search?${params.toString()}`;
        } else {
            url = `${API_URL}/products?page=${currentProductPage}&size=10&sort=id,desc`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        const products = data.content || [];
        
        // Load all categories from API for dropdown
        await loadAdminCategories();
        
        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Không tìm thấy sản phẩm nào</td></tr>';
            displayProductsPagination({ totalPages: 0, number: 0 });
            return;
        }
        
        tbody.innerHTML = products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>
                    ${product.imageUrl ? 
                        `<img src="${product.imageUrl}" alt="${escapeHtml(product.name)}" class="product-image" onerror="this.parentElement.innerHTML='<div class=\\'product-image-placeholder\\'><svg width=\\'24\\' height=\\'24\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'2\\'><rect x=\\'3\\' y=\\'3\\' width=\\'18\\' height=\\'18\\' rx=\\'2\\' ry=\\'2\\'></rect><circle cx=\\'8.5\\' cy=\\'8.5\\' r=\\'1.5\\'></circle><polyline points=\\'21 15 16 10 5 21\\'></polyline></svg></div>'">` :
                        `<div class="product-image-placeholder">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                <polyline points="21 15 16 10 5 21"></polyline>
                            </svg>
                        </div>`
                    }
                </td>
                <td>${escapeHtml(product.name)}</td>
                <td>${escapeHtml(product.category || 'N/A')}</td>
                <td>${formatPrice(product.price)}</td>
                <td>${product.stockQuantity || 0}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-warning" onclick="editProduct(${product.id})">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id}, '${escapeHtml(product.name).replace(/'/g, "\\'")}')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        // Update pagination
        displayProductsPagination(data);
        
    } catch (error) {
        console.error('Error loading products:', error);
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Không thể tải danh sách sản phẩm</td></tr>';
        showNotification('Không thể tải danh sách sản phẩm', 'error');
    }
}

function updateCategoryFilter(categories) {
    const filter = document.getElementById('category-filter');
    const currentValue = filter.value;
    
    filter.innerHTML = '<option value="">Tất cả danh mục</option>' +
        categories.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
    
    filter.value = currentValue;
}

function displayProductsPagination(data) {
    const pagination = document.getElementById('products-pagination');
    const totalPages = data.totalPages || 1;
    const currentPage = data.number || 0;
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // Previous button
    html += `<button onclick="changePage(${currentPage - 1}, 'products')" ${currentPage === 0 ? 'disabled' : ''}>Trước</button>`;
    
    // Page numbers
    for (let i = 0; i < totalPages; i++) {
        if (i === 0 || i === totalPages - 1 || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `<button onclick="changePage(${i}, 'products')" ${i === currentPage ? 'class="active"' : ''}>${i + 1}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += '<span>...</span>';
        }
    }
    
    // Next button
    html += `<button onclick="changePage(${currentPage + 1}, 'products')" ${currentPage === totalPages - 1 ? 'disabled' : ''}>Sau</button>`;
    
    pagination.innerHTML = html;
}

function changePage(page, type) {
    if (type === 'products') {
        currentProductPage = page;
        loadProducts();
    } else if (type === 'orders') {
        currentOrderPage = page;
        loadOrders();
    }
}

// Product Modal
function initProductModal() {
    const modal = document.getElementById('product-modal');
    
    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeProductModal();
        }
    });
}

function openProductModal(product = null) {
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    const title = document.getElementById('modal-title');
    
    if (product) {
        // Edit mode
        title.textContent = 'Sửa sản phẩm';
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-category').value = product.category || '';
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-stock').value = product.stockQuantity;
        document.getElementById('product-description').value = product.description || '';
        document.getElementById('product-image').value = product.imageUrl || '';
    } else {
        // Add mode
        title.textContent = 'Thêm sản phẩm';
        form.reset();
        document.getElementById('product-id').value = '';
    }
    
    modal.classList.add('show');
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    modal.classList.remove('show');
}

/**
 * Xử lý submit form Thêm mới hoặc Cập nhật sản phẩm.
 * API: POST /api/products hoặc PUT /api/products/{id}
 * @param {SubmitEvent} e - Sự kiện submit form sản phẩm
 */
async function handleProductSubmit(e) {
    e.preventDefault();
    
    const productId = document.getElementById('product-id').value;
    const productData = {
        name: document.getElementById('product-name').value,
        category: document.getElementById('product-category').value,
        price: parseFloat(document.getElementById('product-price').value),
        stockQuantity: parseInt(document.getElementById('product-stock').value),
        description: document.getElementById('product-description').value,
        imageUrl: document.getElementById('product-image').value
    };
    
    try {
        let response;
        if (productId) {
            // Update existing product
            response = await fetch(`${API_URL}/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });
        } else {
            // Create new product
            response = await fetch(`${API_URL}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });
        }
        
        if (response.ok) {
            showNotification(productId ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm mới', 'success');
            closeProductModal();
            loadProducts();
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            throw new Error('Failed to save product');
        }
    } catch (error) {
        console.error('Error saving product:', error);
        showNotification('Không thể lưu sản phẩm', 'error');
    }
}

async function editProduct(productId) {
    try {
        const response = await fetch(`${API_URL}/products/${productId}`);
        const product = await response.json();
        openProductModal(product);
    } catch (error) {
        console.error('Error loading product:', error);
        showNotification('Không thể tải thông tin sản phẩm', 'error');
    }
}

async function deleteProduct(productId, productName) {
    if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${productName}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Đã xóa sản phẩm', 'success');
            loadProducts();
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            const errData = await response.json().catch(() => null);
            const msg = (errData && errData.message) ? errData.message : 'Không thể xóa sản phẩm';
            throw new Error(msg);
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification(error.message || 'Không thể xóa sản phẩm', 'error');
    }
}

/**
 * Tải toàn bộ đơn hàng và áp dụng bộ lọc từ khóa, trạng thái, khoảng ngày trên giao diện.
 * API: GET /api/orders
 */
async function loadOrders() {
    const tbody = document.getElementById('orders-table');
    tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Đang tải...</td></tr>';
    
    try {
        // Load from API
        const response = await fetch(`${API_URL}/orders`);
        const data = await response.json();
        
        let orders = data.content || data || [];
        
        // Apply search filter
        if (orderSearchTerm) {
            orders = orders.filter(order => 
                (order.customerName && order.customerName.toLowerCase().includes(orderSearchTerm.toLowerCase())) ||
                (order.customerEmail && order.customerEmail.toLowerCase().includes(orderSearchTerm.toLowerCase())) ||
                (order.customerPhone && order.customerPhone.includes(orderSearchTerm)) ||
                (order.id && order.id.toString().includes(orderSearchTerm))
            );
        }
        
        // Apply status filter
        if (statusFilter) {
            orders = orders.filter(order => order.orderStatus === statusFilter);
        }
        
        // Apply date filter
        orders = filterByDate(orders);
        
        const pageSize = 10;
        const totalPages = Math.max(1, Math.ceil(orders.length / pageSize));
        if (currentOrderPage >= totalPages) {
            currentOrderPage = totalPages - 1;
        }
        const pagedOrders = orders.slice(currentOrderPage * pageSize, (currentOrderPage + 1) * pageSize);
        
        if (pagedOrders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Không tìm thấy đơn hàng nào</td></tr>';
            displayOrdersPagination({ totalPages: 0, number: 0 });
            return;
        }
        
        tbody.innerHTML = pagedOrders.map(order => {
            const productName = order.product ? order.product.name : 'N/A';
            const statusText = getOrderStatusText(order.orderStatus || 'PENDING');
            const statusClass = getOrderStatusClass(order.orderStatus || 'PENDING');
            console.log('Rendering order', order.id, 'with product:', productName);
            return `
                <tr>
                    <td>${order.id || 'N/A'}</td>
                    <td>${escapeHtml(order.customerName || 'N/A')}</td>
                    <td>${escapeHtml(order.customerEmail || 'N/A')}</td>
                    <td>${escapeHtml(order.customerPhone || 'N/A')}</td>
                    <td>${escapeHtml(productName)}</td>
                    <td>${order.quantity || 0}</td>
                    <td>${formatPrice(order.totalAmount || 0)}</td>
                    <td>
                        <span class="order-status-badge ${statusClass}">
                            ${statusText}
                        </span>
                    </td>
                    <td>${formatDate(order.orderDate)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-warning" onclick="updateOrderStatus(${order.id}, '${order.orderStatus || 'PENDING'}')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                            </button>
                            <button class="btn btn-success" onclick="viewOrder(${order.id})">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            </button>
                            <button class="btn btn-danger" onclick="deleteOrder(${order.id})">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
        
        // Update pagination
        displayOrdersPagination({ totalPages, number: currentOrderPage });
        
    } catch (error) {
        console.error('Error loading orders:', error);
        tbody.innerHTML = '<tr><td colspan="10" class="empty-state">Không thể tải danh sách đơn hàng</td></tr>';
        showNotification('Không thể tải danh sách đơn hàng', 'error');
    }
}

function displayOrdersPagination(data) {
    const pagination = document.getElementById('orders-pagination');
    const totalPages = data.totalPages || 1;
    const currentPage = data.number || 0;
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    html += `<button onclick="changePage(${currentPage - 1}, 'orders')" ${currentPage === 0 ? 'disabled' : ''}>Trước</button>`;
    
    for (let i = 0; i < totalPages; i++) {
        if (i === 0 || i === totalPages - 1 || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `<button onclick="changePage(${i}, 'orders')" ${i === currentPage ? 'class="active"' : ''}>${i + 1}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += '<span>...</span>';
        }
    }
    
    html += `<button onclick="changePage(${currentPage + 1}, 'orders')" ${currentPage === totalPages - 1 ? 'disabled' : ''}>Sau</button>`;
    
    pagination.innerHTML = html;
}

async function viewOrder(orderId) {
    try {
        // Load from API
        const response = await fetch(`${API_URL}/orders/${orderId}`);
        if (!response.ok) {
            throw new Error('Order not found');
        }
        const order = await response.json();
        showOrderDetail(order);
    } catch (error) {
        console.error('Error loading order:', error);
        showNotification('Không thể tải thông tin đơn hàng', 'error');
    }
}

function showOrderDetail(order) {
    const modal = document.getElementById('order-modal');
    const detailContainer = document.getElementById('order-detail');
    
    // Parse order from backend API
    let items = [];
    if (order.product) {
        // Single product order from backend
        items = [{
            productName: order.product.name,
            quantity: order.quantity || 1,
            price: order.unitPrice || 0
        }];
    } else if (order.items && Array.isArray(order.items)) {
        // Legacy: Multiple items
        items = order.items;
    } else if (order.productName) {
        // Fallback
        items = [{
            productName: order.productName,
            quantity: order.quantity,
            price: order.totalAmount / order.quantity
        }];
    }
    
    detailContainer.innerHTML = `
        <div class="order-detail-grid">
            <div class="order-detail-section">
                <h4>Thông tin đơn hàng</h4>
                <div class="order-info-grid">
                    <div class="order-info-item">
                        <label>Mã đơn hàng:</label>
                        <strong>${order.id || 'N/A'}</strong>
                    </div>
                    <div class="order-info-item">
                        <label>Ngày đặt:</label>
                        <strong>${formatDate(order.orderDate)}</strong>
                    </div>
                    <div class="order-info-item">
                        <label>Tổng tiền:</label>
                        <strong style="color: var(--primary-color);">${formatPrice(order.totalAmount || 0)}</strong>
                    </div>
                </div>
            </div>
            
            <div class="order-detail-section">
                <h4>Thông tin khách hàng</h4>
                <div class="order-info-grid">
                    <div class="order-info-item">
                        <label>Họ tên:</label>
                        <strong>${escapeHtml(order.customerName || 'N/A')}</strong>
                    </div>
                    <div class="order-info-item">
                        <label>Email:</label>
                        <strong>${escapeHtml(order.customerEmail || 'N/A')}</strong>
                    </div>
                    <div class="order-info-item">
                        <label>Điện thoại:</label>
                        <strong>${escapeHtml(order.customerPhone || 'N/A')}</strong>
                    </div>
                    <div class="order-info-item" style="grid-column: 1 / -1;">
                        <label>Địa chỉ:</label>
                        <strong>${escapeHtml(order.customerAddress || 'N/A')}</strong>
                    </div>
                </div>
            </div>
            
            <div class="order-detail-section">
                <h4>Sản phẩm</h4>
                <div class="order-products">
                    ${items.map(item => `
                        <div class="order-product-item">
                            <div>
                                <strong>${escapeHtml(item.productName || 'N/A')}</strong>
                                <div style="color: var(--text-light); font-size: 0.9rem;">
                                    Số lượng: ${item.quantity} × ${formatPrice(item.price || 0)}
                                </div>
                            </div>
                            <div style="font-weight: 600; color: var(--primary-color);">
                                ${formatPrice((item.quantity || 0) * (item.price || 0))}
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="order-total">
                    Tổng cộng: ${formatPrice(order.totalAmount || 0)}
                </div>
            </div>
            
            ${order.note ? `
                <div class="order-detail-section">
                    <h4>Ghi chú</h4>
                    <div class="order-info-item">
                        <p>${escapeHtml(order.note)}</p>
                    </div>
                </div>
            ` : ''}
        </div>
    `;
    
    modal.classList.add('show');
}

function closeOrderModal() {
    const modal = document.getElementById('order-modal');
    modal.classList.remove('show');
}

async function deleteOrder(orderId) {
    console.log('deleteOrder called with ID:', orderId);
    
    if (!confirm('Bạn có chắc muốn xóa đơn hàng này?')) {
        console.log('User cancelled delete');
        return;
    }
    
    try {
        console.log('Sending DELETE request to:', `${API_URL}/orders/${orderId}`);
        
        // Delete from API
        const response = await fetch(`${API_URL}/orders/${orderId}`, {
            method: 'DELETE'
        });
        
        console.log('DELETE response status:', response.status);
        console.log('DELETE response ok:', response.ok);
        
        if (response.ok) {
            console.log('Order deleted successfully');
            showNotification('Đã xóa đơn hàng', 'success');
            loadOrders();
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            const errorText = await response.text();
            console.error('Delete failed with status:', response.status, 'body:', errorText);
            throw new Error('Failed to delete order');
        }
    } catch (error) {
        console.error('Error deleting order:', error);
        showNotification('Không thể xóa đơn hàng', 'error');
    }
}

// Utility Functions
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    return new Intl.DateTimeFormat('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Helper function để lấy tên trạng thái tiếng Việt
function getOrderStatusText(status) {
    const statusMap = {
        'PENDING': 'Chờ xử lý',
        'PROCESSING': 'Đang xử lý',
        'SHIPPED': 'Đã gửi hàng',
        'DELIVERED': 'Đã giao hàng',
        'COMPLETED': 'Hoàn thành',
        'CANCELLED': 'Đã hủy'
    };
    return statusMap[status] || status;
}

// Helper function để lấy class cho status badge
function getOrderStatusClass(status) {
    const classMap = {
        'PENDING': 'status-pending',
        'PROCESSING': 'status-processing',
        'SHIPPED': 'status-shipped',
        'DELIVERED': 'status-delivered',
        'COMPLETED': 'status-completed',
        'CANCELLED': 'status-cancelled'
    };
    return classMap[status] || 'status-pending';
}

// Helper function để lọc theo thời gian
function filterByDate(orders) {
    if (!dateFilter) return orders;
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return orders.filter(order => {
        const orderDate = new Date(order.orderDate);
        
        switch(dateFilter) {
            case 'today':
                return orderDate >= today;
                
            case 'yesterday':
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                return orderDate >= yesterday && orderDate < today;
                
            case 'week':
                const weekAgo = new Date(today);
                weekAgo.setDate(weekAgo.getDate() - 7);
                return orderDate >= weekAgo;
                
            case 'month':
                const monthAgo = new Date(today);
                monthAgo.setDate(monthAgo.getDate() - 30);
                return orderDate >= monthAgo;
                
            case 'custom':
                if (startDate && endDate) {
                    const start = new Date(startDate);
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999); // Include full end date
                    return orderDate >= start && orderDate <= end;
                }
                return true;
                
            default:
                return true;
        }
    });
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Function to update order status
async function updateOrderStatus(orderId, currentStatus) {
    // Create modal HTML
    const modal = document.createElement('div');
    modal.className = 'status-modal';
    modal.innerHTML = `
        <div class="status-modal-content">
            <h3>Cập nhật trạng thái đơn hàng #${orderId}</h3>
            <p>Trạng thái hiện tại: <strong>${getOrderStatusText(currentStatus)}</strong></p>
            <label for="newStatus">Chọn trạng thái mới:</label>
            <select id="newStatus" class="status-select">
                <option value="PENDING" ${currentStatus === 'PENDING' ? 'selected' : ''}>Chờ xử lý</option>
                <option value="PROCESSING" ${currentStatus === 'PROCESSING' ? 'selected' : ''}>Đang xử lý</option>
                <option value="SHIPPED" ${currentStatus === 'SHIPPED' ? 'selected' : ''}>Đã gửi hàng</option>
                <option value="DELIVERED" ${currentStatus === 'DELIVERED' ? 'selected' : ''}>Đã giao hàng</option>
                <option value="COMPLETED" ${currentStatus === 'COMPLETED' ? 'selected' : ''}>Hoàn thành</option>
                <option value="CANCELLED" ${currentStatus === 'CANCELLED' ? 'selected' : ''}>Đã hủy</option>
            </select>
            <div class="modal-buttons">
                <button class="btn btn-primary" onclick="confirmUpdateStatus(${orderId})">Cập nhật</button>
                <button class="btn btn-secondary" onclick="closeStatusModal()">Hủy</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add modal styles
    if (!document.getElementById('status-modal-styles')) {
        const modalStyles = document.createElement('style');
        modalStyles.id = 'status-modal-styles';
        modalStyles.textContent = `
            .status-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
            }
            
            .status-modal-content {
                background: white;
                padding: 2rem;
                border-radius: 12px;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
                max-width: 500px;
                width: 90%;
            }
            
            .status-modal-content h3 {
                margin-top: 0;
                color: #1f2937;
                font-size: 1.5rem;
            }
            
            .status-modal-content p {
                color: #6b7280;
                margin: 1rem 0;
            }
            
            .status-modal-content label {
                display: block;
                margin-bottom: 0.5rem;
                color: #374151;
                font-weight: 500;
            }
            
            .status-select {
                width: 100%;
                padding: 0.75rem;
                border: 1px solid #d1d5db;
                border-radius: 8px;
                font-size: 1rem;
                margin-bottom: 1.5rem;
            }
            
            .modal-buttons {
                display: flex;
                gap: 1rem;
                justify-content: flex-end;
            }
            
            .btn-secondary {
                background: #6b7280;
            }
            
            .btn-secondary:hover {
                background: #4b5563;
            }
        `;
        document.head.appendChild(modalStyles);
    }
}

function closeStatusModal() {
    const modal = document.querySelector('.status-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Gửi yêu cầu cập nhật trạng thái đơn hàng lên Backend (tự động hoàn kho nếu chọn CANCELLED).
 * API: PUT /api/orders/{orderId}/status
 * @param {number} orderId - Mã đơn hàng cần cập nhật
 */
async function confirmUpdateStatus(orderId) {
    const newStatus = document.getElementById('newStatus').value;
    
    console.log('Updating order', orderId, 'to status:', newStatus);
    
    try {
        const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        console.log('Update status response:', response.status);
        
        if (response.ok) {
            showNotification('Cập nhật trạng thái thành công!', 'success');
            closeStatusModal();
            loadOrders(); // Reload orders to show updated status
            loadProducts(); // Refresh product stock in case order was cancelled
        } else {
            const errData = await response.json().catch(() => null);
            const msg = (errData && errData.message) ? errData.message : 'Không thể cập nhật trạng thái';
            console.error('Update failed:', msg);
            showNotification('Lỗi: ' + msg, 'error');
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        showNotification('Có lỗi xảy ra khi cập nhật trạng thái', 'error');
    }
}
