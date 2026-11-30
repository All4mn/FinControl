// =============================================================================
// features/usuario/recuperacaoSenha.controller.js
// Endpoints públicos de recuperação de senha via WhatsApp (Fastify).
// =============================================================================

import { responderErro } from "../../Errors/responderErro.js";

export class RecuperacaoSenhaController {
  constructor(service) {
    this.service = service;
    this.solicitar = this.solicitar.bind(this);
    this.redefinir = this.redefinir.bind(this);
  }

  async solicitar(req, reply) {
    try {
      const { identificador } = req.body ?? {};
      const resultado = await this.service.solicitar(identificador);
      return reply.status(200).send({
        sucesso: true,
        message: resultado.message,
      });
    } catch (erro) {
      return responderErro(
        reply,
        erro,
        "Erro ao solicitar recuperação de senha:",
        "Não foi possível solicitar o código de recuperação.",
      );
    }
  }

  async redefinir(req, reply) {
    try {
      const { identificador, codigo, novaSenha } = req.body ?? {};
      const resultado = await this.service.redefinir({
        identificador,
        codigo,
        novaSenha,
      });
      return reply.status(200).send({
        sucesso: true,
        message: resultado.message,
      });
    } catch (erro) {
      return responderErro(
        reply,
        erro,
        "Erro ao redefinir senha:",
        "Não foi possível redefinir a senha.",
      );
    }
  }
}
