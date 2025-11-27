import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { APIError } from '../utils/APIError';
import { logger } from '../utils/logger';

// Extende a interface Request do Express para incluir o user
interface AuthRequest extends Request {
  user?: { id: number; email: string };
}

// Middleware de autenticação JWT
export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    logger.warn('Tentativa de acesso sem cabeçalho de autorização.');
    return next(new APIError('Acesso negado. Token não fornecido.', 401));
  }

  const token = authHeader.split(' ')[1]; // Espera o formato "Bearer <token>"

  if (!token) {
    logger.warn('Tentativa de acesso com token inválido.');
    return next(new APIError('Formato de token inválido.', 401));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    logger.error('JWT_SECRET não configurado no ambiente.');
    return next(new APIError('Erro de configuração do servidor.', 500));
  }

  try {
    const decoded = jwt.verify(token, secret) as { id: number; email: string };
    req.user = decoded; // Adiciona o payload do usuário à requisição
    next();
  } catch (error) {
    logger.warn('Token JWT inválido ou expirado.', { error: error instanceof Error ? error.message : 'Unknown error' });
    // 403 Forbidden para token inválido/expirado, forçando o frontend a recarregar a chave
    return next(new APIError('Token inválido ou expirado.', 403));
  }
};
