import { ArrayMinSize, ArrayUnique, IsArray, IsInt } from 'class-validator';

// Список id в том порядке, в котором их расставил администратор
export class ReorderDTO {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  ids: number[];

  @IsInt()
  movedId: number;
}
