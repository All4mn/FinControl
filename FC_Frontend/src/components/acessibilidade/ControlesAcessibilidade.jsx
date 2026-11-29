import { useState } from "react";
import {
  getFontScale,
  getFontScaleOptions,
  resetFontScale,
  setFontScale,
} from "../../utils/accessibilityPreferences.js";
import styles from "./ControlesAcessibilidade.module.css";

export default function ControlesAcessibilidade() {
  const [fontScale, setFontScaleState] = useState(getFontScale);
  const options = getFontScaleOptions();
  const currentIndex = options.indexOf(fontScale);

  const updateFontScale = (nextScale) => {
    setFontScale(nextScale);
    setFontScaleState(nextScale);
  };

  const restoreDefault = () => {
    resetFontScale();
    setFontScaleState(options[0]);
  };

  return (
    <div className={styles.controls}>
      <p className={styles.description}>
        Ajuste o tamanho do texto. A preferência fica salva neste dispositivo.
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={() => updateFontScale(options[currentIndex - 1])}
          disabled={currentIndex === 0}
          aria-label="Diminuir o tamanho do texto"
        >
          A−
        </button>
        <span className={styles.value} aria-live="polite">
          {Math.round(fontScale * 100)}%
        </span>
        <button
          type="button"
          className={styles.button}
          onClick={() => updateFontScale(options[currentIndex + 1])}
          disabled={currentIndex === options.length - 1}
          aria-label="Aumentar o tamanho do texto"
        >
          A+
        </button>
        <button
          type="button"
          className={styles.resetButton}
          onClick={restoreDefault}
          disabled={currentIndex === 0}
        >
          Restaurar padrão
        </button>
      </div>
    </div>
  );
}
