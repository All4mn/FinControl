// =============================================================================
// pages/recuperarSenha/useRecuperarSenha.js
// Estado, cronômetro de reenvio e integração com a API de recuperação.
// =============================================================================

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  mensagemErro,
  redefinirSenha,
  solicitarCodigo,
} from "../../services/recuperacaoSenhaService.js";
import {
  validarIdentificador,
  validarRedefinicao,
} from "./RecuperarSenhaSchema.js";

const TEMPO_REENVIO = 60;

export const useRecuperarSenha = () => {
  const navigate = useNavigate();

  const [etapa, setEtapa] = useState(1);
  const [formData, setFormData] = useState({
    identificador: "",
    codigo: "",
    novaSenha: "",
    confirmarSenha: "",
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [segundos, setSegundos] = useState(0);

  const timerRef = useRef(null);
  const redirectRef = useRef(null);

  useEffect(
    () => () => {
      clearInterval(timerRef.current);
      clearTimeout(redirectRef.current);
    },
    [],
  );

  const iniciarContador = () => {
    clearInterval(timerRef.current);
    setSegundos(TEMPO_REENVIO);
    timerRef.current = setInterval(() => {
      setSegundos((atual) => {
        if (atual <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return atual - 1;
      });
    }, 1000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const valor =
      name === "codigo" ? value.replace(/\D/g, "").slice(0, 6) : value;

    setFormData((prev) => ({ ...prev, [name]: valor }));
    setErro("");
  };

  const toggleMostrarSenha = () => setMostrarSenha((atual) => !atual);
  const toggleMostrarConfirmarSenha = () =>
    setMostrarConfirmarSenha((atual) => !atual);

  const enviarCodigo = async (identificador) => {
    setErro("");
    setCarregando(true);

    try {
      const resposta = await solicitarCodigo(identificador);

      const mensagem =
        resposta?.message ||
        (resposta?.sucesso ? "Código enviado via WhatsApp." : "");

      setConfirmacao(mensagem);
      setFormData((prev) => ({ ...prev, codigo: "" }));
      iniciarContador();
      setEtapa(2);

      // Se a API não devolveu a mensagem, ainda avisamos o usuário.
      if (!mensagem) {
        setConfirmacao("Código enviado para o WhatsApp cadastrado.");
      }
    } catch (err) {
      setErro(
        mensagemErro(
          err,
          "Não foi possível enviar o código. Tente novamente em instantes.",
        ),
      );
    } finally {
      setCarregando(false);
    }
  };

  const handleSolicitar = async (e) => {
    e.preventDefault();

    const erroValidacao = validarIdentificador(formData.identificador);
    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }

    await enviarCodigo(formData.identificador.trim());
  };

  const handleReenviar = () => {
    if (segundos > 0 || carregando) return;
    enviarCodigo(formData.identificador.trim());
  };

  const handleRedefinir = async (e) => {
    e.preventDefault();

    const erroValidacao = validarRedefinicao(formData);
    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }

    setCarregando(true);
    setErro("");

    try {
      const resposta = await redefinirSenha({
        identificador: formData.identificador.trim(),
        codigo: formData.codigo,
        novaSenha: formData.novaSenha,
      });

      setSucesso(resposta?.message || "Senha redefinida com sucesso!");
      clearInterval(timerRef.current);
      setSegundos(0);

      redirectRef.current = setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setErro(
        mensagemErro(
          err,
          "Não foi possível redefinir a senha. Tente novamente em instantes.",
        ),
      );
    } finally {
      setCarregando(false);
    }
  };

  const voltarParaEtapa1 = () => {
    clearInterval(timerRef.current);
    setSegundos(0);
    setErro("");
    setSucesso("");
    setConfirmacao("");
    setEtapa(1);
  };

  return {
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
  };
};
