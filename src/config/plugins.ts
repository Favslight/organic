import { FastifyInstance } from 'fastify';

export const registerPlugins = async (app: FastifyInstance) => {
  await app.register(import('@fastify/cors'), {
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
  });
  await app.register(import('@fastify/sensible'));
  await app.register(import('@fastify/multipart'), {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB max file size
      files: 1, // max 1 file per request
    }
  });

  app.addContentTypeParser('application/json', { parseAs: 'buffer', bodyLimit: 10 * 1024 * 1024 }, (request, body, done) => {
    const rawBody = body.toString('utf8');
    (request as any).rawBody = rawBody;
    try {
      const json = JSON.parse(rawBody);
      done(null, json);
    } catch (error) {
      done(error as Error, undefined);
    }
  });
};
