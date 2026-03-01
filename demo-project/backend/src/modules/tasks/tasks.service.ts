import { AppError } from '../../shared/errors/AppError';
import { TasksRepository } from './tasks.repository';
import { CreateTaskInput, UpdateTaskInput, TaskQuery } from './tasks.validation';

export class TasksService {
  constructor(private readonly repository = new TasksRepository()) {}

  async getAllTasks(query: TaskQuery) {
    return this.repository.findAll(query);
  }

  async getTaskById(id: string) {
    const task = await this.repository.findById(id);
    if (!task) {
      throw AppError.notFound(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async createTask(data: CreateTaskInput) {
    return this.repository.create(data);
  }

  async updateTask(id: string, data: UpdateTaskInput) {
    await this.getTaskById(id);
    return this.repository.update(id, data);
  }

  async deleteTask(id: string) {
    await this.getTaskById(id);
    await this.repository.delete(id);
  }
}
