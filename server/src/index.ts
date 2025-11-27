import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { logger } from './utils/logger';
import { connectDB, checkDbConnection } from './db/db';
import authRoutes from './routes/authRoutes';
import campaignRoutes from './routes/campaignRoutes';
import apiKeyRoutes from './routes/apiKeyRoutes';
import { APIError } from './utils/APIError';
import { authenticateJWT } from './middleware/authMiddleware';

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173', // Permitir acesso do frontend
  credentials: true,
}));
app.use(express.json());

// Conexão com o Banco de Dados
connectDB();

// Rotas
app.get('/health', async (req: Request, res: Response) => {
  const dbStatus = await checkDbConnection();
  res.status(200).json({ 
    status: 'ok', 
    message: 'Server is running',
    database: dbStatus
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/campaigns', authenticateJWT, campaignRoutes);
app.use('/api/keys', apiKeyRoutes);

// Middleware de tratamento de erros
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Error: ${err.message}`, { stack: err.stack, path: req.path });

  if (err instanceof APIError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  res.status(500).json({ message: 'Internal Server Error' });
});

// Inicialização do Servidor
app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});
