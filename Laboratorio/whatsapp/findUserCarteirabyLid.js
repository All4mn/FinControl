import axios from "axios"

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000"

export async function findUserCarteirabyLid(lid) {
    try {
        const response = await axios.get(`${API_BASE_URL}/carteiras/lid/${encodeURIComponent(lid)}`)
        if(!response?.data) throw new Error("Erro ao buscar carteira do usuario")
        return response.data
    } catch (error) {
        console.error(error.response?.data ?? error.message)
    }
}