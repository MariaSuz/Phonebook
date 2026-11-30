import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export class UpdateUserDTO {
  @IsOptional()
  @IsString()
  userName?: string;

  @ValidateIf((_, password) => password !== undefined)
  @IsString()
  @IsNotEmpty()
  password?: string;

  @IsOptional()
  @IsInt()
  roleId?: number;
}
