import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from './tasks.service';

const prismaMock = {
  task: {
    create: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
  },
};

describe('TasksService', () => {
  let service: TasksService;

  const task = {
    id: 1,
    title: 'Write tests',
    description: 'Cover task service behavior',
    status: TaskStatus.TODO,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a task with default TODO status and null description', async () => {
    prismaMock.task.create.mockResolvedValue(task);

    await expect(service.create({ title: 'Write tests' })).resolves.toEqual(task);

    expect(prismaMock.task.create).toHaveBeenCalledWith({
      data: {
        title: 'Write tests',
        description: null,
        status: TaskStatus.TODO,
      },
    });
  });

  it('creates a task with provided description and status', async () => {
    const doneTask = { ...task, status: TaskStatus.DONE };
    prismaMock.task.create.mockResolvedValue(doneTask);

    await service.create({
      title: 'Ship app',
      description: 'Final check',
      status: TaskStatus.DONE,
    });

    expect(prismaMock.task.create).toHaveBeenCalledWith({
      data: {
        title: 'Ship app',
        description: 'Final check',
        status: TaskStatus.DONE,
      },
    });
  });

  it('finds all non-deleted tasks ordered by newest first', async () => {
    prismaMock.task.findMany.mockResolvedValue([task]);

    await expect(service.findAll({})).resolves.toEqual([task]);

    expect(prismaMock.task.findMany).toHaveBeenCalledWith({
      where: {
        deletedAt: null,
        status: undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('finds tasks filtered by status', async () => {
    prismaMock.task.findMany.mockResolvedValue([task]);

    await service.findAll({ status: TaskStatus.TODO });

    expect(prismaMock.task.findMany).toHaveBeenCalledWith({
      where: {
        deletedAt: null,
        status: TaskStatus.TODO,
      },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('finds one task by id when it exists and is not deleted', async () => {
    prismaMock.task.findFirst.mockResolvedValue(task);

    await expect(service.findOne(1)).resolves.toEqual(task);

    expect(prismaMock.task.findFirst).toHaveBeenCalledWith({
      where: { id: 1, deletedAt: null },
    });
  });

  it('throws NotFoundException when finding a missing task', async () => {
    prismaMock.task.findFirst.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('updates a task with complete PUT payload', async () => {
    const updatedTask = {
      ...task,
      title: 'Updated title',
      description: 'Updated description',
      status: TaskStatus.IN_PROGRESS,
    };

    prismaMock.task.findFirst.mockResolvedValue(task);
    prismaMock.task.update.mockResolvedValue(updatedTask);

    await expect(
      service.update(1, {
        title: 'Updated title',
        description: 'Updated description',
        status: TaskStatus.IN_PROGRESS,
      }),
    ).resolves.toEqual(updatedTask);

    expect(prismaMock.task.findFirst).toHaveBeenCalledWith({
      where: { id: 1, deletedAt: null },
    });
    expect(prismaMock.task.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        title: 'Updated title',
        description: 'Updated description',
        status: TaskStatus.IN_PROGRESS,
      },
    });
  });

  it('converts missing update description to null', async () => {
    prismaMock.task.findFirst.mockResolvedValue(task);
    prismaMock.task.update.mockResolvedValue({ ...task, description: null });

    await service.update(1, {
      title: 'Updated title',
      status: TaskStatus.DONE,
    });

    expect(prismaMock.task.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        title: 'Updated title',
        description: null,
        status: TaskStatus.DONE,
      },
    });
  });

  it('does not update a missing task', async () => {
    prismaMock.task.findFirst.mockResolvedValue(null);

    await expect(
      service.update(999, {
        title: 'Missing',
        status: TaskStatus.DONE,
      }),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.task.update).not.toHaveBeenCalled();
  });

  it('soft deletes a task by setting deletedAt', async () => {
    const deletedTask = { ...task, deletedAt: new Date() };
    const expectedDeletedAt = expect.any(Date) as Date;

    prismaMock.task.findFirst.mockResolvedValue(task);
    prismaMock.task.update.mockResolvedValue(deletedTask);

    await expect(service.remove(1)).resolves.toEqual(deletedTask);

    expect(prismaMock.task.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { deletedAt: expectedDeletedAt },
    });
  });

  it('does not delete a missing task', async () => {
    prismaMock.task.findFirst.mockResolvedValue(null);

    await expect(service.remove(999)).rejects.toThrow(NotFoundException);

    expect(prismaMock.task.update).not.toHaveBeenCalled();
  });
});
