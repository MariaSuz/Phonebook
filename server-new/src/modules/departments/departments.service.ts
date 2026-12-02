import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDepartmentDTO } from './dto/departments-create.dto';
import { UpdateDepartmentDTO } from './dto/departments-update.dto';

@Injectable()
export class DepartmentsService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertParent(parentId: number, id?: number) {
    if (parentId === id) {
      throw new ConflictException('Отдел не может входить сам в себя');
    }
    const parent = await this.prisma.departments.findUnique({
      where: { id: parentId },
    });
    if (!parent) throw new NotFoundException('Родительский отдел не найден');
    if (parent.parentId !== null) {
      throw new ConflictException('Подотдел не может содержать подотделы');
    }
    if (id !== undefined) {
      const child = await this.prisma.departments.findFirst({
        where: { parentId: id },
      });
      if (child)
        throw new ConflictException(
          'Отдел с подотделами не может стать подотделом',
        );
    }
  }

  // Следующий номер среди соседей одного уровня: новый отдел встаёт в конец
  private async nextSortOrder(parentId: number | null) {
    const { _max } = await this.prisma.departments.aggregate({
      where: { parentId },
      //_max это из Prisma
      _max: { sortOrder: true },
    });
    return (_max.sortOrder ?? 0) + 1;
  }

  async getAll() {
    return await this.prisma.departments.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async getById(id: number) {
    const department = await this.prisma.departments.findUnique({
      where: { id },
    });
    if (!department) throw new NotFoundException('Отдел не найден');
    return department;
  }

  async create(data: CreateDepartmentDTO) {
    const exists = await this.prisma.departments.findUnique({
      where: { name: data.name },
    });
    if (exists)
      throw new ConflictException(
        `Отдел с наименованием "${data.name}" уже существует`,
      );
    const parentId = data.parentId ?? null;
    if (parentId !== null) await this.assertParent(parentId);
    return await this.prisma.departments.create({
      data: {
        name: data.name,
        sortOrder: await this.nextSortOrder(parentId),
        parentId,
      },
    });
  }

  async update(id: number, data: UpdateDepartmentDTO) {
    const department = await this.prisma.departments.findFirst({
      where: { id },
    });
    if (!department) {
      throw new NotFoundException('Отдел не найден');
    }
    if (data.name) {
      const exists = await this.prisma.departments.findFirst({
        where: { name: data.name, id: { not: id } },
      });
      if (exists)
        throw new ConflictException(
          `Отдел с наименованием "${data.name}" уже существует`,
        );
    }
    const parentId =
      data.parentId !== undefined ? data.parentId : department.parentId;
    if (parentId !== null) await this.assertParent(parentId, id);
    const parentChanged = parentId !== department.parentId;
    return await this.prisma.departments.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(parentChanged && { sortOrder: await this.nextSortOrder(parentId) }),
        ...(data.parentId !== undefined && { parentId: data.parentId }),
      },
    });
  }

  async reorder(ids: number[], movedId: number) {
    if (!ids.includes(movedId)) {
      throw new BadRequestException('Перенесённый отдел отсутствует в списке');
    }
    const items = await this.prisma.departments.findMany({
      where: { id: { in: ids } },
      select: { parentId: true },
    });
    if (items.length !== ids.length) {
      throw new NotFoundException('Часть отделов не найдена');
    }
    const parentId = items[0].parentId;
    if (items.some((d) => d.parentId !== parentId)) {
      throw new BadRequestException(
        'Переставлять можно только отделы одного уровня',
      );
    }
    // Присылать нужно всю группу целиком, иначе номера разъедутся
    const total = await this.prisma.departments.count({ where: { parentId } });
    if (total !== ids.length) {
      throw new ConflictException(
        'Список отделов изменился, обновите страницу',
      );
    }
    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.departments.update({
          where: { id },
          data: { sortOrder: index + 1 },
        }),
      ),
    );
    return this.getAll();
  }

  async delete(id: number) {
    const department = await this.prisma.departments.findUnique({
      where: { id },
      include: {
        employees: {
          select: { id: true },
          take: 1,
        },
        children: {
          select: { id: true },
          take: 1,
        },
      },
    });
    if (!department) {
      throw new NotFoundException('Отдел не найден');
    }
    if (department.children?.length > 0) {
      throw new ConflictException(
        'Невозможно удалить отдел: в нём есть подотделы',
      );
    }
    if (department.employees?.length > 0) {
      throw new ConflictException(
        'Невозможно удалить отдел: к нему привязаны сотрудники',
      );
    }
    return await this.prisma.departments.delete({
      where: { id },
    });
  }
}
