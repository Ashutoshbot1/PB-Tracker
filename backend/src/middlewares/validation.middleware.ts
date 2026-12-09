import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { BadRequestError } from "../errors/bad-request.error.js";

type ParsedRequest = {
  body?: unknown;
  params?: unknown;
  query?: unknown;
};

export const validateWithZod = (
  schema: ZodType<ParsedRequest>,
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path[issue.path.length - 1],
        message: issue.message,
      }));

      throw new BadRequestError("Validation failed", errors);
    }

    if (result.data.body !== undefined) {
      req.body = result.data.body;
    }
    if (result.data.params !== undefined) {
      res.locals.validatedParams = result.data.params;
    }

    if (result.data.query !== undefined) {
      res.locals.validatedQuery = result.data.query;
    }

    next();
  };
};
