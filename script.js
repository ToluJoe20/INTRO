document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const body = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  const formsSlider = document.getElementById('forms-slider');
  
  // Slider triggers
  const goToRegister = document.getElementById('go-to-register');
  const goToLogin = document.getElementById('go-to-login');
  
  // Forms
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  
  // Inputs: Login
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  
  // Inputs: Register
  const registerName = document.getElementById('register-name');
  const registerEmail = document.getElementById('register-email');
  const registerPassword = document.getElementById('register-password');
  const registerConfirmPassword = document.getElementById('register-confirm-password');
  const registerAgree = document.getElementById('register-agree');
  
  // Password Strength Meter Elements
  const strengthBars = [
    document.getElementById('strength-bar-1'),
    document.getElementById('strength-bar-2'),
    document.getElementById('strength-bar-3')
  ];
  const strengthText = document.getElementById('strength-text');
  
  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  // --- Theme Manager ---
  const currentTheme = localStorage.getItem('theme');
  if (currentTheme === 'dark') {
    body.classList.add('dark-theme');
  }

  themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-theme');
    const isDark = body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    showToast('Theme Updated', `Switched to ${isDark ? 'Dark' : 'Light'} Mode.`, 'info');
  });

  // --- Form Slider View Manager ---
  goToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    formsSlider.classList.add('show-register');
    clearFormErrors(loginForm);
  });

  goToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    formsSlider.classList.remove('show-register');
    clearFormErrors(registerForm);
  });

  function clearFormErrors(form) {
    const errorFields = form.querySelectorAll('.input-error');
    errorFields.forEach(field => field.classList.remove('input-error'));
    
    const errorMsgs = form.querySelectorAll('.error-message');
    errorMsgs.forEach(msg => {
      msg.textContent = '';
      msg.classList.remove('visible');
    });
  }

  // --- Password Visibility Toggle ---
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      
      if (input.type === 'password') {
        input.type = 'text';
        btn.classList.add('show-pass');
      } else {
        input.type = 'password';
        btn.classList.remove('show-pass');
      }
    });
  });

  // --- Interactive Button Ripples ---
  document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('mousedown', function (e) {
      // Remove any existing ripple to allow continuous clicks
      const existingRipple = this.querySelector('.ripple');
      if (existingRipple) {
        existingRipple.remove();
      }

      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      
      ripple.style.width = ripple.style.height = `${size}px`;
      
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      
      this.appendChild(ripple);
      
      // Cleanup ripple element after animation completes
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // --- Live Password Strength Meter ---
  registerPassword.addEventListener('input', () => {
    const value = registerPassword.value;
    const strength = evaluatePasswordStrength(value);
    updateStrengthMeter(strength);
  });

  function evaluatePasswordStrength(password) {
    if (!password) return { score: 0, text: 'Strength: Password required' };
    if (password.length < 6) return { score: 1, text: 'Strength: Too short (min 6 chars)' };

    let score = 0;
    
    // Check complexity parameters
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    // Translate score to levels: 1 = Weak, 2 = Medium, 3 = Strong
    if (score <= 1) {
      return { score: 1, text: 'Strength: Weak' };
    } else if (score === 2 || score === 3) {
      return { score: 2, text: 'Strength: Medium' };
    } else {
      return { score: 3, text: 'Strength: Strong!' };
    }
  }

  function updateStrengthMeter(strength) {
    const colors = {
      0: 'var(--input-border)',
      1: 'var(--error)',
      2: 'var(--warning)',
      3: 'var(--success)'
    };
    
    strengthBars.forEach((bar, idx) => {
      if (strength.score > idx) {
        bar.style.backgroundColor = colors[strength.score];
      } else {
        bar.style.backgroundColor = 'var(--input-border)';
      }
    });
    
    strengthText.textContent = strength.text;
    if (strength.score === 1) {
      strengthText.style.color = 'var(--error)';
    } else if (strength.score === 2) {
      strengthText.style.color = 'var(--warning)';
    } else if (strength.score === 3) {
      strengthText.style.color = 'var(--success)';
    } else {
      strengthText.style.color = 'var(--text-secondary)';
    }
  }

  // --- Input Real-time Error Clears ---
  const allInputs = [loginEmail, loginPassword, registerName, registerEmail, registerPassword, registerConfirmPassword, registerAgree];
  allInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', () => {
        hideError(input);
      });
      if (input.type === 'checkbox') {
        input.addEventListener('change', () => {
          hideError(input);
        });
      }
    }
  });

  // --- Validation Helpers ---
  function showError(input, message) {
    input.classList.add('input-error');
    
    // Quick shake animation trigger
    input.style.animation = 'none';
    input.offsetHeight; // Reflow
    input.style.animation = null;

    const errorEl = document.getElementById(`${input.id}-error`);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  function hideError(input) {
    input.classList.remove('input-error');
    const errorEl = document.getElementById(`${input.id}-error`);
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  // --- Sign In Submission Handler ---
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Check Email
    if (!loginEmail.value.trim()) {
      showError(loginEmail, 'Email address is required');
      isValid = false;
    } else if (!validateEmail(loginEmail.value)) {
      showError(loginEmail, 'Please enter a valid email address');
      isValid = false;
    }

    // Check Password
    if (!loginPassword.value) {
      showError(loginPassword, 'Password is required');
      isValid = false;
    } else if (loginPassword.value.length < 6) {
      showError(loginPassword, 'Password must be at least 6 characters');
      isValid = false;
    }

    if (isValid) {
      const submitBtn = document.getElementById('login-submit-btn');
      setLoadingState(submitBtn, loginForm, true);
      
      // Simulate backend request
      setTimeout(() => {
        setLoadingState(submitBtn, loginForm, false);
        showToast('Login Successful', `Welcome back, ${loginEmail.value.split('@')[0]}!`, 'success');
        loginForm.reset();
      }, 2000);
    }
  });

  // --- Sign Up Submission Handler ---
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Check Name
    if (!registerName.value.trim()) {
      showError(registerName, 'Full Name is required');
      isValid = false;
    }

    // Check Email
    if (!registerEmail.value.trim()) {
      showError(registerEmail, 'Email address is required');
      isValid = false;
    } else if (!validateEmail(registerEmail.value)) {
      showError(registerEmail, 'Please enter a valid email address');
      isValid = false;
    }

    // Check Password Strength
    if (!registerPassword.value) {
      showError(registerPassword, 'Password is required');
      isValid = false;
    } else {
      const strength = evaluatePasswordStrength(registerPassword.value);
      if (strength.score < 2) {
        showError(registerPassword, 'Please use a stronger password (medium or strong)');
        isValid = false;
      }
    }

    // Check Password Matching
    if (!registerConfirmPassword.value) {
      showError(registerConfirmPassword, 'Please confirm your password');
      isValid = false;
    } else if (registerPassword.value !== registerConfirmPassword.value) {
      showError(registerConfirmPassword, 'Passwords do not match');
      isValid = false;
    }

    // Check Agreement Checkbox
    if (!registerAgree.checked) {
      showError(registerAgree, 'You must agree to the Terms & Privacy policy');
      isValid = false;
    }

    if (isValid) {
      const submitBtn = document.getElementById('register-submit-btn');
      setLoadingState(submitBtn, registerForm, true);
      
      // Simulate backend request
      setTimeout(() => {
        setLoadingState(submitBtn, registerForm, false);
        showToast('Account Created', 'Registration successful! You can now sign in.', 'success');
        registerForm.reset();
        updateStrengthMeter({ score: 0, text: 'Strength: Password required' });
        
        // Transition back to login panel after a short delay
        setTimeout(() => {
          formsSlider.classList.remove('show-register');
        }, 1200);
      }, 2000);
    }
  });

  function setLoadingState(button, form, isLoading) {
    const inputs = form.querySelectorAll('.input-field, button, input[type="checkbox"]');
    if (isLoading) {
      button.classList.add('loading');
      inputs.forEach(el => el.setAttribute('disabled', 'true'));
    } else {
      button.classList.remove('loading');
      inputs.forEach(el => el.removeAttribute('disabled'));
    }
  }

  // --- OAuth & Forgot Password Simulation ---
  const handleOauthClick = (provider) => {
    showToast('OAuth Simulation', `${provider} authentication process initialized.`, 'info');
  };

  document.getElementById('login-google').addEventListener('click', () => handleOauthClick('Google'));
  document.getElementById('login-github').addEventListener('click', () => handleOauthClick('GitHub'));
  document.getElementById('register-google').addEventListener('click', () => handleOauthClick('Google'));
  document.getElementById('register-github').addEventListener('click', () => handleOauthClick('GitHub'));

  document.getElementById('forgot-password-link').addEventListener('click', (e) => {
    e.preventDefault();
    const email = loginEmail.value.trim();
    if (!email) {
      showError(loginEmail, 'Enter email above to request a reset link');
      showToast('Error', 'Please fill in your email address first.', 'error');
    } else if (!validateEmail(email)) {
      showError(loginEmail, 'Please enter a valid email address');
    } else {
      showToast('Reset Link Sent', `A password reset link was dispatched to ${email}`, 'success');
    }
  });

  // --- Custom Toast Notification Engine ---
  function showToast(title, message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Choose correct icon representation
    let iconSymbol = 'icon-check';
    if (type === 'error') iconSymbol = 'icon-toast-error';
    if (type === 'info') iconSymbol = 'icon-info';
    
    toast.innerHTML = `
      <div class="toast-icon">
        <svg><use href="#${iconSymbol}"></use></svg>
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" aria-label="Close Notification">
        <svg><use href="#icon-toast-close"></use></svg>
      </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger transition
    setTimeout(() => {
      toast.classList.add('show');
    }, 50);
    
    // Close button event
    toast.querySelector('.toast-close').addEventListener('click', () => {
      closeToast(toast);
    });
    
    // Auto-destruct after 4 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        closeToast(toast);
      }
    }, 4500);
  }

  function closeToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 400);
  }
});
