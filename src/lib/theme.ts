export const DARK = 'dark';
export const LIGHT = 'light';

// The misspelled key is deliberate: fixing it would drop visitors' saved choice.
export const THEME_STORAGE_KEY = 'portfilio.theme';
export const HUE_STORAGE_KEY = 'portfolio.hue';

export const THEME_ATTRIBUTE = 'color-scheme';
export const HUE_PROPERTY = '--_hue';
export const MAX_HUE = 360;

export const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

// Runs inline before first paint, so it can't import anything.
// ThemeContext resolves the theme by the same rule.
export const themeInitScript = `(function () {
  var root = document.documentElement;
  var theme = null;
  var hue = null;
  try {
    theme = localStorage.getItem('${THEME_STORAGE_KEY}');
    hue = localStorage.getItem('${HUE_STORAGE_KEY}');
  } catch (e) {}
  if (theme !== '${DARK}' && theme !== '${LIGHT}') {
    theme = matchMedia('${SYSTEM_DARK_QUERY}').matches ? '${DARK}' : '${LIGHT}';
  }
  root.setAttribute('${THEME_ATTRIBUTE}', theme);
  if (hue && Number(hue) >= 0 && Number(hue) <= ${MAX_HUE}) {
    root.style.setProperty('${HUE_PROPERTY}', hue);
  }
})();`;
