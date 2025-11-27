import { Router } from 'express';
import { z } from 'zod';
import { authenticateJWT } from '../middleware/auth';
import { encrypt } from '../utils/crypto';

const router = Router();

// Schema de validação para a chave API (solicitado no prompt)
const ApiKeySchema = z.object({
  apiKey: z.string().min(32, "A chave API deve ter pelo menos 32 caracteres.").regex(/^[A-Za-z0-9]{32,}$/, "Formato de chave API inválido."),
});

// Rota para API Key (protegida por JWT)
router.post('/key', authenticateJWT, (req, res) => {
  // 1. Verifica se o body está vindo null ou undefined (já tratado pelo express.json, mas o Zod garante a estrutura)
  if (!req.body) {
    return res.status(400).json({ message: 'Corpo da requisição ausente.' });
  }

  try {
    // 2. Valida com schema Zod
    const validatedData = ApiKeySchema.parse(req.body);
    const encryptedKey = encrypt(validatedData.apiKey);

    // TODO: Salvar a chave criptografada no banco de dados associada ao usuário (req.user)

    res.status(200).json({ message: 'Chave API recebida e criptografada com sucesso.', encryptedKey });
  } catch (error) {
    if (error instanceof z.ZodError) {
      // 3. Devolve "Chave inválida" se não passar na validação
      return res.status(400).json({ message: 'Chave inválida.', errors: error.errors });
    }
    console.error('Erro ao processar a chave API:', error);
    res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

export default router;
