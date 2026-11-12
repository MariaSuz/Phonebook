<template>
  <Modal
    v-model="show"
    class="sub-warning-modal"
    max-width="440"
    @close="close"
  >
    <div class="sub-warning-modal__body">
      <div class="sub-warning-modal__icon">
        <VIcon
          icon="mdi-alert-circle-outline"
          size="28"
          color="primary"
        />
      </div>
      <h3 class="sub-warning-modal__title font-heading">
        Нельзя удалить «{{ departmentName }}»
      </h3>
      <p class="sub-warning-modal__message">
        Внутри него есть подчинённые отделы. Сначала выведите их наверх или удалите.
      </p>
      <div class="sub-warning-modal__list">
        <div
          v-for="item in subDepartments"
          :key="item.id"
          class="sub-warning-modal__item"
        >
          <VIcon
            icon="mdi-subdirectory-arrow-right"
            size="small"
            color="primary"
          />
          <span class="sub-warning-modal__name">{{ item.name }}</span>
          <span class="sub-warning-modal__count">{{ item.employeesCount }} сотр.</span>
        </div>
      </div>
      <p class="sub-warning-modal__hint">
        Вывести наверх - снять галочку «Подчинённый отдел» в форме отдела
      </p>
    </div>
    <template #footer>
      <div class="sub-warning-modal__footer">
        <ButtonComponent
          class="sub-warning-modal__button"
          title="Понятно"
          buttonType="save"
          @click="close"
        />
      </div>
    </template>
  </Modal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import Modal from '@/components/modals/Modal.vue';

export interface SubDepartmentPreview {
  id: number;
  name: string;
  employeesCount: number;
}

interface SubDepartmentsWarningModalProps {
  modelValue?: boolean;
  departmentName?: string;
  subDepartments?: SubDepartmentPreview[];
}

const props = withDefaults(defineProps<SubDepartmentsWarningModalProps>(), {
  subDepartments: () => [],
});
const emits = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'cancel'): void;
}>();

const show = computed({
  get: () => props.modelValue,
  set: (value) => emits('update:modelValue', value),
});

const close = () => {
  show.value = false;
  emits('cancel');
};
</script>

<style lang="scss">
@import '@/styles/colors';

.sub-warning-modal {
  &__body {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 8px;
    padding: 28px 32px 8px;
  }

  &__icon {
    width: 56px;
    height: 56px;
    flex-shrink: 0;
    border-radius: 50%;
    background: rgba(var(--v-theme-primary), 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 8px;
  }

  &__title {
    margin: 0;
    font-size: 1.125rem;
    font-weight: 700;
    color: $color-primary-text;
  }

  &__message {
    margin: 4px 0 0;
    font-size: 0.95rem;
    line-height: 1.5;
    color: $color-secondary-text;
  }

  &__list {
    width: 100%;
    margin-top: 12px;
    border: 1px solid $color-line;
    border-radius: 4px;
    text-align: left;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    font-size: 0.9rem;

    & + & {
      border-top: 1px solid $color-line;
    }
  }

  &__name {
    flex: 1;
    font-weight: 600;
    color: $color-primary-text;
  }

  &__count {
    font-size: 0.85rem;
    color: $color-secondary-text;
    white-space: nowrap;
  }

  &__hint {
    margin: 8px 0 0;
    font-size: 0.85rem;
    color: $color-secondary-text;
  }

  &__footer {
    padding: 16px 32px 24px;
  }

  &__button {
    width: 100%;
  }
}
</style>