import { Type } from "class-transformer";
import { IsEnum, IsOptional } from "class-validator";
import { TaskStatus } from "src/common/enums/task.enum";

export class CreateTaskDto {
    @Type(() => String)
    title: string;

    @IsOptional()
    @Type(() => String)
    description: string;

    @IsEnum(TaskStatus, { message: 'status must be a ToDo, InProgress, Done' })
    @Type(() => String)
    status: TaskStatus;
}
