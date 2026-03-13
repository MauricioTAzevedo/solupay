// Arquivo de configuração do axios
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const client = axios.create({
    baseURL: process.env.BACKEND01 || "http://localhost:4000",
    timeout: 5000,
});

export default client;
