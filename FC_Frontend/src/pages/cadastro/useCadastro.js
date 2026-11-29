import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { validarCadastro, formatarTelefone } from "./CadastroSchema";

const API_BASE_URL = import.meta.env.VITE_BACKEND_RENDER_URL || "http://localhost:3000";

const extrairMensagemErro = (err, fallback) =>
  err?.response?.data?.mensagem || err?.response?.data?.message || fallback;

export const useCadastro = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    senha: "",
    confirmarSenha: "",
  });
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [carregandoGoogle, setCarregandoGoogle] = useState(false);
  const [erro, setErro] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErro("");
  };

  const handleTelefoneChange = (e) => {
    const valorFormatado = formatarTelefone(e.target.value);
    setFormData((prev) => ({ ...prev, telefone: valorFormatado }));
    setErro("");
  };

  const toggleMostrarSenha = () => setMostrarSenha(!mostrarSenha);
  const toggleMostrarConfirmarSenha = () => setMostrarConfirmarSenha(!mostrarConfirmarSenha);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validarCadastro(formData);
    if (validationError) {
      setErro(validationError);
      return;
    }

    setErro("");
    setCarregando(true);

    try {
      const dados = {
        nome_usuario: formData.nome.trim(),
        email_usuario: formData.email.trim().toLowerCase(),
        senha_usuario: formData.senha,
        telefone_usuario: formData.telefone.replace(/\D/g, ""),
      };

      await axios.post(`${API_BASE_URL}/usuarios`, dados, {
        withCredentials: true,
      });

      alert("Cadastro realizado com sucesso! Faça login para continuar.");
      navigate("/login");
    } catch (err) {
      console.error("Erro no cadastro:", err);
      const mensagemPadrao =
        err.response?.status === 409
          ? "Já existe uma conta cadastrada com este e-mail ou telefone."
          : "Erro ao realizar cadastro. Tente novamente.";
      setErro(extrairMensagemErro(err, mensagemPadrao));
    } finally {
      setCarregando(false);
    }
  };

  const handleGoogleCredentialResponse = async (response) => {
    if (carregandoGoogle) return;

    if (!response?.credential) {
      setErro("Não foi possível obter o token do Google.");
      return;
    }

    setErro("");
    setCarregandoGoogle(true);

    try {
      const result = await axios.post(
        `${API_BASE_URL}/usuarios/login-google`,
        { idToken: response.credential },
        { withCredentials: true }
      );

      if (result.data?.sucesso) {
        const { dados: usuario, cadastroIncompleto } = result.data;

        if (cadastroIncompleto) {
          window.sessionStorage.setItem(
            "completarCadastroUsuario",
            JSON.stringify(usuario)
          );
          navigate("/completar-cadastro", {
            state: { usuario, fromGoogle: true },
          });
        } else {
          navigate("/dashboard");
        }
        return;
      }

      setErro(result.data?.mensagem || "Erro ao cadastrar com Google.");
    } catch (err) {
      console.error("Erro no cadastro com Google:", err);
      setErro(
        extrairMensagemErro(
          err,
          "Erro ao cadastrar com Google. Tente novamente."
        )
      );
    } finally {
      setCarregandoGoogle(false);
    }
  };

  return {
    formData,
    mostrarSenha,
    mostrarConfirmarSenha,
    carregando,
    carregandoGoogle,
    erro,
    setErro,
    handleChange,
    handleTelefoneChange,
    handleSubmit,
    toggleMostrarSenha,
    toggleMostrarConfirmarSenha,
    handleGoogleCredentialResponse,
  };
};
