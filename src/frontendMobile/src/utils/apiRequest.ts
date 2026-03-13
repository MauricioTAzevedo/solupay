import api from '../services/api';
import { AxiosRequestConfig } from 'axios';

export const apiRequest = async (url: string, config?: AxiosRequestConfig) => {
    try {
        const response = await api(url, config);
        return response.data;
    } catch (err) {
        console.error('Erro na requisição:', err);
        throw err;
    }
};
