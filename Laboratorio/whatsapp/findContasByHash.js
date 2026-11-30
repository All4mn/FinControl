import axios from 'axios'

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000"

export async function findContasByHash(lid) {
    try {
        const response = await axios.get(`${API_BASE_URL}/contas/lid/${encodeURIComponent(lid)}`)
        if(!response?.data?.dados) throw new Error("sem response")
            return response.data.dados
    } catch (error) {
        console.error(error.response?.data ?? error.message);
        
    }
}