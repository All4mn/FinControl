// =============================================================================
// features/usuario/recuperacaoSenha.repository.js
// Acesso ao banco de dados para a tabela recuperacao_senha (via Drizzle ORM).
// =============================================================================

import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "../../config/drizzle.js";
import { recuperacaoSenha, usuario } from "../../db/schema.js";
import { normalizarEmail } from "./usuario.utils.js";

const digitos = (valor) => String(valor ?? "").replace(/\D/g, "");

/**
 * Busca um usuario pelo e-mail ou pelo telefone (identificador unico).
 * O telefone é comparado apenas pelos dígitos, ignorando formatação.
 */
async function buscarUsuarioPorIdentificador(identificador) {
  const valor = String(identificador ?? "").trim();
  const soDigitos = digitos(valor);

  // Um e-mail pode conter dígitos, mas nunca é composto apenas deles.
  if (soDigitos && /^\d{10,13}$/.test(soDigitos)) {
    const linhas = await db
      .select({
        id_usuario: usuario.idUsuario,
        nome_usuario: usuario.nomeUsuario,
        email_usuario: usuario.emailUsuario,
        telefone_usuario: usuario.telefoneUsuario,
        senha_usuario: usuario.senhaUsuario,
      })
      .from(usuario)
      .where(
        sql`regexp_replace(${usuario.telefoneUsuario}, '\\D', '', 'g') = ${soDigitos}`,
      )
      .limit(1);

    return linhas[0] ?? null;
  }

  const email = normalizarEmail(valor);
  if (!email) return null;

  const linhas = await db
    .select({
      id_usuario: usuario.idUsuario,
      nome_usuario: usuario.nomeUsuario,
      email_usuario: usuario.emailUsuario,
      telefone_usuario: usuario.telefoneUsuario,
      senha_usuario: usuario.senhaUsuario,
    })
    .from(usuario)
    .where(sql`lower(trim(${usuario.emailUsuario})) = ${email}`)
    .limit(1);

  return linhas[0] ?? null;
}

export class RecuperacaoSenhaRepository {
  buscarUsuarioPorIdentificador(identificador) {
    return buscarUsuarioPorIdentificador(identificador);
  }

  async invalidarCodigosPendentes(idUsuario) {
    await db
      .update(recuperacaoSenha)
      .set({ usado: true })
      .where(
        and(
          eq(recuperacaoSenha.idUsuario, idUsuario),
          eq(recuperacaoSenha.usado, false),
        ),
      );
  }

  async criarCodigo({ idUsuario, codigo, expiraEm }) {
    const linhas = await db
      .insert(recuperacaoSenha)
      .values({
        idUsuario,
        codigo,
        expiraEm,
        usado: false,
        tentativas: 0,
      })
      .returning({
        id_recuperacao: recuperacaoSenha.idRecuperacao,
        id_usuario: recuperacaoSenha.idUsuario,
        codigo: recuperacaoSenha.codigo,
        expira_em: recuperacaoSenha.expiraEm,
        usado: recuperacaoSenha.usado,
        tentativas: recuperacaoSenha.tentativas,
        criado_em: recuperacaoSenha.criadoEm,
      });

    return linhas[0] ?? null;
  }

  async buscarCodigoAtivo(idUsuario) {
    const linhas = await db
      .select({
        id_recuperacao: recuperacaoSenha.idRecuperacao,
        id_usuario: recuperacaoSenha.idUsuario,
        codigo: recuperacaoSenha.codigo,
        expira_em: recuperacaoSenha.expiraEm,
        usado: recuperacaoSenha.usado,
        tentativas: recuperacaoSenha.tentativas,
        criado_em: recuperacaoSenha.criadoEm,
      })
      .from(recuperacaoSenha)
      .where(
        and(
          eq(recuperacaoSenha.idUsuario, idUsuario),
          eq(recuperacaoSenha.usado, false),
        ),
      )
      .orderBy(desc(recuperacaoSenha.idRecuperacao))
      .limit(1);

    return linhas[0] ?? null;
  }

  async incrementarTentativas(idRecuperacao) {
    await db
      .update(recuperacaoSenha)
      .set({ tentativas: sql`${recuperacaoSenha.tentativas} + 1` })
      .where(eq(recuperacaoSenha.idRecuperacao, idRecuperacao));
  }

  async marcarComoUsado(idRecuperacao) {
    await db
      .update(recuperacaoSenha)
      .set({ usado: true })
      .where(eq(recuperacaoSenha.idRecuperacao, idRecuperacao));
  }

  async atualizarSenha(idUsuario, senhaHash) {
    const linhas = await db
      .update(usuario)
      .set({ senhaUsuario: senhaHash })
      .where(eq(usuario.idUsuario, idUsuario))
      .returning({ id_usuario: usuario.idUsuario });

    return linhas[0] ?? null;
  }
}
