// =============================================================================
// app.js
// =============================================================================

import { databaseUrl, isProduction, optionalEnv, requireEnv } from "./config/env.js";
import fastify from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";

// Importando as rotas do Fastify
import { usuarioRoutes } from "./features/usuario/usuario.routes.js";
import { categoriaRoutes } from "./features/categoria/categoria.routes.js";
import { metodoRoutes } from "./features/metodo/metodo.routes.js";
import { contaRoutes } from "./features/conta/conta.routes.js";
import { carteiraRoutes } from "./features/carteira/carteira.routes.js";
import { CarteiraHasContaRoutes } from "./features/carteiraHasConta/carteiraHasConta.routes.js";
import { transacaoRoutes } from "./features/transacao/transacao.routes.js";
import { statusUsuarioRoutes } from "./features/status_usuario/statusUsuario.routes.js";
import { logsRoutes } from "./features/logs/logs.routes.js";
import { moedaRoutes } from "./features/moeda/moeda.routes.js";
import { AppError } from "./Errors/AppError.js";

if (isProduction()) {
  const required = ["JWT_SECRET", "COOKIE_SECRET", "GOOGLE_CLIENT_ID"];
  const missing = required.filter((chave) => !process.env[chave]);
  try {
    databaseUrl();
  } catch {
    missing.push("DATABASE_URL ou DB_CONNECTION_STRING");
  }
  if (missing.length > 0) {
    console.error(`Variáveis obrigatórias ausentes: ${missing.join(", ")}`);
    process.exit(1);
  }
}

const app = fastify({
  logger: !isProduction(),
  trustProxy: ["true", "1"].includes(
    optionalEnv("TRUST_PROXY", "false").toLowerCase(),
  ),
});

// Tratamento de erros global
app.setErrorHandler((error, request, reply) => {
  // Verifica se o erro foi intencional (Regra de Negócio / Validação)
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      status: "error",
      message: error.message,
    });
  }
  // Se o erro NÃO for um AppError, é um erro inesperado
  // (ex: banco de dados caiu, digitação errada no código).
  console.error("🔥 ERRO INTERNO:", error);
  return reply.status(500).send({
    status: "error",
    message: "Internal Server Error",
    error: error.message, // <-- Adicionado para depuração
  });
});

app.register(cookie, {
  secret: requireEnv("COOKIE_SECRET"),
});

const origemCors = isProduction()
  ? requireEnv("FRONTEND_URL")
  : optionalEnv("FRONTEND_URL", "http://localhost:5173");

app.register(cors, {
  // origin: origemCors,
  origin:'*',
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
});

// Registra as rotas com seus prefixos.
// Ex: Tudo que estiver em usuarioRoutes será acessado via /usuarios
app.register(usuarioRoutes, { prefix: "/usuarios" });
app.register(categoriaRoutes, { prefix: "/categorias" });
app.register(metodoRoutes, { prefix: "/metodos" });
app.register(contaRoutes, { prefix: "/contas" });
app.register(carteiraRoutes, { prefix: "/carteiras" });
app.register(CarteiraHasContaRoutes, { prefix: "/carteira-has-conta" });
app.register(transacaoRoutes, { prefix: "/transacoes" });
app.register(logsRoutes, { prefix: "/logs" });
app.register(statusUsuarioRoutes, { prefix: "/status-usuario" });
app.register(moedaRoutes, { prefix: "/moedas" }); 

app.get("/", async () => {
  return { status: "online" };
});

const start = async () => {
  try {
    console.log("Conectando ao banco de dados...");
    await app.listen({
      port: process.env.PORT || 3000,
      host: "0.0.0.0",
    });
    console.log("Servidor conectado ao banco de dados com sucesso!");
    console.log(
      `Servidor Fastify rodando na porta: ${process.env.PORT || 3000}`,
    );
    // console.log(process.env.DB_CONNECTION_STRING); // <-- Adicione esta linha para verificar a string de conexão se der undefined então falta configurar a variável de ambiente
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();