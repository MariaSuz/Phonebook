import { computed, ref, watch, type Ref } from 'vue';
import type { Department } from '@/logic/types/forms/DepartmentFormModel';

export function useDepartmentCollapse(
  departments: Readonly<Ref<readonly Department[]>>,
  visibleDepartments: Readonly<Ref<readonly Department[]>>,
  isDepartmentSearch: Readonly<Ref<boolean>>,
  searchTerm: Readonly<Ref<string>>,
) {
  const collapsedDepartments = ref<Record<number, boolean>>({});
  const collapsedSearchResults = ref<Record<number, boolean>>({});

  const activeState = () =>
    isDepartmentSearch.value ? collapsedSearchResults : collapsedDepartments;

  watch([isDepartmentSearch, searchTerm], () => {
    collapsedSearchResults.value = {};
  });

  const isCollapsed = (department: Department) =>
    activeState().value[department.id] ?? false;

  const onCollapsedChange = (department: Department, collapsed: boolean) => {
    const state = activeState().value;
    state[department.id] = collapsed;

    if (!collapsed) return;

    for (const child of departments.value) {
      if (child.parentId === department.id) {
        state[child.id] = true;
      }
    }
  };

  const allCollapsed = computed(() =>
    visibleDepartments.value.length > 0 &&
    visibleDepartments.value.every(isCollapsed),
  );

  const toggleAll = () => {
    const collapsed = !allCollapsed.value;
    const updated: Record<number, boolean> = {};

    for (const department of visibleDepartments.value) {
      updated[department.id] = collapsed;
    }

    activeState().value = updated;
  };

  return { isCollapsed, onCollapsedChange, allCollapsed, toggleAll };
}
