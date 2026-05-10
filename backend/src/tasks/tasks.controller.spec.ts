import { Test, TestingModule } from '@nestjs/testing';
import { TaskStatus } from '@prisma/client';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

const tasksServiceMock = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('TasksController', () => {
  let controller: TasksController;

  const task = {
    id: 1,
    title: 'Write tests',
    description: 'Cover task controller behavior',
    status: TaskStatus.TODO,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: tasksServiceMock,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('creates a task', async () => {
    const dto = {
      title: 'Write tests',
      description: 'Cover task controller behavior',
      status: TaskStatus.TODO,
    };

    tasksServiceMock.create.mockResolvedValue(task);

    await expect(controller.create(dto)).resolves.toEqual(task);

    expect(tasksServiceMock.create).toHaveBeenCalledWith(dto);
  });

  it('finds all tasks with query filters', async () => {
    const query = { status: TaskStatus.TODO };
    tasksServiceMock.findAll.mockResolvedValue([task]);

    await expect(controller.findAll(query)).resolves.toEqual([task]);

    expect(tasksServiceMock.findAll).toHaveBeenCalledWith(query);
  });

  it('finds one task by id', async () => {
    tasksServiceMock.findOne.mockResolvedValue(task);

    await expect(controller.findOne(1)).resolves.toEqual(task);

    expect(tasksServiceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('updates a task with a complete PUT payload', async () => {
    const dto = {
      title: 'Updated task',
      description: 'Updated description',
      status: TaskStatus.IN_PROGRESS,
    };

    const updatedTask = { ...task, ...dto };
    tasksServiceMock.update.mockResolvedValue(updatedTask);

    await expect(controller.update(1, dto)).resolves.toEqual(updatedTask);

    expect(tasksServiceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('removes a task', async () => {
    const deletedTask = { ...task, deletedAt: new Date() };
    tasksServiceMock.remove.mockResolvedValue(deletedTask);

    await expect(controller.remove(1)).resolves.toEqual(deletedTask);

    expect(tasksServiceMock.remove).toHaveBeenCalledWith(1);
  });
});
