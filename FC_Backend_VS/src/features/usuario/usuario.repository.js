// =============================================================================
// models/repositories/usuario.repository.js
// Acesso ao banco de dados para a tabela de usuario (via Drizzle ORM)
// =============================================================================

import { eq, and, desc, isNull, sql } from "drizzle-orm";
import { db } from "../../config/drizzle.js";
import { usuario } from "../../db/schema.js";
import { normalizarEmail, normalizarTelefone } from "./usuario.utils.js";

// Converte chaves camelCase (retorno do Drizzle) para snake_case,
// mantendo o mesmo formato que o restante da aplicação espera.
const toSnakeCase = (value) =>
  value.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

const mapRow = (row) =>
  Object.fromEntries(
    Object.entries(row).map(([key, value]) => [toSnakeCase(key), value]),
  );

const mapRows = (rows) => rows.map(mapRow);

// Remove campos undefined antes de insert/update,
// para não enviar "undefined" ao banco via Drizzle.
const semUndefined = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

// Campos seguros para retorno (nunca incluir senha_usuario/is_admin
// nestas projeções, pois o resultado é devolvido direto na resposta HTTP).
const camposPublicos = {
  id_usuario: usuario.idUsuario,
  nome_usuario: usuario.nomeUsuario,
  email_usuario: usuario.emailUsuario,
  telefone_usuario: usuario.telefoneUsuario,
};

export class UsuarioRepository {
  /**
   * Busca todos os usuários.
   */
  async findAll() {
    const rows = await db
      .select(camposPublicos)
      .from(usuario)
      .orderBy(desc(usuario.idUsuario));
    return mapRows(rows);
  }

  async findByLogin({ email_usuario, senha_usuario }) {
    const rows = await db
      .select(camposPublicos)
      .from(usuario)
      .where(
        and(
          sql`lower(trim(${usuario.emailUsuario})) = ${normalizarEmail(email_usuario)}`,
          eq(usuario.senhaUsuario, senha_usuario),
          eq(usuario.idStatusUsuario, 1),
        ),
      );

    return rows[0] ?? null;
  }

  /**
   * Busca usuário por ID.
   */
  async findById(id) {
    const rows = await db
      .select({
        ...camposPublicos,
        usa_google: sql`${usuario.googleIdUsuario} IS NOT NULL`,
      })
      .from(usuario)
      .where(eq(usuario.idUsuario, id));
    return rows[0] ? mapRow(rows[0]) : null;
  }

  /**
   * Busca usuário pelo ID do Google.
   */
  async findByGoogleId(googleId) {
    const rows = await db
      .select({
        ...camposPublicos,
        google_id_usuario: usuario.googleIdUsuario,
        id_status_usuario: usuario.idStatusUsuario,
      })
      .from(usuario)
      .where(eq(usuario.googleIdUsuario, googleId));

    return rows[0] ?? null;
  }

  /**
   * Cria um novo usuário.
   */
  async create({ nome_usuario, email_usuario, senha_usuario, telefone_usuario }) {
    const telefoneNormalizado = normalizarTelefone(telefone_usuario);
    const rows = await db
      .insert(usuario)
      .values(
        semUndefined({
          nomeUsuario: nome_usuario,
          emailUsuario: normalizarEmail(email_usuario),
          senhaUsuario: senha_usuario,
          telefoneUsuario: telefoneNormalizado || null,
          idStatusUsuario: 1,
        }),
      )
      .returning(camposPublicos);

    return rows[0] ?? null;
  }

  async buscarPorEmail(email) {
    const emailNormalizado = normalizarEmail(email);
    const rows = await db
      .select(camposPublicos)
      .from(usuario)
      .where(sql`lower(trim(${usuario.emailUsuario})) = ${emailNormalizado}`);

    return rows[0] ?? null;
  }

  async buscarPorTelefone(telefone) {
    const telefoneNormalizado = normalizarTelefone(telefone);
    if (!telefoneNormalizado) {
      return null;
    }

    const rows = await db
      .select(camposPublicos)
      .from(usuario)
      .where(
        sql`regexp_replace(${usuario.telefoneUsuario}, '[^0-9]', '', 'g') = ${telefoneNormalizado}`,
      );

    return rows[0] ?? null;
  }

  async buscarPorEmailComSenha(email) {
    const rows = await db
      .select({
        id_usuario: usuario.idUsuario,
        nome_usuario: usuario.nomeUsuario,
        email_usuario: usuario.emailUsuario,
        senha_usuario: usuario.senhaUsuario,
        telefone_usuario: usuario.telefoneUsuario,
        google_id_usuario: usuario.googleIdUsuario,
        id_status_usuario: usuario.idStatusUsuario,
        is_admin: usuario.isAdmin,
      })
      .from(usuario)
      .where(sql`lower(trim(${usuario.emailUsuario})) = ${normalizarEmail(email)}`);

    return rows[0] ?? null;
  }

  /**
   * Cria um novo usuário com dados do Google.
   */
  async createWithGoogle({
    google_id,
    nome_usuario,
    email_usuario,
    telefone_usuario = null,
  }) {
    const telefoneNormalizado = normalizarTelefone(telefone_usuario);
    const rows = await db
      .insert(usuario)
      .values(
        semUndefined({
          nomeUsuario: nome_usuario,
          emailUsuario: normalizarEmail(email_usuario),
          telefoneUsuario: telefoneNormalizado || null,
          googleIdUsuario: google_id,
          idStatusUsuario: 1,
        }),
      )
      .returning({
        ...camposPublicos,
        google_id_usuario: usuario.googleIdUsuario,
        id_status_usuario: usuario.idStatusUsuario,
      });

    return rows[0] ?? null;
  }

  async vincularGoogle(id_usuario, google_id) {
    const rows = await db
      .update(usuario)
      .set({ googleIdUsuario: google_id })
      .where(
        and(eq(usuario.idUsuario, id_usuario), isNull(usuario.googleIdUsuario)),
      )
      .returning({
        ...camposPublicos,
        google_id_usuario: usuario.googleIdUsuario,
        id_status_usuario: usuario.idStatusUsuario,
      });

    return rows[0] ?? null;
  }

  /**
   * Atualiza dados de um usuário.
   */
  async update(
    id,
    { nome_usuario, email_usuario, senha_usuario, telefone_usuario },
  ) {
    const rows = await db
      .update(usuario)
      .set(
        semUndefined({
          nomeUsuario: nome_usuario,
          emailUsuario:
            email_usuario !== undefined
              ? normalizarEmail(email_usuario)
              : undefined,
          senhaUsuario: senha_usuario,
          telefoneUsuario:
            telefone_usuario !== undefined
              ? normalizarTelefone(telefone_usuario) || null
              : undefined,
        }),
      )
      .where(eq(usuario.idUsuario, id))
      .returning(camposPublicos);

    return rows[0] ?? null;
  }

  /**
   * Remove um usuário por ID.
   */
  async delete(id) {
    const rows = await db
      .delete(usuario)
      .where(eq(usuario.idUsuario, id))
      .returning({ id_usuario: usuario.idUsuario });

    return rows.length > 0;
  }

  /**
   * Ativa ou desativa um usuário.
   */
  async desativar(id) {
    const rows = await db
      .update(usuario)
      .set({ idStatusUsuario: 2 })
      .where(eq(usuario.idUsuario, id))
      .returning({ id_usuario: usuario.idUsuario });

    return rows.length > 0;
  }

  async getLid(lid,hash){
    const rows =  await db
    .select()
    .from(usuario)
    .where(eq(usuario.lid,lid))
    // console.log(rows);
    
    // return rows[0] ? rows[0] : null
    return rows[0]
  }

  async insertLid(lid,hash){
    const rows = await db
    .update(usuario)
    .set({lid:lid})
    .where(eq(usuario.lid, hash))
    .returning()

    return rows
  }

  async insertUserToken(id,Token){
    const rows = await db
    .update(usuario)
    .set({lid:Token})
    .where(eq(usuario.idUsuario, id))
    .returning()
    return rows
  }

  async getLidById(id){
    const rows = await db.select({lid: usuario.lid,}).from(usuario).where(eq(usuario.idUsuario, id))
    return rows[0].lid
  }

  async updateHashToLid(lid,hash){
    const rows = await db
    .update(usuario)
    .set({lid:lid})
    .where(eq(usuario.lid,hash))
    .returning()
  return rows
  }
  
}