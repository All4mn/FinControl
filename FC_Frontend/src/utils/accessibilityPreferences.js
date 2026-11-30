const STORAGE_KEY = "fincontrol-font-scale";
const FONT_SCALES = [1, 1.1, 1.2, 1.3];

export function getFontScale() {
  const savedScale = Number(window.localStorage.getItem(STORAGE_KEY));
  return FONT_SCALES.includes(savedScale) ? savedScale : FONT_SCALES[0];
}

export function setFontScale(scale) {
  if (!FONT_SCALES.includes(scale)) {
    throw new RangeError("Tamanho de texto inválido.");
  }

  window.localStorage.setItem(STORAGE_KEY, String(scale));
  applyAccessibilityPreferences(scale);
}

export function resetFontScale() {
  window.localStorage.removeItem(STORAGE_KEY);
  applyAccessibilityPreferences(FONT_SCALES[0]);
}

export function applyAccessibilityPreferences(scale = getFontScale()) {
  document.documentElement.style.fontSize = `${scale * 100}%`;
}

export function getFontScaleOptions() {
  return FONT_SCALES;
}
