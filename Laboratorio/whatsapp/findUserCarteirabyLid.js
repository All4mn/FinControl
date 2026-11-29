import axios from "axios"

export async function findUserCarteirabyLid(lid) {
    try {
        const response = await axios.get(`http://localhost:3000/carteiras/lid/a`)
        if(!response || response.length == 0) throw new Error("Erro ao buscar carteira do usuario")
        return response.data
    } catch (error) {
        console.error(error.response?.data)
    }
}