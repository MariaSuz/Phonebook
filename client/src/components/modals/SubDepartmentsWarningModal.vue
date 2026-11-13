<template>
  <MessageModal
    v-model="show"
    icon="mdi-alert-circle-outline"
    icon-variant="tonal"
    :title="`Нельзя удалить «${departmentName}»`"
    @close="close"
  >
    <p class="dialog-card__text dialog-card__text--muted">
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
    <p class="dialog-card__note sub-warning-modal__hint">
      Вывести наверх - снять галочку «Подчинённый отдел» в форме отдела
    </p>
    <template #actions>
      <ButtonComponent
        title="Понятно"
        buttonType="save"
        @click="close"
      />
    </template>
  </MessageModal>
</template>

<script setup lang="ts">
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import MessageModal from '@/components/modals/MessageModal.vue';

export interface SubDepartmentPreview {
  id: number;
  name: string;
  employeesCount: number;
}

interface SubDepartmentsWarningModalProps {
  departmentName?: string;
  subDepartments?: SubDepartmentPreview[];
}

withDefaults(defineProps<SubDepartmentsWarningModalProps>(), {
  subDepartments: () => [],
});
const emits = defineEmits<{
  (e: 'cancel'): void;
}>();

const show = defineModel<boolean>({ required: true });

const close = () => {
  show.value = false;
  emits('cancel');
};
</script>

<style lang="scss">
@import '@/styles/colors';

.sub-warning-modal {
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
    margin-top: 8px;
  }
}
</style>
