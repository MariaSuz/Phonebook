import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDTO {
  @IsString()
  @IsNotEmpty()
  userName: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsInt()
  roleId: number;

  @IsOptional()
  file?: Express.Multer.File;
}
