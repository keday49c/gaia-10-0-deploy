import axios from 'axios';
import { useGaiaStore } from '../store/useGaiaStore';

// Configuração base do Axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api', // Usar variável de ambiente
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de Requisição: Adiciona o token JWT
api.interceptors.request.use(
  (config) => {
    const { apiKey } = useGaiaStore.getState();
    if (apiKey) {
      // O token JWT é armazenado como 'apiKey' no Zustand
      config.headers.Authorization = `Bearer ${apiKey}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de Resposta: Trata erros 401/403
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { logout } = useGaiaStore.getState();
    const status = error.response ? error.response.status : null;

    if (status === 401 || status === 403) {
      // Token expirado ou inválido. Desloga o usuário.
      logout();
      // TODO: Adicionar lógica de notificação (toast) no componente de erro global
      console.error('Token expirado ou inválido. Deslogando.');
    }

    // Loga o erro silenciosamente
    console.error('Erro de API:', error.response?.data?.message || error.message);

    return Promise.reject(error);
  }
);

// Tipos para as respostas da API
interface AuthResponse {
  message: string;
  token: string;
}

interface APIResult<T> {
  success: boolean;
  message?: string;
  data?: T;
}

// Função utilitária para lidar com a resposta da API
const handleResponse = async <T>(promise: Promise<any>): Promise<APIResult<T>> => {
  try {
    const response = await promise;
    return {
      success: true,
      data: response.data as T,
    };
  } catch (error) {
    const message = axios.isAxiosError(error) 
      ? error.response?.data?.message || error.message
      : 'Erro desconhecido.';
    return {
      success: false,
      message: message,
    };
  }
};

// Funções de Autenticação
export const login = (email: string, password: string): Promise<APIResult<AuthResponse>> => {
  return handleResponse(api.post('/auth/login', { email, password }));
};

export const register = (email: string, password: string): Promise<APIResult<AuthResponse>> => {
  return handleResponse(api.post('/auth/signup', { email, password }));
};

// Funções de Campanhas (Exemplo)
export const getCampaigns = (): Promise<APIResult<any[]>> => {
  return handleResponse(api.get('/campaigns'));
};

export default api;
