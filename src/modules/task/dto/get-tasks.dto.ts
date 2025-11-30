import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';

export class GetTasksDto {
    @IsOptional()
    @IsNumber({}, { message: 'page must be a number.' })
    @Type(() => Number)
    page?: number;

    @IsOptional()
    @IsNumber({}, { message: 'limit must be a number.' })
    @Type(() => Number)
    limit?: number;

    @IsOptional()
    @Type(() => String)
    filters?: string;

    @IsOptional()
    @Type(() => String)
    orderBy?: string;
}
export interface GetTasksFilter {
    search?: string;
    status?: string;
}