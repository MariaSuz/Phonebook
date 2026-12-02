import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ViewUserDTO } from './dto/user-view.dto';
import { UserViewMapper } from '../../mappers/user.mapper';
import { UpdateUserDTO } from './dto/users-update.dto';
import { CreateUserDTO } from './dto/user-create.dto';
import { ChangePasswordDTO } from './dto/change-password.dto';
import { HashService } from '../../common/utils/hash.service';
import { Prisma } from '@prisma/client';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import sharp from 'sharp';

const ROLE_ADMIN = 1;
@Injectable()
export class UsersService {
  private readonly mapper = new UserViewMapper();

  constructor(
    private readonly prisma: PrismaService,
    private readonly hashService: HashService,
  ) {}

  private async prepareAvatar(
    file: Express.Multer.File,
  ): Promise<Uint8Array<ArrayBuffer>> {
    if (!file.buffer?.length) {
      throw new BadRequestException('Выберите фото');
    }
    if (file.buffer.length > 5 * 1024 * 1024) {
      throw new BadRequestException('Размер фото не должен превышать 5 МБ');
    }
    try {
      const image = sharp(file.buffer, {
        limitInputPixels: 16_000_000,
      });

      const metadata = await image.metadata();
      if (!['jpeg', 'png'].includes(metadata.format ?? '')) {
        throw new BadRequestException('Разрешены только JPG, PNG');
      }
      if ((metadata.pages ?? 1) > 1) {
        throw new BadRequestException(
          'Анимированные изображения не поддерживаются',
        );
      }
      const avatar = await image
        .rotate()
        .resize(256, 256, {
          fit: 'cover',
          position: 'centre',
        })
        .webp({ quality: 80 })
        .toBuffer();
      return new Uint8Array(avatar);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        'Не удалось обработать изображение. Выберите другое фото',
      );
    }
  }

  async getAll(): Promise<ViewUserDTO[]> {
    const data = await this.prisma.users.findMany({});
    return this.mapper.mapMany(data);
  }

  async getById(id: number): Promise<ViewUserDTO> {
    const user = await this.prisma.users.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Пользователь не найден');
    return this.mapper.mapOne(user);
  }

  async changePassword(id: number, data: ChangePasswordDTO): Promise<void> {
    const user = await this.prisma.users.findUnique({
      where: { id },
      select: { password: true },
    });
    if (!user) throw new NotFoundException('Пользователь не найден');

    const matches = await this.hashService.compare(
      data.currentPassword,
      user.password,
    );
    if (!matches) {
      throw new BadRequestException('Текущий пароль неверен');
    }

    const password = await this.hashService.hash(data.newPassword);
    const { count } = await this.prisma.users.updateMany({
      where: { id, password: user.password },
      data: { password },
    });
    if (!count) {
      throw new ConflictException(
        'Пароль уже был изменён. Введите текущий пароль и повторите попытку.',
      );
    }
  }

  async update(
    id: number,
    data: UpdateUserDTO,
    currentUser: AuthUser,
  ): Promise<ViewUserDTO> {
    if (data.roleId !== undefined) {
      if (currentUser.roleId !== ROLE_ADMIN) {
        throw new ForbiddenException('Менять роль может только администратор');
      }
      if (currentUser.userId === id && data.roleId !== currentUser.roleId) {
        throw new ForbiddenException('Нельзя изменить собственную роль');
      }
    }
    const user = await this.prisma.users.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Пользователь не найден');
    if (data.userName !== undefined) {
      const exists = await this.prisma.users.findFirst({
        where: { userName: data.userName, id: { not: id } },
      });
      if (exists)
        throw new ConflictException(
          `Пользователь с именем "${data.userName}" уже существует`,
        );
    }

    const updateData: Prisma.usersUpdateInput = {};
    if (data.userName !== undefined) updateData.userName = data.userName;
    if (data.password !== undefined) {
      updateData.password = await this.hashService.hash(data.password);
    }
    if (data.roleId !== undefined) {
      updateData.roles = { connect: { id: data.roleId } };
    }
    if (data.file) {
      updateData.avatar = await this.prepareAvatar(data.file);
    } else if (data.removeAvatar) {
      updateData.avatar = null;
    }
    const updatedUser = await this.prisma.users.update({
      where: { id },
      data: updateData,
    });

    return this.mapper.mapOne(updatedUser);
  }

  async create(data: CreateUserDTO): Promise<ViewUserDTO> {
    const exists = await this.prisma.users.findUnique({
      where: { userName: data.userName },
    });
    if (exists)
      throw new ConflictException(
        `Пользователь с именем "${data.userName}" уже существует`,
      );
    const avatar = data.file ? await this.prepareAvatar(data.file) : null;
    const hashed = await this.hashService.hash(data.password);
    const user = await this.prisma.users.create({
      data: {
        userName: data.userName,
        password: hashed,
        roleId: data.roleId ?? 2,
        avatar,
      },
    });

    return this.mapper.mapOne(user);
  }

  async delete(id: number): Promise<ViewUserDTO> {
    const user = await this.prisma.users.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    const deletedUser = await this.prisma.users.delete({ where: { id } });
    return this.mapper.mapOne(deletedUser);
  }
}
