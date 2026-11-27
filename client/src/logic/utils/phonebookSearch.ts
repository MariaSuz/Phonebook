import type { Employee } from '@/logic/types/forms/EmployeeFormModel';
import type { Department } from '@/logic/types/forms/DepartmentFormModel';

export const normalizeSearch = (value: string) => value.trim().toLowerCase();

export const matchesDepartment = (department: Department, term: string) =>
  !!term && department.name.toLowerCase().includes(term);

export const shouldFilterDepartmentEmployees = (department: Department, term: string) =>
  term.length > 0 && !matchesDepartment(department, term);

export const matchesEmployee = (employee: Employee, term: string) => {
  const fields = [
    employee.cabinet,
    employee.fullName,
    employee.position,
    employee.email,
    employee.cityPhone,
    employee.mobilePhone,
    employee.internalPhone,
  ];

  return fields.some(field => String(field ?? '').toLowerCase().includes(term));
};
