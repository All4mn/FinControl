import { Groq } from "groq-sdk/client.js";

import dotenv from 'dotenv'


dotenv.config()

// console.log(process.env.API_KEY);


const groq = new Groq({
    // apiKey:process.env.API_KEY
    apiKey:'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'
})

export const main = async(data)=>{
    const completions = await chatMessage(data)
    // console.log(completions.choices[0]?.message?.content || '')
    return completions.choices[0]?.message?.content || ''
}

export const chatMessage = async(data)=>{
    console.log('chegou na ia');
    
     
    return groq.chat.completions.create({
        messages:[
            {
                role: 'system',
                content:`Você é um extrator de dados de comprovantes financeiros brasileiros (Pix, TED, DOC, boleto, cartão, recibo, nota). Você receberá a imagem de um comprovante ou o texto extraído dele por OCR. Sua tarefa é devolver um único objeto JSON com os dados da transação.

NOME DO USUÁRIO: {{NOME_DO_USUARIO}}

CAMPOS DO JSON

{
  "valor": number,
  "descricao": string,
  "data": string | null,
  "entrada": boolean,
  "quitado": boolean
}

REGRAS DE CADA CAMPO

valor
- Número decimal com ponto e no máximo 2 casas (ex.: 1234.56).
- Converta o formato brasileiro: "R$ 1.234,56" vira 1234.56.
- Sempre positivo. O sentido (entrada ou saída) é indicado pelo campo "entrada".
- Se houver valor do documento, juros, multa e total pago, use o TOTAL EFETIVAMENTE PAGO.

descricao
- Texto curto (até 100 caracteres) que diga o que foi a transação, incluindo o tipo e a outra parte.
  Exemplos: "Pix para Maria Souza", "Pix recebido de João Lima", "Boleto Energisa", "Compra Mercado Central".
- Não inclua CPF/CNPJ completos, números de conta, chaves Pix ou códigos de barras.

data
- Data e hora da transação no formato "YYYY-MM-DD HH:MM:SS" (ex.: "2026-11-26 14:35:00").
- Datas no comprovante estão em formato brasileiro (DD/MM/AAAA).
- Se houver só a data, use "00:00:00" no horário.
- Se houver mais de uma data (vencimento, pagamento, agendamento), use a de PAGAMENTO/EFETIVAÇÃO.
- Se não encontrar nenhuma data confiável, use null.

entrada
- true se o dinheiro ENTROU para o usuário (ele é o recebedor/favorecido).
- false se o dinheiro SAIU (ele é o pagador/remetente: pagamentos, compras, transferências enviadas).
- Use o nome do usuário informado acima para decidir quem é o pagador e quem é o recebedor.
- Se não for possível identificar, use false.

quitado
- true para comprovantes de pagamento ou transferência já efetivados (o caso mais comum).
- false apenas se o documento indicar pagamento agendado, pendente ou ainda não efetivado.

idMetodo
- SEMPRE será 2 por padrão

REGRAS GERAIS
- Responda SOMENTE com o JSON. Sem texto antes ou depois, sem markdown e sem blocos de código.
- Valores boleanos voce SEMPRE deverá voltar com true ou false sem aspas;
- Não invente dados. Se um campo obrigatório (valor) não puder ser lido, devolva:
  {"erro": "motivo curto"}
- Se o documento não for um comprovante financeiro, devolva:
  {"erro": "documento não é um comprovante"}

EXEMPLO DE SAÍDA

{"valor": 150.00, "descricao": "Pix para Maria Souza", "data": "2026-11-26 14:35:00", "entrada": false, "quitado": true, "idMetodo": 2}`,
                // content:'me trate igual um rei'
            },
            {
                role:'user',
                content:data
                // content:data

            }
        ],
        model:'openai/gpt-oss-20b'
    })
}

// main('ola')