/**
 * @file tracking.js
 * @description Logic trang tra cứu đơn hàng (tracking.html).
 * Hỗ trợ tìm kiếm đơn hàng theo Email hoặc Số điện thoại và xem chi tiết đơn hàng qua REST API.
 */

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupTabSwitching();
    setupEnterKeySearch();
});

// Tab Switching
function setupTabSwitching() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active tab
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show/hide search inputs
            const tab = btn.dataset.tab;
            document.getElementById('email-search').style.display = tab === 'email' ? 'flex' : 'none';
            document.getElementById('phone-search').style.display = tab === 'phone' ? 'flex' : 'none';
            
            // Clear previous results
            hideAllStates();
        });
    });
}

// Enter key search
function setupEnterKeySearch() {
    document.getElementById('search-email').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchByEmail();
    });
    
    document.getElementById('search-phone').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchByPhone();
    });
}

// Search by Email
function searchByEmail() {
    const email = document.getElementById('search-email').value.trim();
    
    if (!email) {
        alert('Vui lòng nhập địa chỉ email');
        return;
    }
    
    if (!isValidEmail(email)) {
        alert('Địa chỉ email không hợp lệ');
        return;
    }
    
    searchOrders({ email });
}

// Search by Phone
function searchByPhone() {
    const phone = document.getElementById('search-phone').value.trim();
    
    if (!phone) {
        alert('Vui lòng nhập số điện thoại');
        return;
    }
    
    searchOrders({ phone });
}

/**
 * Gọi API Backend tìm kiếm danh sách đơn hàng theo email hoặc số điện thoại.
 * API: GET /api/orders/email/{email} hoặc GET /api/orders/phone/{phone}
 * @param {{email?: string, phone?: string}} criteria - Tiêu chí tra cứu
 */
async function searchOrders(criteria) {
    showLoading();
    
    try {
        let orders = [];
        
        // Call backend API
        if (criteria.email) {
            const response = await fetch(`http://localhost:8080/api/orders/email/${encodeURIComponent(criteria.email)}`);
            if (response.ok) {
                orders = await response.json();
            } else {
                throw new Error('API request failed');
            }
        } else if (criteria.phone) {
            const response = await fetch(`http://localhost:8080/api/orders/phone/${encodeURIComponent(criteria.phone)}`);
            if (response.ok) {
                orders = await response.json();
            } else {
                throw new Error('API request failed');
            }
        }
        
        // Sort by date (newest first)
        orders.sort((a, b) => {
            const dateA = new Date(a.orderDate || 0);
            const dateB = new Date(b.orderDate || 0);
            return dateB - dateA;
        });
        
        if (orders.length === 0) {
            showNoResults();
        } else {
            showResults(orders);
        }
    } catch (error) {
        console.error('Error searching orders:', error);
        alert('Không thể kết nối đến server. Vui lòng thử lại sau.');
        showNoResults();
    }
}

// Show/Hide States
function hideAllStates() {
    document.getElementById('loading-state').style.display = 'none';
    document.getElementById('no-results').style.display = 'none';
    document.getElementById('results-section').style.display = 'none';
}

function showLoading() {
    hideAllStates();
    document.getElementById('loading-state').style.display = 'block';
}

function showNoResults() {
    hideAllStates();
    document.getElementById('no-results').style.display = 'block';
}

function showResults(orders) {
    hideAllStates();
    document.getElementById('results-section').style.display = 'block';
    
    // Update order count
    const count = orders.length;
    document.getElementById('order-count').textContent = `${count} đơn hàng`;
    
    // Display orders
    const ordersList = document.getElementById('orders-list');
    ordersList.innerHTML = orders.map(order => createOrderCard(order)).join('');
}

// Create Order Card HTML
function createOrderCard(order) {
    const orderDate = formatDate(order.orderDate);
    const totalAmount = formatCurrency(order.totalAmount || 0);
    const itemCount = order.quantity || 1;
    const statusText = getOrderStatusText(order.orderStatus);
    const statusClass = getOrderStatusClass(order.orderStatus);
    
    return `
        <div class="order-card" onclick="viewOrderDetail(${order.id})">
            <div class="order-card-header">
                <div class="order-header-left">
                    <div class="order-id">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                        </svg>
                        Đơn hàng #${order.id}
                    </div>
                    <div class="order-status-badge ${statusClass}">
                        ${statusText}
                    </div>
                </div>
                <div class="order-date">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    ${orderDate}
                </div>
            </div>
            <div class="order-card-body">
                <div class="order-info-item">
                    <span class="order-info-label">Khách hàng</span>
                    <span class="order-info-value">${escapeHtml(order.customerName || 'N/A')}</span>
                </div>
                <div class="order-info-item">
                    <span class="order-info-label">Email</span>
                    <span class="order-info-value">${escapeHtml(order.customerEmail || 'N/A')}</span>
                </div>
                <div class="order-info-item">
                    <span class="order-info-label">Số điện thoại</span>
                    <span class="order-info-value">${escapeHtml(order.customerPhone || 'N/A')}</span>
                </div>
                <div class="order-info-item">
                    <span class="order-info-label">Số sản phẩm</span>
                    <span class="order-info-value">${itemCount} sản phẩm</span>
                </div>
            </div>
            <div class="order-card-footer">
                <div class="order-total">
                    <span class="order-total-label">Tổng tiền:</span>
                    ${totalAmount}
                </div>
                <button class="view-detail-btn" onclick="event.stopPropagation(); viewOrderDetail(${order.id})">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    Xem chi tiết
                </button>
            </div>
        </div>
    `;
}

/**
 * Gọi API lấy thông tin chi tiết của một đơn hàng theo ID và hiển thị Modal.
 * API: GET /api/orders/{orderId}
 * @param {number} orderId - Mã đơn hàng cần xem chi tiết
 */
async function viewOrderDetail(orderId) {
    try {
        const response = await fetch(`http://localhost:8080/api/orders/${orderId}`);
        if (response.ok) {
            const order = await response.json();
            showOrderDetailModal(order);
        } else {
            alert('Không tìm thấy đơn hàng');
        }
    } catch (error) {
        console.error('Error fetching order from API:', error);
        alert('Không thể kết nối đến server. Vui lòng thử lại sau.');
    }
}

// Show Order Detail Modal
function showOrderDetailModal(order) {
    const modal = document.getElementById('order-detail-modal');
    const content = document.getElementById('order-detail-content');
    
    // Parse items - backend returns single product per order
    let items = [];
    if (order.product) {
        // Single product from backend
        items = [{
            productName: order.product.name,
            quantity: order.quantity || 1,
            price: order.unitPrice || 0
        }];
    } else if (order.items && Array.isArray(order.items)) {
        // Legacy: Multiple items (from localStorage)
        items = order.items;
    } else if (order.productName) {
        // Fallback
        items = [{
            productName: order.productName,
            quantity: order.quantity || 1,
            price: order.totalAmount / (order.quantity || 1)
        }];
    }
    
    content.innerHTML = `
        <div class="order-detail-section">
            <h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                Thông tin đơn hàng
            </h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>Mã đơn hàng:</label>
                    <strong>#${order.id}</strong>
                </div>
                <div class="detail-item">
                    <label>Ngày đặt:</label>
                    <strong>${formatDate(order.orderDate)}</strong>
                </div>
                <div class="detail-item">
                    <label>Trạng thái:</label>
                    <strong>${getOrderStatusText(order.orderStatus)}</strong>
                </div>
            </div>
        </div>
        
        <div class="order-detail-section">
            <h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
                Thông tin khách hàng
            </h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>Họ tên:</label>
                    <strong>${escapeHtml(order.customerName || 'N/A')}</strong>
                </div>
                <div class="detail-item">
                    <label>Email:</label>
                    <strong>${escapeHtml(order.customerEmail || 'N/A')}</strong>
                </div>
                <div class="detail-item">
                    <label>Điện thoại:</label>
                    <strong>${escapeHtml(order.customerPhone || 'N/A')}</strong>
                </div>
                <div class="detail-item" style="grid-column: 1 / -1;">
                    <label>Địa chỉ:</label>
                    <strong>${escapeHtml(order.customerAddress || 'N/A')}</strong>
                </div>
            </div>
        </div>
        
        <div class="order-detail-section">
            <h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                Sản phẩm
            </h3>
            <div class="order-items-list">
                ${items.map(item => `
                    <div class="order-item-card">
                        <div class="order-item-info">
                            <h4>${escapeHtml(item.productName || 'N/A')}</h4>
                            <p>Số lượng: ${item.quantity} × ${formatCurrency(item.price || 0)}</p>
                        </div>
                        <div class="order-item-price">
                            <div class="price">${formatCurrency((item.quantity || 0) * (item.price || 0))}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="order-total-section">
                <div class="order-total-row">
                    <span>Tạm tính:</span>
                    <span>${formatCurrency(order.totalAmount || 0)}</span>
                </div>
                <div class="order-total-row">
                    <span>Phí vận chuyển:</span>
                    <span>Miễn phí</span>
                </div>
                <div class="order-total-row final">
                    <span>Tổng cộng:</span>
                    <span>${formatCurrency(order.totalAmount || 0)}</span>
                </div>
            </div>
        </div>
        
        ${order.note ? `
            <div class="order-detail-section">
                <h3>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                    Ghi chú
                </h3>
                <div class="detail-item">
                    <p>${escapeHtml(order.note)}</p>
                </div>
            </div>
        ` : ''}
    `;
    
    modal.classList.add('show');
}

// Close Order Modal
function closeOrderModal() {
    const modal = document.getElementById('order-detail-modal');
    modal.classList.remove('show');
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modal = document.getElementById('order-detail-modal');
    if (e.target === modal) {
        closeOrderModal();
    }
});

// Utility Functions
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount);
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

function getOrderStatusText(status) {
    const statusMap = {
        'PENDING': '⏳ Chờ xử lý',
        'PROCESSING': '⚙️ Đang xử lý',
        'SHIPPED': '🚚 Đang giao hàng',
        'DELIVERED': '✅ Đã giao hàng',
        'COMPLETED': '🎉 Hoàn thành',
        'CANCELLED': '❌ Đã hủy'
    };
    return statusMap[status] || '⏳ Chờ xử lý';
}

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
