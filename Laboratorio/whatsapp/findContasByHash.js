import axios from 'axios'

export async function findContasByHash(lid) {
    try {
        const response = await axios.get(`http://localhost:3000/contas/lid/${lid}`)
        if(!response || response.length == 0) throw new Error("sem response")
            return response.data.dados
    } catch (error) {
        console.error(error.response?.data);
        
    }
}