// =============================================================================
// models/services/usuario.service.js
// Lógica de negócios para usuario
// =============================================================================

import { CarteiraRepository } from "../carteira/carteira.repository.js";
import { ContaRepository } from "../conta/conta.repository.js";
import { AppError } from "../../Errors/AppError.js";
import { normalizarEmail } from "./usuario.utils.js";

const MENSAGEM_EMAIL_DUPLICADO =
  "Já existe uma conta cadastrada com este e-mail.";

export class UsuarioService {
  constructor(repository) {
    this.repository = repository;
    this.carteiraRepository = new CarteiraRepository();
    this.contaRepository = new ContaRepository();
  }

  async findAll() {
    return await this.repository.findAll();
  }

  async findByLogin({ email_usuario, senha_usuario }) {
    if (!email_usuario || email_usuario.trim() === "") {
      throw new Error("E-mail é obrigatório para login");
    }
    if (!senha_usuario || senha_usuario.trim() === "") {
      throw new Error("Senha é obrigatória para login");
    }

    return await this.repository.findByLogin({ email_usuario, senha_usuario });
  }

  async findById(id) {
    if (!id) throw new Error("ID é obrigatório");
    return await this.repository.findById(id);
  }

  async findByGoogleId(googleId) {
    if (!googleId) throw new Error("Google ID é obrigatório");
    return await this.repository.findByGoogleId(googleId);
  }

  async vincularGoogle(id_usuario, googleId) {
    if (!id_usuario) throw new Error("ID do usuário é obrigatório");
    if (!googleId) throw new Error("Google ID é obrigatório");
    return await this.repository.vincularGoogle(id_usuario, googleId);
  }

  async garantirEmailDisponivel(email) {
    const emailNormalizado = normalizarEmail(email);
    if (!emailNormalizado) {
      throw new AppError("E-mail é obrigatório", 400);
    }

    const usuarioExistente =
      await this.repository.buscarPorEmail(emailNormalizado);
    if (usuarioExistente) {
      throw new AppError(MENSAGEM_EMAIL_DUPLICADO, 409);
    }

    return emailNormalizado;
  }

  async executarCriacaoUsuario(criarFn) {
    let novoUsuario;
    try {
      novoUsuario = await criarFn();
    } catch (err) {
      if (err?.code === "23505") {
        throw new AppError(MENSAGEM_EMAIL_DUPLICADO, 409);
      }
      throw err;
    }

    await this.carteiraRepository.create({
      id_usuario: novoUsuario.id_usuario,
      nome_carteira: "Carteira do usuário",
    });

    return novoUsuario;
  }

  async create({ nome_usuario, email_usuario, senha_usuario, telefone_usuario }) {
    if (!nome_usuario || nome_usuario.trim() === "") {
      throw new AppError("Nome de usuário é obrigatório", 400);
    }
    if (!senha_usuario || senha_usuario.trim() === "") {
      throw new AppError("Senha é obrigatória", 400);
    }

    const emailNormalizado = await this.garantirEmailDisponivel(email_usuario);

    return await this.executarCriacaoUsuario(() =>
      this.repository.create({
        nome_usuario: nome_usuario.trim(),
        email_usuario: emailNormalizado,
        senha_usuario,
        telefone_usuario,
      }),
    );
  }

  async buscarPorEmail(email) {
    const emailNormalizado = normalizarEmail(email);
    if (!emailNormalizado) {
      throw new AppError("E-mail é obrigatório", 400);
    }
    return await this.repository.buscarPorEmail(emailNormalizado);
  }

  async buscarPorEmailComSenha(email) {
    const emailNormalizado = normalizarEmail(email);
    if (!emailNormalizado) {
      throw new AppError("E-mail é obrigatório", 400);
    }
    return await this.repository.buscarPorEmailComSenha(emailNormalizado);
  }

  async createWithGoogle({
    google_id,
    nome_usuario,
    email_usuario,
    telefone_usuario = null,
  }) {
    if (!google_id) throw new AppError("Google ID é obrigatório", 400);
    if (!nome_usuario || nome_usuario.trim() === "") {
      throw new AppError("Nome de usuário é obrigatório", 400);
    }

    const emailNormalizado = await this.garantirEmailDisponivel(email_usuario);

    return await this.executarCriacaoUsuario(() =>
      this.repository.createWithGoogle({
        google_id,
        nome_usuario: nome_usuario.trim(),
        email_usuario: emailNormalizado,
        telefone_usuario,
      }),
    );
  }

  async update(
    id,
    { nome_usuario, email_usuario, senha_usuario, telefone_usuario },
  ) {
    if (!id) throw new Error("ID é obrigatório");
    if (!nome_usuario || nome_usuario.trim() === "") {
      throw new Error("Nome de usuário é obrigatório");
    }
    if (!email_usuario || email_usuario.trim() === "") {
      throw new Error("E-mail é obrigatório");
    }

    return await this.repository.update(id, {
      nome_usuario,
      email_usuario,
      senha_usuario,
      telefone_usuario,
    });
  }

  async delete(id) {
    if (!id) throw new Error("ID é obrigatório");
    await this.contaRepository.archiveByUsuario(id);
    await this.carteiraRepository.archiveByUsuario(id);
    return await this.repository.delete(id);
  }

  async desativar(id) {
    if (!id) throw new Error("ID é obrigatório");
    await this.contaRepository.archiveByUsuario(id);
    await this.carteiraRepository.archiveByUsuario(id);
    return await this.repository.desativar(id);
  }
}
