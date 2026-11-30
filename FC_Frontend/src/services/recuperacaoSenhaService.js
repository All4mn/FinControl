// =============================================================================
// services/recuperacaoSenhaService.js
// Camada de requisições HTTP para a recuperação de senha via WhatsApp.
// Mantém o mesmo padrão do projeto: axios + VITE_BACKEND_RENDER_URL.
// =============================================================================

import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_BACKEND_RENDER_URL || "http://localhost:3000";

const BASE_PATH = `${API_BASE_URL}/usuarios/recuperar-senha`;

/**
 * Extrai a mensagem de erro do backend.
 * O backend responde { status: "error", message } via handler global e
 * { sucesso: false, mensagem } via responderErro — tratamos os dois formatos.
 */
export function mensagemErro(err, padrao) {
  return (
    err?.response?.data?.mensagem ||
    err?.response?.data?.message ||
    padrao
  );
}

/** Etapa 1: solicita o código de 6 dígitos via WhatsApp. */
export async function solicitarCodigo(identificador) {
  const { data } = await axios.post(
    `${BASE_PATH}/solicitar`,
    { identificador },
    { withCredentials: true },
  );

  return data;
}

/** Etapa 2: valida o código e redefine a senha. */
export async function redefinirSenha({ identificador, codigo, novaSenha }) {
  const { data } = await axios.post(
    `${BASE_PATH}/redefinir`,
    { identificador, codigo, novaSenha },
    { withCredentials: true },
  );

  return data;
}
