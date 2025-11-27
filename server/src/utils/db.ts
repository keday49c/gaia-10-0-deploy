import { Pool } from 'pg';
import winston from 'winston';

// Configuração do Logger (reutilizando a configuração do index.ts)
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/gaiaserver.log', level: 'info' }),
    new winston.transports.Console({ level: 'info' }),
  ],
});

// Configuração do Banco de Dados (PostgreSQL)
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://gaia_user:gaia_password@postgres:5432/gaia_db',
});

pool.on('error', (err) => {
  logger.error('Erro inesperado no cliente do PostgreSQL', err);
  // Não encerra o processo aqui, apenas loga o erro. O healthcheck do Docker fará o trabalho.
});

export const checkDbConnection = async () => {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (error) {
    logger.error('Falha na conexão com o banco de dados', error);
    return false;
  }
};
