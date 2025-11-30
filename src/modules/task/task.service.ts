import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TaskStatus } from 'src/common/enums/task.enum';
import { DataList } from 'src/common/interfaces/http-response.interface';
import { Tasks, TasksDocument } from 'src/common/schemas/task.schema';
import { parseFilters, parseOrderBy } from 'src/common/utils/parse-query';
import { GetTasksDto, GetTasksFilter } from 'src/modules/task/dto/get-tasks.dto';
import { UpdateTaskDto } from 'src/modules/task/dto/update-task.dto';
import { Task } from 'src/modules/task/entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';

@Injectable()
export class TaskService {

  constructor(@InjectModel(Tasks.name)
  public tasksModel: Model<TasksDocument>,) { }

  async createTask(createTaskDto: CreateTaskDto) {

    const taskExist = await this.tasksModel.findOne({ title: createTaskDto.title, status: { $ne: TaskStatus.DELETED } });
    if (taskExist) {
      throw new ConflictException('Task already exists');
    }

    const task = new this.tasksModel();
    task.title = createTaskDto.title;
    task.description = createTaskDto.description;
    task.status = createTaskDto.status;

    await task.save();
  }

  async getTasks(query: GetTasksDto) {
    const { filters, orderBy } = query;
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;

    const filterQuery = parseFilters(filters) as GetTasksFilter;

    const skip = (page - 1) * limit;
    const sort = parseOrderBy(orderBy);

    const filter: Record<string, unknown> = {};

    if (filterQuery.search) {
      filter['$or'] = [
        { title: { $regex: filterQuery.search, $options: 'i' } },
        { description: { $regex: filterQuery.search, $options: 'i' } }
      ]
    }
    if (filterQuery.status) {
      filter.status = filterQuery.status;
    } else { // filter all status
      filter.status = { $ne: TaskStatus.DELETED };
    }

    const tasks = await this.tasksModel.find(filter)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .exec();

    const total = await this.tasksModel.countDocuments(filter);
    const data: DataList<Task> = {
      items: tasks as Task[],
      meta: {
        page,
        limit,
        itemCount: tasks.length,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      }
    }

    return data;
  }

  async getTask(id: string) {
    return await this.findById(id) as Task;
  }

  async updateTask(id: string, updateTaskDto: UpdateTaskDto) {

    const taskUpdate = await this.findById(id);
    if (!taskUpdate) {
      throw new NotFoundException('Task not found');
    }
    await this.tasksModel.findByIdAndUpdate(id, updateTaskDto);
  }

  async removeTask(id: string) {
    const taskRemove = await this.findById(id);
    if (!taskRemove) {
      throw new NotFoundException('Task not found');
    }
    await this.tasksModel.findByIdAndUpdate(id, { status: TaskStatus.DELETED });
  }

  async findById(id: string) {
    const taskId = new Types.ObjectId(id);
    return await this.tasksModel.findOne({ _id: taskId, status: { $ne: TaskStatus.DELETED } });
  }

}
