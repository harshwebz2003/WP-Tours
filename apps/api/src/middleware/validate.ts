import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Validate middleware factory using Zod schemas.
 * Usage: validate(MySchema) — validates req.body by default
 *        validate(MySchema, 'query') — validates req.query
 *        validate(MySchema, 'params') — validates req.params
 */
export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = schema.parse(req[part]);

      // Replace request part with validated/coerced data
      if (part === 'body') {
        req.body = result;
      } else if (part === 'query') {
        req.query = result as typeof req.query;
      } else if (part === 'params') {
        req.params = result as typeof req.params;
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));

        res.status(422).json({
          success: false,
          message: 'Validation failed',
          errors,
        });
        return;
      }

      next(error);
    }
  };
}

/**
 * Validate multiple parts of the request at once
 */
export function validateMultiple(schemas: Partial<Record<RequestPart, ZodSchema>>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const allErrors: Array<{ part: string; field: string; message: string }> = [];

    for (const [part, schema] of Object.entries(schemas) as [RequestPart, ZodSchema][]) {
      try {
        const result = schema.parse(req[part]);

        if (part === 'body') req.body = result;
        else if (part === 'query') req.query = result as typeof req.query;
        else if (part === 'params') req.params = result as typeof req.params;
      } catch (error) {
        if (error instanceof ZodError) {
          allErrors.push(
            ...error.errors.map((e) => ({
              part,
              field: e.path.join('.'),
              message: e.message,
            }))
          );
        }
      }
    }

    if (allErrors.length > 0) {
      res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: allErrors,
      });
      return;
    }

    next();
  };
}

export default validate;
