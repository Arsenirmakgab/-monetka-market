// Стартовые демо-товары
const defaultProducts = [
    {
        id: 1,
        title: "Игровой смартфон",
        price: 49990,
        category: "Электроника",
        inStock: true,
        desc: "Мощный процессор и емкая батарея для долгих сессий.",
        img: ""
    },
    {
        id: 2,
        title: "Спортивное худи",
        price: 3890,
        category: "Одежда",
        inStock: true,
        desc: "Стильный оверсайз крой, плотный премиум хлопок.",
        img: ""
    }
];

// Загружаем товары из памяти браузера или берем дефолтные
let products = JSON.parse(localStorage.getItem('monetka_products')) || defaultProducts;
let currentCategory = 'all';
let isAdminMode = false;

document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
    renderProducts();
    setupFileListener(); // Включаем отслеживание загрузки картинок
});

// ПРОВЕРКА ПАРОЛЯ АДМИНИСТРАТОРА
function checkAdminPassword() {
    const password = prompt("Введите пароль администратора:");
    
    if (password === "13579") {
        isAdminMode = true;
        document.getElementById('admin-panel').style.display = 'block';
        
        const toggleBtn = document.getElementById('toggle-admin-btn');
        toggleBtn.textContent = 'Режим: Админ';
        toggleBtn.classList.add('admin-mode');
        
        alert("Доступ разрешен. Панель управления открыта.");
        renderProducts(); // Перерисовываем карточки, чтобы появились кнопки "Редакт./Удалить"
    } else {
        alert("Неверный пароль! Доступ заблокирован.");
    }
}

// Выход из режима админа
function logoutAdmin() {
    isAdminMode = false;
    document.getElementById('admin-panel').style.display = 'none';
    
    const toggleBtn = document.getElementById('toggle-admin-btn');
    toggleBtn.textContent = 'Вход для admin';
    toggleBtn.classList.remove('admin-mode');
    
    renderProducts();
}

// Слушатель для загрузки файлов (переводит картинку с компа в текст Base64)
function setupFileListener() {
    const fileInput = document.getElementById('prod-file');
    if (!fileInput) return;

    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                // Записываем скрытую строку с картинкой в форму
                document.getElementById('prod-img-base64').value = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
}

function renderCategories() {
    const categories = ['all', 'Электроника', 'Одежда', 'Дом', 'Детям'];
    const container = document.getElementById('categories-list');
    if (!container) return;
    
    container.innerHTML = categories.map(cat => {
        const name = cat === 'all' ? 'Все' : cat;
        return `<div class="category-chip ${currentCategory === cat ? 'active' : ''}" onclick="changeCategory('${cat}')">${name}</div>`;
    }).join('');
}

function changeCategory(category) {
    currentCategory = category;
    renderCategories();
    renderProducts();
}

function renderProducts() {
    const container = document.getElementById('products-container');
    if (!container) return;
    container.innerHTML = '';

    const filtered = currentCategory === 'all' 
        ? products 
        : products.filter(p => p.category === currentCategory);

    if (filtered.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 3rem 0;">Категория пуста.</p>';
        return;
    }

    filtered.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        const statusText = prod.inStock ? 'В наличии' : 'Нет в наличии';
        const statusClass = prod.inStock ? 'status-in' : 'status-out';

        // Если картинки нет, делаем серую заглушку
        const imageHtml = prod.img 
            ? `<img src="${prod.img}" class="product-img" alt="${prod.title}">`
            : `<div style="position:absolute; top:0; left:0; width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#E2E8F0; font-weight:bold; color:#64748B;">📦 НЕТ ФОТО</div>`;

        // Кнопки: обычный юзер видит "Купить", админ видит "Редакт./Удалить"
        let bottomAction = `<button class="card-btn">Купить</button>`;
        if (isAdminMode) {
            bottomAction = `
                <div class="admin-actions">
                    <button type="button" class="admin-btn btn-edit" onclick="openProductModal(${prod.id})">Редакт.</button>
                    <button type="button" class="admin-btn btn-delete" onclick="deleteProduct(${prod.id})">Удалить</button>
                </div>
            `;
        }

        card.innerHTML = `
            <span class="status-badge ${statusClass}">${statusText}</span>
            <div class="product-img-wrapper">
                ${imageHtml}
            </div>
            <div class="product-info">
                <div class="product-price">${Number(prod.price).toLocaleString()} ₽</div>
                <div class="product-title">${prod.title}</div>
                <div class="product-desc">${prod.desc}</div>
                ${bottomAction}
            </div>
        `;
        container.appendChild(card);
    });
}

function openProductModal(prodId = null) {
    const form = document.getElementById('product-form');
    form.reset();
    document.getElementById('prod-img-base64').value = ''; // чистим старую картинку

    if (prodId) {
        document.getElementById('modal-product-title').textContent = 'Редактировать товар';
        const prod = products.find(p => p.id === prodId);
        document.getElementById('prod-id').value = prod.id;
        document.getElementById('prod-title').value = prod.title;
        document.getElementById('prod-price').value = prod.price;
        document.getElementById('prod-category').value = prod.category;
        document.getElementById('prod-status').value = prod.inStock.toString();
        document.getElementById('prod-desc').value = prod.desc;
        document.getElementById('prod-img-base64').value = prod.img;
    } else {
        document.getElementById('modal-product-title').textContent = 'Добавить товар';
        document.getElementById('prod-id').value = '';
    }
    document.getElementById('product-modal').style.display = 'flex';
}

...