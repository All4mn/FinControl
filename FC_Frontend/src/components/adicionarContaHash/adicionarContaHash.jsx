import React from "react";
import styles from "./AdicionarContaHash.module.css";

const AdicionarContaHash = ({ onSubmit, onFechar, carregando = false, erro = "" }) => {
  const [hash, setHash] = React.useState("");
  const hashLimpa = hash.trim();

  // Fecha com Esc, como qualquer modal esperaria.
  React.useEffect(() => {
    const aoPressionar = (e) => {
      if (e.key === "Escape" && !carregando) onFechar();
    };
    document.addEventListener("keydown", aoPressionar);
    return () => document.removeEventListener("keydown", aoPressionar);
  }, [onFechar, carregando]);

  const enviar = (e) => {
    e.preventDefault();
    if (!hashLimpa || carregando) return;
    onSubmit(hashLimpa);
  };

  return (
    <div
      className={styles.overlay}
      onClick={() => !carregando && onFechar()}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-adicionar-conta"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="titulo-adicionar-conta" className={styles.titulo}>
          Adicionar conta
        </h2>
        <p className={styles.descricao}>
          Cole a hash da conta que você quer adicionar. Você encontra a hash no
          botão de copiar de cada conta.
        </p>

        <form onSubmit={enviar} className={styles.form}>
          <label htmlFor="hash-conta" className={styles.label}>
            Hash da conta
          </label>
          <input
            id="hash-conta"
            className={styles.input}
            type="text"
            value={hash}
            onChange={(e) => setHash(e.target.value)}
            placeholder="Cole a hash aqui"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus
            disabled={carregando}
            aria-invalid={!!erro}
            aria-describedby={erro ? "erro-hash-conta" : undefined}
          />

          {erro && (
            <p id="erro-hash-conta" role="alert" className={styles.erro}>
              {erro}
            </p>
          )}

          <div className={styles.acoes}>
            <button
              type="button"
              className={styles.btn_cancelar}
              onClick={onFechar}
              disabled={carregando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.btn_confirmar}
              disabled={!hashLimpa || carregando}
            >
              {carregando ? "Adicionando..." : "Adicionar conta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdicionarContaHash;
