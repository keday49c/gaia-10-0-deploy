import winston from 'winston';

// Configuração do Logger (Winston)
export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    // Log para arquivo (útil em produção)
    new winston.transports.File({ filename: 'logs/gaiaserver.log', level: 'info' }),
    // Log para console (útil em desenvolvimento e Docker)
    new winston.transports.Console({ level: 'info' }),
  ],
});
