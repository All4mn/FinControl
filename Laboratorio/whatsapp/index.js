import qrcode from "qrcode-terminal";
import pkg from "whatsapp-web.js";
import axios from "axios";
import { reader } from "../OCR/code/index.js";
import { main } from "../OCR/code/ia.js";
import { InsertDB } from "./insertDB.js";
import { findInDBByHash } from "./findInDBByHash.js";
import { findUserCarteirabyLid } from "./findUserCarteirabyLid.js";
import { postFinança } from "./postFinança.js";

const { Client, LocalAuth } = pkg;

// ---------------------------------------------------------------------------
// Configuração
// ---------------------------------------------------------------------------
const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

// Toda resposta do bot começa com este prefixo. O evento message_create também
// dispara para as mensagens enviadas pelo próprio bot; o prefixo permite ignorá-las.
const PREFIXO_BOT = "🤖 ";

// Quanto tempo o bot espera o usuário escolher a conta.
const TEMPO_LIMITE_MS = 5 * 60 * 1000;

const client = new Client({
  authStrategy: new LocalAuth(),
});

let timestamp;

// ---------------------------------------------------------------------------
// Estado da conversa: lançamentos aguardando a escolha da conta.
// remetente (msg.from) -> { dados, contas, timer }
// ---------------------------------------------------------------------------
const pendentes = new Map();

const responder = (msg, texto) => msg.reply(PREFIXO_BOT + texto);

const montarLista = (contas) =>
  Object.entries(contas)
    .map(([numero, conta]) => `${numero} - ${conta.nome_conta}`)
    .join("\n");

const limparPendente = (chave) => {
  const pendente = pendentes.get(chave);
  if (pendente) clearTimeout(pendente.timer);
  pendentes.delete(chave);
};

// ---------------------------------------------------------------------------
// ETAPA 1: foto -> OCR -> IA -> carteira -> contas -> pergunta ao usuário
// ---------------------------------------------------------------------------
async function iniciarLancamento(msg) {
  const chave = msg.from;
  const lid = msg.from.replace("@lid", "");

  // A imagem chega em base64; o reader precisa de um Buffer.
  const media = await msg.downloadMedia();
  const buffer = Buffer.from(media.data, "base64");

  // Texto da imagem -> objeto interpretado pela IA.
  const ocr = await reader(buffer);
  const ia = await main(ocr);
  console.log(ia);
  const objFinal = JSON.parse(ia);

  const carteira = await findUserCarteirabyLid(lid);

  // Rota que devolve as contas já numeradas: { 1: {...}, 2: {...} }
  const resposta = await axios.get(`${API_BASE_URL}/contas/lid/${lid}`);
  const contas = resposta.data?.dados ?? {};

  if (Object.keys(contas).length === 0) {
    await responder(
      msg,
      "Não encontrei contas no seu cadastro. Crie uma conta no app e envie a foto de novo.",
    );
    return;
  }

  // Uma foto nova substitui a que estava pendente.
  limparPendente(chave);

  const timer = setTimeout(() => {
    pendentes.delete(chave);
    responder(msg, "Tempo esgotado. Envie a foto de novo para recomeçar.").catch(
      console.error,
    );
  }, TEMPO_LIMITE_MS);

  pendentes.set(chave, {
    dados: { ...objFinal, idCarteira: carteira.idCarteira },
    contas,
    timer,
  });

  await responder(
    msg,
    `Em qual conta quer lançar essa transação?\n\n${montarLista(contas)}\n\nResponda com o número ou "cancelar".`,
  );
}

// ---------------------------------------------------------------------------
// ETAPA 2: o usuário responde com o número da conta
// ---------------------------------------------------------------------------
async function tratarResposta(msg, pendente) {
  const chave = msg.from;
  const texto = msg.body.trim().toLowerCase();

  if (texto === "cancelar") {
    limparPendente(chave);
    await responder(msg, "Lançamento cancelado.");
    return;
  }

  if (!/^\d+$/.test(texto) || !Object.hasOwn(pendente.contas, texto)) {
    await responder(
      msg,
      `Opção inválida. Responda com um número da lista:\n\n${montarLista(pendente.contas)}\n\nou "cancelar".`,
    );
    return; // continua aguardando
  }

  // Remove ANTES de qualquer await: se o usuário mandar "1" duas vezes
  // seguidas, o segundo não lança a transação de novo.
  limparPendente(chave);

  const conta = pendente.contas[texto];
  const objetoFinal = { ...pendente.dados, idConta: conta.id_conta };
  console.log(objetoFinal);

  // TODO: enviar objetoFinal para a rota que vai criar a transação.

  const finança = await postFinança(objetoFinal)

  if(finança){
    await responder(
      msg,
      `Pronto! Transação vinculada à conta "${conta.nome_conta}".`,
    );
  }else{
    await responder(
      msg,
      `Opa, algo deu errado, tente novamente`
    )
  }
}

// ---------------------------------------------------------------------------
// Eventos do WhatsApp
// ---------------------------------------------------------------------------
client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  timestamp = Date.now();
  console.log("Client is ready!");
});

client.on("message_create", async (msg) => {
  if (msg.type === "e2e_notification") return;
  if (msg.timestamp < Math.floor(timestamp / 1000)) return;
  if (msg.body.startsWith(PREFIXO_BOT)) return; // resposta do próprio bot
   if (msg.from.endsWith('@g.us')) return; // ignora grupos

  if (msg.fromMe) {
    console.log("eu que falei");
  }
  console.log(`remetente: ${msg.from}
        destino: ${msg.to}
        conteudo: ${msg.body}
        tipo: ${msg.type}
        hasMedia: ${msg.hasMedia}
        tempo: ${msg.timestamp}`);

  try {
    // Há lançamento aguardando? Então o texto recebido é a resposta.
    // Os comandos "!" e "?" continuam funcionando mesmo com algo pendente.
    const pendente = pendentes.get(msg.from);
    if (pendente && msg.type === "chat" && !/^[!?]/.test(msg.body)) {
      await tratarResposta(msg, pendente);
      return;
    }

    // "!hash": identifica o usuário pela hash temporária e a troca pelo lid.
    if (msg.body.startsWith("!")) {
      const hash = msg.body.slice(1).trim();
      console.log(hash);
      
      // retira o @lid, deixando apenas números
      const lid = msg.from.replace("@lid", "");
      // encontra o usuário no BD através da hash
      const respostaCurta = await findInDBByHash(hash);
      console.log(respostaCurta);
      
      await responder(
        msg,
        `Ola! ${respostaCurta.nomeUsuario}, seu telefone é o ${respostaCurta.telefoneUsuario} e seu email é o ${respostaCurta.emailUsuario}, e o seu token lid é o ${respostaCurta.lid} e será trocado por ${msg.from}`,
      );
      console.log(lid, hash);

      // alterna a hash temporária para a definitiva
      await InsertDB(lid, hash);
    }

    // "?lid": consulta a carteira do usuário
    if (msg.body.startsWith("?")) {
      const lid = msg.body.slice(1).trim();
      console.log(await findUserCarteirabyLid(lid));
    }

    // Imagem: inicia o lançamento e pergunta a conta.
    if (msg.hasMedia && msg.type === "image") {
      await iniciarLancamento(msg);
    }
  } catch (erro) {
    console.error("Erro ao processar mensagem:", erro);
    await responder(
      msg,
      "Algo deu errado ao processar sua mensagem. Tente de novo.",
    ).catch(() => {});
  }
});

client.initialize();
