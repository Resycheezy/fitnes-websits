// public/js/auth.js

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const passwordInput = document.getElementById('password');
    const strengthBar = document.getElementById('password-strength-bar');

    // Redirect if already authenticated
    if (App.isAuthenticated() && (loginForm || registerForm)) {
        window.location.href = '/dashboard.html';
        return;
    }

    // Login Form Handler
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const submitBtn = loginForm.querySelector('button[type="submit"]');

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Lädt...';
                
                const data = await App.apiCall('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                App.setToken(data.token);
                App.showToast('Erfolgreich eingeloggt!', 'success');
                
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1000);
            } catch (error) {
                App.showToast(error.message, 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Login';
            }
        });
    }

    // Password Strength Indicator
    if (passwordInput && strengthBar) {
        passwordInput.addEventListener('input', (e) => {
            const val = e.target.value;
            let strength = 0;
            
            if (val.length >= 8) strength++;
            if (/[A-Z]/.test(val)) strength++;
            if (/[a-z]/.test(val)) strength++;
            if (/[0-9]/.test(val)) strength++;

            strengthBar.className = 'strength-bar'; // reset
            if (strength === 0) {
                strengthBar.style.width = '0%';
            } else if (strength <= 2) {
                strengthBar.style.width = '33%';
                strengthBar.classList.add('weak');
            } else if (strength === 3) {
                strengthBar.style.width = '66%';
                strengthBar.classList.add('medium');
            } else {
                strengthBar.style.width = '100%';
                strengthBar.classList.add('strong');
            }
        });
    }

    // Register Form Handler
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const submitBtn = registerForm.querySelector('button[type="submit"]');

            if (password !== confirmPassword) {
                App.showToast('Passwörter stimmen nicht überein', 'error');
                return;
            }

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Lädt...';

                const data = await App.apiCall('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify({ username, email, password })
                });

                App.setToken(data.token);
                App.showToast('Erfolgreich registriert!', 'success');
                
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1000);
            } catch (error) {
                App.showToast(error.message, 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Registrieren';
            }
        });
    }
});
