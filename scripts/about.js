document.addEventListener('DOMContentLoaded', () => {
    const languageButtons = {
        hindi: document.getElementById('lang-hindi'),
        english: document.getElementById('lang-english')
    };
    const stories = {
        hindi: document.getElementById('story-hindi'),
        english: document.getElementById('story-english')
    };

    Object.entries(languageButtons).forEach(([language, button]) => {
        button?.addEventListener('click', () => {
            Object.entries(languageButtons).forEach(([key, languageButton]) => {
                languageButton?.classList.toggle('active', key === language);
                languageButton?.setAttribute('aria-pressed', String(key === language));
                stories[key]?.classList.toggle('active', key === language);
                stories[key]?.setAttribute('aria-hidden', String(key !== language));
            });
        });
    });
});
