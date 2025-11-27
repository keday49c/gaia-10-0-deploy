import jwt from 'jsonwebtoken';
import { z } from 'zod';

const JWT_SECRET = process.env.JWT_SECRET || 'gaia-super-secret-jwt-key-2025-change-in-production';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '24h'; // Aumentado para 24h conforme solicitado

const TokenPayloadSchema = z.object({
  username: z.string(),
  role: z.string(),
  // Adicionar outros campos necessários, como API_KEY criptografada
});

type TokenPayload = z.infer<typeof TokenPayloadSchema>;

export const generateToken = (payload: TokenPayload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRATION, algorithm: 'HS256' });
};

export const verifyToken = (token: string) => {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return TokenPayloadSchema.parse(payload);
  } catch (error) {
    return null;
  }
};
