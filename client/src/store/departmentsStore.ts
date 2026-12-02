import { defineStore } from 'pinia';
import type {
  Department,
  DepartmentCreateModel,
  DepartmentUpdateModel,
} from '../logic/types/forms/DepartmentFormModel';
import { api } from '../api/api';
import { computed, ref } from 'vue';
import { useAlertStore } from './alertStore';
import { getErrorMessage, showError } from '@/logic/utils/errorUtils';

export const useDepartmentStore = defineStore('departments', () => {
  const departments = ref<Department[]>([]);
  const loading = ref(false);
  const loadError = ref<unknown>(null);
  const alertStore = useAlertStore();
  const reordering = ref(false);

  async function getDepartments() {
    loading.value = true;
    try {
      const response = await api.get('/departments');
      departments.value = response.data;
      // Сбрасываем только после успеха, чтобы при повторе экран ошибки не мигал
      loadError.value = null;
    } catch (error: any) {
      if (departments.value.length) alertStore.error(getErrorMessage(error));
      else loadError.value = error;
    } finally {
      loading.value = false;
    }
  }
  async function createDepartment(data: DepartmentCreateModel) {
    loading.value = true;
    try {
      const response = await api.post('/departments', data);
      const newDept = response.data;
      departments.value.push(newDept);
      return newDept;
    } catch (error: any) {
      showError(error);
    } finally {
      loading.value = false;
    }
  }

  async function updateDepartment(id: number, data: DepartmentUpdateModel) {
    loading.value = true;
    try {
      const response = await api.put(`/departments/${id}`, data);
      const updatedDept = response.data;
      const index = departments.value.findIndex((d) => d.id === id);
      if (index !== -1) {
        departments.value[index] = updatedDept;
      }
      return updatedDept;
    } catch (error: any) {
      showError(error);
    } finally {
      loading.value = false;
    }
  }

  async function deleteDepartment(id: number) {
    loading.value = true;
    try {
      await api.delete(`/departments/${id}`);
      departments.value = departments.value.filter((d) => d.id !== id);
    } catch (error: any) {
      showError(error);
    } finally {
      loading.value = false;
    }
  }

  const list = computed(() => departments.value);

  const orderedList = computed(() => {
    const sorted = [...departments.value].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
    );

    // Каждый подотдел ставим сразу после его родителя
    const parents = sorted.filter((d) => !d.parentId);
    return parents.flatMap((parent) => [
      parent,
      ...sorted.filter((d) => d.parentId === parent.id),
    ]);
  });

  const parentList = computed(() =>
    orderedList.value.filter((d) => !d.parentId),
  );

  const childrenList = (parentId: number) =>
    orderedList.value.filter((d) => d.parentId === parentId);

  const hasChildren = (id: number) =>
    departments.value.some((d) => d.parentId === id);

  // Сортировка
  async function reorderDepartments(ids: number[], movedId: number) {
    // Предыдущий запрос ещё не вернулся
    if (reordering.value) return false;
    reordering.value = true;
    const previous = departments.value;
    // Сразу показываем новый порядок, не дожидаясь ответа сервера
    departments.value = departments.value.map((d) => {
      const index = ids.indexOf(d.id);
      return index === -1 ? d : { ...d, sortOrder: index + 1 };
    });
    try {
      const response = await api.put('/departments/order', { ids, movedId });
      departments.value = response.data;
      return true;
    } catch (error: any) {
      // Сервер не принял: возвращаем как было
      departments.value = previous;
      alertStore.error(getErrorMessage(error));
      return false;
    } finally {
      reordering.value = false;
    }
  }

  return {
    list,
    parentList,
    childrenList,
    hasChildren,
    orderedList,
    getDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    reorderDepartments,
    reordering,
    loading,
    loadError,
  };
});
