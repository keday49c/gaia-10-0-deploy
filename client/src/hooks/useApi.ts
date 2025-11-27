import { useState, useCallback } from 'react';
import api from '../lib/api';
import { AxiosResponse } from 'axios';

interface ApiResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  fetchData: (params?: any) => Promise<T | null>;
}

export function useApi<T>(url: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET'): ApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (params?: any): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      let response: AxiosResponse<T>;
      switch (method) {
        case 'GET':
          response = await api.get<T>(url, { params });
          break;
        case 'POST':
          response = await api.post<T>(url, params);
          break;
        case 'PUT':
          response = await api.put<T>(url, params);
          break;
        case 'DELETE':
          response = await api.delete<T>(url, { params });
          break;
        default:
          throw new Error(`Método HTTP não suportado: ${method}`);
      }
      setData(response.data);
      setLoading(false);
      return response.data;
    } catch (err: any) {
      // 6. Loga erro silencioso: console.error(API key reject, err.stack). Não trava a UI.
      console.error('API key reject', err.stack);
      setError(err.response?.data?.message || err.message || 'Erro desconhecido na API');
      setLoading(false);
      return null;
    }
  }, [url, method]);

  return { data, loading, error, fetchData };
}
