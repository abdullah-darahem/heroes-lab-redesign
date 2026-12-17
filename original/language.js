(() => {
  const key = 'heroes-lab-language';
  let current;
  window.HeroesLanguage = {
    get(fallback = 'en') {
      try {
        current = localStorage.getItem(key) ?? current;
      } catch {}
      return current === 'ar' || current === 'en' ? current : fallback;
    },
    set(value) {
      current = value;
      try {
        localStorage.setItem(key, value);
      } catch {}
    }
  };
})();
