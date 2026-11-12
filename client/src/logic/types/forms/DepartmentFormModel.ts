export interface DepartmentCreateModel {
  name: string;
  sortOrder: number;
  parentId: number | null;
}

export interface Department extends DepartmentCreateModel {
  id: number;
}

export type DepartmentUpdateModel = DepartmentCreateModel;