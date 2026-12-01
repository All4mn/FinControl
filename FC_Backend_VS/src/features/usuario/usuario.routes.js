import { UsuarioBcryptController } from "./usuario.bcrypt.controller.js";
import { UsuarioRepository } from "./usuario.repository.js";
import { UsuarioService } from "./usuario.service.js";
import { RecuperacaoSenhaController } from "./recuperacaoSenha.controller.js";
import { RecuperacaoSenhaRepository } from "./recuperacaoSenha.repository.js";
import { RecuperacaoSenhaService } from "./recuperacaoSenha.service.js";
import { requireAuth } from "../../middlewares/auth.js";

const usuarioRepository = new UsuarioRepository();
const usuarioService = new UsuarioService(usuarioRepository);
const usuarioController = new UsuarioBcryptController(usuarioService);

const recuperacaoSenhaRepository = new RecuperacaoSenhaRepository();
const recuperacaoSenhaService = new RecuperacaoSenhaService(
  recuperacaoSenhaRepository,
);
const recuperacaoSenhaController = new RecuperacaoSenhaController(
  recuperacaoSenhaService,
);

export async function usuarioRoutes(app) {
  app.post("/login", usuarioController.login);
  app.post("/", usuarioController.criar);
  app.post("/login-google", usuarioController.loginGoogle);
  app.get("/verificar-email", usuarioController.verificarEmail);
  app.post("/logout", usuarioController.logout);

  // Recuperação de senha via WhatsApp (rotas públicas).
  app.post(
    "/recuperar-senha/solicitar",
    recuperacaoSenhaController.solicitar,
  );
  app.post(
    "/recuperar-senha/redefinir",
    recuperacaoSenhaController.redefinir,
  );
  
  app.get("/me", { preHandler: [requireAuth] }, usuarioController.me);
  app.get("/", { preHandler: [requireAuth] }, usuarioController.listar);
  app.get("/:id", { preHandler: [requireAuth] }, usuarioController.buscarPorId);
  app.patch("/desativar/:id", { preHandler: [requireAuth] }, usuarioController.desativar);
  app.put("/atualizar", { preHandler: [requireAuth] }, usuarioController.atualizarPerfil);
  app.delete("/deletar-conta", { preHandler: [requireAuth] }, usuarioController.deletarConta);
  app.put("/:id", { preHandler: [requireAuth] }, usuarioController.atualizar);
  app.delete("/:id", { preHandler: [requireAuth] }, usuarioController.deletar);
    app.put('/lid/token/:id', async (req,res)=>{
  return usuarioController.insertUserToken(req,res)
  })
  
  //inserir hash temporaria, colocada no
  app.get('/lid/id/:id', async (req,res)=>{
  return usuarioController.getLidById(req,res)
  })

  //forma do bot reconhecer voce
  
  //rota que substitui a sua hash temporaria pelo seu lid do whatsapp
  app.put('/update/:lid/:hash', async (req,res)=>{
    return usuarioController.updateHashToLid(req,res)
  })
  app.get('/lid/:lid', async (req ,res)=>{
  return usuarioController.getLid(req,res)
  })
}
