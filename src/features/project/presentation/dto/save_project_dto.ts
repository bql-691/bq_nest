import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, MinLength, ValidateNested } from 'class-validator';
import { DocumentDto } from './document_dto.js';

export class SaveProjectDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsNumber()
  updatedAt?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => DocumentDto)
  document?: DocumentDto;
}
