<template>
  <MessageModal
    v-model="show"
    icon="mdi-trash-can-outline"
    title="Подтверждение удаления"
    max-width="400"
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
        @click="close"
      />
      <ButtonComponent
        title="Удалить"
        prepend-icon="mdi-trash-can-outline"
        buttonType="save"
        @click="confirmDelete"
      />
    </template>
  </MessageModal>
</template>

<script setup lang="ts">
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import MessageModal from '@/components/modals/MessageModal.vue';

defineProps<{
  title?: string;
  subtitle?: string;
}>();
const emits = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

const show = defineModel<boolean>({ required: true });

const close = () => {
  show.value = false;
  emits('cancel');
};
const confirmDelete = () => {
  emits('confirm');
  show.value = false;
};
</script>
