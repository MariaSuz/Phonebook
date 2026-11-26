export interface EmployeeCreateModel {
  departmentId: number;
  cabinet: string;
  position: string;
  fullName: string;
  internalPhone: string;
  cityPhone: string;
  mobilePhone: string;
  email: string;
}

export interface Employee extends EmployeeCreateModel {
  id: number;
  // Проставляет сервер, вручную не редактируется
  sortOrder: number;
}

export type EmployeeUpdateModel = EmployeeCreateModel;