import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { query } from '../db/db';
import { APIError } from '../utils/APIError';
import { logger } from '../utils/logger';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

// Extende a interface Request do Express para incluir o user
interface AuthRequest extends Request {
  user?: { id: number; email: string };
}

// Esquema de validação para API Key
const ApiKeySchema = z.object({
  serviceName: z.string().min(3, 'O nome do serviço deve ter pelo menos 3 caracteres.'),
  encryptedKey: z.string().min(10, 'A chave criptografada deve ser fornecida.'),
});

// Rota para salvar uma nova API Key (ou atualizar)
router.post('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return next(new APIError('Usuário não autenticado.', 401));
    }

    const { serviceName, encryptedKey } = ApiKeySchema.parse(req.body);

    // Em um cenário real, a chave seria criptografada no backend antes de salvar
    // Aqui, estamos simulando que o frontend já enviou uma chave "criptografada" (JWT)
    // A chave JWT do usuário é usada para autenticação, mas esta rota é para chaves de SERVIÇOS EXTERNOS

    const result = await query(
      `INSERT INTO api_keys (user_id, service_name, encrypted_key) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (user_id, service_name) DO UPDATE 
       SET encrypted_key = EXCLUDED.encrypted_key, is_active = TRUE
       RETURNING id, service_name, is_active`,
      [userId, serviceName, encryptedKey]
    );

    res.status(201).json({ 
      message: 'API Key salva/atualizada com sucesso.', 
      key: result.rows[0] 
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new APIError(error.errors[0].message, 400));
    }
    logger.error('Erro ao salvar API Key:', error);
    next(new APIError('Falha ao salvar API Key.', 500));
  }
});

// Rota para listar API Keys (apenas nomes e status, NUNCA a chave)
router.get('/', authenticateJWT, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return next(new APIError('Usuário não autenticado.', 401));
    }

    const result = await query('SELECT id, service_name, is_active FROM api_keys WHERE user_id = $1', [userId]);
    res.status(200).json(result.rows);
  } catch (error) {
    logger.error('Erro ao listar API Keys:', error);
    next(new APIError('Falha ao buscar API Keys.', 500));
  }
});

export default router;
