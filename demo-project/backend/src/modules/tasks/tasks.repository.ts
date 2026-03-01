import { Prisma } from '@prisma/client';
import { prisma } from '../../shared/database/prisma';
import { CreateTaskInput, UpdateTaskInput, TaskQuery } from './tasks.validation';
import { config } from '../../config';

export class TasksRepository {
  async findAll(query: TaskQuery) {
    const page = query.page || config.pagination.defaultPage;
    const limit = query.limit || config.pagination.defaultLimit;
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.priority) where.priority = query.priority;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      data: tasks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    return prisma.task.findUnique({ where: { id } });
  }

  async create(data: CreateTaskInput) {
    return prisma.task.create({ data });
  }

  async update(id: string, data: UpdateTaskInput) {
    return prisma.task.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.task.delete({ where: { id } });
  }
}
