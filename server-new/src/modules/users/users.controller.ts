import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { ViewUserDTO } from './dto/user-view.dto';
import { CreateUserDTO } from './dto/user-create.dto';
import { UpdateUserDTO } from './dto/users-update.dto';
import { ChangePasswordDTO } from './dto/change-password.dto';
import { JwtAuthGuard } from '../../guards/auth.guard';
import { AdminGuard, SelfOrAdminGuard } from '../../guards/roles.guard';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  get(): Promise<ViewUserDTO[]> {
    return this.usersService.getAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  getUserById(@Param('id', ParseIntPipe) id: number): Promise<ViewUserDTO> {
    return this.usersService.getById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @UseInterceptors(
    FileInterceptor('avatar', {
      limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 4,
        parts: 5,
      },
    }),
  )
  create(
    @Body() data: CreateUserDTO,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ViewUserDTO> {
    data.file = file;
    return this.usersService.create(data);
  }

  @Patch('me/password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(
    @Body() data: ChangePasswordDTO,
    @Req() req: { user: AuthUser },
  ): Promise<void> {
    return this.usersService.changePassword(req.user.userId, data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, SelfOrAdminGuard)
  @UseInterceptors(
    FileInterceptor('avatar', {
      limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 4,
        parts: 5,
      },
    }),
  )
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateUserDTO,
    @Req() req: { user: AuthUser },
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<ViewUserDTO> {
    data.file = file;
    return this.usersService.update(id, data, req.user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  delete(@Param('id', ParseIntPipe) id: number): Promise<ViewUserDTO> {
    return this.usersService.delete(id);
  }
}
