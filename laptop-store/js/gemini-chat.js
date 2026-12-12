/* ===== Gemini AI Chatbox for LapZone ===== */
(function() {
        const CHAT_HISTORY_KEY = 'lapzone_gemini_chat_history';
        const GEMINI_KEY_STORAGE = 'lapzone_gemini_api_key';
        const GEMINI_MODEL_STORAGE = 'lapzone_gemini_model';

        const GEMINI_SPARKLE_SVG = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2C12.4 7.1 16.9 11.6 22 12C16.9 12.4 12.4 16.9 12 22C11.6 16.9 7.1 12.4 2 12C7.1 11.6 11.6 7.1 12 2Z" fill="currentColor"/>
    </svg>
  `;

        const QUICK_PROMPTS = [
            '🎮 Laptop Gaming tầm 20-35 triệu',
            '💼 Sinh viên văn phòng dưới 15 triệu',
            '🎨 Máy đồ họa / MacBook mỏng nhẹ',
            '🎟️ Săn voucher giảm giá tốt nhất',
            '🛒 Kiểm tra giỏ hàng của tôi',
        ];

        let isOpen = false;
        let isTyping = false;
        let chatHistory = loadHistory();

        function loadHistory() {
            try {
                const raw = localStorage.getItem(CHAT_HISTORY_KEY);
                const parsed = JSON.parse(raw || '[]');
                return Array.isArray(parsed) ? parsed : [];
            } catch {
                return [];
            }
        }

        function saveHistory() {
            try {
                localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(chatHistory.slice(-30)));
            } catch {
                // ignore storage quota errors
            }
        }

        function getApiKey() {
            return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
        }

        function getModel() {
            return localStorage.getItem(GEMINI_MODEL_STORAGE) || 'gemini-2.5-flash';
        }

        function safeEscape(str) {
            if (typeof escapeHtml === 'function') return escapeHtml(str);
            return String(str || '').replace(/[&<>"']/g, (ch) => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            }[ch]));
        }

        function renderSimpleMarkdown(text) {
            const escaped = safeEscape(text || '');
            const lines = escaped.split(/\r?\n/);
            let html = '';
            let inList = false;

            const formatInline = (line) =>
                line
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                .replace(/`([^`]+)`/g, '<code>$1</code>');

            for (const rawLine of lines) {
                const line = rawLine.trim();
                if (/^[-*•]\s+/.test(line)) {
                    if (!inList) {
                        html += '<ul>';
                        inList = true;
                    }
                    html += `<li>${formatInline(line.replace(/^[-*•]\s+/, ''))}</li>`;
                } else {
                    if (inList) {
                        html += '</ul>';
                        inList = false;
                    }
                    if (line) {
                        html += `<p>${formatInline(line)}</p>`;
                    }
                }
            }
            if (inList) html += '</ul>';
            return html || '<p></p>';
        }

        function buildWidgetDOM() {
            const fab = document.createElement('button');
            fab.type = 'button';
            fab.className = 'gemini-fab';
            fab.id = 'geminiFabBtn';
            fab.setAttribute('aria-label', 'Mở trợ lý AI Gemini');
            fab.innerHTML = `
      <span class="gemini-fab-icon">${GEMINI_SPARKLE_SVG}</span>
      <span>lapzone AI</span>
      <span class="gemini-fab-dot" aria-hidden="true"></span>
    `;

            const win = document.createElement('section');
            win.className = 'gemini-chat-window';
            win.id = 'geminiChatWindow';
            win.setAttribute('role', 'dialog');
            win.setAttribute('aria-label', 'Trợ lý AI Gemini LapZone');
            win.setAttribute('aria-hidden', 'true');

            win.innerHTML = `
      <header class="gemini-chat-header">
        <div class="gemini-brand">
          <div class="gemini-avatar-lg">${GEMINI_SPARKLE_SVG}</div>
          <div class="gemini-title-wrap">
            <div class="gemini-title-row">
              <h3 class="gemini-title">LapZone AI</h3>
              <span class="gemini-badge">LapZone AI</span>
            </div>
            <p class="gemini-subtitle" id="geminiSubtitle">Trợ lý tư vấn laptop thông minh</p>
          </div>
        </div>
        <div class="gemini-header-actions">
          <button type="button" class="gemini-icon-btn" id="geminiSettingsToggle" title="Cài đặt Gemini API Key" aria-label="Cài đặt Gemini API">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
          <button type="button" class="gemini-icon-btn" id="geminiResetBtn" title="Cuộc trò chuyện mới" aria-label="Cuộc trò chuyện mới">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6M14 11v6"></path>
            </svg>
          </button>
          <button type="button" class="gemini-icon-btn" id="geminiCloseBtn" title="Đóng" aria-label="Đóng chatbox">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </header>

      <div class="gemini-settings-panel" id="geminiSettingsPanel" hidden>
        <p class="gemini-settings-title">✦ Kết nối Google Gemini API (Tùy chọn)</p>
        <p class="gemini-settings-desc">
          Mặc định chatbox đã có sẵn AI tư vấn nội bộ. Nếu muốn dùng trực tiếp mô hình Google Gemini, hãy dán API Key của bạn vào đây (chỉ lưu trên trình duyệt).
        </p>
        <div class="gemini-settings-row">
          <input type="password" id="geminiApiKeyInput" placeholder="Dán Gemini API Key (AIza...)" autocomplete="off" />
        </div>
        <div class="gemini-settings-row">
          <select id="geminiModelSelect">
            <option value="gemini-2.5-flash">gemini-2.5-flash (Nhanh &amp; Mới nhất)</option>
            <option value="gemini-2.0-flash">gemini-2.0-flash</option>
          </select>
        </div>
        <div class="gemini-settings-actions">
          <span class="gemini-settings-status" id="geminiKeyStatus"></span>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="gemini-btn-xs" id="geminiClearKeyBtn">Xóa Key</button>
            <button type="button" class="gemini-btn-xs primary" id="geminiSaveKeyBtn">Lưu cài đặt</button>
          </div>
        </div>
      </div>

      <div class="gemini-messages" id="geminiMessages"></div>

      <div class="gemini-suggestions" id="geminiSuggestions"></div>

      <form class="gemini-composer" id="geminiForm">
        <textarea
          id="geminiInput"
          class="gemini-input"
          rows="1"
          placeholder="Hỏi Gemini về laptop, cấu hình, voucher..."
          aria-label="Nhập câu hỏi cho Gemini"
        ></textarea>
        <button type="submit" class="gemini-send-btn" id="geminiSendBtn" aria-label="Gửi tin nhắn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
      <div class="gemini-footer-note">Gemini AI • Tư vấn trực tiếp từ kho máy &amp; voucher LapZone</div>
    `;

            document.body.appendChild(fab);
            document.body.appendChild(win);

            return {
                fab,
                win,
                subtitle: win.querySelector('#geminiSubtitle'),
                settingsToggle: win.querySelector('#geminiSettingsToggle'),
                settingsPanel: win.querySelector('#geminiSettingsPanel'),
                apiKeyInput: win.querySelector('#geminiApiKeyInput'),
                modelSelect: win.querySelector('#geminiModelSelect'),
                keyStatus: win.querySelector('#geminiKeyStatus'),
                saveKeyBtn: win.querySelector('#geminiSaveKeyBtn'),
                clearKeyBtn: win.querySelector('#geminiClearKeyBtn'),
                resetBtn: win.querySelector('#geminiResetBtn'),
                closeBtn: win.querySelector('#geminiCloseBtn'),
                messagesEl: win.querySelector('#geminiMessages'),
                suggestionsEl: win.querySelector('#geminiSuggestions'),
                form: win.querySelector('#geminiForm'),
                input: win.querySelector('#geminiInput'),
                sendBtn: win.querySelector('#geminiSendBtn'),
            };
        }

        function updateModeIndicator(ui) {
            const hasKey = Boolean(getApiKey());
            ui.subtitle.textContent = hasKey ?
                `Gemini API (${getModel()}) • Đã kết nối` :
                'Trợ lý tư vấn laptop thông minh';
            ui.keyStatus.textContent = hasKey ? '✓ Đang dùng Gemini API' : 'Đang dùng AI nội bộ';
            ui.keyStatus.style.color = hasKey ? '#10b981' : '#64748b';
        }

        function createProductCardHTML(product) {
            const thumb = product.image ?
                `<img src="${safeEscape(product.image)}" alt="${safeEscape(product.name)}" class="gemini-product-thumb" loading="lazy" />` :
                `<div class="gemini-product-thumb" style="display:grid;place-items:center;font-size:1.3rem;">💻</div>`;
            const priceText = typeof formatVND === 'function' ? formatVND(product.price) : `${product.price}₫`;
            const oldPriceHtml =
                product.oldPrice && product.oldPrice > product.price ?
                `<span class="gemini-product-old">${typeof formatVND === 'function' ? formatVND(product.oldPrice) : product.oldPrice}</span>` :
                '';
            const specs = [product.cpu, product.ram, product.storage].filter(Boolean).join(' • ');

            return `
      <div class="gemini-product-card">
        ${thumb}
        <div class="gemini-product-info">
          <div class="gemini-product-name">${safeEscape(product.name)}</div>
          <div class="gemini-product-specs">${safeEscape(specs)}</div>
          <div class="gemini-product-price-row">
            <span class="gemini-product-price">${priceText}</span>
            ${oldPriceHtml}
          </div>
          <div class="gemini-product-btns">
            <button type="button" class="gemini-card-btn" data-chat-detail="${product.id}">Xem chi tiết</button>
            <button type="button" class="gemini-card-btn primary" data-chat-add="${product.id}">+ Thêm giỏ</button>
          </div>
        </div>
      </div>
    `;
        }

        function renderMessages(ui) {
            ui.messagesEl.innerHTML = '';

            if (chatHistory.length === 0) {
                chatHistory.push({
                    role: 'bot',
                    text: 'Xin chào! Mình là **Lap**, trợ lý AI của **LapZone**.\n\nBạn đang tìm laptop để học tập, làm văn phòng, thiết kế đồ họa hay chơi game? Hãy nhắn nhu cầu hoặc ngân sách, mình sẽ gợi ý máy chuẩn nhất và tìm mã giảm giá cho bạn!',
                    productIds: [],
                    actions: [{ type: 'open_vouchers', label: '🎟️ Xem kho Voucher' }],
                });
                saveHistory();
            }

            const catalog = typeof getStoredProducts === 'function' ? getStoredProducts() : [];
            const byId = new Map(catalog.map((p) => [String(p.id), p]));

            for (const msg of chatHistory) {
                const row = document.createElement('div');
                row.className = `gemini-msg ${msg.role === 'user' ? 'user' : 'bot'}`;

                const productsHtml =
                    Array.isArray(msg.productIds) && msg.productIds.length ?
                    `<div class="gemini-product-list">${msg.productIds
              .map((id) => byId.get(String(id)))
              .filter(Boolean)
              .map(createProductCardHTML)
              .join('')}</div>` :
                    '';

                const actionsHtml =
                    Array.isArray(msg.actions) && msg.actions.length ?
                    `<div class="gemini-action-chips">${msg.actions
              .map(
                (act) =>
                  `<button type="button" class="gemini-action-chip" data-action-type="${safeEscape(
                    act.type
                  )}" data-action-val="${safeEscape(act.value || '')}">${safeEscape(act.label)}</button>`
              )
              .join('')}</div>`
          : '';

      if (msg.role === 'user') {
        row.innerHTML = `
          <div class="gemini-msg-body">
            <div class="gemini-bubble">${renderSimpleMarkdown(msg.text)}</div>
          </div>
        `;
      } else {
        row.innerHTML = `
          <div class="gemini-msg-avatar">${GEMINI_SPARKLE_SVG}</div>
          <div class="gemini-msg-body">
            <div class="gemini-bubble">${renderSimpleMarkdown(msg.text)}</div>
            ${productsHtml}
            ${actionsHtml}
          </div>
        `;
      }

      ui.messagesEl.appendChild(row);
    }

    ui.messagesEl.scrollTop = ui.messagesEl.scrollHeight;
  }

  function showTypingIndicator(ui) {
    const row = document.createElement('div');
    row.className = 'gemini-msg bot';
    row.id = 'geminiTypingRow';
    row.innerHTML = `
      <div class="gemini-msg-avatar">${GEMINI_SPARKLE_SVG}</div>
      <div class="gemini-msg-body">
        <div class="gemini-bubble">
          <div class="gemini-typing"><span></span><span></span><span></span></div>
        </div>
      </div>
    `;
    ui.messagesEl.appendChild(row);
    ui.messagesEl.scrollTop = ui.messagesEl.scrollHeight;
  }

  function removeTypingIndicator() {
    const el = document.getElementById('geminiTypingRow');
    if (el) el.remove();
  }

  /* ===== Smart Local AI Engine (Zero-API Fallback) ===== */
  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function extractBudgetRange(normQuery) {
    // Match patterns like "15tr", "20 trieu", "15.5tr", "duoi 15tr", "tu 15 den 25 trieu", "tren 30tr"
    const nums = [];
    const regex = /(\d+(?:[.,]\d+)?)\s*(?:tr|trieu|m)\b/g;
    let m;
    while ((m = regex.exec(normQuery)) !== null) {
      const val = parseFloat(m[1].replace(',', '.')) * 1000000;
      if (!Number.isNaN(val) && val > 0) nums.push(val);
    }
    if (nums.length === 0) return null;

    if (nums.length >= 2 || /tu\s+\d+.*den\s+\d+/.test(normQuery) || /\d+\s*-\s*\d+/.test(normQuery)) {
      const sorted = nums.slice(0, 2).sort((a, b) => a - b);
      return { min: sorted[0], max: sorted[1] };
    }
    const target = nums[0];
    if (/(duoi|toi da|khong qua|<=|<|it hon|re hon)/.test(normQuery)) {
      return { min: 0, max: target };
    }
    if (/(tren|tu|>=|>|hon)/.test(normQuery)) {
      return { min: target, max: Infinity };
    }
    // "tam 20tr", "khoang 15tr" -> +/- 3.5tr
    return { min: Math.max(0, target - 3500000), max: target + 3500000 };
  }

  function generateLocalReply(userText) {
    const q = normalizeText(userText);
    const catalog = typeof getStoredProducts === 'function' ? getStoredProducts() : [];
    const vouchers = typeof VOUCHERS !== 'undefined' ? VOUCHERS : [];
    const cart = typeof state !== 'undefined' && Array.isArray(state.cart) ? state.cart : [];

    // 1. Greeting
    if (/^(xin chao|chao|hello|hi|hey|alo)\b/.test(q) && q.length < 28) {
      return {
        text: 'Chào bạn! Mình là **Gemini** tại LapZone đây. Bạn đang cần tìm laptop theo **tầm giá**, **hãng**, hay **nhu cầu sử dụng** (Gaming, Văn phòng, Đồ họa, Mỏng nhẹ) ạ?',
        productIds: [],
        actions: [
          { type: 'prompt', value: 'Laptop văn phòng dưới 15 triệu', label: '💼 Văn phòng < 15tr' },
          { type: 'prompt', value: 'Laptop Gaming tốt nhất', label: '🎮 Gaming' },
        ],
      };
    }

    // 2. Cart check
    if (/(gio hang|trong gio|tong tien|thanh toan|mua gi)/.test(q)) {
      if (cart.length === 0) {
        return {
          text: 'Giỏ hàng của bạn hiện đang trống. Bạn muốn mình gợi ý một vài mẫu laptop bán chạy nhất hôm nay không?',
          productIds: catalog.slice(0, 2).map((p) => p.id),
          actions: [{ type: 'open_vouchers', label: '🎟️ Xem Voucher ưu đãi' }],
        };
      }
      const totals = typeof getCartTotals === 'function' ? getCartTotals() : { totalQty: cart.length, subtotal: 0, discount: 0, total: 0 };
      const itemLines = cart.map((i) => `- **${i.name}** (x${i.qty}) — ${formatVND(i.price * i.qty)}`).join('\n');
      let bestVoucher = null;
      let bestDiscount = 0;
      for (const v of vouchers) {
        const res = evaluateVoucher(v.code, totals.subtotal);
        if (res.valid && res.discount > bestDiscount) {
          bestDiscount = res.discount;
          bestVoucher = v;
        }
      }
      const actions = [{ type: 'open_cart', label: '🛒 Mở giỏ hàng ngay' }];
      let voucherTip = '';
      if (bestVoucher && (!state.voucherCode || bestDiscount > totals.discount)) {
        voucherTip = `\n\n💡 Mẹo tiết kiệm: Đơn của bạn hợp lệ mã **${bestVoucher.code}** (giảm **${formatVND(bestDiscount)}**)!`;
        actions.unshift({
          type: 'apply_voucher',
          value: bestVoucher.code,
          label: `🎟️ Áp dụng ${bestVoucher.code} (-${formatVND(bestDiscount)})`,
        });
      }
      return {
        text: `Giỏ hàng hiện có **${totals.totalQty} sản phẩm**:\n${itemLines}\n\nTạm tính: **${formatVND(totals.subtotal)}**${totals.discount > 0 ? `\nĐã giảm: **-${formatVND(totals.discount)}**` : ''}\nTổng cộng: **${formatVND(totals.total)}**${voucherTip}`,
        productIds: [],
        actions,
      };
    }

    // 3. Vouchers & promotions
    if (/(voucher|ma giam|khuyen mai|giam gia|uu dai|promo)/.test(q)) {
      const list = vouchers.map((v) => `- **${v.code}**: ${v.title} (${v.desc})`).join('\n');
      return {
        text: `LapZone đang có **${vouchers.length} mã giảm giá** cực hời:\n${list}\n\nBạn có thể bấm trực tiếp bên dưới để lưu & áp dụng nhanh vào giỏ hàng nhé!`,
        productIds: [],
        actions: [
          { type: 'apply_voucher', value: 'LAPTOP10', label: 'Áp dụng LAPTOP10' },
          { type: 'apply_voucher', value: 'SINHVIEN15', label: 'Áp dụng SINHVIEN15' },
          { type: 'apply_voucher', value: 'VIP1TR', label: 'Áp dụng VIP1TR' },
        ],
      };
    }

    // 4. Policies / Store Info
    if (/(bao hanh|doi tra|tra gop|giao hang|van chuyen|dia chi|cua hang|hotline|lien he|ship)/.test(q)) {
      return {
        text: 'Thông tin chính sách & hỗ trợ tại **LapZone**:\n- **Bảo hành:** 24 tháng chính hãng toàn quốc, hỗ trợ 1-1.\n- **Đổi trả:** Đổi mới trong 15 ngày nếu có lỗi phần cứng.\n- **Giao hàng:** Hỏa tốc miễn phí nội thành trong 2 giờ.\n- **Trả góp:** 0% lãi suất qua thẻ tín dụng hoặc CCCD.\n- **Địa chỉ:** 123 Nguyễn Văn Cừ, Q.5, TP.HCM • Hotline: **1900 6868**.',
        productIds: [],
        actions: [],
      };
    }

    // 5. Product search / recommendation / comparison
    const budget = extractBudgetRange(q);
    const brands = ['apple', 'macbook', 'asus', 'dell', 'lenovo', 'hp', 'acer', 'msi', 'lg', 'samsung'];
    const matchedBrands = brands.filter((b) => q.includes(b)).map((b) => (b === 'macbook' ? 'apple' : b));

    let wantedCategory = null;
    if (/(gaming|choi game|game|rtx|card roi)/.test(q)) wantedCategory = 'gaming';
    else if (/(do hoa|thiet ke|edit|video|render|creator|chinh anh|macbook pro)/.test(q)) wantedCategory = 'creator';
    else if (/(mong nhe|ultrabook|di chuyen|mang di|gon nhe|pin trau)/.test(q)) wantedCategory = 'ultrabook';
    else if (/(van phong|hoc tap|sinh vien|hoc sinh|office|word|excel)/.test(q)) wantedCategory = 'office';

    const wantRam16 = /(16gb|16 gb|ram 16)/.test(q);
    const wantAi = /\bai\b/.test(q);
    const isCompare = /(so sanh|khac nhau|chon giua|hay la|nen chon)/.test(q);

    const scored = catalog.map((p) => {
      let score = 0;
      const pNorm = normalizeText(`${p.name} ${p.brand} ${p.cpu} ${p.ram} ${p.gpu} ${p.description || ''} ${p.category}`);

      if (wantedCategory && p.category === wantedCategory) score += 5;
      if (matchedBrands.length > 0 && matchedBrands.includes(normalizeText(p.brand))) score += 6;
      if (wantRam16 && /16gb|18gb|24gb|32gb/.test(pNorm)) score += 3;
      if (wantAi && /\bai\b|ultra|m3|ryzen ai/.test(pNorm)) score += 3;

      // Token overlap
      const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
      for (const t of tokens) {
        if (pNorm.includes(t)) score += 1.2;
      }

      // Budget fit
      if (budget) {
        if (p.price >= budget.min && p.price <= budget.max) score += 6;
        else score -= 4;
      }

      return { product: p, score };
    });

    scored.sort((a, b) => b.score - a.score);

    let picks = scored.filter((s) => s.score > 0).slice(0, isCompare ? 2 : 3).map((s) => s.product);

    if (picks.length === 0 && (budget || wantedCategory || matchedBrands.length > 0)) {
      // Relax budget slightly if nothing matched strictly
      if (budget) {
        picks = catalog
          .slice()
          .sort((a, b) => Math.abs(a.price - (budget.max === Infinity ? budget.min : budget.max)) - Math.abs(b.price - (budget.max === Infinity ? budget.min : budget.max)))
          .slice(0, 3);
      }
    }

    if (picks.length > 0) {
      if (isCompare && picks.length >= 2) {
        const [a, b] = picks;
        return {
          text: `Mình so sánh nhanh 2 mẫu phù hợp nhất cho bạn:\n- **${a.name}** (${formatVND(a.price)}): ${a.cpu}, RAM ${a.ram}, ${a.gpu || 'GPU tích hợp'}, nặng ${a.weight || 'N/A'}.\n- **${b.name}** (${formatVND(b.price)}): ${b.cpu}, RAM ${b.ram}, ${b.gpu || 'GPU tích hợp'}, nặng ${b.weight || 'N/A'}.\n\nBạn có thể bấm **Xem chi tiết** hoặc **+ Thêm giỏ** ngay bên dưới nhé!`,
          productIds: [a.id, b.id],
          actions: [],
        };
      }

      const actions = [];
      if (wantedCategory) {
        const catLabel = (typeof CATEGORY_LABELS !== 'undefined' && CATEGORY_LABELS[wantedCategory]) || wantedCategory;
        actions.push({ type: 'filter_category', value: wantedCategory, label: `🔍 Lọc mục ${catLabel} trên trang` });
      }
      if (picks[0].price >= 5000000) {
        actions.push({ type: 'apply_voucher', value: 'LAPTOP10', label: '🎟️ Áp dụng mã LAPTOP10 (-10%)' });
      }

      const summaryLines = picks
        .map((p) => `- **${p.name}** — **${formatVND(p.price)}** (${p.cpu}, ${p.ram})`)
        .join('\n');

      return {
        text: `Dựa trên yêu cầu của bạn, đây là **${picks.length} mẫu laptop** phù hợp nhất tại LapZone:\n${summaryLines}\n\nBấm **Xem chi tiết** để xem cấu hình đầy đủ hoặc **+ Thêm giỏ** để giữ máy nhé!`,
        productIds: picks.map((p) => p.id),
        actions,
      };
    }

    // Default helpful fallback
    return {
      text: 'Mình chưa rõ hẳn mẫu máy bạn cần. Bạn có thể hỏi mình theo kiểu:\n- *"Tìm laptop văn phòng dưới 15 triệu"*\n- *"Laptop gaming có RTX tầm 25-35 triệu"*\n- *"So sánh MacBook Air và Dell XPS"*\n- *"Có mã giảm giá nào ngon?"*',
      productIds: [],
      actions: [
        { type: 'prompt', value: 'Laptop bán chạy giá tốt nhất', label: '🔥 Gợi ý máy giá tốt' },
        { type: 'open_vouchers', label: '🎟️ Xem Voucher' },
      ],
    };
  }

  /* ===== Google Gemini API Integration ===== */
  async function callGeminiAPI(userText) {
    const apiKey = getApiKey();
    if (!apiKey) return null;

    const model = getModel();
    const catalog = typeof getStoredProducts === 'function' ? getStoredProducts() : [];
    const vouchers = typeof VOUCHERS !== 'undefined' ? VOUCHERS : [];
    const cart = typeof state !== 'undefined' && Array.isArray(state.cart) ? state.cart : [];

    const compactCatalog = catalog.map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: p.price,
      cpu: p.cpu,
      ram: p.ram,
      storage: p.storage,
      screen: p.screen,
      gpu: p.gpu,
      weight: p.weight,
    }));

    const systemInstruction = `Bạn là Gemini, trợ lý AI tư vấn bán hàng chính thức của cửa hàng laptop LapZone (Việt Nam).
Trả lời bằng tiếng Việt tự nhiên, thân thiện, ngắn gọn (dưới 180 từ), dùng **in đậm** và gạch đầu dòng rõ ràng.
Chỉ tư vấn các sản phẩm có trong danh mục dưới đây. Khi gợi ý hoặc nhắc tới sản phẩm cụ thể để khách xem/mua, HÃY đính kèm tag [PRODUCT_ID:<id>] ở cuối câu trả lời (tối đa 3 tag) để giao diện tự động hiển thị thẻ sản phẩm tương tác.

Danh mục sản phẩm LapZone hiện có:
${JSON.stringify(compactCatalog)}

Mã giảm giá (Voucher) hiện có:
${JSON.stringify(vouchers.map((v) => ({ code: v.code, title: v.title, desc: v.desc })))}

Giỏ hàng hiện tại của khách:
${JSON.stringify(cart)}

Chính sách: Bảo hành 24 tháng chính hãng, đổi mới 15 ngày, trả góp 0%, giao nhanh 2h nội thành TP.HCM, địa chỉ 123 Nguyễn Văn Cừ Q.5 TP.HCM, hotline 1900 6868.`;

    const recentTurns = chatHistory
      .slice(-8)
      .filter((m) => m.text)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

    recentTurns.push({ role: 'user', parts: [{ text: userText }] });

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: recentTurns,
        generationConfig: { temperature: 0.6, maxOutputTokens: 700 },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini API HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!rawText) throw new Error('Empty Gemini response');

    const productIds = [];
    const cleanedText = rawText
      .replace(/\[PRODUCT_ID:(\d+)\]/gi, (_, id) => {
        if (!productIds.includes(Number(id)) && productIds.length < 3) {
          productIds.push(Number(id));
        }
        return '';
      })
      .trim();

    return {
      text: cleanedText,
      productIds,
      actions: [],
    };
  }

  async function handleUserMessage(ui, rawText) {
    const text = String(rawText || '').trim();
    if (!text || isTyping) return;

    chatHistory.push({ role: 'user', text });
    saveHistory();
    renderMessages(ui);

    ui.input.value = '';
    ui.input.style.height = 'auto';
    isTyping = true;
    ui.sendBtn.disabled = true;
    showTypingIndicator(ui);

    let reply;
    try {
      if (getApiKey()) {
        try {
          reply = await callGeminiAPI(text);
        } catch (err) {
          console.warn('Gemini API fallback to local AI:', err);
          const local = generateLocalReply(text);
          reply = {
            ...local,
            text: `*(Không kết nối được Gemini API, chuyển sang AI nội bộ)*\n\n${local.text}`,
          };
        }
      } else {
        await new Promise((r) => setTimeout(r, 380));
        reply = generateLocalReply(text);
      }
    } finally {
      removeTypingIndicator();
      isTyping = false;
      ui.sendBtn.disabled = false;
    }

    if (reply) {
      chatHistory.push({
        role: 'bot',
        text: reply.text,
        productIds: reply.productIds || [],
        actions: reply.actions || [],
      });
      saveHistory();
      renderMessages(ui);
    }
  }

  function renderQuickSuggestions(ui) {
    ui.suggestionsEl.innerHTML = QUICK_PROMPTS.map(
      (p) => `<button type="button" class="gemini-suggestion-pill" data-quick-prompt="${safeEscape(p)}">${safeEscape(p)}</button>`
    ).join('');
  }

  function toggleChat(ui, forceOpen) {
    isOpen = typeof forceOpen === 'boolean' ? forceOpen : !isOpen;
    ui.win.classList.toggle('open', isOpen);
    ui.win.setAttribute('aria-hidden', String(!isOpen));
    ui.fab.classList.toggle('is-open', isOpen);
    if (isOpen) {
      setTimeout(() => ui.input.focus(), 120);
    }
  }

  function initGeminiChatbox() {
    const ui = buildWidgetDOM();
    ui.apiKeyInput.value = getApiKey();
    ui.modelSelect.value = getModel();
    updateModeIndicator(ui);
    renderQuickSuggestions(ui);
    renderMessages(ui);

    ui.fab.addEventListener('click', () => toggleChat(ui, true));
    ui.closeBtn.addEventListener('click', () => toggleChat(ui, false));

    ui.settingsToggle.addEventListener('click', () => {
      const nextHidden = !ui.settingsPanel.hidden;
      ui.settingsPanel.hidden = nextHidden;
      ui.settingsToggle.classList.toggle('active', !nextHidden);
    });

    ui.saveKeyBtn.addEventListener('click', () => {
      const key = ui.apiKeyInput.value.trim();
      const model = ui.modelSelect.value;
      if (key) localStorage.setItem(GEMINI_KEY_STORAGE, key);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
      localStorage.setItem(GEMINI_MODEL_STORAGE, model);
      updateModeIndicator(ui);
      ui.settingsPanel.hidden = true;
      ui.settingsToggle.classList.remove('active');
      if (typeof showToast === 'function') {
        showToast(key ? '✦ Đã lưu Gemini API Key!' : 'Đã chuyển về chế độ AI nội bộ.');
      }
    });

    ui.clearKeyBtn.addEventListener('click', () => {
      ui.apiKeyInput.value = '';
      localStorage.removeItem(GEMINI_KEY_STORAGE);
      updateModeIndicator(ui);
      if (typeof showToast === 'function') showToast('Đã xóa Gemini API Key.');
    });

    ui.resetBtn.addEventListener('click', () => {
      chatHistory = [];
      saveHistory();
      renderMessages(ui);
    });

    ui.form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleUserMessage(ui, ui.input.value);
    });

    ui.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleUserMessage(ui, ui.input.value);
      }
    });

    ui.input.addEventListener('input', () => {
      ui.input.style.height = 'auto';
      ui.input.style.height = Math.min(ui.input.scrollHeight, 100) + 'px';
    });

    ui.suggestionsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-prompt]');
      if (!btn) return;
      handleUserMessage(ui, btn.getAttribute('data-quick-prompt'));
    });

    ui.messagesEl.addEventListener('click', (e) => {
      const detailBtn = e.target.closest('[data-chat-detail]');
      if (detailBtn) {
        const id = Number(detailBtn.getAttribute('data-chat-detail'));
        if (typeof openDetailModal === 'function') openDetailModal(id);
        return;
      }

      const addBtn = e.target.closest('[data-chat-add]');
      if (addBtn) {
        const id = Number(addBtn.getAttribute('data-chat-add'));
        if (typeof addToCart === 'function') addToCart(id);
        return;
      }

      const actionBtn = e.target.closest('[data-action-type]');
      if (actionBtn) {
        const type = actionBtn.getAttribute('data-action-type');
        const val = actionBtn.getAttribute('data-action-val');
        if (type === 'prompt' && val) {
          handleUserMessage(ui, val);
        } else if (type === 'open_cart') {
          if (typeof toggleCart === 'function') toggleCart(true);
        } else if (type === 'open_vouchers') {
          const sec = document.getElementById('vouchers');
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        } else if (type === 'apply_voucher' && val) {
          if (typeof claimVoucher === 'function') claimVoucher(val, { notify: false });
          if (typeof applyVoucherCode === 'function') applyVoucherCode(val);
        } else if (type === 'filter_category' && val) {
          const tab = document.querySelector(`.filter-btn[data-category="${val}"]`);
          if (tab) tab.click();
          const sec = document.getElementById('products');
          if (sec) sec.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGeminiChatbox);
  } else {
    initGeminiChatbox();
  }
})();