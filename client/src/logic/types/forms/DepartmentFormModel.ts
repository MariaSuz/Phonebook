export interface DepartmentCreateModel {
  name: string;
  parentId: number | null;
}

export interface Department extends DepartmentCreateModel {
  id: number;
  // Проставляет сервер, вручную не редактируется
  sortOrder: number;
}

export type DepartmentUpdateModel = DepartmentCreateModel;