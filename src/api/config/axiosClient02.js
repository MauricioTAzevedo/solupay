// Arquivo de configuração do axios
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const client02 = axios.create({
    baseURL: process.env.BACKEND02,
    timeout: 5000,
});

export default client02;