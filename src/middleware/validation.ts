import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, { 
      abortEarly: false,
      stripUnknown: false 
    });
    
    if (error) {
      res.status(400).json({ 
        error: 'Dados inválidos', 
        details: error.details.map(detail => detail.message) 
      });
      return;
    }
    
    next();
  };
};

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.query);
    
    if (error) {
      res.status(400).json({ 
        error: 'Parâmetros de consulta inválidos', 
        details: error.details.map(detail => detail.message) 
      });
      return;
    }
    
    next();
  };
};

export const validateParams = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.params);
    
    if (error) {
      res.status(400).json({ 
        error: 'Parâmetros inválidos', 
        details: error.details.map(detail => detail.message) 
      });
      return;
    }
    
    next();
  };
};

// Alias para compatibilidade
export const validateRequest = validate;