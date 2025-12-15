// ========== المتغيرات العامة ==========
let products = [];
let cart = [];
let currentUser = null;
let editingProductId = null;

// ========== التهيئة عند تحميل الصفحة ==========
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

async function initApp() {
    // تحميل البيانات من localStorage
    loadData();
    
    // إعداد المستخدم
    setupUser();
    
    // إعداد العروض المنزلق
    setupSlider();
    
    // إعداد الفلاتر والبحث
    setupFilters();
    
    // إعداد أحداث الأزرار
    setupEventListeners();
    
    // عرض المنتجات
    displayProducts();
    
    // تحديث الإحصائيات
    updateStats();
}

// ========== إدارة التخزين المحلي ==========
function loadData() {
    // تحميل المنتجات
    const savedProducts = localStorage.getItem('ecommerce_products');
    if (savedProducts) {
        products = JSON.parse(savedProducts);
    } else {
        // بيانات افتراضية
        products = [
            {
                id: 1,
                name: "هاتف سامسونج جالكسي S24",
                description: "هاتف ذكي بمواصفات عالية، شاشة 6.7 بوصة، كاميرا 108 ميجابكسل، ذاكرة 256GB",
                price: 3499.99,
                originalPrice: 3999.99,
                category: "electronics",
                image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop",
                stock: 15,
                badge: "جديد",
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                name: "ساعة أبل الذكية",
                description: "ساعة ذكية مع شاشة OLED، مقاومة للماء، تتبع اللياقة البدنية",
                price: 1299.99,
                originalPrice: 1499.99,
                category: "electronics",
                image: "https://images.unsplash.com/photo-1434493650001-5d43a6fea0a7?w=400&h=300&fit=crop",
                stock: 8,
                badge: "عرض خاص",
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                name: "تيشرت رجالي قطني",
                description: "تيشرت قطني عالي الجودة، مريح ومناسب لجميع الفصول",
                price: 89.99,
                category: "clothing",
                image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop",
                stock: 50,
                badge: null,
                createdAt: new Date().toISOString()
            },
            {
                id: 4,
                name: "كتاب تطوير الويب الشامل",
                description: "كتاب شامل لتعليم تطوير الويب من البداية إلى الاحتراف",
                price: 149.99,
                originalPrice: 199.99,
                category: "books",
                image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=300&fit=crop",
                stock: 25,
                badge: "الأكثر مبيعاً",
                createdAt: new Date().toISOString()
            }
        ];
        saveProducts();
    }

    // تحميل عربة التسوق
    const savedCart = localStorage.getItem('ecommerce_cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }

    // تحميل المستخدم
    const savedUser = localStorage.getItem('ecommerce_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUserUI();
    }
}

function saveProducts() {
    localStorage.setItem('ecommerce_products', JSON.stringify(products));
}

function saveCart() {
    localStorage.setItem('ecommerce_cart', JSON.stringify(cart));
    updateCartUI();
}

function saveUser() {
    if (currentUser) {
        localStorage.setItem('ecommerce_user', JSON.stringify(currentUser));
        updateUserUI();
    }
}

// ========== إدارة المستخدم ==========
function setupUser() {
    if (!currentUser) {
        currentUser = {
            id: 1,
            name: "مستخدم",
            email: "user@example.com",
            isAdmin: true,
            orders: []
        };
        saveUser();
    }
}

function updateUserUI() {
    const adminControls = document.getElementById('adminControls');
    if (adminControls) {
        adminControls.style.display = currentUser?.isAdmin ? 'flex' : 'none';
    }
}

// ========== العروض المنزلق ==========
function setupSlider() {
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const nextBtn = document.querySelector('.slider-btn.next');
    
    let currentSlide = 0;
    
    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        slides[index].classList.add('active');
        currentSlide = index;
    }
    
    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }
    
    function prevSlide() {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(currentSlide);
    }
    
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    
    // تغيير تلقائي كل 5 ثواني
    setInterval(nextSlide, 5000);
}

// ========== الفلاتر والبحث ==========
function setupFilters() {
    // أزرار الفئات
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const category = this.dataset.category;
            filterProducts(category);
        });
    });
    
    // زر البحث
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // فلتر الفئات في شريط البحث
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', performSearch);
    }
}

function filterProducts(category) {
    let filtered = products;
    
    if (category !== 'all') {
        filtered = products.filter(p => p.category === category);
    }
    
    // تطبيق البحث الحالي
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    if (searchTerm) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm)
        );
    }
    
    displayProducts(filtered);
}

function performSearch() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const category = document.getElementById('categoryFilter')?.value || 'all';
    
    let results = products;
    
    // فلتر حسب الفئة
    if (category !== 'all') {
        results = results.filter(p => p.category === category);
    }
    
    // فلتر حسب البحث
    if (searchTerm) {
        results = results.filter(p => 
            p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm)
        );
    }
    
    displayProducts(results);
    
    // تحديث أزرار الفئات النشطة
    if (category !== 'all') {
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
    }
}

// ========== عرض المنتجات ==========
function displayProducts(productsToShow = products) {
    const container = document.getElementById('productsGrid');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (productsToShow.length === 0) {
        container.innerHTML = `
            <div class="no-products" style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                <i class="fas fa-search" style="font-size: 3rem; color: #ccc; margin-bottom: 1rem;"></i>
                <h3 style="color: #666;">لم يتم العثور على منتجات</h3>
                <p style="color: #999;">جرب استخدام كلمات بحث مختلفة أو تصفح فئة أخرى</p>
            </div>
        `;
        return;
    }
    
    productsToShow.forEach(product => {
        const productElement = createProductElement(product);
        container.appendChild(productElement);
    });
}

function createProductElement(product) {
    const div = document.createElement('div');
    div.className = 'product-card';
    div.dataset.id = product.id;
    
    const originalPriceHTML = product.originalPrice ? 
        `<span class="price-original">${product.originalPrice.toFixed(2)} ر.س</span>` : '';
    
    const badgeHTML = product.badge ? 
        `<div class="product-badge">${product.badge}</div>` : '';
    
    const stockClass = product.stock < 10 ? 'low' : '';
    const stockText = product.stock < 10 ? 
        `باقي ${product.stock} فقط!` : 
        `متوفر (${product.stock} قطعة)`;
    
    const adminControls = currentUser?.isAdmin ? `
        <div class="admin-actions" style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
            <button class="edit-product" onclick="editProduct(${product.id})">
                <i class="fas fa-edit"></i> تعديل
            </button>
            <button class="delete-product" onclick="deleteProduct(${product.id})">
                <i class="fas fa-trash"></i> حذف
            </button>
        </div>
    ` : '';
    
    div.innerHTML = `
        ${badgeHTML}
        <img src="${product.image}" 
             alt="${product.name}" 
             class="product-image" 
             onclick="showProductDetails(${product.id})">
        
        <div class="product-info">
            <div class="product-category">${getCategoryName(product.category)}</div>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            
            <div class="product-price">
                <span class="price-current">${product.price.toFixed(2)} ر.س</span>
                ${originalPriceHTML}
            </div>
            
            <div class="product-stock ${stockClass}">
                <i class="fas fa-box"></i> ${stockText}
            </div>
            
            <div class="product-actions">
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    <i class="fas fa-cart-plus"></i> أضف إلى العربة
                </button>
                <button class="view-details" onclick="showProductDetails(${product.id})">
                    <i class="fas fa-eye"></i> التفاصيل
                </button>
            </div>
            
            ${adminControls}
        </div>
    `;
    
    return div;
}

function getCategoryName(category) {
    const names = {
        'electronics': 'إلكترونيات',
        'clothing': 'ملابس',
        'books': 'كتب',
        'home': 'منزل'
    };
    return names[category] || category;
}

// ========== إدارة المنتجات ==========
function addNewProduct(productData) {
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    
    const newProduct = {
        id: newId,
        ...productData,
        createdAt: new Date().toISOString(),
        badge: productData.originalPrice ? 'عرض خاص' : null
    };
    
    products.unshift(newProduct);
    saveProducts();
    displayProducts();
    updateStats();
    showNotification('تم إضافة المنتج بنجاح!', 'success');
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    editingProductId = id;
    
    document.getElementById('formTitle').textContent = 'تعديل المنتج';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productImage').value = product.image;
    
    updateImagePreview(product.image);
    
    showModal('productFormModal');
}

function updateProduct(id, productData) {
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return;
    
    products[index] = {
        ...products[index],
        ...productData,
        updatedAt: new Date().toISOString()
    };
    
    saveProducts();
    displayProducts();
    updateStats();
    showNotification('تم تحديث المنتج بنجاح!', 'success');
}

function deleteProduct(id) {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return;
    
    products.splice(index, 1);
    saveProducts();
    displayProducts();
    updateStats();
    showNotification('تم حذف المنتج بنجاح!', 'success');
}

// ========== عربة التسوق ==========
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) {
        showNotification('المنتج غير موجود!', 'error');
        return;
    }
    
    if (product.stock < 1) {
        showNotification('المنتج غير متوفر حالياً!', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity >= product.stock) {
            showNotification('لا يمكن إضافة المزيد من هذا المنتج!', 'error');
            return;
        }
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    saveCart();
    showNotification('تم إضافة المنتج إلى العربة!', 'success');
}

function updateCartItem(productId, quantity) {
    if (quantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (!product || quantity > product.stock) {
        showNotification('الكمية غير متوفرة!', 'error');
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = quantity;
        saveCart();
        updateCartModal();
    }
}

function removeFromCart(productId) {
    const index = cart.findIndex(item => item.id === productId);
    if (index !== -1) {
        cart.splice(index, 1);
        saveCart();
        updateCartModal();
        showNotification('تم إزالة المنتج من العربة', 'info');
    }
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartModal();
}

function updateCartUI() {
    // تحديث عدد العناصر
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = totalItems;
    });
    
    // تحديث معاينة العربة
    updateCartPreview();
}

function updateCartPreview() {
    const preview = document.getElementById('cartPreview');
    if (!preview) return;
    
    const itemsList = preview.querySelector('.cart-items-list');
    const totalElement = document.getElementById('previewTotal');
    
    if (cart.length === 0) {
        itemsList.innerHTML = '<div style="text-align: center; color: #666; padding: 1rem;">العربة فارغة</div>';
        if (totalElement) totalElement.textContent = '0 ر.س';
        return;
    }
    
    itemsList.innerHTML = '';
    let total = 0;
    
    cart.slice(0, 3).forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const div = document.createElement('div');
        div.className = 'cart-preview-item';
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-preview-info">
                <h4>${item.name.substring(0, 30)}${item.name.length > 30 ? '...' : ''}</h4>
                <div>${item.quantity} × ${item.price.toFixed(2)} ر.س</div>
                <div class="cart-preview-price">${itemTotal.toFixed(2)} ر.س</div>
            </div>
        `;
        itemsList.appendChild(div);
    });
    
    if (cart.length > 3) {
        const more = document.createElement('div');
        more.style.textAlign = 'center';
        more.style.padding = '0.5rem';
        more.style.color = '#666';
        more.textContent = `و ${cart.length - 3} منتجات أخرى...`;
        itemsList.appendChild(more);
    }
    
    if (totalElement) {
        totalElement.textContent = `${total.toFixed(2)} ر.س`;
    }
}

function updateCartModal() {
    const container = document.getElementById('cartItems');
    const quantityElement = document.getElementById('cartQuantity');
    const subtotalElement = document.getElementById('subtotal');
    const totalElement = document.getElementById('cartTotal');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart" style="text-align: center; padding: 2rem;">
                <i class="fas fa-shopping-cart" style="font-size: 3rem; color: #ccc;"></i>
                <h3 style="color: #666; margin: 1rem 0;">عربة التسوق فارغة</h3>
                <p style="color: #999;">أضف بعض المنتجات لبدء التسوق</p>
            </div>
        `;
        
        if (quantityElement) quantityElement.textContent = '0';
        if (subtotalElement) subtotalElement.textContent = '0 ر.س';
        if (totalElement) totalElement.textContent = '0 ر.س';
        return;
    }
    
    let totalItems = 0;
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalItems += item.quantity;
        subtotal += itemTotal;
        
        const div = document.createElement('div');
        div.className = 'cart-item-detail';
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.padding = '1rem';
        div.style.borderBottom = '1px solid #eee';
        
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}" 
                 style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; margin-left: 1rem;">
            
            <div style="flex: 1;">
                <h4 style="margin-bottom: 0.5rem;">${item.name}</h4>
                <div style="color: #666; font-size: 0.9rem;">${item.price.toFixed(2)} ر.س</div>
            </div>
            
            <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <button onclick="updateCartItem(${item.id}, ${item.quantity - 1})" 
                            style="width: 30px; height: 30px; border: 1px solid #ddd; border-radius: 4px; background: white; cursor: pointer;">
                        -
                    </button>
                    <span style="min-width: 40px; text-align: center;">${item.quantity}</span>
                    <button onclick="updateCartItem(${item.id}, ${item.quantity + 1})"
                            ${item.quantity >= item.stock ? 'disabled' : ''}
                            style="width: 30px; height: 30px; border: 1px solid #ddd; border-radius: 4px; background: white; cursor: pointer;">
                        +
                    </button>
                </div>
                
                <div style="font-weight: bold; color: var(--primary); min-width: 100px; text-align: left;">
                    ${itemTotal.toFixed(2)} ر.س
                </div>
                
                <button onclick="removeFromCart(${item.id})" 
                        style="background: none; border: none; color: #dc3545; cursor: pointer; padding: 0.5rem;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        container.appendChild(div);
    });
    
    if (quantityElement) quantityElement.textContent = totalItems;
    if (subtotalElement) subtotalElement.textContent = `${subtotal.toFixed(2)} ر.س`;
    if (totalElement) totalElement.textContent = `${subtotal.toFixed(2)} ر.س`;
}

// ========== إتمام الشراء ==========
function checkout() {
    if (cart.length === 0) {
        showNotification('عربة التسوق فارغة!', 'error');
        return;
    }
    
    // التحقق من توفر المنتجات
    for (const item of cart) {
        const product = products.find(p => p.id === item.id);
        if (!product || product.stock < item.quantity) {
            showNotification(`الكمية المطلوبة من ${product?.name} غير متوفرة!`, 'error');
            return;
        }
    }
    
    // تحديث المخزون
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) {
            product.stock -= item.quantity;
        }
    });
    
    // تسجيل الطلب
    if (currentUser) {
        const order = {
            id: Date.now(),
            date: new Date().toISOString(),
            items: [...cart],
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            status: 'مكتمل'
        };
        
        currentUser.orders = currentUser.orders || [];
        currentUser.orders.push(order);
        saveUser();
    }
    
    // إظهار إشعار النجاح
    const total = cart.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    showNotification(`تم إتمام الشراء بنجاح! الإجمالي: ${total.toFixed(2)} ر.س`, 'success');
    
    // إفراغ العربة وتحديث البيانات
    clearCart();
    saveProducts();
    displayProducts();
    updateStats();
    
    // إغلاق نافذة العربة
    closeModal('cartModal');
}

// ========== عرض تفاصيل المنتج ==========
function showProductDetails(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    const modalBody = document.getElementById('modalBody');
    if (!modalBody) return;
    
    const originalPriceHTML = product.originalPrice ? 
        `<div style="color: #999; text-decoration: line-through; font-size: 1.2rem;">
            ${product.originalPrice.toFixed(2)} ر.س
        </div>` : '';
    
    modalBody.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
            <div>
                <img src="${product.image}" alt="${product.name}" 
                     style="width: 100%; border-radius: 8px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
            </div>
            
            <div>
                <h2 style="color: var(--secondary); margin-bottom: 1rem;">${product.name}</h2>
                
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem;">
                    <div style="color: #666; font-size: 0.9rem; margin-bottom: 0.5rem;">الفئة</div>
                    <div style="font-weight: bold;">${getCategoryName(product.category)}</div>
                </div>
                
                <p style="color: #666; line-height: 1.8; margin-bottom: 1.5rem;">${product.description}</p>
                
                <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
                    <div style="font-size: 2rem; color: var(--primary); font-weight: bold;">
                        ${product.price.toFixed(2)} ر.س
                    </div>
                    ${originalPriceHTML}
                </div>
                
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1.5rem;">
                    <i class="fas fa-box" style="color: ${product.stock < 10 ? '#dc3545' : '#28a745'}"></i>
                    <span style="color: ${product.stock < 10 ? '#dc3545' : '#28a745'}; font-weight: bold;">
                        ${product.stock < 10 ? `باقي ${product.stock} فقط!` : 'متوفر'}
                    </span>
                </div>
                
                <div style="display: flex; gap: 1rem;">
                    <button onclick="addToCart(${product.id}); closeModal('productModal');" 
                            style="flex: 1; padding: 1rem; background: var(--primary); color: white; 
                                   border: none; border-radius: 8px; font-size: 1.1rem; cursor: pointer;">
                        <i class="fas fa-cart-plus"></i> أضف إلى العربة
                    </button>
                    
                    <button onclick="closeModal('productModal')" 
                            style="padding: 1rem 2rem; background: white; border: 1px solid #ddd; 
                                   border-radius: 8px; cursor: pointer;">
                        إغلاق
                    </button>
                </div>
            </div>
        </div>
    `;
    
    showModal('productModal');
}

// ========== معرض الصور ==========
function setupImageGallery() {
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', function() {
            const imageUrl = this.dataset.url;
            document.getElementById('productImage').value = imageUrl;
            updateImagePreview(imageUrl);
            closeModal('imageGallery');
        });
    });
}

function updateImagePreview(url) {
    const preview = document.getElementById('imagePreview');
    if (!preview) return;
    
    if (url) {
        preview.innerHTML = `
            <img src="${url}" alt="معاينة الصورة" 
                 onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><text y=\".9em\" font-size=\"90\">🖼️</text></svg>'">
            <p style="margin-top: 0.5rem; font-size: 0.9rem; color: #666;">معاينة الصورة</p>
        `;
    } else {
        preview.innerHTML = '';
    }
}

// ========== أحداث الأزرار ==========
function setupEventListeners() {
    // زر عربة التسوق
    const cartIcon = document.getElementById('cartIcon');
    if (cartIcon) {
        cartIcon.addEventListener('click', () => showModal('cartModal'));
    }
    
    // زر عرض العربة
    const viewCartBtn = document.getElementById('viewCartBtn');
    if (viewCartBtn) {
        viewCartBtn.addEventListener('click', () => {
            closeAllModals();
            setTimeout(() => showModal('cartModal'), 300);
        });
    }
    
    // زر إضافة منتج
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => {
            editingProductId = null;
            document.getElementById('formTitle').textContent = 'إضافة منتج جديد';
            document.getElementById('productForm').reset();
            document.getElementById('imagePreview').innerHTML = '';
            showModal('productFormModal');
        });
    }
    
    // زر تصدير البيانات
    const exportBtn = document.getElementById('exportDataBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }
    
    // زر إتمام الشراء
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }
    
    // زر معرض الصور
    const browseImagesBtn = document.getElementById('browseImagesBtn');
    if (browseImagesBtn) {
        browseImagesBtn.addEventListener('click', () => {
            setupImageGallery();
            showModal('imageGallery');
        });
    }
    
    // نموذج المنتج
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const productData = {
                name: document.getElementById('productName').value,
                description: document.getElementById('productDescription').value,
                price: parseFloat(document.getElementById('productPrice').value),
                stock: parseInt(document.getElementById('productStock').value),
                category: document.getElementById('productCategory').value,
                image: document.getElementById('productImage').value
            };
            
            if (editingProductId) {
                updateProduct(editingProductId, productData);
            } else {
                addNewProduct(productData);
            }
            
            closeModal('productFormModal');
        });
    }
    
    // أزرار الإلغاء
    document.querySelectorAll('.cancel-btn').forEach(btn => {
        btn.addEventListener('click', () => closeAllModals());
    });
    
    // أزرار الإغلاق
    document.querySelectorAll('.modal .close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // إغلاق النوافذ بالضغط خارجها
    window.addEventListener('click', function(e) {
        document.querySelectorAll('.modal').forEach(modal => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // تحديث معاينة الصورة عند الكتابة
    const imageInput = document.getElementById('productImage');
    if (imageInput) {
        imageInput.addEventListener('input', function() {
            updateImagePreview(this.value);
        });
    }
}

// ========== إدارة النوافذ المنبثقة ==========
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        if (modalId === 'cartModal') {
            updateCartModal();
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

// ========== التصدير والاستيراد ==========
function exportData() {
    const data = {
        products: products,
        cart: cart,
        user: currentUser,
        exportedAt: new Date().toISOString()
    };
    
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `store-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('تم تصدير البيانات بنجاح!', 'success');
}

function importData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (confirm('هل تريد استبدال جميع البيانات الحالية؟')) {
                if (data.products) {
                    products = data.products;
                    saveProducts();
                }
                if (data.cart) {
                    cart = data.cart;
                    saveCart();
                }
                if (data.user) {
                    currentUser = data.user;
                    saveUser();
                }
                
                displayProducts();
                updateStats();
                showNotification('تم استيراد البيانات بنجاح!', 'success');
            }
        } catch (err) {
            showNotification('خطأ في قراءة الملف!', 'error');
        }
    };
    reader.readAsText(file);
}

// ========== الإحصائيات ==========
function updateStats() {
    document.getElementById('totalProducts').textContent = products.length;
    
    const totalOrders = currentUser?.orders?.length || 0;
    document.getElementById('totalOrders').textContent = totalOrders;
    
    document.getElementById('totalUsers').textContent = currentUser ? '1' : '0';
}

// ========== الإشعارات ==========
function showNotification(message, type = 'info') {
    // إزالة أي إشعارات سابقة
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    // إنشاء الإشعار الجديد
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // أنماط CSS للإشعار
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 3px 10px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        min-width: 300px;
        z-index: 3000;
        animation: slideIn 0.3s;
    `;
    
    // إضافة أنميشن
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(-100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(-100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // إزالة الإشعار بعد 3 ثواني
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s';
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                    style.remove();
                }
            }, 300);
        }
    }, 3000);
}

// ========== الوظائف العامة ==========
// دالة مساعدة للتحقق من صحة الرابط
function isValidImageUrl(url) {
    return url.match(/\.(jpeg|jpg|gif|png|webp)$/) != null;
}

// دالة لتحميل صورة من ملف (للمستقبل)
function handleImageUpload(file) {
    return new Promise((resolve, reject) => {
        if (!file.type.match('image.*')) {
            reject('الملف ليس صورة');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            resolve(e.target.result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ========== تصدير الوظائف للنوافذ ==========
// هذه الخطوة ضرورية لجعل الوظائف متاحة في سياق النوافذ المنبثقة
window.addToCart = addToCart;
window.updateCartItem = updateCartItem;
window.removeFromCart = removeFromCart;
window.showProductDetails = showProductDetails;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.checkout = checkout;
window.closeModal = closeModal;