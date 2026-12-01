document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const menuBtn = document.getElementById('menu-btn');
    const closeBtn = document.getElementById('close-btn');
    const menuDrawer = document.getElementById('menu-drawer');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const themeSwitch = document.getElementById('dark-mode-switch');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        if (themeSwitch) themeSwitch.checked = theme === 'light';
        try {
            localStorage.setItem('theme', theme);
        } catch (error) {
            console.warn('Unable to save the selected theme.', error);
        }
    };

    try {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light' || savedTheme === 'dark') root.setAttribute('data-theme', savedTheme);
    } catch (error) {
        console.warn('Unable to read the saved theme.', error);
    }
    if (themeSwitch) themeSwitch.checked = root.getAttribute('data-theme') === 'light';
    themeSwitch?.addEventListener('change', () => setTheme(themeSwitch.checked ? 'light' : 'dark'));

    const setMenuOpen = (open) => {
        if (!menuDrawer || !menuBtn || !drawerOverlay) return;
        menuDrawer.classList.toggle('open', open);
        drawerOverlay.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close Menu' : 'Open Menu');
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
        if (!menuDrawer?.classList.contains('open')) return;
        if (event.key === 'Escape') {
            setMenuOpen(false);
            return;
        }
        if (event.key === 'Tab') {
            const focusable = [...menuDrawer.querySelectorAll('button:not([disabled]), a[href], input:not([disabled])')];
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
            } else if (!focusable.includes(document.activeElement)) {
                event.preventDefault();
                first?.focus();
            }
        }
    });

    const progress = document.querySelector('.scroll-progress');
    let ticking = false;
    const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
        if (progress) progress.style.transform = `scaleX(${Math.max(0, Math.min(1, amount))})`;
        ticking = false;
    };
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }, { passive: true });
    updateProgress();

    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (revealElements.length && 'IntersectionObserver' in window && !reduceMotion) {
        document.body.classList.add('reveal-pending');
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -36px 0px', threshold: 0.06 });
        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add('visible'));
    }

    const hero = document.querySelector('.hero-section');
    const canvas = hero?.querySelector('.hero-canvas');
    const context = canvas?.getContext('2d', { alpha: true });
    if (hero && canvas && context) {
        hero.classList.add('loaded');
        let width = 0;
        let height = 0;
        let frame = 0;
        let visible = true;
        let pointerX = 0;
        let pointerY = 0;
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const resizeCanvas = () => {
            const bounds = hero.getBoundingClientRect();
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = bounds.width;
            height = bounds.height;
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            if (reduceMotion) drawContours(0);
        };
        const drawContours = (time) => {
            context.clearRect(0, 0, width, height);
            const cx = width * (finePointer ? .79 + pointerX * .035 : .79);
            const cy = height * (finePointer ? .49 + pointerY * .035 : .49);
            const reach = Math.max(width, height) * .75;
            for (let ring = 0; ring < 19; ring += 1) {
                const radius = 30 + ring * (reach / 19);
                context.beginPath();
                for (let point = 0; point <= 150; point += 1) {
                    const angle = point / 150 * Math.PI * 2;
                    const wave = Math.sin(angle * 3 + ring * .38 + time) * 7
                        + Math.cos(angle * 5 - ring * .22 + time * .6) * 4;
                    const x = cx + Math.cos(angle) * (radius * 1.3 + wave);
                    const y = cy + Math.sin(angle) * (radius * .72 + wave);
                    if (point === 0) context.moveTo(x, y);
                    else context.lineTo(x, y);
                }
                context.closePath();
                context.strokeStyle = ring % 4 === 0 ? 'rgba(229, 139, 98, .16)' : 'rgba(242, 238, 231, .075)';
                context.lineWidth = 1;
                context.stroke();
            }
        };
        const animate = (now) => {
            drawContours(now * .00012);
            if (visible && !document.hidden && !reduceMotion) frame = window.requestAnimationFrame(animate);
        };
        const startAnimation = () => {
            if (visible && !document.hidden && !reduceMotion && !frame) frame = window.requestAnimationFrame(animate);
        };
        const stopAnimation = () => {
            if (frame) window.cancelAnimationFrame(frame);
            frame = 0;
        };
        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(hero);
        resizeCanvas();
        if ('IntersectionObserver' in window) {
            const canvasObserver = new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                if (visible) startAnimation();
                else stopAnimation();
            });
            canvasObserver.observe(hero);
        } else {
            startAnimation();
        }
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopAnimation();
            else startAnimation();
        });
        if (finePointer && !reduceMotion) {
            hero.addEventListener('pointermove', (event) => {
                const bounds = hero.getBoundingClientRect();
                pointerX = (event.clientX - bounds.left) / bounds.width - .5;
                pointerY = (event.clientY - bounds.top) / bounds.height - .5;
            }, { passive: true });
        }
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (finePointer.matches) {
        const cursor = document.createElement('span');
        cursor.className = 'custom-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        document.body.append(cursor);
        document.documentElement.classList.add('cursor-enabled');
        window.addEventListener('pointermove', (event) => {
            cursor.style.left = `${event.clientX}px`;
            cursor.style.top = `${event.clientY}px`;
            cursor.classList.add('is-visible');
        }, { passive: true });
        document.addEventListener('pointerover', (event) => {
            cursor.classList.toggle('is-hovering', Boolean(event.target.closest('a, button, input')));
        });
        document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));

        if (!reduceMotion) {
            document.querySelectorAll('.card-light').forEach((card) => {
                card.addEventListener('pointermove', (event) => {
                    const bounds = card.getBoundingClientRect();
                    card.style.setProperty('--mouse-x', `${event.clientX - bounds.left}px`);
                    card.style.setProperty('--mouse-y', `${event.clientY - bounds.top}px`);
                }, { passive: true });
            });
            document.querySelectorAll('.email-button, .latest-post-link, .scroll-down').forEach((link) => {
                link.addEventListener('pointermove', (event) => {
                    const bounds = link.getBoundingClientRect();
                    const x = (event.clientX - bounds.left - bounds.width / 2) * .12;
                    const y = (event.clientY - bounds.top - bounds.height / 2) * .12;
                    link.style.transform = `translate3d(${x}px, ${y}px, 0)`;
                });
                link.addEventListener('pointerleave', () => { link.style.transform = ''; });
            });
        }
    }
});
