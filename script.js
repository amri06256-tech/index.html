// Product Data
const products = [
    {
        id: 1,
        name: 'Smartphone Premium',
        category: 'elektronik',
        price: 4999000,
        description: 'Smartphone terbaru dengan teknologi terdepan',
        rating: 5,
        icon: '📱'
    },
    {
        id: 2,
        name: 'Laptop Gaming',
        category: 'elektronik',
        price: 12999000,
        description: 'Laptop gaming dengan performa maksimal',
        rating: 5,
        icon: '💻'
    },
    {
        id: 3,
        name: 'Headphones Wireless',
        category: 'elektronik',
        price: 1299000,
        description: 'Headphones dengan kualitas audio terbaik',
        rating: 4,
        icon: '🎧'
    },
    {
        id: 4,
        name: 'T-Shirt Premium',
        category: 'fashion',
        price: 199000,
        description: 'T-shirt berkualitas tinggi dan nyaman',
        rating: 4,
        icon: '👕'
    },
    {
        id: 5,
        name: 'Jeans Original',
        category: 'fashion',
        price: 349000,
        description: 'Jeans berkualitas dengan desain trendy',
        rating: 5,
        icon: '👖'
    },
    {
        id: 6,
        name: 'Sepatu Sneakers',
        category: 'fashion',
        price: 599000,
        description: 'Sepatu sneakers stylish dan nyaman',
        rating: 4,
        icon: '👟'
    },
    {
        id: 7,
        name: 'Cokelat Premium',
        category: 'makanan',
        price: 79000,
        description: 'Cokelat import dengan rasa lezat',
        rating: 5,
        icon: '🍫'
    },
    {
        id: 8,
        name: 'Kopi Specialty',
        category: 'makanan',
        price: 159000,
        description: 'Kopi premium dari berbagai belahan dunia',
        rating: 5,
        icon: '☕'
    },
    {
        id: 9,
        name: 'Snack Organik',
        category: 'makanan',
        price: 49000,
        description: 'Snack sehat dari bahan organik pilihan',
        rating: 4,
        icon: '🥜'
    }
];

// Shopping Cart
let cart = [];
let currentFilter = 'semua';

// DOM Elements
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCartBtn = document.getElementById('closeCart');
const cartCount = document.getElementById('cartCount');
const productsGrid = document.getElementById('productsGrid');
const filterButtons = document.querySelectorAll('.filter-btn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const cartItemsContainer = document.getElementById('cartItems');
const cartEmpty = document.getElementById('cartEmpty');
const checkoutBtn = document.getElementById('checkoutBtn');
const continueShoppingBtn = document.getElementById('continueShopping');
const shopBtn = document.getElementById('shopBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    renderProducts('semua');
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    continueShoppingBtn.addEventListener('click', closeCart);
    shopBtn.addEventListener('click', () => {
        document.querySelector('.filters').scrollIntoView({ behavior: 'smooth' });
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const filter = e.target.dataset.filter;
            renderProducts(filter);
        });
    });

    checkoutBtn.addEventListener('click', checkout);
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCart();
    });
}

// Render Products
function renderProducts(filter) {
    currentFilter = filter;
    const filteredProducts = filter === 'semua' 
        ? products 
        : products.filter(p => p.category === filter);

    productsGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.icon}
            </div>
            <div class="product-content">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-rating">
                    ${Array(product.rating).fill().map(() => '<i class="fas fa-star"></i>').join('')}
                    ${Array(5 - product.rating).fill().map(() => '<i class="far fa-star"></i>').join('')}
                </div>
                <div class="product-footer">
                    <span class="product-price">Rp ${formatPrice(product.price)}</span>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i> Beli
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    showToast(`${product.name} ditambahkan ke keranjang!`);
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    showToast('Produk dihapus dari keranjang');
}

// Update Quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

// Update Cart UI
function updateCartUI() {
    const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = cartItemCount;

    if (cart.length === 0) {
        cartItemsContainer.style.display = 'none';
        cartEmpty.style.display = 'flex';
    } else {
        cartItemsContainer.style.display = 'flex';
        cartEmpty.style.display = 'none';
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    ${item.icon}
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">Rp ${formatPrice(item.price)}</div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    updateCartSummary();
}

// Update Cart Summary
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = `Rp ${formatPrice(subtotal)}`;
    document.getElementById('tax').textContent = `Rp ${formatPrice(tax)}`;
    document.getElementById('total').textContent = `Rp ${formatPrice(total)}`;
}

// Open Cart
function openCart() {
    cartModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close Cart
function closeCart() {
    cartModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        showToast('Keranjang belanja kosong!');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    const items = cart.map(item => `
        - ${item.name} x${item.quantity}: Rp ${formatPrice(item.price * item.quantity)}
    `).join('\n');

    const message = `Pesanan Anda:\n\n${items}\n\nSubtotal: Rp ${formatPrice(subtotal)}\nPajak (10%): Rp ${formatPrice(tax)}\n---\nTotal: Rp ${formatPrice(total)}`;
    
    alert(`Terima kasih! Anda akan dialihkan ke halaman pembayaran.\n\n${message}`);
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartUI();
    closeCart();
    showToast('Terima kasih atas pembelian Anda!');
}

// Format Price
function formatPrice(price) {
    return price.toLocaleString('id-ID');
}

// Show Toast
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Local Storage
function saveCart() {
    localStorage.setItem('shopCart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('shopCart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}

// Search functionality (optional enhancement)
function searchProducts(keyword) {
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(keyword.toLowerCase()) ||
        p.description.toLowerCase().includes(keyword.toLowerCase())
    );
    productsGrid.innerHTML = filtered.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.icon}
            </div>
            <div class="product-content">
                <span class="product-category">${product.category}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-rating">
                    ${Array(product.rating).fill().map(() => '<i class="fas fa-star"></i>').join('')}
                    ${Array(5 - product.rating).fill().map(() => '<i class="far fa-star"></i>').join('')}
                </div>
                <div class="product-footer">
                    <span class="product-price">Rp ${formatPrice(product.price)}</span>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i> Beli
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}
