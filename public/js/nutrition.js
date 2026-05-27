// public/js/nutrition.js

document.addEventListener('DOMContentLoaded', () => {
    App.protectPage();

    const tipsGrid = document.getElementById('tips-grid');
    const categoryFilters = document.getElementById('category-filters');
    const searchInput = document.getElementById('searchTip');
    
    let currentCategory = '';
    let searchTimeout = null;

    async function loadTips(category = '', search = '') {
        try {
            tipsGrid.innerHTML = '<div class="col-span-full text-center py-5"><div class="spinner"></div> Lade Tipps...</div>';
            
            let url = '/nutrition/tips?';
            if (category && category !== 'Alle') url += `category=${encodeURIComponent(category)}&`;
            if (search) url += `search=${encodeURIComponent(search)}`;

            const tips = await App.apiCall(url);
            renderTips(tips);
        } catch (error) {
            tipsGrid.innerHTML = `<div class="col-span-full text-center text-energy py-5">Fehler beim Laden: ${error.message}</div>`;
        }
    }

    async function loadCategories() {
        try {
            const categories = await App.apiCall('/nutrition/categories');
            renderCategories(categories);
        } catch (error) {
            console.error('Failed to load categories', error);
        }
    }

    function renderCategories(categories) {
        // Add 'Alle' explicitly
        const allCats = ['Alle', ...categories];
        
        categoryFilters.innerHTML = allCats.map(cat => `
            <button class="pill ${cat === 'Alle' ? 'active' : ''}" data-category="${cat}">
                ${cat}
            </button>
        `).join('');

        // Add event listeners to pills
        document.querySelectorAll('.pill').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Update active class
                document.querySelectorAll('.pill').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                currentCategory = e.target.dataset.category;
                loadTips(currentCategory, searchInput.value);
            });
        });
    }

    function renderTips(tips) {
        if (tips.length === 0) {
            tipsGrid.innerHTML = '<div class="col-span-full text-center py-5 text-muted">Keine Tipps gefunden.</div>';
            return;
        }

        tipsGrid.innerHTML = tips.map(tip => `
            <div class="nutrition-card glass-card">
                <div class="card-image-placeholder mb-3">
                    <span class="badge badge-accent absolute top-2 right-2">${tip.category}</span>
                </div>
                <h3 class="mt-0">${tip.title}</h3>
                <p class="text-muted text-sm line-clamp-3">${tip.content}</p>
                ${tip.calories_info ? `<div class="mt-3 text-xs text-primary font-semibold">🔥 ${tip.calories_info}</div>` : ''}
            </div>
        `).join('');
    }

    // Debounced Search
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            loadTips(currentCategory, e.target.value);
        }, 500);
    });

    // Initial load
    loadCategories();
    loadTips();
});
