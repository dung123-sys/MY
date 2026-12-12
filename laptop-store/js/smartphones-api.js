const SMARTPHONES_API_URL = 'https://dummyjson.com/products/category/smartphones';

// Thông số tham khảo theo đúng tên mẫu mà DummyJSON trả về.
// Nếu muốn đổi thông số một máy, chỉ cần sửa dòng tương ứng bên dưới.
const SMARTPHONE_SPECS = {
  'iphone 5s': { ram: '1GB', cpu: 'Apple A7', storage: '16GB' },
  'iphone 6': { ram: '1GB', cpu: 'Apple A8', storage: '16GB' },
  'iphone 13 pro': { ram: '6GB', cpu: 'Apple A15 Bionic', storage: '128GB' },
  'iphone x': { ram: '3GB', cpu: 'Apple A11 Bionic', storage: '64GB' },
  'oppo a57': { ram: '3GB', cpu: 'Snapdragon 435', storage: '32GB' },
  'oppo f19 pro plus': { ram: '8GB', cpu: 'MediaTek Dimensity 800U', storage: '128GB' },
  'oppo k1': { ram: '4GB', cpu: 'Snapdragon 660', storage: '64GB' },
  'realme c35': { ram: '4GB', cpu: 'Unisoc T616', storage: '64GB' },
  'realme x': { ram: '4GB', cpu: 'Snapdragon 710', storage: '128GB' },
  'realme xt': { ram: '6GB', cpu: 'Snapdragon 712', storage: '128GB' },
  'samsung galaxy s7': { ram: '4GB', cpu: 'Exynos 8890', storage: '32GB' },
  'samsung galaxy s8': { ram: '4GB', cpu: 'Exynos 8895', storage: '64GB' },
  'samsung galaxy s10': { ram: '8GB', cpu: 'Exynos 9820', storage: '128GB' },
  'vivo s1': { ram: '6GB', cpu: 'MediaTek Helio P65', storage: '128GB' },
  'vivo v9': { ram: '4GB', cpu: 'Snapdragon 626', storage: '64GB' },
  'vivo x21': { ram: '6GB', cpu: 'Snapdragon 660', storage: '64GB' },
};

// Lấy thông số đã khai báo; dùng giá trị dự phòng cho mẫu mới chưa có trong danh sách.
function getSmartphoneSpecs(product) {
  const key = String(product.title || '').trim().toLowerCase();
  return SMARTPHONE_SPECS[key] || {
    ram: product.ram || 'Đang cập nhật',
    cpu: product.chipset || 'Đang cập nhật',
    storage: product.storage || 'Đang cập nhật',
  };
}

function normalizeSmartphone(product) {
  // Quy đổi giá USD từ API sang VND để khớp với cửa hàng hiện tại.
  const price = Math.round(Number(product.price || 0) * 25000);
  // Tính giá niêm yết trước giảm giá từ phần trăm giảm giá của API.
  const oldPrice = Math.round(price / Math.max(0.01, 1 - Number(product.discountPercentage || 0) / 100));
  // Lấy RAM, chip và bộ nhớ theo bảng thông số ở trên.
  const specs = getSmartphoneSpecs(product);
  // Chuẩn hóa dữ liệu API về cùng cấu trúc mà giao diện laptop đang sử dụng.
  const normalized = {
    id: `phone-${product.id}`,
    name: product.title || 'Điện thoại',
    brand: product.brand || 'Smartphone',
    deviceType: 'smartphone',
    category: 'smartphone',
    price,
    oldPrice,
    cpu: product.chipset || 'Hiệu năng cao',
    ram: product.ram || 'N/A',
    storage: product.storage || 'N/A',
    screen: product.screen || 'Màn hình cảm ứng',
    gpu: product.gpu || '',
    weight: product.weight || '',
    rating: `${Number(product.rating || 0).toFixed(1)}/5`,
    description: product.description || '',
    stock: Number(product.stock || 0),
    image: product.thumbnail || (Array.isArray(product.images) ? product.images[0] : ''),
    productUrl: SMARTPHONES_API_URL,
  };
  // Ghi đè thông số mặc định bằng thông số chi tiết của từng mẫu máy.
  normalized.cpu = specs.cpu;
  normalized.ram = specs.ram;
  normalized.storage = specs.storage;
  // Trả về sản phẩm đã chuẩn hóa để lưu vào localStorage và hiển thị.
  return normalized;
}

async function loadSmartphonesFromApi() {
  try {
    const response = await fetch(SMARTPHONES_API_URL);
    if (!response.ok) throw new Error(`DummyJSON returned ${response.status}`);
    const payload = await response.json();
    const smartphones = Array.isArray(payload.products) ? payload.products.map(normalizeSmartphone) : [];
    if (!smartphones.length) return false;

    const laptops = getStoredProducts().filter((product) => product.deviceType !== 'smartphone');
    saveStoredProducts([...laptops, ...smartphones]);
    return true;
  } catch (error) {
    console.warn('Không thể tải danh mục điện thoại từ DummyJSON:', error);
    return false;
  }
}

const filterBarMarkup = `
  <button class="filter-btn active" data-category="all" type="button">Tất cả</button>
  <button class="filter-btn" data-category="smartphone" type="button">Điện thoại</button>
  <button class="filter-btn" data-category="laptop" type="button">Laptop</button>
`;
const filterBar = document.getElementById('filterBar');
if (filterBar) filterBar.innerHTML = filterBarMarkup;
