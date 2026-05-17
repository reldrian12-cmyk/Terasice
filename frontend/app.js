// ============================================
// TerasIce - Aplikasi Pemesanan Public
// Production Version dengan Security & Error Handling
// ============================================

// ============ CONFIG ============
const CONFIG = {
  API_URL: process.env.VITE_API_URL || 'https://api.terasice.com/api',
  MAX_ITEMS_PER_MENU: process.env.VITE_MAX_ITEMS || 5,
  TIMEOUT: 8000,
  BUSINESS_HOURS: {
    START: process.env.VITE_BUSINESS_HOURS_START || '09:00',
    END: process.env.VITE_BUSINESS_HOURS_END || '22:00'
  }
};

// ============ STATE ============
const state = {
  buyerName: '',
  orderType: '',
  payment: '',
  items: [],
  systemStatus: 'online'
};

// ============ UTILITY FUNCTIONS ============

/**
 * Sanitize input untuk mencegah XSS
 */
function sanitizeInput(input) {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

/**
 * Format currency
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR'
  }).format(amount);
}

/**
 * Fetch dengan error handling
 */
async function fetchAPI(endpoint, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CONFIG.TIMEOUT);

  try {
    const response = await fetch(`${CONFIG.API_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...options.headers
      }
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('API Error:', error);
    
    if (error.name === 'AbortError') {
      showError('Request timeout. Periksa koneksi internet Anda.');
    } else {
      showError('Terjadi kesalahan koneksi. Silakan coba lagi.');
    }
    
    throw error;
  }
}

/**
 * Show error message
 */
function showError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'toast toast--error';
  errorDiv.textContent = message;
  document.body.appendChild(errorDiv);
  
  setTimeout(() => {
    errorDiv.classList.add('toast--show');
  }, 100);
  
  setTimeout(() => {
    errorDiv.remove();
  }, 5000);
}

/**
 * Show success message
 */
function showSuccess(message) {
  const successDiv = document.createElement('div');
  successDiv.className = 'toast toast--success';
  successDiv.textContent = message;
  document.body.appendChild(successDiv);
  
  setTimeout(() => {
    successDiv.classList.add('toast--show');
  }, 100);
  
  setTimeout(() => {
    successDiv.remove();
  }, 3000);
}

/**
 * Check business hours
 */
function isBusinessHours() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const currentTime = `${hours}:${minutes}`;
  
  return currentTime >= CONFIG.BUSINESS_HOURS.START && 
         currentTime <= CONFIG.BUSINESS_HOURS.END;
}

// ============ UI UPDATES ============

/**
 * Update clock
 */
function updateClock() {
  const clockChip = document.getElementById('clockChip');
  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  clockChip.textContent = `🕐 ${timeStr}`;
  
  if (!isBusinessHours()) {
    clockChip.style.opacity = '0.5';
  }
}

/**
 * Update summary
 */
function updateSummary() {
  const summaryName = document.getElementById('summaryName');
  const summaryType = document.getElementById('summaryType');
  const summaryPay = document.getElementById('summaryPay');
  const summaryTotal = document.getElementById('summaryTotal');

  summaryName.textContent = state.buyerName || '—';
  summaryType.textContent = state.orderType || '—';
  summaryPay.textContent = state.payment || '—';

  const total = state.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
  summaryTotal.textContent = formatCurrency(total);
}

/**
 * Render menu items
 */
function renderMenuItems(items, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  items.forEach(item => {
    const itemElement = document.createElement('div');
    itemElement.className = 'menu-item';
    itemElement.innerHTML = `
      <div class="menu-item__image">
        <img src="${sanitizeInput(item.image)}" alt="${sanitizeInput(item.name)}" loading="lazy" />
        ${item.stock <= 0 ? '<div class="badge badge--out">Habis</div>' : ''}
      </div>
      <div class="menu-item__content">
        <div class="menu-item__name">${sanitizeInput(item.name)}</div>
        <div class="menu-item__price">${formatCurrency(item.price)}</div>
        <div class="menu-item__controls">
          <button class="qty-btn qty-btn--minus" data-id="${item.id}">−</button>
          <input type="number" class="qty-input" data-id="${item.id}" min="0" max="${CONFIG.MAX_ITEMS_PER_MENU}" value="0" />
          <button class="qty-btn qty-btn--plus" data-id="${item.id}" ${item.stock <= 0 ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;

    container.appendChild(itemElement);

    const input = itemElement.querySelector('.qty-input');
    const minusBtn = itemElement.querySelector('.qty-btn--minus');
    const plusBtn = itemElement.querySelector('.qty-btn--plus');

    minusBtn.addEventListener('click', () => {
      input.value = Math.max(0, parseInt(input.value) - 1);
      input.dispatchEvent(new Event('change'));
    });

    plusBtn.addEventListener('click', () => {
      const newValue = Math.min(
        CONFIG.MAX_ITEMS_PER_MENU,
        parseInt(input.value) + 1
      );
      input.value = newValue;
      input.dispatchEvent(new Event('change'));
    });

    input.addEventListener('change', () => {
      const qty = Math.max(0, Math.min(CONFIG.MAX_ITEMS_PER_MENU, parseInt(input.value) || 0));
      input.value = qty;

      const existingItem = state.items.find(i => i.id === item.id);
      if (qty > 0) {
        if (existingItem) {
          existingItem.qty = qty;
        } else {
          state.items.push({ ...item, qty });
        }
      } else {
        state.items = state.items.filter(i => i.id !== item.id);
      }

      updateSummary();
    });
  });
}

// ============ FORM HANDLERS ============

/**
 * Initialize form listeners
 */
function initializeFormListeners() {
  // Buyer name
  document.getElementById('buyerName').addEventListener('input', (e) => {
    state.buyerName = sanitizeInput(e.target.value);
    updateSummary();
  });

  // Order type
  document.querySelectorAll('input[name="orderType"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      state.orderType = e.target.value;
      updateSummary();
    });
  });

  // Payment method
  document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      state.payment = e.target.value;
      updateSummary();
    });
  });

  // Submit button
  document.getElementById('submitBtn').addEventListener('click', submitOrder);
}

/**
 * Submit order
 */
async function submitOrder() {
  // Validation
  if (!state.buyerName.trim()) {
    showError('Nama pemesan harus diisi');
    return;
  }

  if (!state.orderType) {
    showError('Pilih tipe pesanan');
    return;
  }

  if (!state.payment) {
    showError('Pilih metode pembayaran');
    return;
  }

  if (state.items.length === 0) {
    showError('Pilih setidaknya satu menu');
    return;
  }

  if (!isBusinessHours()) {
    showError('Mohon maaf, kami sedang tutup. Buka jam ' + CONFIG.BUSINESS_HOURS.START + ' - ' + CONFIG.BUSINESS_HOURS.END);
    return;
  }

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Memproses...';

  try {
    const orderData = {
      buyerName: state.buyerName,
      orderType: state.orderType,
      payment: state.payment,
      items: state.items.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        qty: item.qty
      })),
      total: state.items.reduce((sum, item) => sum + (item.price * item.qty), 0),
      timestamp: new Date().toISOString()
    };

    const response = await fetchAPI('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });

    // Show success modal
    showOrderSuccess(response);
    
    // Reset form
    resetForm();
    
  } catch (error) {
    showError('Gagal membuat pesanan. Silakan coba lagi.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Buat Pesanan';
  }
}

/**
 * Show order success modal
 */
function showOrderSuccess(orderData) {
  document.getElementById('ticketTime').textContent = new Date().toLocaleString('id-ID');
  document.getElementById('ticketQueue').textContent = orderData.queueNumber;
  
  const itemsHTML = orderData.items.map(item => `
    <div class="ticket__row">
      <span>${sanitizeInput(item.name)}</span>
      <span>${item.qty}x</span>
      <span>${formatCurrency(item.price * item.qty)}</span>
    </div>
  `).join('');
  
  document.getElementById('ticketItems').innerHTML = itemsHTML;
  document.getElementById('ticketTypePay').textContent = 
    `${state.orderType} • ${state.payment}`;
  document.getElementById('ticketTotal').textContent = 
    formatCurrency(orderData.total);

  const modal = document.getElementById('modal');
  modal.setAttribute('aria-hidden', 'false');
  modal.classList.add('modal--show');

  setupModalHandlers();
}

/**
 * Setup modal handlers
 */
function setupModalHandlers() {
  const modal = document.getElementById('modal');
  const closeButtons = modal.querySelectorAll('[data-close="true"]');

  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      modal.setAttribute('aria-hidden', 'true');
      modal.classList.remove('modal--show');
    });
  });
}

/**
 * Reset form
 */
function resetForm() {
  state.buyerName = '';
  state.orderType = '';
  state.payment = '';
  state.items = [];

  document.getElementById('buyerName').value = '';
  document.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.checked = false;
  });
  document.querySelectorAll('.qty-input').forEach(input => {
    input.value = 0;
  });

  updateSummary();
}

// ============ DATA LOADING ============

/**
 * Load menu items
 */
async function loadMenuItems() {
  try {
    const response = await fetchAPI('/menu');
    
    const icecream = response.filter(item => item.category === 'icecream');
    const floats = response.filter(item => item.category === 'float');

    renderMenuItems(icecream, 'icecreamGrid');
    renderMenuItems(floats, 'floatGrid');

  } catch (error) {
    showError('Gagal memuat menu');
  }
}

/**
 * Load queue count
 */
async function loadQueueCount() {
  try {
    const response = await fetchAPI('/queue/today');
    const queueChip = document.getElementById('queueChip');
    queueChip.textContent = `Antrian hari ini: ${response.count}`;
  } catch (error) {
    console.warn('Could not load queue count');
  }
}

/**
 * Load system status
 */
async function loadSystemStatus() {
  try {
    const response = await fetchAPI('/status');
    const statusBtn = document.getElementById('statusBtn');
    const statusIndicator = document.getElementById('statusIndicator');
    
    state.systemStatus = response.status;
    
    if (response.status === 'online') {
      statusIndicator.style.color = '#10b981';
      statusBtn.textContent = '● Online';
    } else {
      statusIndicator.style.color = '#ef4444';
      statusBtn.textContent = '● Offline';
      showError('Sistem sedang maintenance');
    }
  } catch (error) {
    console.warn('Could not load system status');
  }
}

// ============ SERVICE WORKER ============

/**
 * Register service worker for PWA
 */
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(registration => {
        console.log('Service Worker registered:', registration);
      })
      .catch(error => {
        console.warn('Service Worker registration failed:', error);
      });
  }
}

// ============ INITIALIZATION ============

function init() {
  updateClock();
  setInterval(updateClock, 60000);

  initializeFormListeners();
  loadMenuItems();
  loadQueueCount();
  loadSystemStatus();
  registerServiceWorker();

  // Refresh data setiap 5 menit
  setInterval(loadQueueCount, 5 * 60 * 1000);
  setInterval(loadSystemStatus, 5 * 60 * 1000);

  updateSummary();
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}