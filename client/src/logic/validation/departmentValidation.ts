import { useDepartmentStore } from '@/store/departmentsStore';
import {
  helpers,
  required,
  minLength,
} from '@vuelidate/validators';
import type { Ref } from 'vue';

const uniqueName = (currentId?: number) => (value: string) => {
  if (!value) return true;
  const store = useDepartmentStore();
  return !store.list.some((dep) => dep.id !== currentId && dep.name === value);
};

export const departmentRules = (currentId?: number, isChild?: Ref<boolean>) => ({
  name: {
    required: helpers.withMessage('Укажите наименование отдела', required),
    minLength: helpers.withMessage(
      'Наименование отдела должно содержать минимум 2 символа',
      minLength(2),
    ),
    unique: helpers.withMessage(
      'Отдел с таким наименованием уже существует',
      uniqueName(currentId),
    ),
  },
  parentId: {
    requiredIfChild: helpers.withMessage(
      'Выберите отдел',
      (value: number | null) => !isChild?.value || !!value,
    ),
  },
});
