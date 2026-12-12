/**
 * @file cart.js
 * @description Quản lý giỏ hàng trên localStorage và xử lý thanh toán (cart.html).
 * Gửi yêu cầu tạo đơn hàng song song tới REST API POST /api/orders.
 */

// Cart Management with LocalStorage
const CART_STORAGE_KEY = 'electrostore_cart';
const API_BASE_URL = 'http://localhost:8080/api';

// Get cart from localStorage
function getCart() {
    const cartData = localStorage.getItem(CART_STORAGE_KEY);
    return cartData ? JSON.parse(cartData) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

/**
 * Thêm sản phẩm vào giỏ hàng (giới hạn số lượng tối đa theo tồn kho).
 * @param {Object} product - Thông tin sản phẩm
 * @param {number} [quantity=1] - Số lượng cần thêm
 * @returns {Array<Object>} danh sách giỏ hàng sau khi cập nhật
 */
function addToCart(product, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += quantity;
        if (existingItem.quantity > product.stockQuantity) {
            existingItem.quantity = product.stockQuantity;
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

// Update quantity in cart
function updateCartQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);

    if (item) {
        if (quantity <= 0) {
            return removeFromCart(productId);
        }
        item.quantity = Math.min(quantity, item.stockQuantity);
        saveCart(cart);
    }

    return cart;
}

// Remove product from cart
function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    return cart;
}

// Clear cart
function clearCart() {
    localStorage.removeItem(CART_STORAGE_KEY);
    return [];
}

// Get cart total
function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Get cart count
function getCartCount() {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount);
}

// DOM Elements - will be initialized in initCart()
let cartItemsContainer, emptyCartDiv, cartContentDiv, subtotalSpan, shippingSpan, totalSpan;
let cartCountHeader, clearCartBtn, checkoutBtn, checkoutModal, checkoutForm, cancelCheckoutBtn;
let successModal, continueShoppingBtn;

// Initialize cart page
function initCart() {
    try {
        // Get DOM elements after DOM is ready
        cartItemsContainer = document.getElementById('cart-items');
        emptyCartDiv = document.getElementById('empty-cart');
        cartContentDiv = document.getElementById('cart-content');
        subtotalSpan = document.getElementById('subtotal');
        shippingSpan = document.getElementById('shipping');
        totalSpan = document.getElementById('total');
        cartCountHeader = document.getElementById('cart-count-header');
        clearCartBtn = document.getElementById('clear-cart-btn');
        checkoutBtn = document.getElementById('checkout-btn');
        checkoutModal = document.getElementById('checkout-modal');
        checkoutForm = document.getElementById('checkout-form');
        cancelCheckoutBtn = document.getElementById('cancel-checkout');
        successModal = document.getElementById('success-modal');
        continueShoppingBtn = document.getElementById('continue-shopping-btn');

        // Check if required elements exist
        if (!cartItemsContainer || !emptyCartDiv || !cartContentDiv) {
            console.error('Required DOM elements not found');
            return;
        }
        
        displayCart();
        setupEventListeners();
    } catch (error) {
        console.error('Error initializing cart:', error);
    }
}

// Display cart items
function displayCart() {
    const cart = getCart();
    const cartCount = getCartCount();
    
    cartCountHeader.textContent = cartCount;

    if (cart.length === 0) {
        emptyCartDiv.style.display = 'block';
        cartContentDiv.style.display = 'none';
        return;
    }

    emptyCartDiv.style.display = 'none';
    cartContentDiv.style.display = 'grid';

    cartItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const row = createCartItemRow(item);
        cartItemsContainer.appendChild(row);
    });

    updateCartSummary();
}

// Create cart item row
function createCartItemRow(item) {
    const row = document.createElement('tr');
    row.dataset.productId = item.id;

    const itemTotal = item.price * item.quantity;

    row.innerHTML = `
        <td data-label="Sản phẩm">
            <div class="cart-product-info">
                <div class="cart-product-image">
                    ${item.imageUrl ? 
                        `<img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name)}" onerror="this.parentElement.innerHTML='📱'">` : 
                        '📱'
                    }
                </div>
                <div class="cart-product-details">
                    <h4>${escapeHtml(item.name)}</h4>
                    <span class="category">${escapeHtml(item.category || 'Không phân loại')}</span>
                </div>
            </div>
        </td>
        <td data-label="Đơn giá">
            <span class="cart-price">${formatCurrency(item.price)}</span>
        </td>
        <td data-label="Số lượng">
            <div class="cart-quantity">
                <button class="qty-decrease" data-id="${item.id}">-</button>
                <input
                       class="qty-input" 
                       data-id="${item.id}" 
                       value="${item.quantity}" 
                       min="1" 
                       max="${item.stockQuantity}">
                <button class="qty-increase" data-id="${item.id}">+</button>
            </div>
        </td>
        <td data-label="Tổng">
            <span class="cart-total">${formatCurrency(itemTotal)}</span>
        </td>
        <td data-label="Thao tác">
            <button class="btn-remove" data-id="${item.id}" title="Xóa sản phẩm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            </button>
        </td>
    `;

    // Add event listeners
    const decreaseBtn = row.querySelector('.qty-decrease');
    const increaseBtn = row.querySelector('.qty-increase');
    const qtyInput = row.querySelector('.qty-input');
    const removeBtn = row.querySelector('.btn-remove');

    decreaseBtn.addEventListener('click', () => {
        if (item.quantity === 1) {
            if (confirm('Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?')) {
                removeFromCart(item.id);
                displayCart();
            }
        } else {
            const newQty = item.quantity - 1;
            updateCartQuantity(item.id, newQty);
            displayCart();
        }
    });

    increaseBtn.addEventListener('click', () => {
        const newQty = Math.min(item.stockQuantity, item.quantity + 1);
        updateCartQuantity(item.id, newQty);
        displayCart();
    });

    qtyInput.addEventListener('change', (e) => {
        const newQty = parseInt(e.target.value) || 1;
        updateCartQuantity(item.id, newQty);
        displayCart();
    });

    removeBtn.addEventListener('click', () => {
        if (confirm('Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?')) {
            removeFromCart(item.id);
            displayCart();
        }
    });

    return row;
}

// Update cart summary
function updateCartSummary() {
    try {
        const subtotal = getCartTotal();
        const shipping = 0; // Free shipping, matches backend order totalAmount calculation
        const total = subtotal + shipping;

        if (subtotalSpan) subtotalSpan.textContent = formatCurrency(subtotal);
        if (shippingSpan) shippingSpan.textContent = subtotal > 0 ? 'Miễn phí' : formatCurrency(0);
        if (totalSpan) totalSpan.textContent = formatCurrency(total);
    } catch (error) {
        console.error('Error updating cart summary:', error);
    }
}

// Setup event listeners
function setupEventListeners() {
    try {
        const clearCartBtn = document.getElementById('clear-cart-btn');
        const checkoutBtn = document.getElementById('checkout-btn');
        const cancelCheckoutBtn = document.getElementById('cancel-checkout');
        const checkoutForm = document.getElementById('checkout-form');
        const continueShoppingBtn = document.getElementById('continue-shopping-btn');
        const checkoutModal = document.getElementById('checkout-modal');
        const successModal = document.getElementById('success-modal');
        
        // Clear cart
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', () => {
                if (confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
                    clearCart();
                    displayCart();
                }
            });
        }

        // Checkout
        if (checkoutBtn && checkoutModal) {
            checkoutBtn.addEventListener('click', () => {
                checkoutModal.style.display = 'block';
            });
        }

        // Close checkout modal
        if (cancelCheckoutBtn && checkoutModal) {
            cancelCheckoutBtn.addEventListener('click', () => {
                checkoutModal.style.display = 'none';
            });
        }

        // Handle both old .close and new .close-btn
        if (checkoutModal) {
            const checkoutCloseBtn = checkoutModal.querySelector('.close-btn') || checkoutModal.querySelector('.close');
            if (checkoutCloseBtn) {
                checkoutCloseBtn.addEventListener('click', () => {
                    checkoutModal.style.display = 'none';
                });
            }
        }

        // Submit checkout form
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', handleCheckout);
        }

        // Continue shopping
        if (continueShoppingBtn) {
            continueShoppingBtn.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }

        // Close modals on outside click
        window.addEventListener('click', (e) => {
            if (e.target === checkoutModal) {
                checkoutModal.style.display = 'none';
            }
            if (e.target === successModal) {
                successModal.style.display = 'none';
                window.location.href = 'index.html';
            }
        });
    } catch (error) {
        console.error('Error setting up event listeners:', error);
    }
}

/**
 * Xử lý sự kiện submit form thanh toán: tạo yêu cầu đặt hàng cho từng mặt hàng trong giỏ
 * và gọi song song API POST /api/orders qua Promise.all.
 * @param {SubmitEvent} e - Sự kiện submit của form thanh toán
 */
async function handleCheckout(e) {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
        const customerName = document.getElementById('customer-name').value.trim();
        const customerEmail = document.getElementById('customer-email').value.trim();
        const customerPhone = document.getElementById('customer-phone').value.trim();
        const customerAddress = document.getElementById('customer-address').value.trim();
        const checkoutModal = document.getElementById('checkout-modal');
        const checkoutForm = document.getElementById('checkout-form');

        const cart = getCart();
        if (cart.length === 0) {
            alert('Giỏ hàng đang trống!');
            return;
        }
        const subtotal = getCartTotal();
        const shipping = 0;
        const total = subtotal + shipping;

        // Try to create orders on backend - one order per cart item
        let createdOrders = [];
        try {
            const ordersToCreate = cart.map(item => {
                const itemTotal = item.price * item.quantity;
                return {
                    customerName: customerName,
                    customerEmail: customerEmail || null,
                    customerPhone: customerPhone || null,
                    customerAddress: customerAddress || null,
                    productId: item.id,
                    quantity: item.quantity,
                    unitPrice: item.price,
                    totalAmount: itemTotal
                };
            });

            // Send requests sequentially or concurrently; handle errors clearly
            const responses = await Promise.all(ordersToCreate.map(orderData =>
                fetch(`${API_BASE_URL}/orders`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(orderData)
                }).then(async res => {
                    if (!res.ok) {
                        const err = await res.json().catch(() => ({ message: 'Server error' }));
                        throw new Error(err.message || 'Failed to create order');
                    }
                    return res.json();
                })
            ));

            createdOrders = responses || [];
        } catch (error) {
            console.error('Error creating order(s) on backend:', error);
            alert('Lỗi đặt hàng: ' + (error.message || 'Không thể tạo đơn hàng trên server.'));
            return; // Stop if backend fails
        }

        // Clear cart after successful order creation
        clearCart();

        // Close checkout modal
        if (checkoutModal) {
            checkoutModal.style.display = 'none';
        }
        if (checkoutForm) {
            checkoutForm.reset();
        }
        
        // Refresh display and show success modal
        displayCart();
        displayOrderSuccess({
            items: cart,
            shipping: shipping,
            total: total,
            orderIds: createdOrders.map(o => o.id)
        });
    } catch (error) {
        console.error('Error handling checkout:', error);
        alert('Có lỗi xảy ra khi xử lý đơn hàng. Vui lòng thử lại.');
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
}

// Save order to localStorage
function saveOrder(order) {
    const orders = getOrders();
    orders.push(order);
    localStorage.setItem('electrostore_orders', JSON.stringify(orders));
}

// Get orders from localStorage
function getOrders() {
    const ordersData = localStorage.getItem('electrostore_orders');
    return ordersData ? JSON.parse(ordersData) : [];
}

// Display order success
function displayOrderSuccess(order) {
    try {
        const orderSummary = document.getElementById('order-summary');
        const successModal = document.getElementById('success-modal');
        
        if (!orderSummary) {
            console.error('Order summary element not found');
            return;
        }
        
        if (!successModal) {
            console.error('Success modal element not found');
            return;
        }
        
        let itemsHtml = '<h4>Chi tiết đơn hàng:</h4>';
        if (order.orderIds && order.orderIds.length > 0) {
            itemsHtml += `<div class="order-item"><span>Mã đơn hàng:</span><span>${order.orderIds.map(id => `#${id}`).join(', ')}</span></div>`;
        }
        order.items.forEach(item => {
            itemsHtml += `
                <div class="order-item">
                    <span>${escapeHtml(item.name)} x ${item.quantity}</span>
                    <span>${formatCurrency(item.price * item.quantity)}</span>
                </div>
            `;
        });
        
        itemsHtml += `
            <div class="order-item">
                <span>Phí vận chuyển:</span>
                <span>${order.shipping === 0 ? 'Miễn phí' : formatCurrency(order.shipping)}</span>
            </div>
            <div class="order-item">
                <span>Tổng cộng:</span>
                <span>${formatCurrency(order.total)}</span>
            </div>
        `;

        orderSummary.innerHTML = itemsHtml;
        successModal.style.display = 'block';
    } catch (error) {
        console.error('Error displaying order success:', error);
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initCart);
