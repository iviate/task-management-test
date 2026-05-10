import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { TaskStatus } from "@prisma/client";
import { Transform, type TransformFnParams } from "class-transformer";
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateTaskDto {
    @ApiProperty({
        description: "The title of the task",
        example: "Fix the bug in the login page",
        maxLength: 255,
    })
    @Transform(({ value }: TransformFnParams): string => (typeof value === "string" ? value.trim() : value))
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    title!: string;

    @ApiPropertyOptional({
        description: 'description',
        example: "This is a description of the task",
    })
    @Transform(({ value }: TransformFnParams): string => (typeof value === "string" ? value.trim() : value))
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({
        enum: TaskStatus,
        example: TaskStatus.TODO,
    })
    @IsOptional()
    @IsEnum(TaskStatus, {
        message: 'status must be TODO, IN_PROGRESS, or DONE',
    })
    status?: TaskStatus;
}
