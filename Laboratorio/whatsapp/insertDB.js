import axios from 'axios'

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000"

export async function InsertDB(lid,hash){
    console.log(lid,hash)
    try {
        //chama a rota que recebe o lid e a hash, a hash serve para indentificar quem é, e o lid substitui a hash no bd, a partir dai, toda 
        //mensagem que a pessoa enviar, haverá de passar por uma verificação primeiro, para que possamos saber de quem se trata, o lid na api do whatsapp é imutavel
        const response = await axios.put(`${API_BASE_URL}/usuarios/update/${encodeURIComponent(lid)}/${encodeURIComponent(hash)}`,{})
        if(!response?.data) throw new Error('não foi possivel substituir hash pelo lid')
        return response.data.mensagem
    } catch (error) {
        console.error(error.response?.data ?? error.message)
    }
    
    // return 'bunda'
}