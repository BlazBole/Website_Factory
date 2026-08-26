import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify, { type FastifyInstance } from 'fastify';
import {
  jsonSchemaTransform,
  jsonSchemaTransformObject,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { ZodError } from 'zod';
import { config } from './config.js';
import { closeDatabase } from './db/client.js';
import { AuthError } from './auth/errors.js';
import { auditHttpRequest } from './auth/audit.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';
import { healthRoutes } from './routes/health.js';
import { publicRoutes } from './routes/public.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { level: config.LOG_LEVEL },
    trustProxy: true,
    bodyLimit: 1_000_000,
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.decorateRequest('adminAuth', null);

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(rateLimit, {
    global: false,
    errorResponseBuilder: (_request, context) => ({
      error: 'RATE_LIMITED',
      message: `Preveč zahtev. Poskusi ponovno čez ${Math.ceil(context.ttl / 1000)} sekund.`,
    }),
  });

  await app.register(cors, {
    origin: config.WEB_ORIGIN.split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['content-type', 'authorization'],
  });

  app.addHook('onSend', async (request, reply, payload) => {
    if (request.url.startsWith('/api/v1/auth') || request.url.startsWith('/api/v1/admin')) {
      reply.header('cache-control', 'no-store, max-age=0');
      reply.header('pragma', 'no-cache');
    }
    return payload;
  });

  app.addHook('onResponse', auditHttpRequest);

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Website Factory MVP API',
        description: 'REST API for closed admin authentication, OPSI registry sync, companies, persistent batch demo generation, and generated sites.',
        version: '0.3.0',
      },
      servers: [{ url: 'http://localhost:4000', description: 'Local development' }],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
    transform: jsonSchemaTransform,
    transformObject: jsonSchemaTransformObject,
  });

  if (config.SWAGGER_ENABLED) {
    await app.register(swaggerUi, {
      routePrefix: '/docs',
      uiConfig: { docExpansion: 'list', deepLinking: true },
    });
  }

  await app.register(healthRoutes);
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(adminRoutes, { prefix: '/api/v1/admin' });
  await app.register(publicRoutes, { prefix: '/api/v1/public' });

  app.setNotFoundHandler(async (_request, reply) => {
    return reply.code(404).send({ error: 'NOT_FOUND', message: 'Route was not found.' });
  });

  app.setErrorHandler(async (error, request, reply) => {
    const databaseError = error as Error & {
      code?: string;
      constraint?: string;
      validation?: unknown;
    };
    const message = error instanceof Error ? error.message : 'Unknown error';

    if (error instanceof AuthError) {
      return reply.code(error.statusCode).send({
        error: error.code,
        message: error.message,
      });
    }

    if (databaseError.code === '23505') {
      return reply.code(409).send({
        error: 'CONFLICT',
        message: 'A record with the same unique value already exists.',
      });
    }

    if (error instanceof ZodError || databaseError.validation) {
      return reply.code(400).send({
        error: 'VALIDATION_ERROR',
        message,
      });
    }

    request.log.error({ err: error }, 'Unhandled request error');
    return reply.code(500).send({
      error: 'INTERNAL_SERVER_ERROR',
      message: config.NODE_ENV === 'production' ? 'An unexpected error occurred.' : message,
    });
  });

  app.addHook('onClose', async () => {
    await closeDatabase();
  });

  return app;
}
