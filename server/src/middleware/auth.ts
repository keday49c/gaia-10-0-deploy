import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

// Estendendo a interface Request do Express para incluir o usuário
declare global {
  namespace Express {
    interface Request {
      user?: any; // Tipo real deve ser o payload do JWT
    }
  }
}

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(' ')[1];

    const user = verifyToken(token);

    if (user) {
      req.user = user;
      next();
    } else {
      // Erro 403 Forbidden se o token for inválido/expirado
      return res.sendStatus(403);
    }
  } else {
    // Erro 401 Unauthorized se não houver token
    res.sendStatus(401);
  }
};
