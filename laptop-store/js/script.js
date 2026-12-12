const BANK_ACCOUNTS = {
    Vietcombank: {
        name: 'Vietcombank',
        account: '1028 6688 9999',
        owner: 'CONG TY TNHH LAPZONE',
        branch: 'CN TP.HCM',
    },
    'MB Bank': {
        name: 'MB Bank',
        account: '8888 6868 9999',
        owner: 'CONG TY TNHH LAPZONE',
        branch: 'Sở Giao Dịch',
    },
    Techcombank: {
        name: 'Techcombank',
        account: '1903 7788 6655',
        owner: 'CONG TY TNHH LAPZONE',
        branch: 'CN Sài Gòn',
    },
    ACB: {
        name: 'ACB',
        account: '2868 9988 77',
        owner: 'CONG TY TNHH LAPZONE',
        branch: 'CN Nguyễn Văn Cừ',
    },
};

const VOUCHER_KEY = 'lapzone_voucher';
const CLAIMED_VOUCHERS_KEY = 'lapzone_claimed_vouchers';

const state = {
    category: 'all',
    search: '',
    sort: 'featured',
    voucherCode: localStorage.getItem(VOUCHER_KEY) || '',
    claimedVouchers: JSON.parse(localStorage.getItem(CLAIMED_VOUCHERS_KEY) || '[]'),
    selectedBank: 'Vietcombank',
    installmentMonths: 6,
    orderCode: 'LZ' + Math.floor(100000 + Math.random() * 900000),
    cart: JSON.parse(localStorage.getItem('lapzone_cart') || '[]'),
};

const els = {
    productGrid: document.getElementById('productGrid'),
    heroShowcase: document.getElementById('heroShowcase'),
    voucherGrid: document.getElementById('voucherGrid'),
    cartVoucherList: document.getElementById('cartVoucherList'),
    filterBar: document.getElementById('filterBar'),
    searchInput: document.getElementById('searchInput'),
    sortSelect: document.getElementById('sortSelect'),
    authActions: document.getElementById('authActions'),
    cartCount: document.getElementById('cartCount'),
    cartDrawer: document.getElementById('cartDrawer'),
    cartBackdrop: document.getElementById('cartBackdrop'),
    cartItems: document.getElementById('cartItems'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartDiscount: document.getElementById('cartDiscount'),
    discountRow: document.getElementById('discountRow'),
    cartTotal: document.getElementById('cartTotal'),
    promoInput: document.getElementById('promoInput'),
    applyPromoBtn: document.getElementById('applyPromoBtn'),
    clearPromoBtn: document.getElementById('clearPromoBtn'),
    promoMsg: document.getElementById('promoMsg'),
    detailModal: document.getElementById('detailModal'),
    detailContent: document.getElementById('detailContent'),
    checkoutModal: document.getElementById('checkoutModal'),
    checkoutForm: document.getElementById('checkoutForm'),
    checkoutItemCount: document.getElementById('checkoutItemCount'),
    checkoutTotalAmount: document.getElementById('checkoutTotalAmount'),
    checkoutVoucherNote: document.getElementById('checkoutVoucherNote'),
    checkoutFullName: document.getElementById('checkoutFullName'),
    checkoutPhone: document.getElementById('checkoutPhone'),
    paymentMethods: document.getElementById('paymentMethods'),
    paymentDetails: document.getElementById('paymentDetails'),
    toast: document.getElementById('toast'),
};

const saveCart = () => {
    localStorage.setItem('lapzone_cart', JSON.stringify(state.cart));
};

const saveVoucher = () => {
    if (state.voucherCode) localStorage.setItem(VOUCHER_KEY, state.voucherCode);
    else localStorage.removeItem(VOUCHER_KEY);
};

const saveClaimedVouchers = () => {
    localStorage.setItem(CLAIMED_VOUCHERS_KEY, JSON.stringify(state.claimedVouchers));
};

function isVoucherClaimed(code) {
    return state.claimedVouchers.includes(String(code || '').toUpperCase());
}

function claimVoucher(code, { notify = true } = {}) {
    const found = findVoucher(code);
    if (!found) return;
    if (!isVoucherClaimed(found.code)) {
        state.claimedVouchers.push(found.code);
        saveClaimedVouchers();
    }
    renderVouchers();
    renderCart();
    if (notify) {
        showToast(`🎉 Đã nhận voucher ${found.code}! Bạn có thể sao chép hoặc áp dụng ngay.`);
    }
}

function syncCartWithCatalog() {
    const catalog = getStoredProducts();
    const byId = new Map(catalog.map((p) => [String(p.id), p]));
    let changed = false;
    const nextCart = [];

    for (const item of state.cart) {
        const prod = byId.get(String(item.id));
        if (!prod) {
            changed = true;
            continue;
        }
        const qty = Math.max(1, Number(item.qty) || 1);
        if (
            item.name !== prod.name ||
            item.price !== prod.price ||
            item.image !== (prod.image || '') ||
            item.qty !== qty
        ) {
            changed = true;
        }
        nextCart.push({
            id: prod.id,
            name: prod.name,
            price: prod.price,
            image: prod.image || '',
            qty,
        });
    }

    state.cart = nextCart;
    if (changed) saveCart();
}

function getCartTotals() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const voucherResult = state.voucherCode ?
        evaluateVoucher(state.voucherCode, subtotal) :
        { valid: false, discount: 0, voucher: null, reason: '' };
    const discount = voucherResult.valid ? voucherResult.discount : 0;
    return {
        totalQty,
        subtotal,
        discount,
        total: Math.max(0, subtotal - discount),
        voucherResult,
    };
}

function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => els.toast.classList.remove('show'), 2400);
}

function getLaptopSvg(brand) {
    const accentMap = {
        Apple: '#2563eb',
        ASUS: '#dc2626',
        Dell: '#0284c7',
        Lenovo: '#e11d48',
        Acer: '#16a34a',
        HP: '#0ea5e9',
        MSI: '#b91c1c',
        LG: '#a21caf',
        Gigabyte: '#ea580c',
    };
    const color = accentMap[brand] || '#2563eb';
    return `
    <svg width="160" height="105" viewBox="0 0 160 105" fill="none" aria-hidden="true">
      <rect x="20" y="10" width="120" height="74" rx="8" fill="#0f172a" stroke="#334155" stroke-width="3"/>
      <rect x="26" y="16" width="108" height="62" rx="4" fill="${color}" fill-opacity="0.22"/>
      <path d="M35 66L65 36L88 55L110 30L128 66H35Z" fill="${color}" fill-opacity="0.5"/>
      <path d="M8 86H152L144 96H16L8 86Z" fill="#94a3b8"/>
      <rect x="66" y="88" width="28" height="3" rx="1.5" fill="#475569"/>
    </svg>
  `;
}

function renderHeroFeatured() {
    if (!els.heroShowcase) return;
    const products = getStoredProducts();
    const featured =
        products.find((p) => Number(p.id) === 104 && p.image) ||
        products.find((p) => p.image) ||
        products[0];
    if (!featured) return;

    const discount =
        featured.oldPrice > featured.price ?
        Math.round(((featured.oldPrice - featured.price) / featured.oldPrice) * 100) :
        0;

    els.heroShowcase.dataset.featuredId = String(featured.id);
    els.heroShowcase.innerHTML = `
    <div class="hero-showcase-top">
      <span class="hero-featured-pill">🔥 Nổi bật hôm nay</span>
      ${discount > 0 ? `<span class="hero-discount-pill">-${discount}%</span>` : ''}
    </div>
    <div class="hero-showcase-img-wrap">
      ${
        featured.image
          ? `<img src="${escapeHtml(featured.image)}" alt="${escapeHtml(featured.name)}" class="hero-laptop-img" />`
          : getLaptopSvg(featured.brand)
      }
    </div>
    <div class="hero-showcase-info">
      <div class="hero-showcase-brand">${escapeHtml(featured.brand)} • ${escapeHtml(featured.cpu)} • ${escapeHtml(featured.ram)}</div>
      <strong class="hero-showcase-title">${escapeHtml(featured.name)}</strong>
      <div class="hero-showcase-price">
        <span>${formatVND(featured.price)}</span>
        ${featured.oldPrice > featured.price ? `<small>${formatVND(featured.oldPrice)}</small>` : ''}
      </div>
    </div>
    <div class="hero-float-stat">
      <span>100% Chính hãng</span>
      <strong>Đổi mới 15 ngày</strong>
    </div>
  `;
}

function updateCategoryCounts() {
  const all = getStoredProducts();
  const baseLabels = {
    all: 'Tất cả',
    gaming: 'Gaming',
    office: 'Văn phòng',
    creator: 'Đồ họa',
    ultrabook: 'Mỏng nhẹ',
  };
  els.filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
    const cat = btn.dataset.category;
    const count = cat === 'all' ? all.length : all.filter((p) => (p.deviceType || 'laptop') === cat).length;
    const label = { all: 'Tất cả', smartphone: 'Điện thoại', laptop: 'Laptop' }[cat] || baseLabels[cat] || cat;
    btn.textContent = `${label} (${count})`;
  });
}

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  const list = getStoredProducts().filter((p) => {
    const matchCategory = state.category === 'all' || (p.deviceType || 'laptop') === state.category;
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      (p.cpu || '').toLowerCase().includes(q) ||
      (p.ram || '').toLowerCase().includes(q) ||
      (p.storage || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  return list;
}

function resetProductFilters() {
  state.category = 'all';
  state.search = '';
  state.sort = 'featured';
  els.searchInput.value = '';
  els.sortSelect.value = 'featured';
  els.filterBar.querySelectorAll('.filter-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.category === 'all');
  });
  renderProducts();
}

function renderProducts() {
  updateCategoryCounts();
  const items = getFilteredProducts();
  if (!items.length) {
    els.productGrid.innerHTML = `
      <div class="empty-state">
        <p style="margin:0 0 0.75rem;">Không tìm thấy laptop phù hợp với bộ lọc hiện tại.</p>
        <button type="button" class="btn btn-primary btn-sm" id="resetFiltersBtn">Xem tất cả laptop</button>
      </div>
    `;
    document.getElementById('resetFiltersBtn').onclick = resetProductFilters;
    return;
  }

  els.productGrid.innerHTML = items
    .map((p, idx) => {
      const discount = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
      const delay = Math.min(idx * 35, 350);
      const thumbMarkup = p.image
        ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" data-fallback-brand="${escapeHtml(p.brand)}" />`
        : getLaptopSvg(p.brand);
      return `
        <article class="product-card" style="animation-delay: ${delay}ms">
          <div class="product-thumb">
            ${discount > 0 ? `<span class="discount-tag">-${discount}%</span>` : ''}
            <span class="brand-tag">${escapeHtml(p.brand)}</span>
            ${thumbMarkup}
          </div>
          <div class="product-body">
            <h3 class="product-title">${escapeHtml(p.name)}</h3>
            <div class="specs-list">
              <span class="spec-pill">${escapeHtml(p.cpu)}</span>
              <span class="spec-pill">${escapeHtml(p.ram)}</span>
              <span class="spec-pill">${escapeHtml(p.storage)}</span>
              <span class="spec-pill">${escapeHtml(p.screen)}</span>
            </div>
            <div class="price-row">
              <span class="price-now">${formatVND(p.price)}</span>
              ${p.oldPrice > p.price ? `<span class="price-old">${formatVND(p.oldPrice)}</span>` : ''}
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-outline btn-sm" data-action="detail" data-id="${escapeHtml(p.id)}">
                Chi tiết
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-action="add" data-id="${escapeHtml(p.id)}">
                + Giỏ hàng
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function applyVoucherCode(code, { notify = true } = {}) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) {
    state.voucherCode = '';
    saveVoucher();
    els.promoInput.value = '';
    renderCart();
    renderVouchers();
    return;
  }

  const found = findVoucher(clean);
  if (!found) {
    state.voucherCode = '';
    saveVoucher();
    els.promoMsg.textContent = 'Mã voucher không tồn tại hoặc đã hết hạn.';
    els.promoMsg.style.color = '#ef4444';
    renderCart();
    renderVouchers();
    if (notify) showToast('Mã voucher không hợp lệ.');
    return;
  }

  if (!isVoucherClaimed(found.code)) {
    state.claimedVouchers.push(found.code);
    saveClaimedVouchers();
  }
  state.voucherCode = found.code;
  saveVoucher();
  els.promoInput.value = found.code;
  renderCart();
  renderVouchers();

  if (notify) {
    const { voucherResult } = getCartTotals();
    showToast(voucherResult.reason);
  }
}

function renderVouchers() {
  if (!els.voucherGrid) return;

  if (!els.voucherGrid.children.length) {
    els.voucherGrid.innerHTML = VOUCHERS.map((v) => `
      <article class="voucher-card" data-voucher-card="${escapeHtml(v.code)}">
        <div class="voucher-head">
          <span class="voucher-badge">${escapeHtml(v.badge)}</span>
          <code class="voucher-code locked">🔒 Chưa nhận</code>
        </div>
        <h3 class="voucher-title">${escapeHtml(v.title)}</h3>
        <p class="voucher-desc">${escapeHtml(v.desc)}</p>
        <div class="voucher-actions"></div>
      </article>
    `).join('');
  }

  els.voucherGrid.querySelectorAll('[data-voucher-card]').forEach((card) => {
    const code = card.dataset.voucherCard;
    const claimed = isVoucherClaimed(code);
    const isSelected = state.voucherCode === code;

    card.classList.toggle('claimed', claimed);
    card.classList.toggle('active', claimed && isSelected);

    const codeEl = card.querySelector('.voucher-code');
    if (codeEl) {
      codeEl.textContent = claimed ? code : '🔒 Chưa nhận';
      codeEl.classList.toggle('locked', !claimed);
      codeEl.classList.toggle('revealed', claimed);
    }

    const actionsEl = card.querySelector('.voucher-actions');
    if (actionsEl) {
      actionsEl.innerHTML = claimed
        ? `
          <button type="button" class="btn btn-outline btn-sm" data-voucher-copy="${escapeHtml(code)}">
            Sao chép
          </button>
          <button type="button" class="btn ${isSelected ? 'btn-outline' : 'btn-primary'} btn-sm" data-voucher-apply="${escapeHtml(code)}">
            ${isSelected ? '✓ Đang chọn' : 'Áp dụng'}
          </button>
        `
        : `
          <button type="button" class="btn btn-primary btn-sm" data-voucher-claim="${escapeHtml(code)}">
            🎁 Nhận voucher
          </button>
        `;
    }
  });
}

function renderCartVouchers(subtotal) {
  if (!els.cartVoucherList) return;
  const claimed = VOUCHERS.filter((v) => isVoucherClaimed(v.code));
  if (!claimed.length) {
    els.cartVoucherList.innerHTML = `
      <button type="button" class="voucher-chip" data-goto-vouchers="1">
        🎁 Chưa có mã — Nhận voucher ngay
      </button>
    `;
    return;
  }

  els.cartVoucherList.innerHTML = claimed
    .map((v) => {
      const isSelected = state.voucherCode === v.code;
      const eligible = subtotal >= v.minOrder;
      return `
        <button
          type="button"
          class="voucher-chip ${isSelected ? 'active' : ''} ${eligible ? '' : 'locked'}"
          data-cart-voucher="${escapeHtml(v.code)}"
          title="${escapeHtml(v.title + ' — ' + v.desc)}"
        >
          <span>${escapeHtml(v.code)}</span>
          <small>${v.type === 'percent' ? `-${v.value}%` : `-${Math.round(v.value / 1000)}K`}</small>
        </button>
      `;
    })
    .join('');
}

function renderCart() {
  syncCartWithCatalog();
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  els.cartCount.textContent = totalQty;

  if (!state.cart.length) {
    els.cartItems.innerHTML = '<p style="color:#64748b;text-align:center;margin-top:2rem;">Giỏ hàng đang trống.</p>';
  } else {
    els.cartItems.innerHTML = state.cart
      .map(
        (item) => `
        <div class="cart-item">
          <div class="cart-item-main">
            ${
              item.image
                ? `<img class="cart-item-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />`
                : ''
            }
            <div>
              <h4>${escapeHtml(item.name)}</h4>
              <div class="cart-item-price">${formatVND(item.price)}</div>
              <div class="qty-controls">
                <button type="button" class="qty-btn" data-cart-action="dec" data-id="${escapeHtml(item.id)}">-</button>
                <span>${item.qty}</span>
                <button type="button" class="qty-btn" data-cart-action="inc" data-id="${escapeHtml(item.id)}">+</button>
              </div>
            </div>
          </div>
          <button type="button" class="remove-btn" data-cart-action="remove" data-id="${escapeHtml(item.id)}">Xóa</button>
        </div>
      `
      )
      .join('');
  }

  const { subtotal, discount, total, voucherResult } = getCartTotals();
  renderCartVouchers(subtotal);

  els.promoInput.value = state.voucherCode;
  els.clearPromoBtn.hidden = !state.voucherCode;
  if (state.voucherCode) {
    els.promoMsg.textContent = voucherResult.reason;
    els.promoMsg.style.color = voucherResult.valid ? '#10b981' : '#f59e0b';
  } else if (els.promoMsg.style.color !== 'rgb(239, 68, 68)') {
    els.promoMsg.textContent = '';
  }

  els.cartSubtotal.textContent = formatVND(subtotal);
  els.discountRow.hidden = discount === 0;
  els.cartDiscount.textContent = '-' + formatVND(discount);
  els.cartTotal.textContent = formatVND(total);
}

function addToCart(id) {
  const product = getStoredProducts().find((p) => String(p.id) === String(id));
  if (!product) return;

  const existing = state.cart.find((c) => String(c.id) === String(id));
  if (existing) existing.qty += 1;
  else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || '',
      qty: 1,
    });
  }

  saveCart();
  renderCart();
  els.cartCount.classList.remove('bump');
  void els.cartCount.offsetWidth;
  els.cartCount.classList.add('bump');
  showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
}

function openDetailModal(id) {
  const p = getStoredProducts().find((item) => String(item.id) === String(id));
  if (!p) return;

  const detailMedia = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" style="max-height:180px;max-width:100%;object-fit:contain;" />`
    : getLaptopSvg(p.brand);

  els.detailContent.innerHTML = `
    <h3 id="detailTitle" style="margin-top:0">${escapeHtml(p.name)}</h3>
    <div style="text-align:center;padding:1rem;background:#f8fafc;border-radius:12px;margin-bottom:1rem;">
      ${detailMedia}
    </div>
    ${p.description ? `<p style="font-size:0.9rem;color:#475569;margin:0 0 1rem;line-height:1.5;">${escapeHtml(p.description)}</p>` : ''}
    <table class="detail-specs">
      <tr><th>Hãng</th><td>${escapeHtml(p.brand)}</td></tr>
      <tr><th>Vi xử lý</th><td>${escapeHtml(p.cpu)}</td></tr>
      <tr><th>RAM</th><td>${escapeHtml(p.ram)}</td></tr>
      <tr><th>Ổ cứng</th><td>${escapeHtml(p.storage)}</td></tr>
      <tr><th>Màn hình</th><td>${escapeHtml(p.screen)}</td></tr>
      <tr><th>Trọng lượng</th><td>${escapeHtml(p.weight)}</td></tr>
      ${p.rating ? `<tr><th>Đánh giá</th><td>⭐ ${escapeHtml(p.rating)}</td></tr>` : ''}
    </table>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
      <strong style="font-size:1.3rem;color:#2563eb;">${formatVND(p.price)}</strong>
      <div style="display:flex;gap:0.5rem;">
        ${p.productUrl ? `<a href="${escapeHtml(p.productUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Xem Amazon ↗</a>` : ''}
        <button type="button" class="btn btn-primary" id="modalAddBtn">Thêm vào giỏ hàng</button>
      </div>
    </div>
  `;

  document.getElementById('modalAddBtn').onclick = () => {
    addToCart(p.id);
    els.detailModal.classList.remove('open');
  };
  els.detailModal.classList.add('open');
}

function toggleCart(open) {
  els.cartDrawer.classList.toggle('open', open);
  els.cartBackdrop.classList.toggle('open', open);
}

els.filterBar.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  els.filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  state.category = btn.dataset.category;
  renderProducts();
});

els.searchInput.addEventListener('input', (e) => {
  state.search = e.target.value;
  renderProducts();
});

els.sortSelect.addEventListener('change', (e) => {
  state.sort = e.target.value;
  renderProducts();
});

els.productGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.action === 'add') addToCart(id);
  if (btn.dataset.action === 'detail') openDetailModal(id);
});

els.productGrid.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    if (img.tagName !== 'IMG' || !img.dataset.fallbackBrand) return;
    img.outerHTML = getLaptopSvg(img.dataset.fallbackBrand);
  },
  true
);

els.cartItems.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cart-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  const item = state.cart.find((c) => String(c.id) === String(id));
  if (!item) return;

  const action = btn.dataset.cartAction;
  if (action === 'inc') item.qty += 1;
  if (action === 'dec') item.qty -= 1;
  if (action === 'remove' || item.qty <= 0) {
    state.cart = state.cart.filter((c) => String(c.id) !== String(id));
  }
  saveCart();
  renderCart();
});

document.getElementById('openCartBtn').onclick = () => toggleCart(true);
document.getElementById('closeCartBtn').onclick = () => toggleCart(false);
els.cartBackdrop.onclick = () => toggleCart(false);

document.getElementById('closeDetailBtn').onclick = () => els.detailModal.classList.remove('open');
els.detailModal.onclick = (e) => {
  if (e.target === els.detailModal) els.detailModal.classList.remove('open');
};

document.getElementById('copyPromoBtn').onclick = () => {
  navigator.clipboard?.writeText('LAPTOP10');
  applyVoucherCode('LAPTOP10', { notify: false });
  showToast('Đã sao chép & lưu mã giảm giá LAPTOP10');
};

els.applyPromoBtn.onclick = () => {
  applyVoucherCode(els.promoInput.value);
};

els.promoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    applyVoucherCode(els.promoInput.value);
  }
});

els.clearPromoBtn.onclick = () => {
  els.promoMsg.textContent = '';
  applyVoucherCode('', { notify: false });
  showToast('Đã gỡ mã voucher');
};

els.voucherGrid?.addEventListener('click', (e) => {
  const claimBtn = e.target.closest('[data-voucher-claim]');
  if (claimBtn) {
    claimVoucher(claimBtn.dataset.voucherClaim);
    return;
  }
  const copyBtn = e.target.closest('[data-voucher-copy]');
  if (copyBtn) {
    const code = copyBtn.dataset.voucherCopy;
    navigator.clipboard?.writeText(code);
    showToast(`Đã sao chép mã ${code}`);
    return;
  }
  const applyBtn = e.target.closest('[data-voucher-apply]');
  if (applyBtn) {
    applyVoucherCode(applyBtn.dataset.voucherApply);
  }
});

els.cartVoucherList?.addEventListener('click', (e) => {
  const gotoBtn = e.target.closest('[data-goto-vouchers]');
  if (gotoBtn) {
    toggleCart(false);
    document.getElementById('vouchers')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const chip = e.target.closest('[data-cart-voucher]');
  if (!chip) return;
  const code = chip.dataset.cartVoucher;
  if (state.voucherCode === code) {
    els.promoMsg.textContent = '';
    applyVoucherCode('', { notify: false });
    showToast(`Đã bỏ chọn mã ${code}`);
  } else {
    applyVoucherCode(code);
  }
});

document.querySelectorAll('[data-footer-category]').forEach((link) => {
  link.addEventListener('click', () => {
    const cat = link.dataset.footerCategory;
    state.category = cat;
    els.filterBar.querySelectorAll('.filter-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.category === cat);
    });
    renderProducts();
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  els.detailModal.classList.remove('open');
  els.checkoutModal.classList.remove('open');
  toggleCart(false);
});

function getQrSvg(color = '#0f172a') {
  return `
    <svg width="108" height="108" viewBox="0 0 21 21" shape-rendering="crispEdges" aria-hidden="true">
      <rect width="21" height="21" fill="#ffffff"/>
      <path d="M1 1h7v7H1zM2 2v5h5V2zM3 3h3v3H3z" fill="${color}"/>
      <path d="M13 1h7v7h-7zM14 2v5h5V2zM15 3h3v3h-3z" fill="${color}"/>
      <path d="M1 13h7v7H1zM2 14v5h5v-5zM3 15h3v3H3z" fill="${color}"/>
      <path d="M9 2h2v2H9zM9 6h3v2H9zM2 9h3v2H2zM7 9h4v3H7zM13 9h2v2h-2zM17 9h3v2h-3zM10 13h2v2h-2zM14 13h3v2h-3zM18 13h2v3h-2zM10 17h4v3h-4zM16 17h3v3h-3zM12 11h2v2h-2z" fill="${color}"/>
    </svg>
  `;
}

function renderAuthActions() {
  const user = JSON.parse(localStorage.getItem('lapzone_current_user') || 'null');
  if (!user) {
    els.authActions.innerHTML = `
      <a href="auth.html" class="btn btn-outline btn-sm">Đăng nhập</a>
      <a href="auth.html?mode=register" class="btn btn-primary btn-sm hide-sm">Đăng ký</a>
    `;
    return;
  }
  const initial = (user.fullName || 'U').trim().charAt(0).toUpperCase();
  const safeName = escapeHtml(user.fullName || 'Thành viên');
  els.authActions.innerHTML = `
    <div class="user-chip">
      <span class="user-avatar">${escapeHtml(initial)}</span>
      <span class="hide-sm">${safeName}</span>
      <button type="button" class="logout-btn" id="logoutBtn">Thoát</button>
    </div>
  `;
  document.getElementById('logoutBtn').onclick = () => {
    localStorage.removeItem('lapzone_current_user');
    renderAuthActions();
    showToast('Đã đăng xuất tài khoản');
  };
}

function renderPaymentDetails() {
  const selected = els.checkoutForm.querySelector('input[name="payment"]:checked')?.value || 'vietqr';
  const { total } = getCartTotals();

  els.paymentMethods.querySelectorAll('.payment-option').forEach((opt) => {
    const input = opt.querySelector('input[type="radio"]');
    opt.classList.toggle('active', input.checked);
  });

  if (selected === 'vietqr') {
    const bank = BANK_ACCOUNTS[state.selectedBank];
    const bankTabs = Object.keys(BANK_ACCOUNTS)
      .map(
        (key) => `
        <button type="button" class="bank-tab ${key === state.selectedBank ? 'active' : ''}" data-bank="${key}">
          ${key}
        </button>`
      )
      .join('');

    els.paymentDetails.innerHTML = `
      <div class="bank-tabs">${bankTabs}</div>
      <div class="transfer-layout">
        <div class="qr-box">
          ${getQrSvg('#1d4ed8')}
          <small>VietQR 24/7</small>
        </div>
        <div class="bank-info-list">
          <div class="bank-row">
            <span>Ngân hàng:</span>
            <strong>${bank.name} (${bank.branch})</strong>
          </div>
          <div class="bank-row">
            <span>Số tài khoản:</span>
            <span>
              <strong>${bank.account}</strong>
              <button type="button" class="copy-chip" data-copy="${bank.account.replace(/\s+/g, '')}">Copy</button>
            </span>
          </div>
          <div class="bank-row">
            <span>Chủ tài khoản:</span>
            <strong>${bank.owner}</strong>
          </div>
          <div class="bank-row">
            <span>Số tiền:</span>
            <strong style="color:#2563eb">${formatVND(total)}</strong>
          </div>
          <div class="bank-row">
            <span>Nội dung CK:</span>
            <span>
              <strong>${state.orderCode}</strong>
              <button type="button" class="copy-chip" data-copy="${state.orderCode}">Copy</button>
            </span>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (selected === 'momo') {
    els.paymentDetails.innerHTML = `
      <div class="transfer-layout">
        <div class="qr-box">
          ${getQrSvg('#ae2070')}
          <small style="color:#ae2070">Ví MoMo</small>
        </div>
        <div class="bank-info-list">
          <div class="bank-row">
            <span>Số ví MoMo:</span>
            <span>
              <strong>0909 888 666</strong>
              <button type="button" class="copy-chip" data-copy="0909888666">Copy</button>
            </span>
          </div>
          <div class="bank-row">
            <span>Tên tài khoản:</span>
            <strong>LAPZONE STORE</strong>
          </div>
          <div class="bank-row">
            <span>Số tiền chuyển:</span>
            <strong style="color:#ae2070">${formatVND(total)}</strong>
          </div>
          <div class="bank-row">
            <span>Lời nhắn:</span>
            <span>
              <strong>${state.orderCode}</strong>
              <button type="button" class="copy-chip" data-copy="${state.orderCode}">Copy</button>
            </span>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (selected === 'vnpay') {
    els.paymentDetails.innerHTML = `
      <div class="transfer-layout">
        <div class="qr-box">
          ${getQrSvg('#005baa')}
          <small style="color:#005baa">VNPay / ZaloPay</small>
        </div>
        <div class="bank-info-list">
          <div class="bank-row">
            <span>Mã đơn hàng:</span>
            <strong>${state.orderCode}</strong>
          </div>
          <div class="bank-row">
            <span>Số tiền quét QR:</span>
            <strong style="color:#005baa">${formatVND(total)}</strong>
          </div>
          <small style="color:#475569">Mở ứng dụng ngân hàng hoặc ZaloPay để quét mã thanh toán tự động:</small>
          <div class="wallet-badge-row">
            <span class="wallet-pill">ZaloPay</span>
            <span class="wallet-pill">VCB Digibank</span>
            <span class="wallet-pill">BIDV SmartBanking</span>
            <span class="wallet-pill">MBBank</span>
            <span class="wallet-pill">Techcombank</span>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (selected === 'card') {
    els.paymentDetails.innerHTML = `
      <div style="display:grid;gap:0.65rem;">
        <label style="display:grid;gap:0.25rem;font-size:0.84rem;font-weight:500;">
          Số thẻ (ATM Napas / Visa / Mastercard / JCB)
          <input type="text" id="cardNumberInput" maxlength="19" placeholder="4123 4567 8910 1112" />
        </label>
        <div class="form-row-2">
          <label style="display:grid;gap:0.25rem;font-size:0.84rem;font-weight:500;">
            Tên in trên thẻ
            <input type="text" id="cardNameInput" placeholder="NGUYEN VAN A" />
          </label>
          <div class="form-row-2">
            <label style="display:grid;gap:0.25rem;font-size:0.84rem;font-weight:500;">
              Hết hạn
              <input type="text" id="cardExpInput" maxlength="5" placeholder="12/28" />
            </label>
            <label style="display:grid;gap:0.25rem;font-size:0.84rem;font-weight:500;">
              CVV
              <input type="password" id="cardCvvInput" maxlength="4" placeholder="123" />
            </label>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (selected === 'installment') {
    const terms = [3, 6, 9, 12];
    const monthly = Math.ceil(total / state.installmentMonths);
    els.paymentDetails.innerHTML = `
      <div class="installment-grid">
        ${terms
          .map(
            (m) => `
            <button type="button" class="term-btn ${m === state.installmentMonths ? 'active' : ''}" data-term="${m}">
              ${m} tháng (0%)
            </button>`
          )
          .join('')}
      </div>
      <div class="installment-result">
        <span>Góp mỗi tháng (${state.installmentMonths} kỳ):</span>
        <strong style="color:#2563eb">${formatVND(monthly)} / tháng</strong>
      </div>
    `;
    return;
  }

  els.paymentDetails.innerHTML = `
    <p style="margin:0;font-size:0.86rem;color:#475569;">
      Nhân viên giao hàng sẽ liên hệ trước 30 phút. Bạn được mở kiểm tra ngoại quan, tem niêm phong và cấu hình máy trước khi thanh toán.
    </p>
  `;
}

document.getElementById('checkoutBtn').onclick = () => {
  if (!state.cart.length) {
    showToast('Giỏ hàng của bạn đang trống!');
    return;
  }
  state.orderCode = 'LZ' + Math.floor(100000 + Math.random() * 900000);
  const { totalQty, discount, total, voucherResult } = getCartTotals();
  els.checkoutItemCount.textContent = totalQty;
  els.checkoutTotalAmount.textContent = formatVND(total);
  if (discount > 0 && voucherResult.voucher) {
    els.checkoutVoucherNote.textContent = `Đã áp dụng ${voucherResult.voucher.code} (-${formatVND(discount)})`;
    els.checkoutVoucherNote.hidden = false;
  } else {
    els.checkoutVoucherNote.hidden = true;
    els.checkoutVoucherNote.textContent = '';
  }

  const user = JSON.parse(localStorage.getItem('lapzone_current_user') || 'null');
  if (user) {
    if (!els.checkoutFullName.value) els.checkoutFullName.value = user.fullName || '';
    if (!els.checkoutPhone.value) els.checkoutPhone.value = user.phone || '';
  }

  toggleCart(false);
  renderPaymentDetails();
  els.checkoutModal.classList.add('open');
};

els.paymentMethods.addEventListener('change', renderPaymentDetails);

els.paymentDetails.addEventListener('click', (e) => {
  const bankBtn = e.target.closest('[data-bank]');
  if (bankBtn) {
    state.selectedBank = bankBtn.dataset.bank;
    renderPaymentDetails();
    return;
  }
  const termBtn = e.target.closest('[data-term]');
  if (termBtn) {
    state.installmentMonths = Number(termBtn.dataset.term);
    renderPaymentDetails();
    return;
  }
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) {
    navigator.clipboard?.writeText(copyBtn.dataset.copy);
    showToast(`Đã sao chép: ${copyBtn.dataset.copy}`);
  }
});

els.paymentDetails.addEventListener('input', (e) => {
  if (e.target.id === 'cardNumberInput') {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }
  if (e.target.id === 'cardExpInput') {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  }
});

document.getElementById('closeCheckoutBtn').onclick = () => els.checkoutModal.classList.remove('open');
els.checkoutModal.onclick = (e) => {
  if (e.target === els.checkoutModal) els.checkoutModal.classList.remove('open');
};

els.checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!state.cart.length) {
    showToast('Giỏ hàng của bạn đang trống!');
    return;
  }

  const formData = new FormData(els.checkoutForm);
  const fullName = String(formData.get('fullName') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const address = String(formData.get('address') || '').trim();
  const phoneDigits = phone.replace(/\D/g, '');

  if (!fullName || phoneDigits.length < 9 || phoneDigits.length > 11 || !address) {
    showToast('Vui lòng nhập đầy đủ họ tên, SĐT hợp lệ (9-11 số) và địa chỉ!');
    return;
  }

  const payment = els.checkoutForm.querySelector('input[name="payment"]:checked')?.value || 'cod';
  if (payment === 'card') {
    const cardNo = document.getElementById('cardNumberInput')?.value.replace(/\s+/g, '') || '';
    const cardName = document.getElementById('cardNameInput')?.value.trim() || '';
    const cardExp = document.getElementById('cardExpInput')?.value.trim() || '';
    const cardCvv = document.getElementById('cardCvvInput')?.value.trim() || '';
    if (cardNo.length < 12 || !cardName || cardExp.length < 5 || cardCvv.length < 3) {
      showToast('Vui lòng nhập đầy đủ thông tin thẻ thanh toán!');
      return;
    }
  }

  const { subtotal, discount, total, voucherResult } = getCartTotals();
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const orders = getStoredOrders();
  orders.unshift({
    orderCode: state.orderCode,
    fullName,
    phone,
    address,
    payment,
    voucherCode: discount > 0 && voucherResult.voucher ? voucherResult.voucher.code : '',
    items: state.cart.map((i) => ({ ...i })),
    subtotal,
    discount,
    total,
    status: 'Chờ xác nhận',
    createdAt,
  });
  saveStoredOrders(orders);

  const orderId = state.orderCode;
  state.cart = [];
  state.voucherCode = '';
  saveVoucher();
  els.promoInput.value = '';
  els.promoMsg.textContent = '';
  saveCart();
  renderCart();
  renderVouchers();
  els.checkoutForm.reset();
  els.checkoutModal.classList.remove('open');
  showToast(`Đặt hàng ${orderId} thành công! Cảm ơn bạn đã mua sắm tại LapZone.`);
});

function initScrollReveal() {
  const targets = document.querySelectorAll('.benefit-item, .section-header, .voucher-card');
  if (!('IntersectionObserver' in window)) return;
  targets.forEach((el, idx) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(idx % 5) * 65}ms`;
  });
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          entry.target.addEventListener(
            'transitionend',
            () => {
              entry.target.style.transitionDelay = '';
            },
            { once: true }
          );
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  targets.forEach((el) => observer.observe(el));
}

window.addEventListener('storage', (e) => {
  if (e.key === PRODUCTS_KEY) {
    renderProducts();
    renderCart();
  }
});

els.heroShowcase?.addEventListener('click', () => {
  const id = els.heroShowcase.dataset.featuredId;
  if (id) openDetailModal(id);
});

els.heroShowcase?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    const id = els.heroShowcase.dataset.featuredId;
    if (id) openDetailModal(id);
  }
});

// Init
renderAuthActions();
renderHeroFeatured();
renderVouchers();
renderProducts();
renderCart();
initScrollReveal();

loadSmartphonesFromApi().then((loaded) => {
  if (loaded) {
    renderHeroFeatured();
    renderProducts();
    syncCartWithCatalog();
  }
});