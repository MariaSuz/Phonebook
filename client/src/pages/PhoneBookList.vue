<template>
  <div class="phone-book">
    <div class="phone-book-header">
      <h1 class="phone-book-header-title font-heading">Телефонный справочник</h1>
      <div
        v-if="!loadError"
        class="phone-book-header-actions"
      >
        <ButtonComponent
          v-if="authenticationUser"
          prepend-icon="mdi-sort"
          title="Изменить порядок"
          :active="isDragMode"
          :chip="isDragMode ? 'ВКЛ' : undefined"
          buttonType="cancel"
          @click="toggleDragMode"
        />
        <ButtonComponent
          v-if="authenticationUser"
          :disabled="isDragMode"
          prepend-icon="mdi-plus"
          title="Добавить подразделение"
          buttonType="save"
          @click="addDepartment"
        />
      </div>
    </div>
    <div
      v-if="!loadError"
      class="phone-book-search"
    >
      <SearchInput
        v-model="searchValue"
        label="Поиск по сотрудникам и отделам"
        clearable
        :disabled="isDragMode"
      />
      <ButtonComponent
        :prepend-icon="allCollapsed ? 'mdi-unfold-more-horizontal' : 'mdi-unfold-less-horizontal'"
        :title="allCollapsed ? 'Развернуть все' : 'Свернуть все'"
        buttonType="save"
        :disabled="isDragMode"
        @click="toggleAll"
      />
      <ButtonComponent
        prepend-icon="mdi-file-download-outline"
        title="Выгрузить в PDF"
        buttonType="cancel"
        :loading="isExporting"
        :disabled="isDragMode || isExporting || !visibleDepartments.length"
        @click="exportPdf"
      />
    </div>
    <div
      v-if="isDragMode && !loadError"
      class="phone-book-drag-hint"
    >
      <span>Перетаскивайте отделы и сотрудников, чтобы изменить порядок. Изменения сохраняются сразу.</span>
      <ButtonComponent
        title="Готово"
        buttonType="cancel"
        @click="toggleDragMode"
      />
    </div>
    <ErrorState
      v-if="loadError"
      class="phone-book-error"
      title="Не удалось загрузить справочник"
      :error="loadError"
      :loading="isReloading"
      @retry="loadPhoneBook"
    />
    <PhoneBookSkeleton v-else-if="isReloading || employeesStore.listLoading"/>
    <div
      v-else
      class="phone-book-list"
    >
      <draggable
        v-model="departmentGroups"
        item-key="id"
        tag="div"
        :animation="200"
        handle=".phone-book-parent .departments-table-header"
        :group="{ name: 'departments', pull: false, put: false }"
        :disabled="!isDragMode || departmentStore.reordering"
        ghost-class="phone-book-ghost"
        @change="onParentsReordered"
      >
        <template #item="{ element: group }">
          <div class="phone-book-group">
            <div class="phone-book-content phone-book-parent">
              <DepartmentList
                :department-id="group.parent.id"
                :search-value="matchesDepartment(group.parent) ? '' : searchValue"
                :search-query="searchValue"
                :collapsed="isCollapsed(group.parent)"
                :sort-mode="isDragMode"
                @update:collapsed="onCollapsedChange(group.parent, $event)"
              />
            </div>
            <draggable
              v-model="group.children"
              item-key="id"
              tag="div"
              :animation="200"
              handle=".phone-book-sub .departments-table-header"
              :group="{ name: `children-${group.id}`, pull: false, put: false }"
              :disabled="!isDragMode || departmentStore.reordering"
              ghost-class="phone-book-ghost"
              @change="onChildrenReordered(group)"
            >
              <template #item="{ element: child }">
                <div
                  class="phone-book-content phone-book-sub"
                  :class="{ 'phone-book-content--child': !hasSearch }"
                >
                  <DepartmentList
                    :department-id="child.id"
                    :search-value="matchesDepartment(child) ? '' : searchValue"
                    :search-query="searchValue"
                    :collapsed="isCollapsed(child)"
                    :sort-mode="isDragMode"
                    @update:collapsed="onCollapsedChange(child, $event)"
                  />
                </div>
              </template>
            </draggable>
          </div>
        </template>
      </draggable>
    </div>
    <div
      v-if="!visibleDepartments.length && searchValue"
      class="phone-book-not-found"
    >
      {{ 'Сотрудники или отделы не найдены' }}
    </div>
    <FormModal
      v-model="isShowModalAddDepartment"
      :form-component="DepartmentForm"
      :form-type="FormTypes.ADD"
      width="520"
      @cancel="closeModal"
    />
  </div>
</template>

<script setup lang="ts">
import SearchInput from '@/components/inputs/SearchInput.vue';
import draggable from 'vuedraggable';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue'
import { computed, onMounted, ref, watch } from 'vue';
import { useDepartmentStore } from '@/store/departmentsStore';
import DepartmentList from './DepartmentList.vue';
import { useEmployeesStore } from '@/store/employeesStore';
import type { Department } from '@/logic/types/forms/DepartmentFormModel';
import { useAuthStore } from '@/store/authStore';
import { useAlertStore } from '@/store/alertStore';
import {
  matchesDepartment as matchesDepartmentName,
  matchesEmployee,
  normalizeSearch,
} from '@/logic/utils/phonebookSearch';
import { exportPhonebookPdf, type PhonebookSection } from '@/logic/export/phonebookPdf';
import FormModal from '@/components/modals/FormModal.vue';
import { FormTypes } from '@/logic/types/FormTypes';
import DepartmentForm from '@/components/forms/DepartmentForm.vue';
import PhoneBookSkeleton from '@/components/PhoneBookSkeleton.vue';
import ErrorState from '@/components/widgets/ErrorState.vue';

const searchValue = ref('');
const isDragMode = ref(false);
const departmentStore = useDepartmentStore();
const employeesStore = useEmployeesStore();
const authStore = useAuthStore();
const alertStore = useAlertStore();
const collapsedDepartments = ref<Record<number, boolean>>({});
const isShowModalAddDepartment = ref(false);

const authenticationUser = computed(() => authStore.isAuthenticated);

const searchTerm = computed(() => normalizeSearch(searchValue.value));
const hasSearch = computed(() => searchTerm.value.length > 0);

//Поиск
const matchesDepartment = (department: Department) =>
  matchesDepartmentName(department, searchTerm.value);

const visibleDepartments = computed(() => {
  return departmentStore.orderedList.filter(department => {
    const employees = employeesStore.filterEmployeesByDepartment(department.id) || [];
    if (!hasSearch.value) return true;

    return (
      matchesDepartment(department) ||
      employees.some(employee => matchesEmployee(employee, searchTerm.value))
    );
  });
});

//Сворачивание
const isCollapsed = (department: Department) =>
  collapsedDepartments.value[department.id] ?? false;

const setAllCollapsed = (value: boolean) => {
  const updated: Record<number, boolean> = {};
  for (const department of visibleDepartments.value) {
    updated[department.id] = value;
  }
  collapsedDepartments.value = updated;
};

// Сворачивание отдела один раз сворачивает и его подотделы.
// Состояние подотделов остаётся независимым, поэтому их можно развернуть при свёрнутом родителе.
const onCollapsedChange = (department: Department, value: boolean) => {
  collapsedDepartments.value[department.id] = value;
  if (!value) return;

  for (const child of departmentStore.orderedList) {
    if (child.parentId === department.id) {
      collapsedDepartments.value[child.id] = true;
    }
  }
};

const collapseAll = () => setAllCollapsed(true);
const expandAll = () => setAllCollapsed(false);

const allCollapsed = computed(() =>
  visibleDepartments.value.length > 0 &&
  visibleDepartments.value.every(department => isCollapsed(department))
);

const toggleAll = () => {
  if (allCollapsed.value) {
    expandAll();
  } else {
    collapseAll();
  }
};


//Сортировка: родитель вместе со своими подотделами
interface DepartmentGroup {
  id: number;
  parent: Department;
  children: Department[];
}

const buildGroups = (list: Department[]): DepartmentGroup[] => {
  const visibleIds = new Set(list.map(d => d.id));
  const groups: DepartmentGroup[] = [];
  const groupById = new Map<number, DepartmentGroup>();

  for (const department of list) {
    // Подотдел кладём под родителя, если родитель тоже на экране
    if (department.parentId && visibleIds.has(department.parentId)) {
      groupById.get(department.parentId)?.children.push(department);
      continue;
    }
    // Иначе это отдел верхнего уровня или подотдел, найденный поиском без родителя
    const group: DepartmentGroup = { id: department.id, parent: department, children: [] };
    groups.push(group);
    groupById.set(department.id, group);
  }
  return groups;
};

const departmentGroups = ref<DepartmentGroup[]>([]);

watch(visibleDepartments, (list) => {
  departmentGroups.value = buildGroups(list);
}, { immediate: true });

const saveDepartmentsOrder = async (ids: number[]) => {
  const saved = await departmentStore.reorderDepartments(ids);
  // draggable уже переставил группы у себя; если не сохранилось- берём порядок из store
  if (!saved) departmentGroups.value = buildGroups(visibleDepartments.value);
};

const onParentsReordered = () => {
  saveDepartmentsOrder(departmentGroups.value.map(g => g.parent.id));
};

const onChildrenReordered = (group: DepartmentGroup) => {
  saveDepartmentsOrder(group.children.map(c => c.id));
};

const toggleDragMode = () => {
  if (isDragMode.value) {
    isDragMode.value = false;
    return;
  }
  searchValue.value = '';
  isDragMode.value = true;
};

// Выгрузка справочника
const isExporting = ref(false);

const exportPdf = async () => {
  const sections: PhonebookSection[] = visibleDepartments.value.map(department => {
    const employees = employeesStore.filterEmployeesByDepartment(department.id);
    return {
      department,
      employees: hasSearch.value && !matchesDepartment(department)
        ? employees.filter(employee => matchesEmployee(employee, searchTerm.value))
        : employees,
    };
  });

  isExporting.value = true;
  try {
    await exportPhonebookPdf(sections, searchValue.value.trim());
  } catch (error) {
    console.error('Ошибка при выгрузке PDF:', error);
    alertStore.error('Не удалось сформировать PDF');
  } finally {
    isExporting.value = false;
  }
};

//отделы
const closeModal = () => {
  isShowModalAddDepartment.value = false;
};
const addDepartment = () => {
  isShowModalAddDepartment.value = true;
};

// Загрузка справочника
const loadError = computed(() => departmentStore.loadError ?? employeesStore.loadError);
const isReloading = ref(false);

const loadPhoneBook = async () => {
  isReloading.value = true;
  try {
    await departmentStore.getDepartments();
    // Без отделов сотрудников показывать некуда
    if (!departmentStore.loadError) await employeesStore.getEmployees();
  } finally {
    isReloading.value = false;
  }
};

onMounted(loadPhoneBook);
</script>

<style lang="scss">
@import '@/styles/colors';

.phone-book {
  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;

    &-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
  }

  &-header-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: $color-primary-text;
    margin: 0;
  }

  &-search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 20px 0;
    border-radius: 4px;
  }

  &-drag-hint {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    margin-bottom: 8px;
    background: $color-bg-muted;
    border-radius: 4px;
    color: $color-secondary-text;
    font-size: 0.85rem;

    span {
      flex: 1;
    }
  }
  &-toggle-all {
    color: rgb(var(--v-theme-primary)) !important;
    flex-shrink: 0;
    background: $color-bg-muted !important;
    box-shadow: none !important;
    transition: transform 0.15s ease;

    &:hover {
      transform: translateY(-1px);
    }

    &.v-btn--disabled {
      box-shadow: none !important;
    }
  }
  .phone-book-content {
    margin-bottom: 16px;
  }
  // Подчинённые — со сдвигом вправо и тонкой линией слева.
  // Отступ снизу через padding, чтобы линия между соседними подотделами не прерывалась.
  .phone-book-content--child {
    margin-left: 8px;
    margin-bottom: 0;
    padding-left: 14px;
    padding-bottom: 16px;
    border-left: 2px solid $color-line;
    &:not(:has(+ .phone-book-content--child)) {
      padding-bottom: 0;
      margin-bottom: 16px;
    }
  }
  .phone-book-ghost {
    height: 0 !important;
    overflow: hidden;
    border-top: 2px solid $color-border;

    > * { display: none; }
  }
  &-loader-text {
    font-size: 1rem;
    color: rgb(var(--v-theme-primary));
    font-weight: 500;
  }
  &-not-found {
    width: 100%;
    font-size: 1.25rem;
    font-weight: 600;
    color: rgb(var(--v-theme-primary));
    padding: 40px 20px;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  &-error {
    margin-top: 20px;
  }
}
</style>