import { Router } from 'express';
import type { ApiModule } from '../../shared/module.js';
import { createUsersController } from './users.controller.js';
import { registerUsersDocs } from './users.openapi.js';
import { createUsersRepository } from './users.repository.js';
import { createUsersService } from './users.service.js';

export const usersModule: ApiModule = {
  path: '/users',

  createRouter({ db }) {
    const controller = createUsersController(createUsersService(createUsersRepository(db)));
    const router = Router();

    router.get('/', controller.list);
    router.post('/', controller.create);
    router.get('/:id', controller.findById);
    router.patch('/:id', controller.update);
    router.delete('/:id', controller.delete);

    return router;
  },

  registerDocs: registerUsersDocs,
};
