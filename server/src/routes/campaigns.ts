import { Router } from 'express';
import multer from 'multer';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

// Configuração do Multer para upload de imagem (solicitado no prompt)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // TODO: Definir um diretório de upload persistente (volume Docker)
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage: storage });

// Rota de Campanhas (protegida)
router.get('/', authenticateJWT, (req, res) => {
  // Simulação de dados de campanha
  const campaigns = [
    { id: 1, name: 'Campanha Teste 1', status: 'Ativa' },
    { id: 2, name: 'Campanha Teste 2', status: 'Pausada' },
  ];
  res.json(campaigns);
});

// Rota de Upload de Imagem (exemplo)
router.post('/upload-image', authenticateJWT, upload.single('campaignImage'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Nenhuma imagem enviada.' });
  }
  // Verifica se o multer de imagem está caindo (erro de multer)
  // Se chegou até aqui, o multer não caiu.
  res.status(200).json({
    message: 'Imagem da campanha enviada com sucesso.',
    filename: req.file.filename,
    path: req.file.path
  });
});

export default router;
