import type { Department } from '@/logic/types/forms/DepartmentFormModel';

export interface DepartmentGroup {
  id: number;
  parent: Department;
  children: Department[];
}

export function buildGroups(departments: readonly Department[]): DepartmentGroup[] {
  const visibleIds = new Set(departments.map(department => department.id));
  const groupsById = new Map<number, DepartmentGroup>();

  for (const department of departments) {
    if (department.parentId && visibleIds.has(department.parentId)) continue;

    groupsById.set(department.id, {
      id: department.id,
      parent: department,
      children: [],
    });
  }

  for (const department of departments) {
    if (!department.parentId) continue;
    groupsById.get(department.parentId)?.children.push(department);
  }

  return [...groupsById.values()];
}
