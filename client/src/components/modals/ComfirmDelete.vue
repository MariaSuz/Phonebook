<template>
  <MessageModal
    v-model="show"
    icon="mdi-trash-can-outline"
    title="Подтверждение удаления"
    max-width="400"
    :hide-close="isDeleting"
    :persistent="isDeleting"
    @close="close"
  >
    <p class="dialog-card__text">
      Вы уверены, что хотите удалить <strong>{{ title }}</strong>?
    </p>
    <p
      v-if="subtitle"
      class="dialog-card__note"
    >
      {{ subtitle }}
    </p>
    <template #actions>
      <ButtonComponent
        title="Отмена"
        buttonType="cancel"
        :disabled="isDeleting"
        @click="close"
      />
      <ButtonComponent
        title="Удалить"
        prepend-icon="mdi-trash-can-outline"
        buttonType="save"
        :loading="isDeleting"
        :disabled="isDeleting"
        @click="confirmDelete"
      />
    </template>
  </MessageModal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import MessageModal from '@/components/modals/MessageModal.vue';
import { useAlertStore } from '@/store/alertStore';
import { getErrorMessage } from '@/logic/utils/errorUtils';

const props = defineProps<{
  title?: string;
  subtitle?: string;
  action: () => Promise<unknown>;
}>();
const emits = defineEmits<{
  (e: 'cancel'): void;
}>();

const show = defineModel<boolean>({ required: true });
const alertStore = useAlertStore();
const isDeleting = ref(false);

const close = () => {
  if (isDeleting.value) return;
  show.value = false;
  emits('cancel');
};

const confirmDelete = async () => {
  if (isDeleting.value) return;
  alertStore.clear();
  isDeleting.value = true;
  try {
    await props.action();
  } catch (error) {
    // Стор обычно уже положил ошибку в alertStore; если нет - показываем сами
    if (!alertStore.alert) alertStore.error(getErrorMessage(error));
    return;
  } finally {
    isDeleting.value = false;
  }
  alertStore.success('Удалено');
  close();
};
</script>
