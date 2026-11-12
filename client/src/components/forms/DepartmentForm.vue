<template>
  <BaseForm
    :title="formTitle"
    :form-type="formType"
    :is-loading="isLoading"
    :validation="v"
    @cancel="emit('cancel')"
    :submit="save"
  >
    <template v-slot:header>
      <div class="department-form__eyebrow">{{ eyebrowText }}</div>
      <h2 class="department-form__title font-heading">
        {{ formType === FormTypes.ADD ? 'Добавление отдела' : (department.name || 'Новый отдел') }}
      </h2>
      <div
        v-if="headerSubtitle"
        class="department-form__subtitle"
      >
        {{ headerSubtitle }}
      </div>
    </template>
    <TextField
      v-model="department.name"
      label="Наименование отдела"
      placeholder="Например: Бухгалтерия"
      icon="mdi-office-building"
      :readonly="disabled"
      :disabled="isLoading"
      :error-messages="v.name.$errors.map((e: any) => e.$message)"
      :error="v.name.$error"
      @blur="v.name.$touch"
    />
    <div
      class="department-form__sub"
      :class="{
        'department-form__sub--active': isChild,
        'department-form__sub--locked': toggleLocked,
      }"
    >
      <label class="department-form__sub-toggle">
        <VCheckboxBtn
          v-model="isChild"
          color="primary"
          density="compact"
          :disabled="toggleLocked"
        />
        <span class="department-form__sub-text">
          <span class="department-form__sub-title">Подчинённый отдел</span>
          <span
            v-if="!isChild"
            class="department-form__sub-hint"
          >
            {{ subHint }}
          </span>
        </span>
      </label>
      <VExpandTransition>
        <div
          v-if="isChild"
          class="department-form__sub-field"
        >
          <Select
            v-model="department.parentId"
            label="Входит в отдел"
            :items="parentOptions"
            item-title="name"
            item-value="id"
            placeholder="Выберите отдел"
            icon="mdi-file-tree"
            :readonly="disabled"
            :disabled="isLoading"
            :error-messages="v.parentId.$errors.map((e: any) => e.$message)"
            :error="v.parentId.$error"
            @blur="v.parentId.$touch"
          />
        </div>
      </VExpandTransition>
    </div>
    <div class="department-form__row">
      <TextField
        v-model.number="department.sortOrder"
        type="number"
        :min="1"
        :max="999"
        label="Приоритет сортировки"
        placeholder="999"
        icon="mdi-sort-numeric-ascending"
        :readonly="disabled"
        :disabled="isLoading"
        :error-messages="v.sortOrder.$errors.map((e: any) => e.$message)"
        :error="v.sortOrder.$error"
        @blur="v.sortOrder.$touch"
      />
      <p class="department-form__hint">
        Чем меньше число, тем выше отдел в списке. По умолчанию 999.
      </p>
    </div>
    <div
      v-if="previewList.length"
      class="department-form__preview"
    >
      <div class="department-form__preview-label">Сейчас в списке</div>
      <div
        v-for="item in previewList"
        :key="item.id ?? 'current'"
        class="department-form__preview-item"
        :class="{ 'department-form__preview-item--current': item.isCurrent }"
      >
        {{ item.sortOrder }} · {{ item.name || '(без названия)' }}
      </div>
    </div>
  </BaseForm>
</template>

<script setup lang="ts">
import { useDepartmentStore } from '@/store/departmentsStore';
import { useEmployeesStore } from '@/store/employeesStore';
import type { Department, DepartmentCreateModel } from '@/logic/types/forms/DepartmentFormModel';
import { FormTypes } from '@/logic/types/FormTypes';
import { computed, ref, watch } from 'vue';
import TextField from '../inputs/TextField.vue';
import Select from '../inputs/Select.vue';
import { useVuelidate } from '@vuelidate/core';
import { departmentRules } from '@/logic/validation/departmentValidation';
import { pluralizeRu } from '@/logic/utils/pluralize';
import BaseForm from './BaseForm.vue';

const store = useDepartmentStore();
const employeesStore = useEmployeesStore();
interface DepartmentProps {
  data?: Department;
  formType: FormTypes;
}

const props = defineProps<DepartmentProps>();

const createDepartment = (): DepartmentCreateModel => ({
  name: '',
  sortOrder: 999,
  parentId: null,
});
const department = ref<DepartmentCreateModel>(
  props.data
    ? {
        name: props.data.name,
        sortOrder: props.data.sortOrder,
        parentId: props.data.parentId ?? null,
      }
    : createDepartment(),
);

// Галочка "Подчинённый отдел"
const isChild = ref(!!department.value.parentId);
watch(isChild, (value) => {
  if (!value) department.value.parentId = null;
});

const v = useVuelidate(departmentRules(props.data?.id, isChild), department);
const emit = defineEmits(['cancel']);
const disabled = computed(() => props.formType === FormTypes.SHOW);
const isLoading = computed(() => store.loading);

// Отдел с подотделами сам подотделом стать не может
const hasOwnChildren = computed(() => !!props.data && store.hasChildren(props.data.id));
const toggleLocked = computed(() => disabled.value || isLoading.value || hasOwnChildren.value);

const subHint = computed(() =>
  hasOwnChildren.value
    ? 'в отделе есть подотделы, поэтому его нельзя поместить внутрь другого'
    : 'отметьте, чтобы поместить внутрь другого отдела',
);

// Родителем может быть только отдел верхнего уровня, кроме самого отдела
const parentOptions = computed(() =>
  store.parentList.filter(d => d.id !== props.data?.id),
);

const eyebrowText = computed(() => {
  switch (props.formType) {
    case FormTypes.EDIT:
      return 'Редактирование отдела';
    case FormTypes.ADD:
      return 'Новый отдел';
    default:
      return 'Просмотр отдела';
  }
});

const employeeCountLabel = computed(() => {
  if (!props.data) return '';
  const count = employeesStore.list.filter(e => e.departmentId === props.data?.id).length;
  return `${count} ${pluralizeRu(count, ['сотрудник', 'сотрудника', 'сотрудников'])}`;
});

const structureLabel = computed(() => {
  if (!props.data) return '';
  const parent = store.list.find(d => d.id === department.value.parentId);
  return isChild.value && parent ? `внутри «${parent.name}»` : 'основной';
});

const headerSubtitle = computed(() =>
  [employeeCountLabel.value, structureLabel.value].filter(Boolean).join(' · '),
);

const previewList = computed(() => {
  // Сортировка действует среди соседей одного уровня
  const others = store.list.filter(
    d => d.id !== props.data?.id && (d.parentId ?? null) === (department.value.parentId ?? null),
  );
  const current = {
    id: props.data?.id,
    ...department.value,
    sortOrder: department.value.sortOrder ?? 999,
    isCurrent: true,
  };
  const merged = [
    ...others.map(d => ({ ...d, isCurrent: false })),
    current,
  ];
  merged.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || a.name.localeCompare(b.name));
  const index = merged.findIndex(item => item.isCurrent);
  const start = Math.max(0, index - 1);
  return merged.slice(start, start + 3);
});

const formTitle = computed(() => {
   switch (props.formType) {
    case FormTypes.EDIT:
      return `Редактирование отдела`;
    case FormTypes.ADD:
      return `Добавление нового отдела`;
    default:
      return `Просмотр отдела "${department.value.name}"`;
  };
});

const save = async () => {
  const payload: DepartmentCreateModel = {
    ...department.value,
    parentId: isChild.value ? (department.value.parentId ?? null) : null,
  };
  if (props.formType === FormTypes.EDIT && props.data) {
    await store.updateDepartment(props.data.id, payload);
  } else if (props.formType === FormTypes.ADD) {
    await store.createDepartment(payload);
  }
};
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.department-form {
  &__eyebrow {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: rgb(var(--v-theme-primary));
  }

  &__title {
    font-size: 1.5rem;
    font-weight: 700;
    color: $color-primary-text;
    margin: 4px 0 0;
  }

  &__subtitle {
    font-size: 0.85rem;
    color: $color-secondary-text;
    margin-top: 4px;
  }

  &__sub {
    border: 1px solid $color-line;
    border-radius: 4px;
    padding: 12px 16px;
    transition: border-color 0.15s ease;

    &--active {
      border-color: rgb(var(--v-theme-primary));
    }

    &--locked .department-form__sub-toggle {
      cursor: default;
    }
  }

  &__sub-toggle {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    cursor: pointer;

    :deep(.v-selection-control) {
      flex: 0 0 auto;
    }
  }

  &__sub-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-top: 6px;
  }

  &__sub-title {
    font-weight: 600;
    color: $color-primary-text;
  }

  &__sub-hint {
    font-size: 0.8rem;
    color: $color-secondary-text;
  }

  &__sub-field {
    padding: 12px 0 0 44px;
  }

  &__row {
    display: flex;
    align-items: center;
    gap: 16px;

    :deep(.text-field) {
      flex: 0 0 160px;
    }
  }

  &__hint {
    flex: 1;
    margin: 0;
    font-size: 0.85rem;
    color: $color-secondary-text;
  }

  &__preview {
    padding: 12px 16px;
    background: $color-bg-muted;
    border-radius: 4px;
  }

  &__preview-label {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: $color-secondary-text;
    margin-bottom: 8px;
  }

  &__preview-item {
    font-size: 0.9rem;
    color: $color-secondary-text;
    padding: 2px 0;

    &--current {
      color: $color-primary-text;
      font-weight: 700;
    }
  }
}
</style>