const PRODUCTS_KEY = 'lapzone_products';
const CATALOG_VERSION_KEY = 'lapzone_catalog_version';
const CURRENT_CATALOG_VERSION = 'v6_laptops_and_smartphones';
const ORDERS_KEY = 'lapzone_orders';

const CATEGORY_LABELS = {
  gaming: 'Gaming',
  office: 'Văn phòng',
  creator: 'Đồ họa',
  ultrabook: 'Mỏng nhẹ',
};

const PAYMENT_LABELS = {
  vietqr: 'Chuyển khoản VietQR',
  momo: 'Ví MoMo',
  vnpay: 'VNPay-QR / ZaloPay',
  card: 'Thẻ ATM / Quốc tế',
  installment: 'Trả góp 0%',
  cod: 'Thanh toán khi nhận hàng (COD)',
};

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: 'MacBook Air 13" M3 (2024)',
    brand: 'Apple',
    category: 'ultrabook',
    price: 26490000,
    oldPrice: 28990000,
    cpu: 'Apple M3 8-core',
    ram: '16GB',
    storage: '256GB SSD',
    screen: '13.6" Liquid Retina',
    gpu: '8-core GPU',
    weight: '1.24 kg',
  },
  {
    id: 2,
    name: 'ASUS ROG Strix G16',
    brand: 'ASUS',
    category: 'gaming',
    price: 34990000,
    oldPrice: 38990000,
    cpu: 'Intel Core i7-13650HX',
    ram: '16GB DDR5',
    storage: '512GB NVMe',
    screen: '16" FHD+ 165Hz',
    gpu: 'RTX 4060 8GB',
    weight: '2.50 kg',
  },
  {
    id: 3,
    name: 'Dell XPS 13 9340',
    brand: 'Dell',
    category: 'ultrabook',
    price: 38500000,
    oldPrice: 41900000,
    cpu: 'Intel Core Ultra 7 155H',
    ram: '16GB LPDDR5x',
    storage: '512GB SSD',
    screen: '13.4" FHD+ 120Hz',
    gpu: 'Intel Arc Graphics',
    weight: '1.19 kg',
  },
  {
    id: 4,
    name: 'Lenovo ThinkPad X1 Carbon Gen 11',
    brand: 'Lenovo',
    category: 'office',
    price: 32900000,
    oldPrice: 36500000,
    cpu: 'Intel Core i7-1355U',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '14" WUXGA IPS',
    gpu: 'Intel Iris Xe',
    weight: '1.12 kg',
  },
  {
    id: 5,
    name: 'MacBook Pro 14" M3 Pro',
    brand: 'Apple',
    category: 'creator',
    price: 46990000,
    oldPrice: 49990000,
    cpu: 'Apple M3 Pro 11-core',
    ram: '18GB',
    storage: '512GB SSD',
    screen: '14.2" Liquid Retina XDR',
    gpu: '14-core GPU',
    weight: '1.61 kg',
  },
  {
    id: 6,
    name: 'Acer Nitro V 15',
    brand: 'Acer',
    category: 'gaming',
    price: 21490000,
    oldPrice: 24490000,
    cpu: 'Intel Core i5-13420H',
    ram: '16GB DDR5',
    storage: '512GB SSD',
    screen: '15.6" FHD 144Hz',
    gpu: 'RTX 4050 6GB',
    weight: '2.10 kg',
  },
  {
    id: 7,
    name: 'HP Pavilion 15',
    brand: 'HP',
    category: 'office',
    price: 15990000,
    oldPrice: 17990000,
    cpu: 'Intel Core i5-1335U',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '15.6" FHD IPS',
    gpu: 'Intel Iris Xe',
    weight: '1.74 kg',
  },
  {
    id: 8,
    name: 'ASUS ProArt P16',
    brand: 'ASUS',
    category: 'creator',
    price: 54990000,
    oldPrice: 58990000,
    cpu: 'AMD Ryzen AI 9 HX 370',
    ram: '32GB',
    storage: '1TB SSD',
    screen: '16" 4K OLED Touch',
    gpu: 'RTX 4070 8GB',
    weight: '1.85 kg',
  },
  {
    id: 9,
    name: 'MacBook Air 15" M3 (2024)',
    brand: 'Apple',
    category: 'ultrabook',
    price: 31490000,
    oldPrice: 33990000,
    cpu: 'Apple M3 8-core',
    ram: '16GB',
    storage: '256GB SSD',
    screen: '15.3" Liquid Retina',
    gpu: '10-core GPU',
    weight: '1.51 kg',
  },
  {
    id: 10,
    name: 'MacBook Pro 16" M3 Max',
    brand: 'Apple',
    category: 'creator',
    price: 84990000,
    oldPrice: 89990000,
    cpu: 'Apple M3 Max 14-core',
    ram: '36GB',
    storage: '1TB SSD',
    screen: '16.2" Liquid Retina XDR',
    gpu: '30-core GPU',
    weight: '2.14 kg',
  },
  {
    id: 11,
    name: 'ASUS Zenbook 14 OLED UX3405',
    brand: 'ASUS',
    category: 'ultrabook',
    price: 25990000,
    oldPrice: 28490000,
    cpu: 'Intel Core Ultra 5 125H',
    ram: '16GB LPDDR5x',
    storage: '512GB SSD',
    screen: '14" 3K OLED 120Hz',
    gpu: 'Intel Arc Graphics',
    weight: '1.20 kg',
  },
  {
    id: 12,
    name: 'ASUS TUF Gaming A15',
    brand: 'ASUS',
    category: 'gaming',
    price: 23490000,
    oldPrice: 26490000,
    cpu: 'AMD Ryzen 7 7735HS',
    ram: '16GB DDR5',
    storage: '512GB NVMe',
    screen: '15.6" FHD 144Hz',
    gpu: 'RTX 4050 6GB',
    weight: '2.20 kg',
  },
  {
    id: 13,
    name: 'ASUS ROG Zephyrus G14 (2024)',
    brand: 'ASUS',
    category: 'gaming',
    price: 44990000,
    oldPrice: 48990000,
    cpu: 'AMD Ryzen 9 8945HS',
    ram: '32GB LPDDR5x',
    storage: '1TB SSD',
    screen: '14" 3K OLED 120Hz',
    gpu: 'RTX 4060 8GB',
    weight: '1.50 kg',
  },
  {
    id: 14,
    name: 'ASUS Vivobook 15 OLED',
    brand: 'ASUS',
    category: 'office',
    price: 16490000,
    oldPrice: 18490000,
    cpu: 'Intel Core i5-13500H',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '15.6" FHD OLED',
    gpu: 'Intel Iris Xe',
    weight: '1.70 kg',
  },
  {
    id: 15,
    name: 'Dell Inspiron 15 3530',
    brand: 'Dell',
    category: 'office',
    price: 14990000,
    oldPrice: 16990000,
    cpu: 'Intel Core i5-1335U',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '15.6" FHD 120Hz',
    gpu: 'Intel Iris Xe',
    weight: '1.66 kg',
  },
  {
    id: 16,
    name: 'Dell Latitude 5440',
    brand: 'Dell',
    category: 'office',
    price: 24900000,
    oldPrice: 27500000,
    cpu: 'Intel Core i5-1345U',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '14" FHD IPS',
    gpu: 'Intel Iris Xe',
    weight: '1.39 kg',
  },
  {
    id: 17,
    name: 'Dell XPS 15 9530',
    brand: 'Dell',
    category: 'creator',
    price: 47990000,
    oldPrice: 52990000,
    cpu: 'Intel Core i7-13700H',
    ram: '32GB DDR5',
    storage: '1TB SSD',
    screen: '15.6" 3.5K OLED Touch',
    gpu: 'RTX 4060 8GB',
    weight: '1.92 kg',
  },
  {
    id: 18,
    name: 'Dell Alienware m16 R2',
    brand: 'Dell',
    category: 'gaming',
    price: 49990000,
    oldPrice: 54990000,
    cpu: 'Intel Core Ultra 7 155H',
    ram: '16GB DDR5',
    storage: '1TB SSD',
    screen: '16" QHD+ 240Hz',
    gpu: 'RTX 4070 8GB',
    weight: '2.61 kg',
  },
  {
    id: 19,
    name: 'Lenovo Legion 5 Pro 16',
    brand: 'Lenovo',
    category: 'gaming',
    price: 36990000,
    oldPrice: 40990000,
    cpu: 'Intel Core i7-14650HX',
    ram: '16GB DDR5',
    storage: '1TB SSD',
    screen: '16" WQXGA 240Hz',
    gpu: 'RTX 4060 8GB',
    weight: '2.50 kg',
  },
  {
    id: 20,
    name: 'Lenovo LOQ 15IRX9',
    brand: 'Lenovo',
    category: 'gaming',
    price: 22990000,
    oldPrice: 25490000,
    cpu: 'Intel Core i5-13450HX',
    ram: '16GB DDR5',
    storage: '512GB SSD',
    screen: '15.6" FHD 144Hz',
    gpu: 'RTX 4050 6GB',
    weight: '2.38 kg',
  },
  {
    id: 21,
    name: 'Lenovo IdeaPad Slim 5 14',
    brand: 'Lenovo',
    category: 'office',
    price: 16990000,
    oldPrice: 18990000,
    cpu: 'AMD Ryzen 7 7730U',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '14" WUXGA OLED',
    gpu: 'AMD Radeon Graphics',
    weight: '1.46 kg',
  },
  {
    id: 22,
    name: 'Lenovo Yoga Slim 7i',
    brand: 'Lenovo',
    category: 'ultrabook',
    price: 28990000,
    oldPrice: 31990000,
    cpu: 'Intel Core Ultra 7 155H',
    ram: '16GB LPDDR5x',
    storage: '512GB SSD',
    screen: '14" WUXGA OLED',
    gpu: 'Intel Arc Graphics',
    weight: '1.39 kg',
  },
  {
    id: 23,
    name: 'Lenovo ThinkPad P16s Gen 2',
    brand: 'Lenovo',
    category: 'creator',
    price: 39990000,
    oldPrice: 43990000,
    cpu: 'Intel Core i7-1360P',
    ram: '32GB',
    storage: '1TB SSD',
    screen: '16" WUXGA IPS',
    gpu: 'RTX A500 4GB',
    weight: '1.70 kg',
  },
  {
    id: 24,
    name: 'Acer Predator Helios Neo 16',
    brand: 'Acer',
    category: 'gaming',
    price: 35990000,
    oldPrice: 39990000,
    cpu: 'Intel Core i7-14700HX',
    ram: '16GB DDR5',
    storage: '512GB SSD',
    screen: '16" WQXGA 165Hz',
    gpu: 'RTX 4060 8GB',
    weight: '2.60 kg',
  },
  {
    id: 25,
    name: 'Acer Swift Go 14 AI',
    brand: 'Acer',
    category: 'ultrabook',
    price: 21990000,
    oldPrice: 24490000,
    cpu: 'Intel Core Ultra 5 125H',
    ram: '16GB LPDDR5x',
    storage: '512GB SSD',
    screen: '14" 2.8K OLED 90Hz',
    gpu: 'Intel Arc Graphics',
    weight: '1.32 kg',
  },
  {
    id: 26,
    name: 'Acer Aspire 5 Spin 14',
    brand: 'Acer',
    category: 'office',
    price: 15490000,
    oldPrice: 17490000,
    cpu: 'Intel Core i5-1335U',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '14" WUXGA Touch',
    gpu: 'Intel Iris Xe',
    weight: '1.60 kg',
  },
  {
    id: 27,
    name: 'HP Victus 16',
    brand: 'HP',
    category: 'gaming',
    price: 24990000,
    oldPrice: 27990000,
    cpu: 'AMD Ryzen 5 7640HS',
    ram: '16GB DDR5',
    storage: '512GB SSD',
    screen: '16.1" FHD 144Hz',
    gpu: 'RTX 4050 6GB',
    weight: '2.33 kg',
  },
  {
    id: 28,
    name: 'HP Omen 16 (2024)',
    brand: 'HP',
    category: 'gaming',
    price: 41990000,
    oldPrice: 45990000,
    cpu: 'Intel Core i7-14700HX',
    ram: '32GB DDR5',
    storage: '1TB SSD',
    screen: '16.1" QHD 240Hz',
    gpu: 'RTX 4070 8GB',
    weight: '2.35 kg',
  },
  {
    id: 29,
    name: 'HP Spectre x360 14',
    brand: 'HP',
    category: 'ultrabook',
    price: 39990000,
    oldPrice: 43490000,
    cpu: 'Intel Core Ultra 7 155H',
    ram: '16GB LPDDR5x',
    storage: '1TB SSD',
    screen: '14" 2.8K OLED Touch',
    gpu: 'Intel Arc Graphics',
    weight: '1.44 kg',
  },
  {
    id: 30,
    name: 'HP Envy 16',
    brand: 'HP',
    category: 'creator',
    price: 37990000,
    oldPrice: 41990000,
    cpu: 'Intel Core i7-13700H',
    ram: '16GB DDR5',
    storage: '1TB SSD',
    screen: '16" WQXGA 120Hz',
    gpu: 'RTX 4060 8GB',
    weight: '2.68 kg',
  },
  {
    id: 31,
    name: 'MSI Katana 15 B13V',
    brand: 'MSI',
    category: 'gaming',
    price: 25990000,
    oldPrice: 28990000,
    cpu: 'Intel Core i7-13620H',
    ram: '16GB DDR5',
    storage: '512GB SSD',
    screen: '15.6" FHD 144Hz',
    gpu: 'RTX 4050 6GB',
    weight: '2.25 kg',
  },
  {
    id: 32,
    name: 'MSI Stealth 16 AI Studio',
    brand: 'MSI',
    category: 'creator',
    price: 52990000,
    oldPrice: 56990000,
    cpu: 'Intel Core Ultra 9 185H',
    ram: '32GB DDR5',
    storage: '1TB SSD',
    screen: '16" QHD+ 240Hz',
    gpu: 'RTX 4070 8GB',
    weight: '1.99 kg',
  },
  {
    id: 33,
    name: 'MSI Modern 14 C13M',
    brand: 'MSI',
    category: 'office',
    price: 12990000,
    oldPrice: 14990000,
    cpu: 'Intel Core i5-1335U',
    ram: '16GB',
    storage: '512GB SSD',
    screen: '14" FHD IPS',
    gpu: 'Intel Iris Xe',
    weight: '1.40 kg',
  },
  {
    id: 34,
    name: 'MSI Prestige 13 AI Evo',
    brand: 'MSI',
    category: 'ultrabook',
    price: 29990000,
    oldPrice: 32990000,
    cpu: 'Intel Core Ultra 7 155H',
    ram: '16GB LPDDR5x',
    storage: '1TB SSD',
    screen: '13.3" 2.8K OLED',
    gpu: 'Intel Arc Graphics',
    weight: '0.99 kg',
  },
  {
    id: 35,
    name: 'LG Gram 16 (2024)',
    brand: 'LG',
    category: 'ultrabook',
    price: 33990000,
    oldPrice: 37490000,
    cpu: 'Intel Core Ultra 7 155H',
    ram: '16GB LPDDR5x',
    storage: '512GB SSD',
    screen: '16" WQXGA IPS',
    gpu: 'Intel Arc Graphics',
    weight: '1.19 kg',
  },
  {
    id: 36,
    name: 'LG Gram Style 14',
    brand: 'LG',
    category: 'ultrabook',
    price: 27990000,
    oldPrice: 30990000,
    cpu: 'Intel Core i5-1340P',
    ram: '16GB LPDDR5',
    storage: '512GB SSD',
    screen: '14" 2.8K OLED 90Hz',
    gpu: 'Intel Iris Xe',
    weight: '0.99 kg',
  },
  {
    id: 37,
    name: 'Gigabyte G5 MF5',
    brand: 'Gigabyte',
    category: 'gaming',
    price: 20990000,
    oldPrice: 23490000,
    cpu: 'Intel Core i7-13620H',
    ram: '16GB DDR5',
    storage: '512GB SSD',
    screen: '15.6" FHD 144Hz',
    gpu: 'RTX 4050 6GB',
    weight: '2.08 kg',
  },
  {
    id: 38,
    name: 'Gigabyte AERO 16 OLED',
    brand: 'Gigabyte',
    category: 'creator',
    price: 45990000,
    oldPrice: 49990000,
    cpu: 'Intel Core i7-13700H',
    ram: '16GB DDR5',
    storage: '1TB SSD',
    screen: '16" 4K+ OLED',
    gpu: 'RTX 4070 8GB',
    weight: '2.10 kg',
  },
];

const DEFAULT_ORDERS = [
  {
    orderCode: 'LZ849201',
    fullName: 'Trần Minh Tuấn',
    phone: '0912 345 678',
    address: '45 Lê Lợi, Q.1, TP.HCM',
    payment: 'vietqr',
    items: [{ id: 1, name: 'MacBook Air 13" M3 (2024)', price: 26490000, qty: 1 }],
    subtotal: 26490000,
    discount: 0,
    total: 26490000,
    status: 'Hoàn thành',
    createdAt: '2026-11-28 14:20',
  },
  {
    orderCode: 'LZ731054',
    fullName: 'Nguyễn Thảo Vy',
    phone: '0988 221 909',
    address: '120 Cầu Giấy, Hà Nội',
    payment: 'momo',
    items: [{ id: 2, name: 'ASUS ROG Strix G16', price: 34990000, qty: 1 }],
    subtotal: 34990000,
    discount: 3499000,
    total: 31491000,
    status: 'Đang giao',
    createdAt: '2026-11-29 09:45',
  },
  {
    orderCode: 'LZ502918',
    fullName: 'Lê Hoàng Nam',
    phone: '0905 776 312',
    address: '18 Nguyễn Văn Linh, Đà Nẵng',
    payment: 'installment',
    items: [{ id: 6, name: 'Acer Nitro V 15', price: 21490000, qty: 1 }],
    subtotal: 21490000,
    discount: 0,
    total: 21490000,
    status: 'Chờ xác nhận',
    createdAt: '2026-11-29 15:10',
  },
];

function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + '₫';
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function getDefaultCatalog() {
  const apiList =
    typeof RAPIDAPI_LAPTOPS !== 'undefined' && Array.isArray(RAPIDAPI_LAPTOPS) && RAPIDAPI_LAPTOPS.length
      ? RAPIDAPI_LAPTOPS
      : DEFAULT_PRODUCTS;
  return apiList.map((item) => ({ ...item, deviceType: item.deviceType || 'laptop' }));
}

function getStoredProducts() {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw || localStorage.getItem(CATALOG_VERSION_KEY) !== CURRENT_CATALOG_VERSION) {
      const initial = getDefaultCatalog();
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initial));
      localStorage.setItem(CATALOG_VERSION_KEY, CURRENT_CATALOG_VERSION);
      return initial;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const initial = getDefaultCatalog();
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initial));
      localStorage.setItem(CATALOG_VERSION_KEY, CURRENT_CATALOG_VERSION);
      return initial;
    }

    return parsed;
  } catch {
    return getDefaultCatalog();
  }
}

function saveStoredProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function getStoredOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(DEFAULT_ORDERS));
      return DEFAULT_ORDERS.slice();
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_ORDERS.slice();
  } catch {
    return DEFAULT_ORDERS.slice();
  }
}

function saveStoredOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

const VOUCHERS = [
  {
    code: 'LAPTOP10',
    title: 'Giảm 10% (tối đa 2.000.000₫)',
    desc: 'Áp dụng cho đơn từ 5.000.000₫',
    type: 'percent',
    value: 10,
    maxDiscount: 2000000,
    minOrder: 5000000,
    badge: 'HOT',
  },
  {
    code: 'LAPZONE500',
    title: 'Giảm thẳng 500.000₫',
    desc: 'Áp dụng cho đơn từ 7.000.000₫',
    type: 'fixed',
    value: 500000,
    maxDiscount: 500000,
    minOrder: 7000000,
    badge: 'TIẾT KIỆM',
  },
  {
    code: 'SINHVIEN15',
    title: 'Giảm 15% (tối đa 1.500.000₫)',
    desc: 'Ưu đãi HSSV • Đơn từ 4.000.000₫',
    type: 'percent',
    value: 15,
    maxDiscount: 1500000,
    minOrder: 4000000,
    badge: 'HSSV',
  },
  {
    code: 'FREESHIP',
    title: 'Giảm 300.000₫ giao hỏa tốc',
    desc: 'Áp dụng mọi đơn từ 2.000.000₫',
    type: 'fixed',
    value: 300000,
    maxDiscount: 300000,
    minOrder: 2000000,
    badge: 'GIAO NHANH',
  },
  {
    code: 'VIP1TR',
    title: 'Giảm ngay 1.000.000₫',
    desc: 'Dành cho đơn từ 12.000.000₫',
    type: 'fixed',
    value: 1000000,
    maxDiscount: 1000000,
    minOrder: 12000000,
    badge: 'VIP',
  },
];

function findVoucher(code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return null;
  return VOUCHERS.find((v) => v.code === normalized) || null;
}

function evaluateVoucher(code, subtotal) {
  const voucher = findVoucher(code);
  if (!voucher) {
    return { valid: false, discount: 0, voucher: null, reason: 'Mã voucher không hợp lệ.' };
  }
  const amount = Number(subtotal) || 0;
  if (amount <= 0) {
    return {
      valid: false,
      discount: 0,
      voucher,
      reason: `Đã lưu mã ${voucher.code}. Thêm sản phẩm từ ${formatVND(voucher.minOrder)} để áp dụng.`,
    };
  }
  if (amount < voucher.minOrder) {
    const missing = voucher.minOrder - amount;
    return {
      valid: false,
      discount: 0,
      voucher,
      reason: `Mã ${voucher.code}: cần mua thêm ${formatVND(missing)} để đạt đơn tối thiểu ${formatVND(voucher.minOrder)}.`,
    };
  }
  let discount =
    voucher.type === 'percent'
      ? Math.round((amount * voucher.value) / 100)
      : voucher.value;
  if (voucher.maxDiscount) discount = Math.min(discount, voucher.maxDiscount);
  discount = Math.min(discount, amount);
  return {
    valid: true,
    discount,
    voucher,
    reason: `Áp dụng ${voucher.code}: giảm ${formatVND(discount)}!`,
  };
}
