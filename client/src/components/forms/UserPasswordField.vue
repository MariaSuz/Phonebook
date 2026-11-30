<template>
  <div ref="passwordSection" class="user-password-field">
    <template v-if="showPasswordField">
      <div class="user-password-field__header">
        <label :for="passwordInputId">
          {{ canReplacePassword ? 'Новый пароль' : 'Пароль' }}
          <span aria-hidden="true">*</span>
        </label>
        <VBtn
          v-if="canReplacePassword"
          class="user-password-field__action"
          type="button"
          variant="text"
          color="primary"
          density="compact"
          :disabled="disabled"
          @click="setReplacePassword(false)"
        >
          Не менять
        </VBtn>
      </div>
      <TextField
        :id="passwordInputId"
        v-model="password"
        placeholder="Не меньше 2 символов"
        type="password"
        autocomplete="new-password"
        icon="mdi-lock-outline"
        aria-required="true"
        hide-details="auto"
        :hint="canReplacePassword ? 'Старый пароль перестанет работать после сохранения.' : undefined"
        :persistent-hint="canReplacePassword"
        :disabled="disabled"
        :error-messages="errorMessages"
        :error="error"
        @blur="emit('blur')"
      />
    </template>
    <template v-else>
      <div class="user-password-field__header">Пароль</div>
      <div class="user-password-field__summary">
        <span class="user-password-field__status">
          <VIcon icon="mdi-lock-outline" size="16" aria-hidden="true" />
          Остаётся прежним
        </span>
        <VBtn
          class="user-password-field__action"
          type="button"
          variant="outlined"
          color="primary"
          density="compact"
          prepend-icon="mdi-key-outline"
          :disabled="disabled"
          @click="setReplacePassword(true)"
        >
          Задать новый
        </VBtn>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, useId } from 'vue';
import TextField from '../inputs/TextField.vue';

defineProps<{
  showPasswordField: boolean;
  canReplacePassword: boolean;
  disabled: boolean;
  errorMessages: string[];
  error: boolean;
}>();

const emit = defineEmits<{
  (e: 'blur'): void;
}>();

const password = defineModel<string>({ required: true });
const replacePassword = defineModel<boolean>('replacePassword', { required: true });
const passwordInputId = useId();
const passwordSection = ref<HTMLElement | null>(null);

const setReplacePassword = async (replace: boolean) => {
  replacePassword.value = replace;
  await nextTick();
  passwordSection.value?.querySelector<HTMLElement>(replace ? 'input' : 'button')?.focus();
};
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.user-password-field {
  display: grid;
  gap: 6px;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 24px;
    color: $color-primary-text;
    font-size: 0.85rem;
    font-weight: 600;

    label > span {
      color: rgb(var(--v-theme-primary));
    }
  }

  &__summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 44px;
    padding: 6px 8px 6px 12px;
    border: 1px dashed $color-line;
    border-radius: 4px;
    background: rgb(var(--v-theme-background));
  }

  &__status {
    display: flex;
    align-items: center;
    gap: 8px;
    color: $color-secondary-text;
    font-size: 0.875rem;
  }

  &__action {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: normal;
    text-transform: none;

    &.v-btn--variant-outlined {
      border-color: $color-line;
      background: rgb(var(--v-theme-surface));
    }
  }
}
</style>
