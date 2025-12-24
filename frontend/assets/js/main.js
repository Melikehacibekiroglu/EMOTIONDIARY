import { loadFeatures } from './dataLoader.js';
import { renderWeeklyMoodChart } from './canvasChart.js';
import { initThemeToggle, setTheme } from './theme.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Tema Başlatma
    initThemeToggle();

    // 2. Özellikleri Yükle ve Render Et
    const featuresContainer = document.getElementById('features-list');
    const filterCheckbox = document.getElementById('interactive-filter');

    let allFeatures = [];

    // Veriyi çek
    allFeatures = await loadFeatures();

    // İlk render
    renderFeatures(allFeatures);

    // Filtreleme Event Listener (DOM Manipülasyonu)
    if (filterCheckbox) {
        filterCheckbox.addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            if (isChecked) {
                const filtered = allFeatures.filter(f => f.isInteractive);
                renderFeatures(filtered);
            } else {
                renderFeatures(allFeatures);
            }
        });
    }

    function renderFeatures(features) {
        if (!featuresContainer) return;

        // Önce temizle
        featuresContainer.innerHTML = '';

        features.forEach((feature, index) => {
            const card = document.createElement('div');
            card.className = 'feature-card';

            // İçerik oluşturma
            card.innerHTML = `
                <div class="feature-number">${feature.id}</div>
                <h3>${feature.title}</h3>
                <p>${feature.description}</p>
            `;

            // DOM'a ekle
            featuresContainer.appendChild(card);
        });
    }

    // 3. Canvas Grafiği Çiz (Haftalık)
    const canvas = document.getElementById('weeklyMoodChart');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        renderWeeklyMoodChart(ctx);

        // Tema değiştiğinde grafiği yeniden çiz
        const themeToggleBtn = document.getElementById('theme-toggle');
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                // Tema değişiminin DOM'a yansıması için kısa bir gecikme
                setTimeout(() => {
                    renderWeeklyMoodChart(ctx);
                }, 50);
            });
        }
    }

    // 4. Mobil Menü Yönetimi (Sidebar Style)
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuCloseBtn = document.getElementById('mobile-menu-close-btn');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    const mobileOverlay = document.getElementById('mobile-menu-overlay');
    const body = document.body;

    function toggleMobileMenu() {
        if (!mobileSidebar || !mobileOverlay) return;

        const isOpen = !mobileSidebar.classList.contains('translate-x-full');

        if (isOpen) {
            // Close
            mobileSidebar.classList.add('translate-x-full');
            mobileOverlay.classList.add('hidden', 'opacity-0');
            body.style.overflow = '';
        } else {
            // Open
            mobileSidebar.classList.remove('translate-x-full');
            mobileOverlay.classList.remove('hidden');
            setTimeout(() => mobileOverlay.classList.remove('opacity-0'), 10);
            body.style.overflow = 'hidden';
        }
    }

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener('click', toggleMobileMenu);
    if (mobileOverlay) mobileOverlay.addEventListener('click', toggleMobileMenu);

    // Menü linklerine tıklandığında menüyü kapat
    if (mobileSidebar) {
        const mobileLinks = mobileSidebar.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                // Close menu
                mobileSidebar.classList.add('translate-x-full');
                mobileOverlay.classList.add('hidden', 'opacity-0');
                body.style.overflow = '';
            });
        });
    }

    // Mobile Theme Toggle Logic
    const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
    if (mobileThemeToggle) {
        mobileThemeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }
});
