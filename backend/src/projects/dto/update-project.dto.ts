import { IsOptional, IsString, IsArray } from 'class-validator';
export class UpdateProjectDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsArray() members?: string[];
}
