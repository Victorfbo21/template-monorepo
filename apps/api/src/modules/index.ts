import type { ApiModule } from '../shared/module.js';
import { usersModule } from './users/users.module.js'; // example:users

export const modules: ApiModule[] = [
  usersModule, // example:users
];
