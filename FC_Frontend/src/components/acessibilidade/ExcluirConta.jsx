import { useEffect, useRef, useState } from "react";
import axios from "axios";
import styles from "./ExcluirConta.module.css";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_RENDER_URL || "http://localhost:3000";

const mensagemDoErro = (error, padrao) =>
  error?.response?.data?.mensagem || error?.response?.data?.message || padrao;

export default function ExcluirConta() {
  const [idUsuario, setIdUsuario] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const botaoCancelarRef = useRef(null);

  // Descobre quem está logado. Sem sessão, a seção não aparece.
  useEffect(() => {
    let ativo = true;
    axios
      .get(`${API_BASE_URL}/usuarios/me`, {
        withCredentials: true,
        timeout: 20000,
      })
      .then((resposta) => {
        const usuario = resposta.data?.dados;
        if (ativo && resposta.data?.sucesso && usuario?.id_usuario) {
          setIdUsuario(usuario.id_usuario);
        }
      })
      .catch(() => {
        // 401 aqui só significa "ninguém logado".
      });
    return () => {
      ativo = false;
    };
  }, []);

  // Ao abrir a confirmação, o foco vai para "Cancelar": a opção segura.
  useEffect(() => {
    if (confirmando) botaoCancelarRef.current?.focus();
  }, [confirmando]);

  const cancelar = () => {
    setConfirmando(false);
    setErro("");
  };

  const excluir = async () => {
    setEnviando(true);
    setErro("");
    try {
      await axios.patch(
        `${API_BASE_URL}/usuarios/desativar/${idUsuario}`,
        {},
        { withCredentials: true, timeout: 20000 },
      );
      window.location.href = "/login";
    } catch (error) {
      setErro(
        mensagemDoErro(
          error,
          "Não foi possível excluir a conta. Tente novamente.",
        ),
      );
      setEnviando(false);
    }
  };

  if (!idUsuario) return null;

  return (
    <section className={styles.secao} aria-labelledby="titulo-excluir-conta">
      <h3 id="titulo-excluir-conta" className={styles.titulo}>
        Sua conta
      </h3>

      {!confirmando ? (
        <>
          <p className={styles.descricao}>
            Sua conta será desativada e você será desconectado.
          </p>
          <button
            type="button"
            className={styles.botaoExcluir}
            onClick={() => setConfirmando(true)}
          >
            Excluir minha conta
          </button>
        </>
      ) : (
        <div className={styles.confirmacao} role="group" aria-labelledby="pergunta-excluir-conta">
          <p id="pergunta-excluir-conta" className={styles.pergunta}>
            Tem certeza que quer excluir sua conta?
          </p>

          {erro && (
            <p role="alert" className={styles.erro}>
              {erro}
            </p>
          )}

          <div className={styles.acoes}>
            <button
              ref={botaoCancelarRef}
              type="button"
              className={styles.botaoCancelar}
              onClick={cancelar}
              disabled={enviando}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={styles.botaoConfirmar}
              onClick={excluir}
              disabled={enviando}
            >
              {enviando ? "Excluindo..." : "Sim, excluir conta"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
