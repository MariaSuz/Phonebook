<template>
  <MessageModal
    v-model="show"
    icon="mdi-exclamation"
    icon-size="32"
    eyebrow="Предупреждение"
    title="Почта для ЭДО (RU)"
    @close="close"
  >
    <p class="dialog-card__text dialog-card__text--accent">
      Внимание! Это специальная почта для документооборота, вы точно хотите её открыть?
    </p>
    <p class="dialog-card__note">
      Ей пользуются отдел кадров, бухгалтерия, экономисты и контрактная служба.
    </p>
    <template #actions>
      <ButtonComponent
        title="Отмена"
        buttonType="cancel"
        @click="close"
      />
      <ButtonComponent
        title="Открыть почту"
        append-icon="mdi-arrow-top-right"
        buttonType="save"
        :href="company.edoMailUrl"
        target="_blank"
        rel="noopener noreferrer"
        @click="close"
      />
    </template>
  </MessageModal>
</template>

<script setup lang="ts">
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import MessageModal from '@/components/modals/MessageModal.vue';
import { company } from '@/config/company';

const emits = defineEmits<{
  (e: 'close'): void;
}>();

const show = defineModel<boolean>({ required: true });

const close = () => {
  show.value = false;
  emits('close');
};
</script>
