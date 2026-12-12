// Credential digests for private admin authentication (no plaintext stored in UI/source)
const ADMIN_EMAIL_HASH = 'f3de42b4fde53f727ed65d1536ae9d2acd5e3679c871f0ac731075b6f147e2db';
const DEFAULT_ADMIN_PASS_HASH = '12a9c07f237c20cc5725c27e55d4be426ad1aa49c49d5fb1ee5faed3ccc998c6';

const ADMIN_PASS_OVERRIDE_KEY = 'lapzone_admin_pass_hash_v2';
const ADMIN_SESSION_KEY = 'lapzone_admin_session';

function sha256(str) {
    const bytes = new TextEncoder().encode(str);
    const K = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const buf = new Uint8Array(paddedLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    const w = new Uint32Array(64);
    for (let offset = 0; offset < paddedLen; offset += 64) {
        for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
        for (let i = 16; i < 64; i++) {
            const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
            const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
        }
        let [a, b, c, d, e, f, g, h] = H;
        for (let i = 0; i < 64; i++) {
            const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
            const ch = (e & f) ^ (~e & g);
            const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
            const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const temp2 = (S0 + maj) >>> 0;
            h = g;
            g = f;
            f = e;
            e = (d + temp1) >>> 0;
            d = c;
            c = b;
            b = a;
            a = (temp1 + temp2) >>> 0;
        }
        H[0] = (H[0] + a) >>> 0;
        H[1] = (H[1] + b) >>> 0;
        H[2] = (H[2] + c) >>> 0;
        H[3] = (H[3] + d) >>> 0;
        H[4] = (H[4] + e) >>> 0;
        H[5] = (H[5] + f) >>> 0;
        H[6] = (H[6] + g) >>> 0;
        H[7] = (H[7] + h) >>> 0;
    }
    return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

const adminState = {
    tab: 'overview',
    productSearch: '',
    productCategory: 'all',
    orderStatus: 'all',
};

const els = {
    loginView: document.getElementById('adminLoginView'),
    dashboardView: document.getElementById('adminDashboardView'),
    loginForm: document.getElementById('adminLoginForm'),
    loginAlert: document.getElementById('adminLoginAlert'),
    emailInput: document.getElementById('adminEmailInput'),
    passwordInput: document.getElementById('adminPasswordInput'),
    rememberCheck: document.getElementById('adminRemember'),
    pageTitle: document.getElementById('adminPageTitle'),
    adminNav: document.getElementById('adminNav'),
    navProductCount: document.getElementById('navProductCount'),
    navOrderCount: document.getElementById('navOrderCount'),
    kpiGrid: document.getElementById('kpiGrid'),
    recentOrdersBody: document.getElementById('recentOrdersBody'),
    categoryBars: document.getElementById('categoryBars'),
    adminProductsBody: document.getElementById('adminProductsBody'),
    adminProductSearch: document.getElementById('adminProductSearch'),
    adminCategoryFilter: document.getElementById('adminCategoryFilter'),
    adminOrdersBody: document.getElementById('adminOrdersBody'),
    orderStatusFilter: document.getElementById('orderStatusFilter'),
    adminCustomersBody: document.getElementById('adminCustomersBody'),
    productModal: document.getElementById('productModal'),
    productModalTitle: document.getElementById('productModalTitle'),
    productForm: document.getElementById('productForm'),
    orderDetailModal: document.getElementById('orderDetailModal'),
    orderModalContent: document.getElementById('orderModalContent'),
    changeAdminPwForm: document.getElementById('changeAdminPwForm'),
    securityAlert: document.getElementById('securityAlert'),
    toast: document.getElementById('toast'),
};

function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => els.toast.classList.remove('show'), 2500);
}

function getActiveAdminPassHash() {
    return localStorage.getItem(ADMIN_PASS_OVERRIDE_KEY) || DEFAULT_ADMIN_PASS_HASH;
}

function isAdminAuthenticated() {
    return (
        sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active' ||
        localStorage.getItem(ADMIN_SESSION_KEY) === 'active'
    );
}

function renderAuthGate() {
    const authed = isAdminAuthenticated();
    els.loginView.hidden = authed;
    els.dashboardView.hidden = !authed;
    if (authed) {
        renderDashboard();
    }
}

function getStatusClass(status) {
    if (status === 'Hoàn thành') return 'status-done';
    if (status === 'Đang giao') return 'status-shipping';
    if (status === 'Đã hủy') return 'status-cancel';
    return 'status-pending';
}

function switchTab(tabName) {
    adminState.tab = tabName;
    const titles = {
        overview: 'Tổng quan hệ thống',
        products: 'Quản lý kho Laptop',
        orders: 'Quản lý đơn hàng',
        customers: 'Danh sách khách hàng',
        security: 'Bảo mật tài khoản Admin',
    };
    els.pageTitle.textContent = titles[tabName] || 'Quản trị';

    els.adminNav.querySelectorAll('.admin-nav-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    document.querySelectorAll('.admin-tab-panel').forEach((panel) => {
        const active = panel.id === `tab-${tabName}`;
        panel.hidden = !active;
        panel.classList.toggle('active', active);
    });
}

function renderDashboard() {
    const products = getStoredProducts();
    const orders = getStoredOrders();
    const customers = JSON.parse(localStorage.getItem('lapzone_users') || '[]');

    els.navProductCount.textContent = products.length;
    const pendingOrders = orders.filter((o) => o.status === 'Chờ xác nhận').length;
    els.navOrderCount.textContent = pendingOrders;

    const revenue = orders
        .filter((o) => o.status !== 'Đã hủy')
        .reduce((sum, o) => sum + Number(o.total || 0), 0);

    els.kpiGrid.innerHTML = `
    <div class="kpi-card">
      <span class="kpi-label">Doanh thu ước tính</span>
      <strong class="kpi-value">${formatVND(revenue)}</strong>
      <small>Không tính đơn đã hủy</small>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Tổng đơn hàng</span>
      <strong class="kpi-value">${orders.length}</strong>
      <small>${pendingOrders} đơn chờ xác nhận</small>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Mẫu laptop đang bán</span>
      <strong class="kpi-value">${products.length}</strong>
      <small>Đồng bộ trực tiếp trang chủ</small>
    </div>
    <div class="kpi-card">
      <span class="kpi-label">Khách hàng đăng ký</span>
      <strong class="kpi-value">${customers.length}</strong>
      <small>Tài khoản thành viên</small>
    </div>
  `;

    renderOverviewWidgets(products, orders);
    renderAdminProducts(products);
    renderAdminOrders(orders);
    renderAdminCustomers(customers);
}

function renderOverviewWidgets(products, orders) {
    const recent = orders.slice(0, 5);
    els.recentOrdersBody.innerHTML = recent.length ?
        recent
        .map(
            (o) => `
          <tr>
            <td><strong>${escapeHtml(o.orderCode)}</strong></td>
            <td>${escapeHtml(o.fullName)}</td>
            <td><strong>${formatVND(o.total)}</strong></td>
            <td><span class="status-pill ${getStatusClass(o.status)}">${escapeHtml(o.status)}</span></td>
          </tr>`
        )
        .join('') :
        '<tr><td colspan="4" style="text-align:center;color:#64748b">Chưa có đơn hàng nào.</td></tr>';

    const total = products.length || 1;
    els.categoryBars.innerHTML = Object.entries(CATEGORY_LABELS)
        .map(([key, label]) => {
            const count = products.filter((p) => p.category === key).length;
            const pct = Math.round((count / total) * 100);
            return `
        <div class="cat-bar-item">
          <div class="cat-bar-head">
            <span>${label}</span>
            <strong>${count} mẫu (${pct}%)</strong>
          </div>
          <div class="cat-bar-track">
            <div class="cat-bar-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
        })
        .join('');
}

function renderAdminProducts(products) {
    const q = adminState.productSearch.trim().toLowerCase();
    const filtered = products.filter((p) => {
        const matchCat = adminState.productCategory === 'all' || p.category === adminState.productCategory;
        const matchQ = !q ||
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.cpu.toLowerCase().includes(q);
        return matchCat && matchQ;
    });

    if (!filtered.length) {
        els.adminProductsBody.innerHTML =
            '<tr><td colspan="7" style="text-align:center;color:#64748b">Không tìm thấy sản phẩm phù hợp.</td></tr>';
        return;
    }

    els.adminProductsBody.innerHTML = filtered
        .map(
            (p) => `
      <tr>
        <td>#${p.id}</td>
        <td>
          <div style="display:flex;align-items:center;gap:0.65rem;">
            ${
              p.image
                ? `<img src="${escapeHtml(p.image)}" alt="" style="width:44px;height:34px;object-fit:contain;border-radius:6px;background:#f8fafc;padding:2px;flex-shrink:0;" />`
                : ''
            }
            <div>
              <strong>${escapeHtml(p.name)}</strong>
              <div class="table-sub">${escapeHtml(p.screen)} • ${escapeHtml(p.gpu)}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(p.brand)}</td>
        <td><span class="spec-pill">${escapeHtml(CATEGORY_LABELS[p.category] || p.category)}</span></td>
        <td>
          <div class="table-sub">${escapeHtml(p.cpu)}</div>
          <div class="table-sub">${escapeHtml(p.ram)} • ${escapeHtml(p.storage)}</div>
        </td>
        <td>
          <strong style="color:#2563eb">${formatVND(p.price)}</strong>
          <div class="table-sub" style="text-decoration:line-through">${formatVND(p.oldPrice)}</div>
        </td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-outline btn-sm" data-prod-action="edit" data-id="${p.id}">
              Sửa
            </button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-prod-action="delete" data-id="${p.id}">
              Xóa
            </button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

function renderAdminOrders(orders) {
  const filtered =
    adminState.orderStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === adminState.orderStatus);

  if (!filtered.length) {
    els.adminOrdersBody.innerHTML =
      '<tr><td colspan="6" style="text-align:center;color:#64748b">Chưa có đơn hàng ở trạng thái này.</td></tr>';
    return;
  }

  const statuses = ['Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'];
  els.adminOrdersBody.innerHTML = filtered
    .map(
      (o) => `
      <tr>
        <td>
          <strong>${escapeHtml(o.orderCode)}</strong>
          <div class="table-sub">${escapeHtml(o.createdAt || '')}</div>
        </td>
        <td>
          <strong>${escapeHtml(o.fullName)}</strong>
          <div class="table-sub">${escapeHtml(o.phone)}</div>
        </td>
        <td>${escapeHtml(PAYMENT_LABELS[o.payment] || o.payment)}</td>
        <td><strong>${formatVND(o.total)}</strong></td>
        <td>
          <select class="status-select ${getStatusClass(o.status)}" data-order-code="${escapeHtml(o.orderCode)}">
            ${statuses
              .map((st) => `<option value="${st}" ${st === o.status ? 'selected' : ''}>${st}</option>`)
              .join('')}
          </select>
        </td>
        <td>
          <button type="button" class="btn btn-outline btn-sm" data-view-order="${escapeHtml(o.orderCode)}">
            Xem
          </button>
        </td>
      </tr>
    `
    )
    .join('');
}

function renderAdminCustomers(customers) {
  if (!customers.length) {
    els.adminCustomersBody.innerHTML =
      '<tr><td colspan="4" style="text-align:center;color:#64748b">Chưa có khách hàng đăng ký.</td></tr>';
    return;
  }

  els.adminCustomersBody.innerHTML = customers
    .map(
      (c, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(c.fullName)}</strong></td>
        <td>${escapeHtml(c.email)}</td>
        <td>${escapeHtml(c.phone)}</td>
      </tr>
    `
    )
    .join('');
}

function openProductModal(product = null) {
  els.productModalTitle.textContent = product ? `Chỉnh sửa: ${product.name}` : 'Thêm laptop mới';
  document.getElementById('prodId').value = product ? product.id : '';
  document.getElementById('prodName').value = product ? product.name : '';
  document.getElementById('prodBrand').value = product ? product.brand : '';
  document.getElementById('prodCategory').value = product ? product.category : 'gaming';
  document.getElementById('prodWeight').value = product ? product.weight : '';
  document.getElementById('prodPrice').value = product ? product.price : '';
  document.getElementById('prodOldPrice').value = product ? product.oldPrice : '';
  document.getElementById('prodCpu').value = product ? product.cpu : '';
  document.getElementById('prodRam').value = product ? product.ram : '';
  document.getElementById('prodStorage').value = product ? product.storage : '';
  document.getElementById('prodScreen').value = product ? product.screen : '';
  document.getElementById('prodGpu').value = product ? product.gpu : '';
  els.productModal.classList.add('open');
}

function openOrderModal(orderCode) {
  const order = getStoredOrders().find((o) => o.orderCode === orderCode);
  if (!order) return;

  els.orderModalContent.innerHTML = `
    <h3 id="orderModalTitle" style="margin-top:0">Chi tiết đơn hàng ${escapeHtml(order.orderCode)}</h3>
    <table class="detail-specs">
      <tr><th>Khách hàng</th><td>${escapeHtml(order.fullName)}</td></tr>
      <tr><th>Số điện thoại</th><td>${escapeHtml(order.phone)}</td></tr>
      <tr><th>Địa chỉ</th><td>${escapeHtml(order.address)}</td></tr>
      <tr><th>Thời gian đặt</th><td>${escapeHtml(order.createdAt || '-')}</td></tr>
      <tr><th>Thanh toán</th><td>${escapeHtml(PAYMENT_LABELS[order.payment] || order.payment)}</td></tr>
      <tr><th>Trạng thái</th><td><span class="status-pill ${getStatusClass(order.status)}">${escapeHtml(order.status)}</span></td></tr>
    </table>
    <h4 style="margin:0.75rem 0 0.5rem">Sản phẩm đã đặt</h4>
    <table class="detail-specs">
      ${(order.items || [])
        .map(
          (item) => `
          <tr>
            <td>${escapeHtml(item.name)} × ${item.qty}</td>
            <td style="text-align:right"><strong>${formatVND(item.price * item.qty)}</strong></td>
          </tr>`
        )
        .join('')}
      ${
        order.discount > 0
          ? `<tr>
              <th>Voucher ${order.voucherCode ? `(${escapeHtml(order.voucherCode)})` : ''}</th>
              <td style="text-align:right;color:#10b981;"><strong>-${formatVND(order.discount)}</strong></td>
            </tr>`
          : ''
      }
      <tr>
        <th>Tổng thanh toán</th>
        <td style="text-align:right"><strong style="color:#2563eb;font-size:1.1rem">${formatVND(order.total)}</strong></td>
      </tr>
    </table>
  `;
  els.orderDetailModal.classList.add('open');
}

// Login events
document.getElementById('toggleAdminPw').onclick = () => {
  const isPw = els.passwordInput.type === 'password';
  els.passwordInput.type = isPw ? 'text' : 'password';
};

els.loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  els.loginAlert.hidden = true;

  const email = els.emailInput.value.trim().toLowerCase();
  const password = els.passwordInput.value;

  if (!email || !password) {
    els.loginAlert.textContent = 'Vui lòng nhập đầy đủ email và mật khẩu quản trị.';
    els.loginAlert.hidden = false;
    return;
  }

  const emailOk = sha256(email) === ADMIN_EMAIL_HASH;
  const passOk = sha256(password) === getActiveAdminPassHash();

  if (!emailOk || !passOk) {
    els.loginAlert.textContent = 'Thông tin đăng nhập quản trị không hợp lệ.';
    els.loginAlert.hidden = false;
    return;
  }

  sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
  if (els.rememberCheck.checked) {
    localStorage.setItem(ADMIN_SESSION_KEY, 'active');
  }
  els.loginForm.reset();
  renderAuthGate();
  showToast('Đăng nhập quyền Quản trị viên thành công');
});

document.getElementById('adminLogoutBtn').onclick = () => {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  localStorage.removeItem(ADMIN_SESSION_KEY);
  renderAuthGate();
  showToast('Đã đăng xuất khỏi trang quản trị');
};

// Navigation & Filters
els.adminNav.addEventListener('click', (e) => {
  const btn = e.target.closest('.admin-nav-btn');
  if (!btn) return;
  switchTab(btn.dataset.tab);
});

document.getElementById('jumpOrdersBtn').onclick = () => switchTab('orders');

els.adminProductSearch.addEventListener('input', (e) => {
  adminState.productSearch = e.target.value;
  renderAdminProducts(getStoredProducts());
});

els.adminCategoryFilter.addEventListener('change', (e) => {
  adminState.productCategory = e.target.value;
  renderAdminProducts(getStoredProducts());
});

document.getElementById('addProductBtn').onclick = () => openProductModal(null);

document.getElementById('resetCatalogBtn').onclick = () => {
  const catalog = getDefaultCatalog();
  saveStoredProducts(catalog);
  renderDashboard();
  showToast(`Đã khôi phục danh mục ${catalog.length} laptop mặc định`);
};

els.adminProductsBody.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-prod-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const products = getStoredProducts();
  const target = products.find((p) => p.id === id);
  if (!target) return;

  if (btn.dataset.prodAction === 'edit') {
    openProductModal(target);
    return;
  }
  if (btn.dataset.prodAction === 'delete') {
    const next = products.filter((p) => p.id !== id);
    saveStoredProducts(next);
    renderDashboard();
    showToast(`Đã xóa "${target.name}"`);
  }
});

els.productForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const idVal = document.getElementById('prodId').value;
  const products = getStoredProducts();

  const payload = {
    id: idVal ? Number(idVal) : Math.max(0, ...products.map((p) => p.id)) + 1,
    name: document.getElementById('prodName').value.trim(),
    brand: document.getElementById('prodBrand').value.trim(),
    category: document.getElementById('prodCategory').value,
    weight: document.getElementById('prodWeight').value.trim(),
    price: Number(document.getElementById('prodPrice').value),
    oldPrice: Number(document.getElementById('prodOldPrice').value),
    cpu: document.getElementById('prodCpu').value.trim(),
    ram: document.getElementById('prodRam').value.trim(),
    storage: document.getElementById('prodStorage').value.trim(),
    screen: document.getElementById('prodScreen').value.trim(),
    gpu: document.getElementById('prodGpu').value.trim(),
  };

  if (idVal) {
    const idx = products.findIndex((p) => String(p.id) === String(payload.id));
    if (idx !== -1) products[idx] = { ...products[idx], ...payload };
    showToast(`Đã cập nhật "${payload.name}"`);
  } else {
    products.unshift(payload);
    showToast(`Đã thêm "${payload.name}"`);
  }

  saveStoredProducts(products);
  els.productModal.classList.remove('open');
  renderDashboard();
});

els.orderStatusFilter.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  els.orderStatusFilter.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  adminState.orderStatus = btn.dataset.status;
  renderAdminOrders(getStoredOrders());
});

els.adminOrdersBody.addEventListener('change', (e) => {
  const select = e.target.closest('.status-select');
  if (!select) return;
  const code = select.dataset.orderCode;
  const orders = getStoredOrders();
  const order = orders.find((o) => o.orderCode === code);
  if (!order) return;
  order.status = select.value;
  saveStoredOrders(orders);
  renderDashboard();
  showToast(`Đơn ${code} → ${order.status}`);
});

els.adminOrdersBody.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-view-order]');
  if (!btn) return;
  openOrderModal(btn.dataset.viewOrder);
});

els.changeAdminPwForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(els.changeAdminPwForm);
  const currentPw = String(fd.get('currentPw') || '');
  const newPw = String(fd.get('newPw') || '');
  const confirmPw = String(fd.get('confirmPw') || '');

  els.securityAlert.hidden = true;
  if (sha256(currentPw) !== getActiveAdminPassHash()) {
    els.securityAlert.textContent = 'Mật khẩu hiện tại không đúng.';
    els.securityAlert.className = 'auth-alert error';
    els.securityAlert.hidden = false;
    return;
  }
  if (newPw.length < 6) {
    els.securityAlert.textContent = 'Mật khẩu mới phải từ 6 ký tự trở lên.';
    els.securityAlert.className = 'auth-alert error';
    els.securityAlert.hidden = false;
    return;
  }
  if (newPw !== confirmPw) {
    els.securityAlert.textContent = 'Mật khẩu xác nhận không khớp.';
    els.securityAlert.className = 'auth-alert error';
    els.securityAlert.hidden = false;
    return;
  }

  localStorage.setItem(ADMIN_PASS_OVERRIDE_KEY, sha256(newPw));
  els.changeAdminPwForm.reset();
  els.securityAlert.textContent = 'Đã cập nhật mật khẩu quản trị viên thành công!';
  els.securityAlert.className = 'auth-alert success';
  els.securityAlert.hidden = false;
});

document.getElementById('resetAdminPwBtn').onclick = () => {
  localStorage.removeItem(ADMIN_PASS_OVERRIDE_KEY);
  els.securityAlert.textContent = 'Đã khôi phục mật khẩu quản trị về mật khẩu được cấp ban đầu.';
  els.securityAlert.className = 'auth-alert success';
  els.securityAlert.hidden = false;
};

document.getElementById('closeProductModalBtn').onclick = () => els.productModal.classList.remove('open');
els.productModal.onclick = (e) => {
  if (e.target === els.productModal) els.productModal.classList.remove('open');
};

document.getElementById('closeOrderModalBtn').onclick = () => els.orderDetailModal.classList.remove('open');
els.orderDetailModal.onclick = (e) => {
  if (e.target === els.orderDetailModal) els.orderDetailModal.classList.remove('open');
};

// Init
renderAuthGate();
