import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PrismaService } from '../prisma/prisma.service';
import { QueryTaskDto } from './dto/query-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a new task with the provided data
  create(createTaskDto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: createTaskDto.title,
        description: createTaskDto.description || null,
        status: createTaskDto.status ?? 'TODO',
      },
    });
  }

  // Find all tasks, optionally filtering by status and excluding soft-deleted tasks
  async findAll(query: QueryTaskDto) {
    return this.prisma.task.findMany({
      where: {
        deletedAt: null,
        status: query.status,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: number) {
    return this.findTaskById(id);
  }

  // Update a task by its ID with the provided data, ensuring that the task exists and is not soft-deleted
  async update(id: number, updateTaskDto: UpdateTaskDto) {
    await this.findTaskById(id);

    // We update the task with the new data provided in the updateTaskDto.
    // The title and status are required fields, while the description is optional and can be set to null if not provided.
    return this.prisma.task.update({
      where: { id },
      data: {
        title: updateTaskDto.title,
        description: updateTaskDto.description || null,
        status: updateTaskDto.status,
      },
    });
  }

  // Soft delete a task by setting the deletedAt timestamp
  async remove(id: number) {
    await this.findTaskById(id);

    // Instead of deleting the record, we set the deletedAt field to the current date and time,
    // effectively marking it as deleted without removing it from the database
    return this.prisma.task.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  //
  // PRIVATE METHODS
  //

  // Helper method to find a task by ID and ensure it exists and is not deleted
  private async findTaskById(id: number) {
    // We attempt to find the task with the given ID, ensuring that it has not been soft-deleted (deletedAt is null)
    const task = await this.prisma.task.findFirst({
      where: { id, deletedAt: null },
    });

    // If the task is not found or has been soft-deleted, we throw an error to indicate that the requested resource does not exist
    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }
}
