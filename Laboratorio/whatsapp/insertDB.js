import axios from 'axios'
import { error } from 'qrcode-terminal'

export async function InsertDB(lid,hash){
    console.log(lid,hash)
    try {
        //chama a rota que recebe o lid e a hash, a hash serve para indentificar quem é, e o lid substitui a hash no bd, a partir dai, toda 
        //mensagem que a pessoa enviar, haverá de passar por uma verificação primeiro, para que possamos saber de quem se trata, o lid na api do whatsapp é imutavel
        const response = await axios.put(`http://localhost:3000/usuarios/update/${encodeURIComponent(lid)}/${encodeURIComponent(hash)}`,{})
        if(!response || response.length == 0) throw new Error('não foi possivel substituir hash pelo lid')
        return response.data.dados 
    } catch (error) {
        console.error(error.response?.data)
    }
    
    // return 'bunda'
}