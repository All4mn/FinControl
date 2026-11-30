import axios from "axios";

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

export async function postFinança(body) {

  try {
    if (!body) throw new Error("Body não identificado");
    const response = await axios.post(
      `${API_BASE_URL}/transacoes/lid`,
      body,
    );
    if (!response?.data) throw new Error("Erro ao postar");
    return response.data;
  } catch (error) {
    console.error(error);
  }
}
