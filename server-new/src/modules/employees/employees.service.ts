import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEmployeeDTO } from './dto/employees-create.dto';
import { UpdateEmployeeDTO } from './dto/employees-update.dto';

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  private async nextSortOrder(departmentId: number) {
    const { _max } = await this.prisma.employees.aggregate({
      where: { departmentId },
      _max: { sortOrder: true },
    });
    return (_max.sortOrder ?? 0) + 1;
  }

  async getAll() {
    return await this.prisma.employees.findMany({
      orderBy: [{ sortOrder: 'asc' }, { fullName: 'asc' }],
    });
  }

  async getById(id: number) {
    const employee = await this.prisma.employees.findUnique({ where: { id } });
    if (!employee) throw new NotFoundException('Сотрудник не найден');
    return employee;
  }

  async getByDepartment(departmentId: number) {
    return await this.prisma.employees.findMany({
      where: { departmentId },
      orderBy: [{ sortOrder: 'asc' }, { fullName: 'asc' }],
    });
  }

  async create(data: CreateEmployeeDTO) {
    const department = await this.prisma.departments.findUnique({
      where: { id: data.departmentId },
    });
    if (!department) throw new NotFoundException('Отдел не найден');
    return await this.prisma.employees.create({
      data: {
        ...data,
        sortOrder: await this.nextSortOrder(data.departmentId),
      },
    });
  }

  async update(id: number, data: UpdateEmployeeDTO) {
    const employee = await this.prisma.employees.findFirst({
      where: { id },
    });
    if (!employee) {
      throw new NotFoundException('Сотрудник не найден');
    }
    const movedToAnotherDepartment =
      data.departmentId !== undefined &&
      data.departmentId !== employee.departmentId;
    const sortOrder = movedToAnotherDepartment
      ? await this.nextSortOrder(data.departmentId!)
      : undefined;
    return await this.prisma.employees.update({
      where: { id },
      data: {
        ...(data.fullName !== undefined && { fullName: data.fullName }),
        ...(data.position !== undefined && { position: data.position }),
        ...(data.cabinet !== undefined && { cabinet: data.cabinet }),
        ...(data.internalPhone !== undefined && {
          internalPhone: data.internalPhone,
        }),
        ...(data.cityPhone !== undefined && { cityPhone: data.cityPhone }),
        ...(data.mobilePhone !== undefined && {
          mobilePhone: data.mobilePhone,
        }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.departmentId !== undefined && {
          departmentId: data.departmentId,
        }),
        ...(sortOrder !== undefined && { sortOrder }),
      },
    });
  }

  async reorder(ids: number[], movedId: number) {
    if (!ids.includes(movedId)) {
      throw new BadRequestException(
        'Перенесённый сотрудник отсутствует в списке',
      );
    }
    const items = await this.prisma.employees.findMany({
      where: { id: { in: ids } },
      select: { departmentId: true },
    });
    if (items.length !== ids.length) {
      throw new NotFoundException('Часть сотрудников не найдена');
    }
    const departmentId = items[0].departmentId;
    if (
      departmentId === null ||
      items.some((e) => e.departmentId !== departmentId)
    ) {
      throw new BadRequestException(
        'Переставлять можно только сотрудников одного отдела',
      );
    }
    const total = await this.prisma.employees.count({
      where: { departmentId },
    });
    if (total !== ids.length) {
      throw new ConflictException('Состав отдела изменился, обновите страницу');
    }
    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.employees.update({
          where: { id },
          data: { sortOrder: index + 1 },
        }),
      ),
    );
    return this.getByDepartment(departmentId);
  }

  async delete(id: number) {
    const employee = await this.prisma.employees.findUnique({
      where: { id },
    });
    if (!employee) {
      throw new NotFoundException('Сотрудник не найден');
    }
    return await this.prisma.employees.delete({
      where: { id },
    });
  }
}
