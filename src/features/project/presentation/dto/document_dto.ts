import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { LineShapeDto } from './line_shape_dto.js';
import { RectShapeDto } from './rect_shape_dto.js';

const shapeTypes = [
  { name: 'project/LineShape', value: LineShapeDto },
  { name: 'project/RectShape', value: RectShapeDto },
];

export class DocumentDto {
  @IsOptional()
  @IsString()
  type?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LineShapeDto, {
    keepDiscriminatorProperty: true,
    discriminator: {
      property: 'type',
      subTypes: shapeTypes,
    },
  })
  shapes: Array<LineShapeDto | RectShapeDto> = [];
}
