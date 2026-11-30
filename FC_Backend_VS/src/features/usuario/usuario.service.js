// =============================================================================
// models/services/usuario.service.js
// Lógica de negócios para usuario
// =============================================================================

import { createCrypto } from "google-auth-library/build/src/crypto/crypto.js";
import { CarteiraRepository } from "../carteira/carteira.repository.js";
import { ContaRepository } from "../conta/conta.repository.js";
import { AppError } from "../../Errors/AppError.js";
import { normalizarEmail, normalizarTelefone } from "./usuario.utils.js";

const MENSAGEM_EMAIL_DUPLICADO =
  "Já existe uma conta cadastrada com este e-mail.";
const MENSAGEM_TELEFONE_DUPLICADO =
  "Já existe uma conta cadastrada com este número de telefone.";

import crypto from "crypto";

const createHash = async () => {
  const hash = crypto.randomBytes(3).toString("hex");
  return hash;
};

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

  async garantirTelefoneDisponivel(telefone, idUsuarioIgnorado = null) {
    const telefoneNormalizado = normalizarTelefone(telefone);
    if (!telefoneNormalizado) {
      return null;
    }

    const usuarioExistente =
      await this.repository.buscarPorTelefone(telefoneNormalizado);
    if (
      usuarioExistente &&
      (idUsuarioIgnorado === null ||
        Number(usuarioExistente.id_usuario) !== Number(idUsuarioIgnorado))
    ) {
      throw new AppError(MENSAGEM_TELEFONE_DUPLICADO, 409);
    }

    return telefoneNormalizado;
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
    if (!normalizarTelefone(telefone_usuario)) {
      throw new AppError("Telefone é obrigatório", 400);
    }

    const emailNormalizado = await this.garantirEmailDisponivel(email_usuario);
    const telefoneNormalizado =
      await this.garantirTelefoneDisponivel(telefone_usuario);

    return await this.executarCriacaoUsuario(() =>
      this.repository.create({
        nome_usuario: nome_usuario.trim(),
        email_usuario: emailNormalizado,
        senha_usuario,
        telefone_usuario: telefoneNormalizado,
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

  async buscarPorTelefone(telefone) {
    const telefoneNormalizado = normalizarTelefone(telefone);
    if (!telefoneNormalizado) {
      return null;
    }
    return await this.repository.buscarPorTelefone(telefoneNormalizado);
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
    const telefoneNormalizado =
      await this.garantirTelefoneDisponivel(telefone_usuario);

    return await this.executarCriacaoUsuario(() =>
      this.repository.createWithGoogle({
        google_id,
        nome_usuario: nome_usuario.trim(),
        email_usuario: emailNormalizado,
        telefone_usuario: telefoneNormalizado,
      }),
    );
  }

  async update(
    id,
    { nome_usuario, email_usuario, senha_usuario, telefone_usuario },
  ) {
    if (!id) throw new AppError("ID é obrigatório", 400);
    if (!nome_usuario || nome_usuario.trim() === "") {
      throw new AppError("Nome de usuário é obrigatório", 400);
    }

    const emailNormalizado = normalizarEmail(email_usuario);
    if (!emailNormalizado) {
      throw new AppError("E-mail é obrigatório", 400);
    }

    const usuarioComMesmoEmail =
      await this.repository.buscarPorEmail(emailNormalizado);
    if (
      usuarioComMesmoEmail &&
      Number(usuarioComMesmoEmail.id_usuario) !== Number(id)
    ) {
      throw new AppError(MENSAGEM_EMAIL_DUPLICADO, 409);
    }

    const telefoneNormalizado =
      telefone_usuario !== undefined
        ? await this.garantirTelefoneDisponivel(telefone_usuario, id)
        : undefined;

    try {
      return await this.repository.update(id, {
        nome_usuario: nome_usuario.trim(),
        email_usuario: emailNormalizado,
        senha_usuario,
        telefone_usuario: telefoneNormalizado,
      });
    } catch (err) {
      if (err?.code === "23505") {
        throw new AppError(MENSAGEM_EMAIL_DUPLICADO, 409);
      }
      throw err;
    }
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

  async getLid(lid) {
    if (!lid) throw new Error("Lid não oferecido");
    const response = await this.repository.getLid(lid);
    if (!response || response.length == 0) {
      console.log("A pessoa não tem lid, criando um agora");
      const insert = await this.repository.insertLid(lid);

      return insert;
    }
    return response;
  }

  async insertUserToken(id) {
    if (!id) throw new Error("Token não especificado");
    const hash = await createHash();
    console.log(hash);

    const response = await this.repository.insertUserToken(id, hash);
    if (!response || response.length == 0)
      throw new Error("Erro ao criar um token");
    return response;
  }

  async getLidById(id) {
    if (!id || isNaN(id)) throw new Error("Id invalido ou inexistente");
    const response = await this.repository.getLidById(id);
    console.log(response);

    if (!response || response.length == 0) {
      console.log(
        "usuario nao tem lid nem hash, inserindo uma hash temporaria",
      );

      const hash = await createHash();
      const insert = await this.repository.insertUserToken(id, hash);
      if (!insert || insert.length == 0)
        throw new Error("erro ao vincular uma hash ao usuario");
      console.log("hash inserida: ", hash);

      return insert;
    }
    return response;
  }

  async updateHashToLid(lid, hash) {
    if (!hash) throw new Error("não foi dado a hash");
    if (!lid) throw new Error("não foi dado a lid");
    const response = await this.repository.updateHashToLid(lid, hash);
    if(!response ||response.length == 0) throw new Error("Erro ao substituir hash por lid")
    return response;
  }
}
