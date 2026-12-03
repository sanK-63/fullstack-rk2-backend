const API = 'http://localhost:3000/api';

// ---------- Состояние ----------
let currentUser = null;
let editingId = null;
let isRegisterMode = false;

// ---------- Элементы ----------
const els = {
  authBox: document.getElementById('authBox'),
  userInfo: document.getElementById('userInfo'),
  logoutBtn: document.getElementById('logoutBtn'),
  authForm: document.getElementById('authForm'),
  authTitle: document.getElementById('authTitle'),
  loginForm: document.getElementById('loginForm'),
  loginEmail: document.getElementById('loginEmail'),
  loginPassword: document.getElementById('loginPassword'),
  regName: document.getElementById('regName'),
  authSubmit: document.getElementById('authSubmit'),
  switchAuth: document.getElementById('switchAuth'),
  authError: document.getElementById('authError'),
  productsSection: document.getElementById('productsSection'),
  productForm: document.getElementById('productForm'),
  formTitle: document.getElementById('formTitle'),
  itemForm: document.getElementById('itemForm'),
  itemId: document.getElementById('itemId'),
  itemTitle: document.getElementById('itemTitle'),
  itemPrice: document.getElementById('itemPrice'),
  itemDesc: document.getElementById('itemDesc'),
  itemCategory: document.getElementById('itemCategory'),
  formSubmit: document.getElementById('formSubmit'),
  formError: document.getElementById('formError'),
  addBtn: document.getElementById('addBtn'),
  productsTable: document.getElementById('productsTable').querySelector('tbody'),
  searchInput: document.getElementById('searchInput'),
  categoryFilter: document.getElementById('categoryFilter'),
  listError: document.getElementById('listError'),
};

// ---------- Вспомогательные ----------
function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}
function hideError(el) {
  el.textContent = '';
  el.classList.add('hidden');
}

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ---------- Авторизация ----------
async function handleAuth(e, isRegister) {
  e.preventDefault();
  hideError(els.authError);

  const email = els.loginEmail.value.trim();
  const password = els.loginPassword.value.trim();
  const name = els.regName.value.trim();

  if (!email || !password) {
    showError(els.authError, 'Email и пароль обязательны');
    return;
  }
  if (isRegister && !name) {
    showError(els.authError, 'Укажите имя для регистрации');
    return;
  }

  try {
    const res = await fetch(`${API}/auth/${isRegister ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(isRegister ? { email, password, name } : { email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      showError(els.authError, data.error || 'Ошибка');
      return;
    }

    localStorage.setItem('token', data.token);
    currentUser = data.user;
    updateAuthUI();
    hideAuthForm();
    loadProducts();
    loadCategories();
  } catch (err) {
    showError(els.authError, 'Ошибка сети');
    console.error(err);
  }
}

els.loginForm.addEventListener('submit', (e) => handleAuth(e, isRegisterMode));

els.switchAuth.addEventListener('click', () => {
  isRegisterMode = !isRegisterMode;
  els.authTitle.textContent = isRegisterMode ? 'Регистрация' : 'Вход';
  els.regName.style.display = isRegisterMode ? 'block' : 'none';
  els.authSubmit.textContent = isRegisterMode ? 'Зарегистрироваться' : 'Войти';
  els.switchAuth.textContent = isRegisterMode ? 'Есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться';
  hideError(els.authError);
});

function showAuthForm() {
  els.authForm.classList.remove('hidden');
  els.productsSection.classList.add('hidden');
  els.productForm.classList.add('hidden');
  els.addBtn.classList.add('hidden');
}

function hideAuthForm() {
  els.authForm.classList.add('hidden');
  els.productsSection.classList.remove('hidden');
  els.addBtn.classList.remove('hidden');
}

function updateAuthUI() {
  if (currentUser) {
    els.userInfo.textContent = currentUser.name;
    els.userInfo.style.display = 'inline';
    els.logoutBtn.style.display = 'inline-block';
    els.authBox.querySelector('button').style.display = 'none';
  } else {
    els.userInfo.style.display = 'none';
    els.logoutBtn.style.display = 'none';
    els.authBox.querySelector('button').style.display = 'inline-block';
  }
}

async function logout() {
  localStorage.removeItem('token');
  currentUser = null;
  updateAuthUI();
  showAuthForm();
}

// ---------- Категории ----------
async function loadCategories() {
  try {
    const res = await fetch(`${API}/categories`);
    const cats = await res.json();
    els.itemCategory.innerHTML = '<option value="">Без категории</option>';
    els.categoryFilter.innerHTML = '<option value="">Все категории</option>';
    cats.forEach(c => {
      const o1 = new Option(c.name, c.id);
      const o2 = new Option(c.name, c.id);
      els.itemCategory.add(o1);
      els.categoryFilter.add(o2);
    });
  } catch (err) {
    console.error('Load categories error', err);
  }
}

els.categoryFilter.addEventListener('change', loadProducts);

// ---------- Товары (Экран 1) ----------
async function loadProducts() {
  hideError(els.listError);
  const search = els.searchInput.value.trim();
  const category = els.categoryFilter.value;

  let url = `${API}/products?`;
  if (search) url += `&search=${encodeURIComponent(search)}`;
  if (category) url += `&category=${encodeURIComponent(category)}`;

  try {
    const res = await fetch(url, { headers: authHeaders() });
    if (res.status === 401) {
      showError(els.listError, 'Сессия истекла. Войдите снова.');
      logout();
      return;
    }
    const products = await res.json();
    renderProducts(products);
  } catch (err) {
    showError(els.listError, 'Ошибка загрузки товаров');
    console.error(err);
  }
}

function renderProducts(list) {
  els.productsTable.innerHTML = '';
  if (!list || list.length === 0) {
    els.productsTable.innerHTML = '<tr><td colspan="6">Товары не найдены</td></tr>';
    return;
  }
  list.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${p.id}</td>
      <td><strong>${escapeHtml(p.title)}</strong></td>
      <td>${escapeHtml(p.category_name || '—')}</td>
      <td>${escapeHtml(p.user_name || '—')}</td>
      <td>${Number(p.price).toLocaleString('ru-RU')} ₽</td>
      <td>
        <button class="btn-edit" onclick="editProduct(${p.id})">Редакт.</button>
        <button class="btn-del" onclick="deleteProduct(${p.id})">Удалить</button>
      </td>
    `;
    els.productsTable.appendChild(tr);
  });
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ---------- Форма товара (Экран 2) ----------
function showForm() {
  if (!getToken()) {
    showError(els.formError, 'Требуется вход');
    return;
  }
  els.productForm.classList.remove('hidden');
  els.productsSection.classList.add('hidden');
  els.addBtn.classList.add('hidden');
  hideError(els.formError);
  resetForm();
}

function hideForm() {
  els.productForm.classList.add('hidden');
  els.productsSection.classList.remove('hidden');
  els.addBtn.classList.remove('hidden');
  resetForm();
}

function resetForm() {
  els.itemForm.reset();
  els.itemId.value = '';
  editingId = null;
  els.formTitle.textContent = 'Добавление товара';
  els.formSubmit.textContent = 'Сохранить';
}

async function editProduct(id) {
  try {
    const res = await fetch(`${API}/products/${id}`, { headers: authHeaders() });
    if (res.status === 401) { logout(); return; }
    const p = await res.json();

    els.itemId.value = p.id;
    els.itemTitle.value = p.title || '';
    els.itemPrice.value = p.price || '';
    els.itemDesc.value = p.description || '';
    els.itemCategory.value = p.category_id || '';
    editingId = p.id;

    els.formTitle.textContent = 'Редактирование товара';
    els.formSubmit.textContent = 'Обновить';
    showForm();
  } catch (err) {
    console.error(err);
  }
}

els.itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideError(els.formError);

  const title = els.itemTitle.value.trim();
  const price = parseFloat(els.itemPrice.value);
  const description = els.itemDesc.value.trim();
  const category_id = els.itemCategory.value ? parseInt(els.itemCategory.value) : null;

  if (!title || isNaN(price)) {
    showError(els.formError, 'Название и цена обязательны');
    return;
  }

  const method = editingId ? 'PUT' : 'POST';
  const url = editingId ? `${API}/products/${editingId}` : `${API}/products`;

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ title, description, price, category_id }),
    });

    const data = await res.json();

    if (res.status === 401) {
      showError(els.formError, 'Сессия истекла');
      logout();
      return;
    }
    if (res.status === 409) {
      showError(els.formError, data.error || 'Конфликт данных');
      return;
    }
    if (!res.ok) {
      showError(els.formError, data.error || 'Ошибка сохранения');
      return;
    }

    hideForm();
    loadProducts();
  } catch (err) {
    showError(els.formError, 'Ошибка сети');
    console.error(err);
  }
});

async function deleteProduct(id) {
  if (!confirm('Удалить товар?')) return;
  try {
    const res = await fetch(`${API}/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.status === 401) { logout(); return; }
    if (!res.ok) {
      showError(els.listError, 'Не удалось удалить');
      return;
    }
    loadProducts();
  } catch (err) {
    console.error(err);
  }
}

// ---------- Инициализация ----------
els.searchInput.addEventListener('input', loadProducts);

document.addEventListener('DOMContentLoaded', () => {
  const token = getToken();
  if (token) {
    // Проверяем токен через /api/me
    fetch(`${API}/auth/me`, { headers: authHeaders() })
      .then(async res => {
        if (res.ok) {
          const data = await res.json();
          currentUser = data.user;
          updateAuthUI();
          hideAuthForm();
          loadProducts();
          loadCategories();
        } else {
          localStorage.removeItem('token');
          showAuthForm();
        }
      })
      .catch(() => showAuthForm());
  } else {
    showAuthForm();
  }
});
