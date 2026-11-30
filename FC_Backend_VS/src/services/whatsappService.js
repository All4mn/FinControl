// =============================================================================
// services/whatsappService.js
// Integração isolada com a Evolution API v2 para envio de mensagens de texto.
// =============================================================================

import axios from "axios";
import { AppError } from "../Errors/AppError.js";
import { requireEnv } from "../config/env.js";

const TIMEOUT_MS = 10000;

/**
 * Remove tudo que não é dígito e aplica o DDI do Brasil quando o número
 * está no formato nacional (10 ou 11 dígitos, com DDD).
 *
 * @param {string} numero numero informado pelo usuario
 * @returns {string} numero no formato internacional (ex: 5511999999999)
 */
export function normalizarNumero(numero) {
  const digitos = String(numero ?? "").replace(/\D/g, "");

  if (/^\d{10,11}$/.test(digitos)) {
    return `55${digitos}`;
  }

  return digitos;
}

/**
 * Envia uma mensagem de texto via Evolution API v2.
 *
 * @param {string} numero numero do destinatario
 * @param {string} texto  conteudo da mensagem
 * @returns {Promise<object>} payload de resposta da Evolution API
 * @throws {AppError} quando a API estiver indisponível ou rejeitar o envio
 */
export async function enviarTexto(numero, texto) {
  const numeroFormatado = normalizarNumero(numero);

  if (!numeroFormatado) {
    throw new AppError("Número de WhatsApp inválido.", 400);
  }

  const url = `${requireEnv("EVOLUTION_API_URL").replace(/\/+$/, "")}/message/sendText/${requireEnv("EVOLUTION_INSTANCE")}`;
  const apikey = requireEnv("EVOLUTION_API_KEY");

  try {
    const resposta = await axios.post(
      url,
      { number: numeroFormatado, text: texto },
      {
        headers: {
          apikey,
          "Content-Type": "application/json",
        },
        timeout: TIMEOUT_MS,
      },
    );

    return resposta.data;
  } catch (erro) {
    // Nunca incluir a URL completa nem o header apikey no log/resposta:
    // a URL pode conter dados sensíveis e o erro do axios pode trazer headers.
    console.error(
      "[WhatsApp] Falha ao enviar mensagem via Evolution API:",
      erro.response?.status ?? erro.code ?? erro.message,
    );

    throw new AppError(
      "Não foi possível enviar o código via WhatsApp no momento. Tente novamente mais tarde.",
      502,
    );
  }
}
