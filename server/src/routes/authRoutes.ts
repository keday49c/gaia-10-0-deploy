import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { query } from '../db/db';
import { APIError } from '../utils/APIError';
import { logger } from '../utils/logger';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = Router();

// Esquema de validação para login e registro
const AuthSchema = z.object({
  email: z.string().email('Email inválido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

// Função para gerar o JWT
const generateToken = (user: { id: number; email: string }): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    logger.error('JWT_SECRET não configurado.');
    throw new APIError('Erro de configuração do servidor.', 500);
  }
  // Token com validade de 24 horas (86400 segundos)
  return jwt.sign({ id: user.id, email: user.email }, secret, { expiresIn: '24h' });
};

// Rota de Registro (Signup)
router.post('/signup', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = AuthSchema.parse(req.body);

    // 1. Verificar se o usuário já existe
    const userCheck = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return next(new APIError('Usuário já registrado.', 409));
    }

    // 2. Hash da senha
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 3. Inserir novo usuário
    const result = await query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id',
      [email, hashedPassword]
    );

    const userId = result.rows[0].id;
    const token = generateToken({ id: userId, email });

    res.status(201).json({ message: 'Usuário registrado com sucesso.', token });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new APIError(error.errors[0].message, 400));
    }
    logger.error('Erro no registro:', error);
    next(new APIError('Falha no registro.', 500));
  }
});

// Rota de Login
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = AuthSchema.parse(req.body);

    // 1. Buscar usuário
    const result = await query('SELECT id, password_hash FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      return next(new APIError('Email ou senha inválidos.', 401));
    }

    // 2. Comparar senha
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return next(new APIError('Email ou senha inválidos.', 401));
    }

    // 3. Gerar token
    const token = generateToken({ id: user.id, email });

    res.status(200).json({ message: 'Login bem-sucedido.', token });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new APIError(error.errors[0].message, 400));
    }
    logger.error('Erro no login:', error);
    next(new APIError('Falha no login.', 500));
  }
});

export default router;
