import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "./app-error.js";

type ErrorBody = { error: { code: string; message: string } };

export const notFoundHandler: RequestHandler = (_request, response) => {
  const body: ErrorBody = {
    error: { code: "NOT_FOUND", message: "Route not found" },
  };
  response.status(404).json(body);
};

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  void _next;
  const knownError = error instanceof AppError;
  if (!knownError) {
    console.error('[API Error]', error);
  }
  const status = knownError ? error.status : 500;
  const body: ErrorBody = {
    error: {
      code: knownError ? error.code : "INTERNAL_SERVER_ERROR",
      message: knownError ? error.message : "An unexpected error occurred",
    },
  };
  response.status(status).json(body);
};
