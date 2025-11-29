import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../lib/env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'เคหะ Connect API',
      version: '1.0.0',
      description: 'API documentation for ระบบร้องเรียนการเคหะแห่งชาติ',
      contact: {
        name: 'API Support',
      },
    },
    servers: (() => {
      const servers = [];
      
      if (process.env.FRONTEND_URL) {
        const frontendUrl = process.env.FRONTEND_URL;
        servers.push({
          url: `${frontendUrl}/api`,
          description: 'Production server',
        });
        
        // Add www version if not already included
        if (frontendUrl.startsWith('https://')) {
          const domain = frontendUrl.replace('https://', '');
          if (!domain.startsWith('www.')) {
            servers.push({
              url: `https://www.${domain}/api`,
              description: 'Production server (www)',
            });
          }
        } else if (frontendUrl.startsWith('http://')) {
          const domain = frontendUrl.replace('http://', '');
          if (!domain.startsWith('www.')) {
            servers.push({
              url: `http://www.${domain}/api`,
              description: 'Production server (www)',
            });
          }
        }
      } else {
        servers.push({
          url: `http://localhost:${env.PORT}/api`,
          description: 'Production server',
        });
      }
      
      servers.push({
        url: `http://localhost:${env.PORT}/api`,
        description: 'Development server',
      });
      
      return servers;
    })(),
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API files
};

export const swaggerSpec = swaggerJsdoc(options);

