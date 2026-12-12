import type { ErrorRequestHandler, RequestHandler } from 'express';

type ErrorBody = { error: { code: string; message: string } };

export const notFoundHandler: RequestHandler = (_request, response) => {
  const body: ErrorBody = { error: { code: 'NOT_FOUND', message: 'Route not found' } };
  response.status(404).json(body);
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  void _next;
  const status = typeof error.status === 'number' && error.status >= 400 && error.status < 600 ? error.status : 500;
  const body: ErrorBody = {
    error: {
      code: status === 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR',
      message: status === 500 ? 'An unexpected error occurred' : 'Request could not be processed',
    },
  };
  response.status(status).json(body);
};
