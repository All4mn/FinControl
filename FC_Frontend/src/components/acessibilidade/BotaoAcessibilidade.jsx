import { useState } from "react";
import ControlesAcessibilidade from "./ControlesAcessibilidade.jsx";
import ExcluirConta from "./ExcluirConta.jsx";
import styles from "./BotaoAcessibilidade.module.css";

export default function BotaoAcessibilidade() {
  const [aberto, setAberto] = useState(false);

  return (
    <div className={styles.container}>
      <section
        id="painel-acessibilidade"
        className={styles.panel}
        aria-labelledby="titulo-acessibilidade"
        hidden={!aberto}
      >
        <h2 id="titulo-acessibilidade" className={styles.title}>
          Acessibilidade
        </h2>
        <ControlesAcessibilidade />
        <ExcluirConta/>
      </section>
      <button
        type="button"
        className={styles.button}
        aria-label={aberto ? "Fechar opções de acessibilidade" : "Opções de acessibilidade"}
        aria-expanded={aberto}
        aria-controls="painel-acessibilidade"
        onClick={() => setAberto((isOpen) => !isOpen)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9H15V22H13V16H11V22H9V9H3V7H21V9Z" />
        </svg>
      </button>
    </div>
  );
}
