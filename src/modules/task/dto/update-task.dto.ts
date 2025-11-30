import { Type } from 'class-transformer';
import { IsEnum } from 'class-validator';
import { TaskStatus } from 'src/common/enums/task.enum';

export class UpdateTaskDto {
    @IsEnum(TaskStatus, { message: 'status must be a ToDo, InProgress, Done' })
    @Type(() => String)
    status: TaskStatus;
}