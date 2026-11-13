<template>
  <MessageModal
    v-model="show"
    icon="mdi-exclamation"
    icon-size="32"
    title="Отдел нельзя удалить"
    @close="close"
  >
    <p class="dialog-card__text">
      В отделе <strong>{{ departmentName }}</strong> ещё {{ employeeCountLabel }}.
      Удалите их или переведите в другой отдел, а затем повторите удаление.
    </p>
    <div
      v-if="employees.length"
      class="warning-modal__list"
    >
      <div class="warning-modal__list-header">
        <span>Сотрудники отдела</span>
        <span>{{ employees.length }}</span>
      </div>
      <div
        v-for="employee in visibleEmployees"
        :key="employee.id"
        class="warning-modal__list-item"
      >
        <span class="warning-modal__list-name">{{ employee.fullName }}</span>
        <span class="warning-modal__list-position">{{ employee.position }}</span>
        <span class="warning-modal__list-cabinet">{{ employee.cabinet }}</span>
      </div>
      <div
        v-if="remainingCount > 0"
        class="warning-modal__list-more"
      >
        и ещё {{ remainingCount }} сотрудников
      </div>
    </div>
    <template #actions>
      <ButtonComponent
        title="Закрыть"
        buttonType="cancel"
        @click="close"
      />
    </template>
  </MessageModal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import MessageModal from '@/components/modals/MessageModal.vue';
import { pluralizeRu } from '@/logic/utils/pluralize';

interface EmployeePreview {
  id: number;
  fullName: string;
  position?: string;
  cabinet?: string;
}

interface WarningModalProps {
  departmentName?: string;
  employees?: EmployeePreview[];
}

const props = withDefaults(defineProps<WarningModalProps>(), {
  employees: () => [],
});
const emits = defineEmits<{
  (e: 'cancel'): void;
}>();

const show = defineModel<boolean>({ required: true });

const VISIBLE_LIMIT = 3;
const visibleEmployees = computed(() => props.employees.slice(0, VISIBLE_LIMIT));
const remainingCount = computed(() => props.employees.length - VISIBLE_LIMIT);

const employeeCountLabel = computed(() => {
  const count = props.employees.length;
  return `${count} ${pluralizeRu(count, ['сотрудник', 'сотрудника', 'сотрудников'])}`;
});

const close = () => {
  show.value = false;
  emits('cancel');
};
</script>
<style lang="scss">
@import '@/styles/colors';

.warning-modal {
  &__list {
    width: 100%;
    margin-top: 12px;
    padding: 12px 16px;
    background: $color-bg-muted;
    border-radius: 4px;
    text-align: left;
  }

  &__list-header {
    display: flex;
    justify-content: space-between;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: $color-secondary-text;
    margin-bottom: 8px;
  }

  &__list-item {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 0.85rem;
    color: $color-primary-text;
    padding: 4px 0;
  }

  &__list-position {
    flex: 1;
    color: $color-secondary-text;
    text-align: left;
    padding: 0 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__list-cabinet {
    color: $color-secondary-text;
  }

  &__list-more {
    font-size: 0.8rem;
    color: $color-muted;
    padding-top: 6px;
  }
}
</style>
