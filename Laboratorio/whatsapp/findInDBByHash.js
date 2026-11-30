import axios from 'axios'

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000"

export async function findInDBByHash(hash) {
 try {
  //chama a rota que busca no banco de dados
      const response = await axios.get(
        `http://localhost:3000/usuarios/lid/${hash}`,
      );
      console.log(response);
      if(!response?.data?.dados){
        throw new Error("Hash não encontrada")
      }
      

      return response.data.dados;
    }catch(error){
        console.error(error.response?.data ?? error.message)
    }

}