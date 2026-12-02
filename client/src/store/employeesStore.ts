import { defineStore } from 'pinia';
import { api } from '@/api/api';
import type {
  Employee,
  EmployeeCreateModel,
  EmployeeUpdateModel,
} from '../logic/types/forms/EmployeeFormModel';
import type { Department } from '../logic/types/forms/DepartmentFormModel';
import { useAlertStore } from './alertStore';
import { computed, ref } from 'vue';
import { getErrorMessage, showError } from '@/logic/utils/errorUtils';

export const useEmployeesStore = defineStore('employee', () => {

  const employees = ref<Employee[]>([]);
  const employeesByDepartment = ref<Map<number, Employee[]>>(new Map());
  const loading = ref(false);
  const listLoading = ref(false);
  const allLoading = ref(false);
  const loadError = ref<unknown>(null);
  const alertStore = useAlertStore();
  const reordering = ref(false);

  const list = computed(() => employees.value);
  const byOrder = (a: Employee, b: Employee) =>
    a.sortOrder - b.sortOrder || a.fullName.localeCompare(b.fullName);
  function filterEmployeesByDepartment(departmentId: number) {
    return employees.value
      .filter((emp) => emp.departmentId === departmentId)
      .sort(byOrder);
  }

  async function getEmployees({ silent = false } = {}) {
    if (!silent) listLoading.value = true;
    try {
      const response = await api.get('/employees');
      employees.value = response.data;
      // Сбрасываем только после успеха, чтобы при повторе экран ошибки не мигал
      loadError.value = null;
    } catch (error: any) {
      if (employees.value.length) alertStore.error(getErrorMessage(error));
      else loadError.value = error;
    } finally {
      listLoading.value = false;
    }
  }

  async function addEmployees(data: EmployeeCreateModel) {
    loading.value = true;
    try {
      const response = await api.post('/employees', data);
      const newUser = response.data;
      employees.value.push(newUser);
      return newUser;
    } catch (error: any) {
      showError(error);
    } finally {
      loading.value = false;
    }
  }

  async function updateEmployee(id: number, data: EmployeeUpdateModel) {
    loading.value = true;
    try {
      const response = await api.put(`/employees/${id}`, data);
      const updatedEmployee = response.data;
      const index = employees.value.findIndex((u) => u.id === id);
      if (index !== -1) {
        employees.value[index] = updatedEmployee;
      }
      return updatedEmployee;
    } catch (error: any) {
      showError(error);
    } finally {
      loading.value = false;
    }
  }

  async function deleteEmployee(id: number) {
    loading.value = true;
    try {
      await api.delete(`/employees/${id}`);
      employees.value = employees.value.filter((u) => u.id !== id);
    } catch (error: any) {
      showError(error);
    } finally {
      loading.value = false;
    }
  }

  async function getEmployeesByDepartment(id: number) {
    try {
      const response = await api.get(`/employees/department/${id}`);
      const users = response.data;
      employeesByDepartment.value.set(id, users);
      return users;
    } catch (error: any) {
      alertStore.error(getErrorMessage(error));
    }
  }

  async function allDepartmentsEmployees(departments: Department[]) {
    allLoading.value = true;
    try {
      const promises = departments.map((dept) =>
        getEmployeesByDepartment(dept.id),
      );
      await Promise.all(promises);
    } catch (error: any) {
      alertStore.error(getErrorMessage(error));
    } finally {
      allLoading.value = false;
    }
  }

  async function reorderEmployees(
    departmentId: number,
    ids: number[],
    movedId: number,
  ) {
    if (reordering.value) return false;
    reordering.value = true;
    const previous = employees.value;
    employees.value = employees.value.map((e) => {
      const index = ids.indexOf(e.id);
      return index === -1 ? e : { ...e, sortOrder: index + 1 };
    });
    try {
      const response = await api.put('/employees/order', { ids, movedId });
      employees.value = [
        ...employees.value.filter((e) => e.departmentId !== departmentId),
        ...response.data,
      ];
      return true;
    } catch (error: any) {
      employees.value = previous;
      alertStore.error(getErrorMessage(error));
      return false;
    } finally {
      reordering.value = false;
    }
  }

  return {
    list,
    employees,
    employeesByDepartment,
    getEmployees,
    addEmployees,
    updateEmployee,
    deleteEmployee,
    getEmployeesByDepartment,
    allDepartmentsEmployees,
    loading,
    listLoading,
    allLoading,
    loadError,
    filterEmployeesByDepartment,
    reorderEmployees,
    reordering,
  };
});
