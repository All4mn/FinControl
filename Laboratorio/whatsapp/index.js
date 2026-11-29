import qrcode from "qrcode-terminal";
import pkg from "whatsapp-web.js";
import { reader } from "../OCR/code/index.js";

import { main } from "../OCR/code/ia.js";

import { InsertDB } from "./insertDB.js";
import { findInDBByHash } from "./findInDBByHash.js";
import { findUserCarteirabyLid } from "./findUserCarteirabyLid.js";
import axios from "axios";

const { Client, LocalAuth } = pkg;

const client = new Client({
  authStrategy: new LocalAuth(),
});

let timestamp


// console.log(timestamp/1000);

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  timestamp = Date.now();
  console.log("Client is ready!");
});

// client.on('message', (msg) => {
//     console.log(msg)
//     if (msg.body === '!ping') {
//         msg.reply('pong');
//     }
// });
// client.on('message', async(msg) => {
//     console.log(`Numero: ${msg.from}
//         Mensagem: ${msg.body}
//         tipo: ${msg.type}`)
//     // console.log(msg.type);

//     if (msg.body === '!ping') {
//         msg.reply('pong');
//     }

//     try {
//         if(msg.type === 'image' && msg.hasMedia){
//             msg.reply('foto')
//             const media = await msg.downloadMedia()
//             // console.log(media);

//             if(!media){
//                 msg.reply('não consegui baixar')
//             }
//             const buffer = Buffer.from(media.data,'base64')

//              const resultado = await reader(buffer);
//              console.log(resultado)

//             const interpret = await main(resultado)
//             console.log(interpret)

//         }else{
//             // msg.reply('a mensagem não é uma imagem ou não possui midia')
//         }

//     } catch (error) {
//         console.error(error)
//     }

//     // if (msg.body === "!ola") {
//     //     msg.reply('vai toma no cu');
//     // }

// });

client.on("message_create", async (msg) => {
  if (msg.type === "e2e_notification") return;
  if(msg.timestamp < (Math.floor(timestamp/1000))) return 

  if (msg.fromMe) {
    console.log("eu que falei");
    // console.log(msg._data);

    // return
  }
  console.log(`remetente: ${msg.from}
        destino: ${msg.to}
        conteudo: ${msg.body}
        tipo: ${msg.type}
        hasMedia: ${msg.hasMedia}
        tempo: ${msg.timestamp}`);
  if (msg.body.startsWith("!")) {
    //inicializa com a indentificação do usuario atraves da hash inserida por ele
    const hash = msg.body.slice(1).trim();
    //retira o @lid, deixando apenas numeros
    const lid = msg.from.replace("@lid", "");
    //função que encontra o usuario no BD atraves da hash
    const respostaCurta = await findInDBByHash(hash);
    // console.log(respostaCurta);
    msg.reply(
      `Ola! ${respostaCurta.nomeUsuario}, seu telefone é o ${respostaCurta.telefoneUsuario} e seu email é o ${respostaCurta.emailUsuario}, e o seu token lid é o ${respostaCurta.lid} e será trocado por ${msg.from}`,
    );
    console.log(lid, hash);

    //alterna a hash temporaria para a definitiva
    await InsertDB(lid, hash);

    //   msg.reply(hash);
  }

  if(msg.body.startsWith("?")){
    const lid = msg.body.slice(1).trim()
    console.log(await findUserCarteirabyLid(lid));
    
  }

  if (msg.hasMedia && msg.type == 'image') {
    //baixa a imagem, porem a mesma vem codificada em base 64
    const media = await msg.downloadMedia()
    
    //decodifica ela para ficar legivel para o reader
    const buffer = Buffer.from(media.data,'base64')    

    //le a imagem e retorna um texto do conteudo dela
     const ocr = await reader(buffer)

    const lid = msg.from.replace("@lid", "");
    const carteiraID = await findUserCarteirabyLid(lid)
         
    const ia = await main(ocr)
    console.log(ia);

    const objFinal = JSON.parse(ia)
    console.log(objFinal);

    const objComCarteira = { ...objFinal, idCarteira: carteiraID.idCarteira };
    console.log(objComCarteira);
    

    

    
  }

});

client.initialize();
