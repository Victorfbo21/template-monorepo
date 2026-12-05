import {
  CreateUserSchema,
  IdParamSchema,
  ListUsersQuerySchema,
  UpdateUserSchema,
} from '@repo/contracts';
import type { Request, Response } from 'express';
import type { UsersService } from './users.service.js';

// O Express 5 encaminha rejeições ao tratador de erros, inclusive as falhas do Zod.
export function createUsersController(service: UsersService) {
  return {
    async list(req: Request, res: Response) {
      res.json(await service.list(ListUsersQuerySchema.parse(req.query)));
    },

    async findById(req: Request, res: Response) {
      const { id } = IdParamSchema.parse(req.params);
      res.json(await service.findById(id));
    },

    async create(req: Request, res: Response) {
      res.status(201).json(await service.create(CreateUserSchema.parse(req.body ?? {})));
    },

    async update(req: Request, res: Response) {
      const { id } = IdParamSchema.parse(req.params);
      res.json(await service.update(id, UpdateUserSchema.parse(req.body ?? {})));
    },

    async delete(req: Request, res: Response) {
      const { id } = IdParamSchema.parse(req.params);
      await service.delete(id);
      res.status(204).end();
    },
  };
}
