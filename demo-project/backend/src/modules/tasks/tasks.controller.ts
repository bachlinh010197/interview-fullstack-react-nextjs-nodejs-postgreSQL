import { Request, Response, NextFunction } from 'express';
import { TasksService } from './tasks.service';
import { TaskQuery } from './tasks.validation';

export class TasksController {
  constructor(private readonly service = new TasksService()) {}

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.getAllTasks(req.query as unknown as TaskQuery);
      res.json({ status: 'success', ...result });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await this.service.getTaskById(req.params.id);
      res.json({ status: 'success', data: task });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await this.service.createTask(req.body);
      res.status(201).json({ status: 'success', data: task });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await this.service.updateTask(req.params.id, req.body);
      res.json({ status: 'success', data: task });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.deleteTask(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
