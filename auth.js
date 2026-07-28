/* ============================================================
   STACKLY AEROSPACE — auth.js (login.html / signup.html)
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Starfield (auth pages reuse the marketing-site effect) ---------- */
  const starfield = document.getElementById('starfield');
  if (starfield) {
    const count = window.innerWidth < 640 ? 40 : 80;
    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 100 + '%';
      star.style.animationDelay = (Math.random() * 3) + 's';
      star.style.width = star.style.height = (Math.random() * 2 + 1) + 'px';
      starfield.appendChild(star);
    }
  }

  if (window.AOS) AOS.init({ duration: 800, once: true, easing: 'ease-out-cubic' });

  /* ---------- Helpers ---------- */
  const showToast = (el, message, type) => {
    if (!el) return;
    el.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i><span>${message}</span>`;
    el.className = `auth-toast show ${type}`;
  };
  const hideToast = (el) => { if (el) el.className = 'auth-toast'; };

  const setFieldError = (groupEl, errorEl, message) => {
    if (message) {
      groupEl.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      groupEl.classList.remove('has-error');
      errorEl.textContent = '';
    }
  };

  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const setupRoleToggle = (toggleEl) => {
    if (!toggleEl) return;
    const buttons = toggleEl.querySelectorAll('.role-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        toggleEl.classList.toggle('role-admin', btn.getAttribute('data-role') === 'admin');
      });
    });
  };

  const setupPasswordToggle = (toggleBtn, inputEl) => {
    if (!toggleBtn || !inputEl) return;
    toggleBtn.addEventListener('click', () => {
      const isHidden = inputEl.type === 'password';
      inputEl.type = isHidden ? 'text' : 'password';
      toggleBtn.innerHTML = isHidden ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
    });
  };

  const getActiveRole = (toggleEl) => {
    const active = toggleEl ? toggleEl.querySelector('.role-btn.active') : null;
    return active ? active.getAttribute('data-role') : 'user';
  };

  const runButtonLoading = (btn, onDone) => {
    btn.classList.add('loading');
    btn.disabled = true;
    setTimeout(() => {
      btn.classList.remove('loading');
      btn.classList.add('success');
      setTimeout(onDone, 500);
    }, 900);
  };

  /* ============================================================
     LOGIN FORM
  ============================================================ */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    const roleToggle = document.getElementById('loginRoleToggle');
    setupRoleToggle(roleToggle);
    setupPasswordToggle(document.getElementById('loginPwdToggle'), document.getElementById('loginPassword'));

    const toastEl = document.getElementById('authToast');
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      hideToast(toastEl);

      const emailGroup = emailInput.closest('.input-group');
      const passwordGroup = passwordInput.closest('.input-group');
      const emailError = document.getElementById('loginEmailError');
      const passwordError = document.getElementById('loginPasswordError');

      let valid = true;
      if (!emailInput.value.trim()) {
        setFieldError(emailGroup, emailError, 'Email address is required.');
        valid = false;
      } else if (!isValidEmail(emailInput.value.trim())) {
        setFieldError(emailGroup, emailError, 'Enter a valid email address.');
        valid = false;
      } else {
        setFieldError(emailGroup, emailError, '');
      }

      if (!passwordInput.value) {
        setFieldError(passwordGroup, passwordError, 'Password is required.');
        valid = false;
      } else if (passwordInput.value.length < 6) {
        setFieldError(passwordGroup, passwordError, 'Password must be at least 6 characters.');
        valid = false;
      } else {
        setFieldError(passwordGroup, passwordError, '');
      }

      if (!valid) {
        showToast(toastEl, 'Please fix the highlighted fields before continuing.', 'error');
        return;
      }

      const role = getActiveRole(roleToggle);
      const submitBtn = document.getElementById('loginSubmit');

      showToast(toastEl, 'Verifying credentials — establishing uplink...', 'success');

      runButtonLoading(submitBtn, () => {
        const session = {
          name: emailInput.value.split('@')[0],
          email: emailInput.value.trim(),
          role,
          loggedInAt: new Date().toISOString()
        };
        try {
          localStorage.setItem('stacklySession', JSON.stringify(session));
        } catch (err) { /* storage unavailable — proceed without persistence */ }

        window.location.href = role === 'admin' ? 'admin-dashboard.html' : 'user-dashboard.html';
      });
    });
  }

  /* ============================================================
     SIGNUP FORM
  ============================================================ */
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    const roleToggle = document.getElementById('signupRoleToggle');
    setupRoleToggle(roleToggle);
    setupPasswordToggle(document.getElementById('signupPwdToggle'), document.getElementById('signupPassword'));
    setupPasswordToggle(document.getElementById('signupConfirmPwdToggle'), document.getElementById('signupConfirmPassword'));

    const toastEl = document.getElementById('authToast');
    const nameInput = document.getElementById('signupName');
    const emailInput = document.getElementById('signupEmail');
    const passwordInput = document.getElementById('signupPassword');
    const confirmInput = document.getElementById('signupConfirmPassword');
    const termsInput = document.getElementById('agreeTerms');
    const strengthEl = document.getElementById('pwdStrength');

    if (passwordInput && strengthEl) {
      passwordInput.addEventListener('input', () => {
        const val = passwordInput.value;
        let score = 0;
        if (val.length >= 6) score++;
        if (val.length >= 10) score++;
        if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
        strengthEl.className = 'pwd-strength';
        if (val.length === 0) return;
        if (score <= 1) strengthEl.classList.add('weak');
        else if (score === 2) strengthEl.classList.add('medium');
        else strengthEl.classList.add('strong');
      });
    }

    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      hideToast(toastEl);

      const nameGroup = nameInput.closest('.input-group');
      const emailGroup = emailInput.closest('.input-group');
      const passwordGroup = passwordInput.closest('.input-group');
      const confirmGroup = confirmInput.closest('.input-group');
      const nameError = document.getElementById('signupNameError');
      const emailError = document.getElementById('signupEmailError');
      const passwordError = document.getElementById('signupPasswordError');
      const confirmError = document.getElementById('signupConfirmError');

      let valid = true;

      if (!nameInput.value.trim()) {
        setFieldError(nameGroup, nameError, 'Full name is required.');
        valid = false;
      } else {
        setFieldError(nameGroup, nameError, '');
      }

      if (!emailInput.value.trim()) {
        setFieldError(emailGroup, emailError, 'Email address is required.');
        valid = false;
      } else if (!isValidEmail(emailInput.value.trim())) {
        setFieldError(emailGroup, emailError, 'Enter a valid email address.');
        valid = false;
      } else {
        setFieldError(emailGroup, emailError, '');
      }

      if (!passwordInput.value) {
        setFieldError(passwordGroup, passwordError, 'Password is required.');
        valid = false;
      } else if (passwordInput.value.length < 6) {
        setFieldError(passwordGroup, passwordError, 'Use at least 6 characters.');
        valid = false;
      } else {
        setFieldError(passwordGroup, passwordError, '');
      }

      if (!confirmInput.value) {
        setFieldError(confirmGroup, confirmError, 'Please confirm your password.');
        valid = false;
      } else if (confirmInput.value !== passwordInput.value) {
        setFieldError(confirmGroup, confirmError, 'Passwords do not match.');
        valid = false;
      } else {
        setFieldError(confirmGroup, confirmError, '');
      }

      if (termsInput && !termsInput.checked) {
        showToast(toastEl, 'Please accept the mission terms to continue.', 'error');
        valid = false;
      }

      if (!valid) {
        if (toastEl && !toastEl.classList.contains('show')) {
          showToast(toastEl, 'Please fix the highlighted fields before continuing.', 'error');
        }
        return;
      }

      const submitBtn = document.getElementById('signupSubmit');
      showToast(toastEl, 'Account created — redirecting you to login...', 'success');

      runButtonLoading(submitBtn, () => {
        window.location.href = 'login.html';
      });
    });
  }

});