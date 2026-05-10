import { ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus } from "@prisma/client";
import { IsEnum, IsOptional } from "class-validator";

export class QueryTaskDto {
    @ApiPropertyOptional({ description: 'Filter tasks by status' })
    @IsOptional()
    @IsEnum(TaskStatus)
    status?: TaskStatus
}