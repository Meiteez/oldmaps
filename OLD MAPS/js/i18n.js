/**
 * OLD MAPS – i18n engine
 * Podporované jazyky: cs, en (přidej DE, PL vložením JSON a záznamu do SUPPORTED)
 *
 * Použití v HTML:
 *   <span data-i18n="nav.collection">Sbírka</span>
 *
 * JSON klíče: tečková notace libovolné hloubky (nav.collection, op.hist_title …)
 * innerHTML přiřazení – JSON hodnoty mohou obsahovat HTML (<strong>, <em>, <br>)
 */

const I18n = (() => {
  const STORAGE_KEY  = 'oldmaps-lang';
  const DEFAULT_LANG = 'cs';
  const SUPPORTED    = ['cs', 'en'];  // ← přidej 'de', 'pl' až budou hotová data

  let currentLang = DEFAULT_LANG;

  // Cache: každý jazyk se fetchuje pouze jednou za session
  const cache = {};

  /* ── Pomocné funkce ── */

  function savedLang() {
    const v = localStorage.getItem(STORAGE_KEY);
    return SUPPORTED.includes(v) ? v : DEFAULT_LANG;
  }

  /** Přeloží tečkový klíč (např. "nav.collection") na hodnotu z aktuálního dict */
  function t(key) {
    const dict = cache[currentLang] || {};
    return key.split('.').reduce((o, k) => (o != null ? o[k] : undefined), dict);
  }

  /**
   * Načte a cachuje JSON soubor pro daný jazyk.
   * Pokud je již v cache, pouze vrátí true bez fetch.
   * @returns {Promise<boolean>} true = úspěch, false = chyba
   */
  async function fetchAndCache(lang) {
    if (cache[lang]) return true;          // již v cache → žádný nový fetch

    try {
      const res = await fetch(`data/lang/${lang}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      cache[lang] = await res.json();
      return true;
    } catch (err) {
      console.error(`[i18n] Nelze načíst data/lang/${lang}.json`, err);
      return false;
    }
  }

  /** Dosadí překlady do všech [data-i18n] elementů v dokumentu */
  function apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const val = t(el.dataset.i18n);
      if (val != null) el.innerHTML = val;
    });

    // Synchronizuj html[lang] a stavy tlačítek
    document.documentElement.lang = currentLang;
    document.querySelectorAll('.lang-btn').forEach(btn => {
      const isActive = btn.dataset.lang === currentLang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  /**
   * Přepne jazyk, aplikuje překlady, uloží volbu.
   * Vždy projde celou logikou – bez zkratování přes newLang === currentLang.
   */
  async function setLang(newLang) {
    if (!SUPPORTED.includes(newLang)) {
      console.warn(`[i18n] Nepodporovaný jazyk: "${newLang}"`);
      return;
    }

    const ok = await fetchAndCache(newLang);

    if (ok) {
      currentLang = newLang;
    } else {
      // Fallback: zkus výchozí jazyk
      if (newLang !== DEFAULT_LANG) {
        const fallbackOk = await fetchAndCache(DEFAULT_LANG);
        if (fallbackOk) currentLang = DEFAULT_LANG;
      }
    }

    apply();
    localStorage.setItem(STORAGE_KEY, currentLang);
  }

  /** Inicializace – volej po DOMContentLoaded */
  async function init() {
    // Napoj tlačítka přepínače hned – před async fetch (nevznikne mrtvá zóna kliknutí)
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => setLang(btn.dataset.lang));
    });

    await setLang(savedLang());
  }

  return { init, setLang, t, get lang() { return currentLang; } };
})();

/* Automatická inicializace */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => I18n.init());
} else {
  I18n.init();
}
