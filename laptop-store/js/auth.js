const USERS_KEY = 'lapzone_users';
const CURRENT_USER_KEY = 'lapzone_current_user';

const els = {
  loginTabBtn: document.getElementById('loginTabBtn'),
  registerTabBtn: document.getElementById('registerTabBtn'),
  tabIndicator: document.getElementById('tabIndicator'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  authAlert: document.getElementById('authAlert'),
  toast: document.getElementById('toast'),
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove('show'), 2500);
}

function showAlert(message, type = 'error') {
  els.authAlert.textContent = message;
  els.authAlert.className = `auth-alert ${type}`;
  els.authAlert.hidden = false;
}

function clearAlert() {
  els.authAlert.hidden = true;
}

function getUsers() {
  const saved = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const hasDemo = saved.some((u) => u.email === 'demo@lapzone.vn');
  if (!hasDemo) {
    saved.unshift({
      fullName: 'Khách hàng Demo',
      email: 'demo@lapzone.vn',
      phone: '0901234567',
      password: '123456',
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(saved));
  }
  return saved;
}

function setCurrentUser(user) {
  localStorage.setItem(
    CURRENT_USER_KEY,
    JSON.stringify({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
    })
  );
}

function switchTab(mode) {
  clearAlert();
  const isRegister = mode === 'register';
  els.loginTabBtn.classList.toggle('active', !isRegister);
  els.registerTabBtn.classList.toggle('active', isRegister);
  els.loginTabBtn.setAttribute('aria-selected', String(!isRegister));
  els.registerTabBtn.setAttribute('aria-selected', String(isRegister));

  els.tabIndicator.style.transform = isRegister ? 'translateX(100%)' : 'translateX(0)';

  els.loginForm.hidden = isRegister;
  els.registerForm.hidden = !isRegister;
  els.loginForm.classList.toggle('active', !isRegister);
  els.registerForm.classList.toggle('active', isRegister);
}

els.loginTabBtn.onclick = () => switchTab('login');
els.registerTabBtn.onclick = () => switchTab('register');

// Toggle password visibility
document.querySelectorAll('.toggle-pw').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.style.opacity = isPassword ? '1' : '0.6';
  });
});

// Fill demo account
document.getElementById('fillDemoBtn').onclick = () => {
  switchTab('login');
  document.getElementById('loginIdentifier').value = 'demo@lapzone.vn';
  document.getElementById('loginPassword').value = '123456';
  showToast('Đã điền tài khoản mẫu');
};

document.getElementById('forgotPwBtn').onclick = () => {
  showToast('Liên hệ hotline 1900 6868 hoặc dùng tài khoản mẫu demo@lapzone.vn');
};

// Login submit
els.loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearAlert();

  const identifier = document.getElementById('loginIdentifier').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;

  if (!identifier || !password) {
    showAlert('Vui lòng nhập đầy đủ email/số điện thoại và mật khẩu.');
    return;
  }

  const users = getUsers();
  const user = users.find(
    (u) =>
      (u.email.toLowerCase() === identifier || u.phone.replace(/\s+/g, '') === identifier) &&
      u.password === password
  );

  if (!user) {
    showAlert('Email/SĐT hoặc mật khẩu chưa chính xác.');
    return;
  }

  setCurrentUser(user);
  showAlert(`Đăng nhập thành công! Chào mừng ${user.fullName}...`, 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 850);
});

// Register submit
els.registerForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearAlert();

  const formData = new FormData(els.registerForm);
  const fullName = String(formData.get('fullName') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const phone = String(formData.get('phone') || '').trim();
  const password = String(formData.get('password') || '');
  const confirmPassword = String(formData.get('confirmPassword') || '');

  if (!fullName || !email || !phone || !password) {
    showAlert('Vui lòng điền đầy đủ tất cả thông tin.');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAlert('Địa chỉ email không hợp lệ.');
    return;
  }

  if (password.length < 6) {
    showAlert('Mật khẩu phải có ít nhất 6 ký tự.');
    return;
  }

  if (password !== confirmPassword) {
    showAlert('Mật khẩu xác nhận không khớp.');
    return;
  }

  if (!document.getElementById('agreeTerms').checked) {
    showAlert('Bạn cần đồng ý với điều khoản dịch vụ.');
    return;
  }

  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    showAlert('Email này đã được đăng ký. Vui lòng đăng nhập.');
    return;
  }

  const newUser = { fullName, email, phone, password };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  setCurrentUser(newUser);

  showAlert('Đăng ký thành công! Đang chuyển về trang chủ...', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 900);
});

// Social demo login
document.querySelectorAll('.social-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const provider = btn.dataset.provider;
    setCurrentUser({
      fullName: `Thành viên ${provider}`,
      email: `${provider.toLowerCase()}@lapzone.vn`,
      phone: '0909888777',
    });
    showAlert(`Đăng nhập bằng ${provider} thành công! Đang chuyển hướng...`, 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 800);
  });
});

// Init mode from URL (?mode=register)
const params = new URLSearchParams(window.location.search);
if (params.get('mode') === 'register') {
  switchTab('register');
}
getUsers();
