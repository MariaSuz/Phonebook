<template>
  <FileInput
    :model-value="modelValue"
    :existing-name="preview ? 'Текущее фото' : ''"
    :label="label"
    :accept="AVATAR_FILE_TYPES.join(',')"
    :hint="`JPG, PNG · до ${formatSize(MAX_AVATAR_FILE_SIZE)}`"
    placeholder="Перетащите фото или выберите на диске"
    :disabled="disabled"
    :readonly="readonly"
    :error-messages="errorMessages"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template v-if="variant === 'profile' || $slots.content" #content="actions">
      <slot name="content" v-bind="actions">
        <div class="avatar-input__profile">
          <VAvatar
            class="avatar-input__profile-avatar"
            size="104"
          >
            <VImg
              v-if="preview"
              :src="preview"
              alt="Фото профиля"
              cover
            />
            <VIcon
              v-else
              icon="mdi-account-outline"
              size="48"
            />
          </VAvatar>
          <div class="avatar-input__profile-info">
            <h3 class="avatar-input__profile-title">Фото профиля</h3>
            <p class="avatar-input__profile-hint">JPG, PNG · до 5 МБ</p>
          </div>
          <div v-if="!readonly" class="avatar-input__profile-actions">
            <ButtonComponent
              :title="preview ? 'Заменить фото' : 'Выбрать фото'"
              buttonType="cancel"
              type="button"
              :disabled="disabled"
              @click="actions.open"
            />
            <VBtn
              v-if="modelValue || preview"
              icon="mdi-close"
              variant="text"
              size="small"
              type="button"
              aria-label="Очистить выбранное фото"
              :disabled="disabled"
              @click="actions.clear"
            />
          </div>
        </div>
      </slot>
    </template>
    <template #preview>
      <VAvatar class="avatar-input__avatar" size="40">
        <VImg
          v-if="preview"
          :src="preview"
          alt="Аватар пользователя"
          cover
        />
        <VIcon v-else icon="mdi-account-outline" size="24" />
      </VAvatar>
    </template>
  </FileInput>
</template>

<script setup lang="ts">
import FileInput from './FileInput.vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import {
  AVATAR_FILE_TYPES,
  MAX_AVATAR_FILE_SIZE,
} from '@/logic/constants/fileConstants';
import { formatSize } from '@/logic/utils/fileUtils';

interface AvatarInputProps {
  modelValue?: File | null;
  preview?: string;
  label?: string;
  disabled?: boolean;
  readonly?: boolean;
  errorMessages?: string[];
  variant?: 'default' | 'profile';
}

defineProps<AvatarInputProps>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: File | null): void;
}>();
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.avatar-input__avatar {
  flex-shrink: 0;
  background: $color-bg-muted;
  color: $color-muted;
}

.avatar-input {
  &__profile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    text-align: center;
  }

  &__profile-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  &__profile-avatar {
    background: rgb(var(--v-theme-primary));
    color: #fff;
  }

  &__profile-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: $color-primary-text;
  }

  &__profile-hint {
    margin: 8px 0 0;
    font-size: 0.875rem;
    color: $color-secondary-text;
  }
}
</style>
