import { Pool } from 'pg';
import { logger } from '../utils/logger';

// Configuração do Pool de Conexões
const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: parseInt(process.env.PGPORT || '5432', 10),
  max: 20, // Número máximo de clientes no pool
  idleTimeoutMillis: 30000, // Tempo que um cliente pode ficar ocioso antes de ser removido
  connectionTimeoutMillis: 2000, // Tempo máximo para tentar estabelecer uma conexão
});

// Função para conectar ao banco de dados e testar a conexão
export const connectDB = async () => {
  try {
    await pool.query('SELECT NOW()');
    logger.info('Successfully connected to PostgreSQL database.');
  } catch (error) {
    logger.error('Failed to connect to PostgreSQL database:', error);
    // Em um ambiente Docker, é comum o banco de dados demorar a subir.
    // O Docker Compose pode ser configurado para esperar, mas aqui apenas logamos o erro.
    // O servidor Express continuará rodando, e as rotas que acessam o DB falharão.
  }
};

// Função para verificar o status da conexão (usada no /health)
export const checkDbConnection = async (): Promise<string> => {
  try {
    await pool.query('SELECT 1');
    return 'connected';
  } catch (error) {
    return 'disconnected';
  }
};

// Exporta a função de query para ser usada nas rotas
export const query = (text: string, params?: any[]) => pool.query(text, params);
