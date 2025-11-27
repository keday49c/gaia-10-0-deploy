import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { query } from '../db/db';
import { APIError } from '../utils/APIError';
import { logger } from '../utils/logger';
import multer from 'multer';
import path from 'path';

const router = Router();

// Extende a interface Request do Express para incluir o user
interface AuthRequest extends Request {
  user?: { id: number; email: string };
}

// Configuração do Multer para upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // O diretório de upload deve ser acessível pelo servidor
    // Em um ambiente Docker, isso deve ser um volume montado
    cb(null, 'uploads/'); 
  },
  filename: (req, file, cb) => {
    // Nome do arquivo: user_id-timestamp.ext
    const user = (req as AuthRequest).user;
    const ext = path.extname(file.originalname);
    cb(null, `${user?.id}-${Date.now()}${ext}`);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Limite de 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new APIError('Apenas arquivos de imagem são permitidos.', 400));
    }
  }
});

// Esquema de validação para Campanhas
const CampaignSchema = z.object({
  name: z.string().min(3, 'O nome da campanha deve ter pelo menos 3 caracteres.'),
  status: z.enum(['draft', 'active', 'archived'], {
    errorMap: () => ({ message: "Status inválido. Use 'draft', 'active' ou 'archived'." }),
  }),
  // Outros campos da campanha, se houver
});

// Rota para listar campanhas do usuário
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return next(new APIError('Usuário não autenticado.', 401));
    }

    const result = await query('SELECT id, name, status FROM campaigns WHERE user_id = $1', [userId]);
    res.status(200).json(result.rows);
  } catch (error) {
    logger.error('Erro ao listar campanhas:', error);
    next(new APIError('Falha ao buscar campanhas.', 500));
  }
});

// Rota para criar uma nova campanha
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return next(new APIError('Usuário não autenticado.', 401));
    }

    const { name, status } = CampaignSchema.parse(req.body);

    const result = await query(
      'INSERT INTO campaigns (user_id, name, status) VALUES ($1, $2, $3) RETURNING id, name, status',
      [userId, name, status]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new APIError(error.errors[0].message, 400));
    }
    logger.error('Erro ao criar campanha:', error);
    next(new APIError('Falha ao criar campanha.', 500));
  }
});

// Rota para upload de imagem (exemplo de uso do Multer)
router.post('/:campaignId/upload-image', upload.single('campaignImage'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const campaignId = req.params.campaignId;
    const file = req.file;

    if (!userId) {
      return next(new APIError('Usuário não autenticado.', 401));
    }

    if (!file) {
      return next(new APIError('Nenhum arquivo enviado.', 400));
    }

    // 1. Verificar se a campanha pertence ao usuário
    const campaignCheck = await query('SELECT id FROM campaigns WHERE id = $1 AND user_id = $2', [campaignId, userId]);
    if (campaignCheck.rows.length === 0) {
      return next(new APIError('Campanha não encontrada ou acesso negado.', 404));
    }

    // 2. Salvar o caminho do arquivo no banco de dados (exemplo)
    const filePath = file.path; // 'uploads/user_id-timestamp.ext'
    
    // Aqui você faria um UPDATE na tabela 'campaigns' ou em uma tabela 'images'
    // Exemplo: await query('UPDATE campaigns SET image_path = $1 WHERE id = $2', [filePath, campaignId]);

    res.status(200).json({ 
      message: 'Imagem enviada com sucesso.', 
      filename: file.filename,
      path: filePath
    });

  } catch (error) {
    if (error instanceof APIError) {
      return next(error);
    }
    logger.error('Erro no upload de imagem:', error);
    next(new APIError('Falha no upload de imagem.', 500));
  }
});

// Rota SIMULADA para métricas de campanha
router.get('/:campaignId/metrics', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const campaignId = req.params.campaignId;

    if (!userId) {
      return next(new APIError('Usuário não autenticado.', 401));
    }

    // Simulação de dados de métricas
    const metrics = [
      { plataforma: 'google_ads', impressoes: 15000, cliques: 300, conversoes: 15, custo: 150.50, receita: 450.00 },
      { plataforma: 'instagram', impressoes: 25000, cliques: 500, conversoes: 25, custo: 200.00, receita: 600.00 },
      { plataforma: 'tiktok', impressoes: 10000, cliques: 150, conversoes: 5, custo: 75.00, receita: 150.00 },
      { plataforma: 'whatsapp', impressoes: 5000, cliques: 50, conversoes: 10, custo: 50.00, receita: 300.00 },
    ];

    res.status(200).json(metrics);

  } catch (error) {
    logger.error('Erro ao buscar métricas:', error);
    next(new APIError('Falha ao buscar métricas.', 500));
  }
});

export default router;
