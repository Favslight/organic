import { FastifyReply } from 'fastify';

export const handleServiceError = (reply: FastifyReply, error: any) => {
  if (reply?.log) {
    reply.log.error(error);
  }
  const statusCode = error?.statusCode || 500;
  const message = error?.message || 'Internal server error';
  reply.code(statusCode).send({ message });
};
