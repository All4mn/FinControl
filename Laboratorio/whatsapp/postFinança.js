import axios from "axios";

export async function postFinança(body) {

  try {
    if (!body) throw new Error("Body não identificado");
    const response = await axios.post(
      `http://localhost:3000/transacoes/lid`,
      body,
    );
    if (!response || response.length) throw new Error("Erro ao postar");
    return response.dados;
  } catch (error) {
    console.error(error);
  }
}
