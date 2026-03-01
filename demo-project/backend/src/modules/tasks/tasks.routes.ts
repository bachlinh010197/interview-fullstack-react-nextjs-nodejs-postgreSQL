import { Router } from 'express';
import { TasksController } from './tasks.controller';
import { validate } from '../../shared/middleware/validate';
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
  taskParamsSchema,
} from './tasks.validation';

const router = Router();
const controller = new TasksController();

router.get('/', validate({ query: taskQuerySchema }), controller.getAll);
router.get('/:id', validate({ params: taskParamsSchema }), controller.getById);
router.post('/', validate({ body: createTaskSchema }), controller.create);
router.patch('/:id', validate({ params: taskParamsSchema, body: updateTaskSchema }), controller.update);
router.delete('/:id', validate({ params: taskParamsSchema }), controller.delete);

export default router;
