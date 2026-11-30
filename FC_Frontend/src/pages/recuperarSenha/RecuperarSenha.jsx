import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/componentesPadrao/header/Header";
import Footer from "../../components/componentesPadrao/footer/Footer";
import BotaoAcessibilidade from "../../components/acessibilidade/BotaoAcessibilidade.jsx";
import styles from "./RecuperarSenha.module.css";
import { useRecuperarSenha } from "./useRecuperarSenha";

// Ícones SVG inline, no mesmo padrão das telas de Login e Cadastro.
const IconeAlerta = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </svg>
);

const IconeEmail = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={styles.icone}
  >
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const IconeWhatsApp = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={styles.icone}
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconeCadeado = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={styles.icone}
  >
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const IconeOlhoAberto = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconeOlhoFechado = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" x2="23" y1="1" y2="23" />
  </svg>
);

const IconeCheck = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function RecuperarSenha() {
  const navigate = useNavigate();
  const {
    etapa,
    formData,
    mostrarSenha,
    mostrarConfirmarSenha,
    carregando,
    erro,
    sucesso,
    confirmacao,
    segundos,
    handleChange,
    handleSolicitar,
    handleReenviar,
    handleRedefinir,
    toggleMostrarSenha,
    toggleMostrarConfirmarSenha,
    voltarParaEtapa1,
  } = useRecuperarSenha();

  return (
    <div className={styles.page}>
      <Header logado={false} />

      <main className={styles.main}>
        <div className={styles.card}>
          <h1 className={styles.titulo}>
            {etapa === 1 ? "Recuperar senha" : "Redefinir senha"}
          </h1>

          <p className={styles.subtitulo}>
            {etapa === 1
              ? "Enviaremos um código de verificação para o WhatsApp cadastrado na sua conta."
              : "Digite o código recebido no WhatsApp e crie sua nova senha."}
          </p>

          {erro && (
            <div className={styles.erro} role="alert">
              <IconeAlerta />
              {erro}
            </div>
          )}

          {sucesso && (
            <div className={styles.sucesso} role="status">
              <IconeCheck />
              <span>{sucesso}</span>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={styles.linkLogin}
              >
                Ir para o Login
              </button>
            </div>
          )}

          {etapa === 1 ? (
            <form onSubmit={handleSolicitar} className={styles.form}>
              <div className={styles.campo}>
                <div className={styles.inputWrapper}>
                  <IconeEmail />
                  <input
                    id="identificador-recuperacao"
                    type="text"
                    name="identificador"
                    placeholder="E-mail ou WhatsApp (com DDD)"
                    value={formData.identificador}
                    onChange={handleChange}
                    className={styles.input}
                    autoComplete="username"
                  />
                </div>
                <label
                  className={styles.visuallyHidden}
                  htmlFor="identificador-recuperacao"
                >
                  E-mail ou WhatsApp (com DDD)
                </label>
              </div>

              <button
                type="submit"
                className={styles.btnEntrar}
                disabled={carregando}
              >
                {carregando ? (
                  <span className={styles.spinner}></span>
                ) : (
                  "Enviar código no WhatsApp"
                )}
              </button>
            </form>
          ) : (
            <>
              {confirmacao && (
                <div className={styles.banner} role="status">
                  <IconeWhatsApp />
                  <div className={styles.bannerTexto}>
                    <span>{confirmacao}</span>
                    <button
                      type="button"
                      className={styles.linkAlterar}
                      onClick={voltarParaEtapa1}
                    >
                      Alterar e-mail/número
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleRedefinir} className={styles.form}>
                <div className={styles.campo}>
                  <div className={styles.inputWrapper}>
                    <IconeWhatsApp />
                    <input
                      id="codigo-recuperacao"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      name="codigo"
                      placeholder="Código de 6 dígitos"
                      value={formData.codigo}
                      onChange={handleChange}
                      className={`${styles.input} ${styles.inputCodigo}`}
                      autoComplete="one-time-code"
                    />
                  </div>
                  <label
                    className={styles.visuallyHidden}
                    htmlFor="codigo-recuperacao"
                  >
                    Código de 6 dígitos
                  </label>
                </div>

                <div className={styles.campo}>
                  <div className={styles.inputWrapper}>
                    <IconeCadeado />
                    <input
                      id="nova-senha-recuperacao"
                      type={mostrarSenha ? "text" : "password"}
                      name="novaSenha"
                      placeholder="Nova senha"
                      value={formData.novaSenha}
                      onChange={handleChange}
                      className={styles.input}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={toggleMostrarSenha}
                      className={styles.btnMostrarSenha}
                      aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {mostrarSenha ? (
                        <IconeOlhoFechado />
                      ) : (
                        <IconeOlhoAberto />
                      )}
                    </button>
                  </div>
                  <label
                    className={styles.visuallyHidden}
                    htmlFor="nova-senha-recuperacao"
                  >
                    Nova senha
                  </label>
                </div>

                <div className={styles.campo}>
                  <div className={styles.inputWrapper}>
                    <IconeCadeado />
                    <input
                      id="confirmar-senha-recuperacao"
                      type={mostrarConfirmarSenha ? "text" : "password"}
                      name="confirmarSenha"
                      placeholder="Confirmar nova senha"
                      value={formData.confirmarSenha}
                      onChange={handleChange}
                      className={styles.input}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={toggleMostrarConfirmarSenha}
                      className={styles.btnMostrarSenha}
                      aria-label={
                        mostrarConfirmarSenha ? "Ocultar senha" : "Mostrar senha"
                      }
                    >
                      {mostrarConfirmarSenha ? (
                        <IconeOlhoFechado />
                      ) : (
                        <IconeOlhoAberto />
                      )}
                    </button>
                  </div>
                  <label
                    className={styles.visuallyHidden}
                    htmlFor="confirmar-senha-recuperacao"
                  >
                    Confirmar nova senha
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleReenviar}
                  disabled={segundos > 0 || carregando}
                  className={styles.btnReenviar}
                >
                  {segundos > 0
                    ? `Reenviar código em ${segundos}s`
                    : "Reenviar código"}
                </button>

                <button
                  type="submit"
                  className={styles.btnEntrar}
                  disabled={carregando}
                >
                  {carregando ? (
                    <span className={styles.spinner}></span>
                  ) : (
                    "Redefinir senha"
                  )}
                </button>
              </form>
            </>
          )}

          <p className={styles.linkLogin}>
            Lembrou da senha? <Link to="/login">Faça login</Link>
          </p>
        </div>
      </main>

      <BotaoAcessibilidade />
      <Footer />
    </div>
  );
}
