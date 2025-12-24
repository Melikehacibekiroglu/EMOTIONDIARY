/**
 * Tema değiştirme işlemlerini yönetir.
 */

export function initThemeToggle() {
    // Select by class or ID to be safe
    const toggleBtns = document.querySelectorAll('.theme-toggle, #theme-toggle');

    // Kayıtlı temayı yükle, yoksa 'light' varsayılan olsun (Prompt: Aydınlık mod varsayılan gibi görünüyor ama dark mode desteği var)
    // Let's check system preference if no saved theme
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    setTheme(initialTheme);

    if (toggleBtns.length === 0) return;

    toggleBtns.forEach(btn => {
        // Remove old event listeners to prevent duplicates if init called multiple times
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);

        newBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    });
}

export function setTheme(themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
    localStorage.setItem('theme', themeName);

    // Also toggle the 'dark' class for Tailwind CSS support
    if (themeName === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }

    const sunIcons = document.querySelectorAll('.icon-sun');
    const moonIcons = document.querySelectorAll('.icon-moon');

    if (themeName === 'dark') {
        // Karanlık moddayız, aydınlığa geçiş için Güneş'i göster
        sunIcons.forEach(icon => icon.style.display = 'block');
        moonIcons.forEach(icon => icon.style.display = 'none');
    } else {
        // Aydınlık moddayız, karanlığa geçiş için Ay'ı göster
        sunIcons.forEach(icon => icon.style.display = 'none');
        moonIcons.forEach(icon => icon.style.display = 'block');
    }
}
