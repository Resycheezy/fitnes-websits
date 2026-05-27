// public/js/app.js - Shared Application Logic

const App = {
    // Auth token management
    setToken(token) {
        localStorage.setItem('auth_token', token);
    },
    
    getToken() {
        return localStorage.getItem('auth_token');
    },
    
    removeToken() {
        localStorage.removeItem('auth_token');
    },
    
    isAuthenticated() {
        return !!this.getToken();
    },
    
    protectPage() {
        if (!this.isAuthenticated()) {
            window.location.href = '/login.html';
        }
    },
    
    logout() {
        this.removeToken();
        window.location.href = '/login.html';
    },

    // API Wrapper
    async apiCall(endpoint, options = {}) {
        const url = `/api${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });

            if (response.status === 401) {
                this.logout();
                throw new Error('Nicht authentifiziert');
            }
            
            const isJson = response.headers.get('content-type')?.includes('application/json');
            const data = isJson ? await response.json() : null;

            if (!response.ok) {
                const errorMsg = data?.error || data?.message || `HTTP Fehler ${response.status}`;
                throw new Error(errorMsg);
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Toast Notifications
    showToast(message, type = 'success') {
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.className = 'toast-container';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = type === 'success' ? '✅' : '❌';
        
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
        `;

        toastContainer.appendChild(toast);

        // Slide in
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if(toastContainer.contains(toast)) {
                     toastContainer.removeChild(toast);
                }
            }, 300); // Wait for transition
        }, 3000);
    },

    // UI Updates
    updateNavbar() {
        const navLinks = document.querySelectorAll('.nav-links a');
        const currentPath = window.location.pathname;

        // Highlight active link
        navLinks.forEach(link => {
            if (link.getAttribute('href') === currentPath || 
                (currentPath === '/' && link.getAttribute('href') === '/index.html')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Handle auth buttons in navbar
        const authContainer = document.querySelector('.nav-auth');
        if (authContainer) {
            if (this.isAuthenticated()) {
                authContainer.innerHTML = `<button onclick="App.logout()" class="btn btn-outline">Logout</button>`;
            } else {
                authContainer.innerHTML = `<a href="/login.html" class="btn btn-primary">Login</a>`;
            }
        }
    }
};

// Global init
document.addEventListener('DOMContentLoaded', () => {
    App.updateNavbar();
});

// Expose globally
window.App = App;
