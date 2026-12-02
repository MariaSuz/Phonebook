export interface UserCreateModel {
  userName: string;
  roleId: number;
  password: string;
  avatar?: File;
}

export interface User {
  id: number;
  userName: string;
  roleId: number;
  avatar?: string | null;
}

export interface UserUpdateModel {
  userName: string;
  roleId: number;
  password?: string;
  avatar?: File;
}
