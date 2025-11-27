import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { generateToken } from '../utils/jwt';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'gaia-super-secret-jwt-key-2025-change-in-production';

// Rota de Login (esboço)
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // TODO: Implementar verificação real no banco de dados
  // Por enquanto, usa credenciais padrão
  if (username === 'admin' && password === 'admin123') {
    const token = generateToken({ username: 'admin', role: 'admin' });
    return res.json({ token });
  }

  res.status(401).json({ message: 'Credenciais inválidas' });
});

export default router;
