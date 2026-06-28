import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';
export class CreateProjectDto {
  @IsString() @IsNotEmpty() name: string;
  @IsOptional() @IsString() description?: string;
}
