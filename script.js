const products = [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 89.99, rating: 4.5, icon: "🎧" },
    { id: 2, name: "Smart Watch", category: "electronics", price: 199.99, rating: 4.8, icon: "⌚" },
    { id: 3, name: "Laptop Stand", category: "electronics", price: 45.99, rating: 4.2, icon: "💻" },
    { id: 4, name: "Cotton T-Shirt", category: "clothing", price: 24.99, rating: 4.0, icon: "👕" },
    { id: 5, name: "Denim Jeans", category: "clothing", price: 59.99, rating: 4.3, icon: "👖" },
    { id: 6, name: "Running Shoes", category: "clothing", price: 79.99, rating: 4.6, icon: "👟" },
    { id: 7, name: "JavaScript Guide", category: "books", price: 34.99, rating: 4.7, icon: "📚" },
    { id: 8, name: "Design Patterns", category: "books", price: 42.99, rating: 4.5, icon: "📖" },
    { id: 9, name: "Plant Pot", category: "home", price: 19.99, rating: 4.1, icon: "🪴" },
    { id: 10, name: "LED Lamp", category: "home", price: 29.99, rating: 4.4, icon: "💡" },
    { id: 11, name: "Bluetooth Speaker", category: "electronics", price: 69.99, rating: 4.6, icon: "🔊" },
    { id: 12, name: "Winter Jacket", category: "clothing", price: 129.99, rating: 4.8, icon: "🧥" },
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let filteredProducts = [...products];

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = filteredProducts.map(p => `
        <div class="product-card">
            <div class="product-image">${p.icon}</div>
            <span class="product-category">${p.category}</span>
            <h3>${p.name}</h3>
            <div class="product-rating">${'⭐'.repeat(Math.floor(p.rating))} ${p.rating}</div>
            <div class="product-price">$${p.price.toFixed(2)}</div>
            <button class="add-to-cart" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
    `).join('');
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);
    
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartCount();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartCount();
    renderCart();
}

function updateQuantity(id, delta) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            renderCart();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function renderCart() {
    const container = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        document.getElementById('cartTotal').textContent = '0.00';
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)} each</p>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('cartTotal').textContent = total.toFixed(2);
}

function applyFilters() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const categories = Array.from(document.querySelectorAll('.category-filter:checked')).map(cb => cb.value);
    const maxPrice = parseFloat(document.getElementById('priceRange').value);
    const minRating = parseFloat(document.querySelector('input[name="rating"]:checked').value);
    
    filteredProducts = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search);
        const matchCategory = categories.length === 0 || categories.includes(p.category);
        const matchPrice = p.price <= maxPrice;
        const matchRating = p.rating >= minRating;
        return matchSearch && matchCategory && matchPrice && matchRating;
    });
    
    renderProducts();
}

document.getElementById('searchInput').addEventListener('input', applyFilters);
document.querySelectorAll('.category-filter').forEach(cb => cb.addEventListener('change', applyFilters));
document.getElementById('priceRange').addEventListener('input', (e) => {
    document.getElementById('priceValue').textContent = e.target.value;
    applyFilters();
});
document.querySelectorAll('input[name="rating"]').forEach(r => r.addEventListener('change', applyFilters));

document.getElementById('resetFilters').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.category-filter').forEach(cb => cb.checked = false);
    document.getElementById('priceRange').value = 1000;
    document.getElementById('priceValue').textContent = '1000';
    document.querySelectorAll('input[name="rating"]')[0].checked = true;
    applyFilters();
});

const modal = document.getElementById('cartModal');
document.getElementById('cartBtn').addEventListener('click', () => {
    modal.style.display = 'block';
    renderCart();
});

document.querySelector('.close').addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none';
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length > 0) {
        alert('Checkout successful! Total: $' + cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2));
        cart = [];
        saveCart();
        updateCartCount();
        renderCart();
    }
});

renderProducts();
updateCartCount();
