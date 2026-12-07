// =============================================================================
// features/usuario/recuperacaoSenha.service.js
// Regras de negócio para recuperação de senha via WhatsApp.
// =============================================================================

import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../../Errors/AppError.js";
import { enviarTexto } from "../../services/whatsappService.js";

const VALIDADE_CODIGO_MS = 10 * 60 * 1000;
const MAX_TENTATIVAS = 5;
const SENHA_MINIMA = 6;

export class RecuperacaoSenhaService {
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * Normaliza o identificador: e-mail com trim/lowercase; telefone com trim.
   * A extração de dígitos e a decisão e-mail vs telefone ficam no repository.
   */
  normalizarIdentificador(identificador) {
    const valor = String(identificador ?? "").trim();
    return /^\d+$/.test(valor) ? valor : valor.toLowerCase();
  }

  async solicitar(identificador) {
    const identificadorNormalizado = this.normalizarIdentificador(identificador);
    if (!identificadorNormalizado) {
      throw new AppError("Informe o e-mail ou o telefone cadastrado.", 400);
    }

    const usuario = await this.repository.buscarUsuarioPorIdentificador(
      identificadorNormalizado,
    );
    if (!usuario) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    if (!usuario.telefone_usuario) {
      throw new AppError(
        "Esta conta não possui um número de WhatsApp cadastrado.",
        400,
      );
    }

    // Invalida qualquer código ainda pendente antes de gerar um novo.
    await this.repository.invalidarCodigosPendentes(usuario.id_usuario);

    const codigo = randomInt(100000, 1000000).toString();
    const expiraEm = new Date(Date.now() + VALIDADE_CODIGO_MS);

    await this.repository.criarCodigo({
      idUsuario: usuario.id_usuario,
      codigo,
      expiraEm,
    });

    const mensagem =
      `FinControl: Seu código de recuperação de senha é *${codigo}*. ` +
      "Ele expira em 10 minutos. Se você não solicitou, ignore esta mensagem.";

    await enviarTexto(usuario.telefone_usuario, mensagem);

    const ultimos4Digitos = usuario.telefone_usuario.replace(/\D/g, "").slice(-4);

    return {
      message: `Código enviado para o WhatsApp terminado em ****${ultimos4Digitos}`,
    };
  }

  async redefinir({ identificador, codigo, novaSenha }) {
    const identificadorNormalizado = this.normalizarIdentificador(identificador);
    if (!identificadorNormalizado) {
      throw new AppError("Informe o e-mail ou o telefone cadastrado.", 400);
    }

    if (
      typeof novaSenha !== "string" ||
      novaSenha.trim().length < SENHA_MINIMA
    ) {
      throw new AppError(
        `A nova senha deve ter pelo menos ${SENHA_MINIMA} caracteres.`,
        400,
      );
    }

    const usuario = await this.repository.buscarUsuarioPorIdentificador(
      identificadorNormalizado,
    );
    if (!usuario) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    const registro = await this.repository.buscarCodigoAtivo(usuario.id_usuario);
    if (!registro || new Date() > new Date(registro.expira_em)) {
      throw new AppError(
        "Código inválido ou expirado. Solicite um novo código.",
        400,
      );
    }

    if (registro.tentativas >= MAX_TENTATIVAS) {
      await this.repository.marcarComoUsado(registro.id_recuperacao);
      throw new AppError(
        "Número máximo de tentativas excedido. Solicite um novo código.",
        429,
      );
    }

    if (String(codigo ?? "").trim() !== String(registro.codigo).trim()) {
      await this.repository.incrementarTentativas(registro.id_recuperacao);
      throw new AppError("Código incorreto.", 400);
    }

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(novaSenha, salt);

    await this.repository.atualizarSenha(usuario.id_usuario, senhaHash);
    await this.repository.marcarComoUsado(registro.id_recuperacao);

    return { message: "Senha redefinida com sucesso!" };
  }
}
