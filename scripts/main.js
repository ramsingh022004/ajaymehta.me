document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menu-btn');
    const closeBtn = document.getElementById('close-btn');
    const menuDrawer = document.getElementById('menu-drawer');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const themeSwitch = document.getElementById('dark-mode-switch');
    const root = document.documentElement;

    const setTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        if (themeSwitch) themeSwitch.checked = theme === 'dark';
        try {
            localStorage.setItem('theme', theme);
        } catch (error) {
            console.warn('Unable to save the selected theme.', error);
        }
    };

    let theme = 'dark';
    try {
        theme = localStorage.getItem('theme') || 'dark';
    } catch (error) {
        console.warn('Unable to read the saved theme.', error);
    }
    root.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    if (themeSwitch) themeSwitch.checked = theme !== 'light';
    themeSwitch?.addEventListener('change', () => setTheme(themeSwitch.checked ? 'dark' : 'light'));

    const setMenuOpen = (open) => {
        if (!menuDrawer || !menuBtn || !drawerOverlay) return;
        menuDrawer.classList.toggle('open', open);
        drawerOverlay.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuDrawer.setAttribute('aria-hidden', String(!open));
        menuDrawer.inert = !open;
        if (open) closeBtn?.focus();
        else menuBtn.focus();
    };

    menuBtn?.addEventListener('click', () => setMenuOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
    closeBtn?.addEventListener('click', () => setMenuOpen(false));
    drawerOverlay?.addEventListener('click', () => setMenuOpen(false));
    menuDrawer?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menuDrawer?.classList.contains('open')) setMenuOpen(false);
    });

    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (revealElements.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.body.classList.add('reveal-pending');
        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    currentObserver.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
        revealElements.forEach((element) => observer.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add('visible'));
    }
});
