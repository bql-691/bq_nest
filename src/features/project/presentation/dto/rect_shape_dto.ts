import { Equals, IsNumber, IsString, MinLength } from 'class-validator';

export class RectShapeDto {
  @Equals('project/RectShape')
  type = 'project/RectShape' as const;

  @IsString()
  @MinLength(1)
  id!: string;

  @IsNumber()
  x!: number;

  @IsNumber()
  y!: number;

  @IsNumber()
  width!: number;

  @IsNumber()
  height!: number;
}
