// =============================================================================
// pages/recuperarSenha/RecuperarSenhaSchema.js
// Validações locais do fluxo de recuperação de senha.
// =============================================================================

const SENHA_MINIMA = 6;

/**
 * Etapa 1: identificador (e-mail ou telefone com DDD) é obrigatório.
 */
export const validarIdentificador = (identificador) => {
  if (!identificador || !identificador.trim()) {
    return "Por favor, informe seu e-mail ou WhatsApp com DDD.";
  }

  return null;
};

/**
 * Etapa 2: código de 6 dígitos, senha com as mesmas regras do cadastro
 * (mínimo de 6 caracteres) e confirmação.
 */
export const validarRedefinicao = ({ codigo, novaSenha, confirmarSenha }) => {
  if (!codigo || !/^\d{6}$/.test(codigo)) {
    return "Por favor, informe o código de 6 dígitos enviado no WhatsApp.";
  }

  if (!novaSenha || novaSenha.length < SENHA_MINIMA) {
    return `A senha deve ter pelo menos ${SENHA_MINIMA} caracteres.`;
  }

  if (novaSenha !== confirmarSenha) {
    return "As senhas não coincidem.";
  }

  return null;
};
