import app from './app';
import { config } from './utils/config';
import { logger } from './utils/logger';
import { prisma } from './utils/prisma';

const server = app.listen(config.PORT, () => {
  logger.success(`🚀 InterviewAI API running on port ${config.PORT}`);
  logger.info(`📡 Environment: ${config.NODE_ENV}`);
  logger.info(`🌐 CORS Origin: ${config.CORS_ORIGIN}`);
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);

  server.close(async () => {
    logger.info('HTTP server closed');

    await prisma.$disconnect();
    logger.info('Database connection closed');

    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled rejections
process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Rejection:', reason.message);
  throw reason;
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error.message);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});
