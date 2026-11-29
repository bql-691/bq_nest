import { Equals, IsNumber, IsString, MinLength } from 'class-validator';

export class LineShapeDto {
  @Equals('project/LineShape')
  type = 'project/LineShape' as const;

  @IsString()
  @MinLength(1)
  id!: string;

  @IsNumber()
  x1!: number;

  @IsNumber()
  y1!: number;

  @IsNumber()
  x2!: number;

  @IsNumber()
  y2!: number;
}
