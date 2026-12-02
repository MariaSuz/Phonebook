<template>
  <div
    class="file-input"
    @dragover.prevent="onDragOver"
    @dragleave.prevent="isDragOver = false"
    @drop.prevent="onDrop"
  >
    <div v-if="label" class="file-input__label">{{ label }}</div>
    <input
      ref="fileInputRef"
      type="file"
      :accept="accept"
      :disabled="disabled || readonly"
      hidden
      @change="onFileInputChange"
    />
    <slot name="content" :open="openFilePicker" :clear="removeFile">
      <button
        v-if="!modelValue && !existingName"
        type="button"
        class="file-input__dropzone"
        :class="{
          'file-input__dropzone--over': isDragOver,
          'file-input__dropzone--error': errorMessages.length,
        }"
        :disabled="disabled || readonly"
        @click="openFilePicker"
      >
        <VIcon icon="mdi-tray-arrow-up" size="28" />
        <span class="file-input__dropzone-title">{{ placeholder }}</span>
        <span class="file-input__meta">{{ hint }}</span>
      </button>
      <div v-else class="file-input__selected">
        <slot name="preview">
          <VIcon icon="mdi-file-document-outline" size="24" color="primary" />
        </slot>
        <div class="file-input__info">
          <div class="file-input__name">{{ modelValue?.name || existingName }}</div>
          <div class="file-input__meta">
            {{ modelValue ? `${fileExtension} · ${formatSize(modelValue.size)}` : hint }}
          </div>
        </div>
        <slot name="actions" :open="openFilePicker" :clear="removeFile">
          <div v-if="!readonly" class="file-input__actions">
            <ButtonComponent
              title="Заменить"
              buttonType="cancel"
              type="button"
              :disabled="disabled"
              @click="openFilePicker"
            />
            <VBtn
              v-if="modelValue || existingName"
              class="file-input__remove"
              icon="mdi-close"
              variant="text"
              size="small"
              type="button"
              aria-label="Очистить выбранный файл"
              :disabled="disabled"
              @click="removeFile"
            />
          </div>
        </slot>
      </div>
    </slot>
    <p v-if="errorMessages.length" class="file-input__error">
      {{ errorMessages[0] }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import { formatSize, getExtension } from '@/logic/utils/fileUtils';

interface FileInputProps {
  modelValue?: File | null;
  existingName?: string;
  label?: string;
  accept?: string;
  hint?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  errorMessages?: string[];
}

const props = withDefaults(defineProps<FileInputProps>(), {
  modelValue: null,
  placeholder: 'Перетащите файл или выберите на диске',
  errorMessages: () => [],
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: File | null): void;
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const isDragOver = ref(false);

const fileExtension = computed(() =>
  getExtension({
    fileName: props.modelValue?.name ?? '',
    contentType: props.modelValue?.type,
  }),
);

const openFilePicker = () => {
  if (props.disabled || props.readonly) return;
  fileInputRef.value?.click();
};

const onFileInputChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const selected = target.files?.[0];
  target.value = '';
  if (selected) emit('update:modelValue', selected);
};

const onDragOver = () => {
  if (props.disabled || props.readonly) return;
  isDragOver.value = true;
};

const onDrop = (event: DragEvent) => {
  isDragOver.value = false;
  if (props.disabled || props.readonly) return;
  const selected = event.dataTransfer?.files?.[0];
  if (selected) emit('update:modelValue', selected);
};

const removeFile = () => {
  if (props.readonly) return;
  emit('update:modelValue', null);
};
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.file-input {
  &__label {
    margin-bottom: 8px;
    font-weight: 500;
    color: $color-secondary-text;
  }

  &__dropzone {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
    padding: 32px 20px;
    border: 1px dashed $color-line;
    border-radius: 4px;
    background: transparent;
    color: $color-secondary-text;
    font: inherit;
    text-align: center;
    cursor: pointer;

    &:hover:not(:disabled),
    &--over {
      border-color: rgb(var(--v-theme-primary));
      background: $color-bg-muted;
    }

    &--error {
      border-color: rgb(var(--v-theme-error));
    }

    &:disabled {
      cursor: default;
      opacity: 0.6;
    }
  }

  &__dropzone-title {
    margin-top: 4px;
    font-weight: 600;
    color: $color-primary-text;
  }

  &__selected {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border: 1px solid $color-line;
    border-radius: 4px;
    background: $color-bg-muted;
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__name {
    overflow: hidden;
    font-weight: 600;
    color: $color-primary-text;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__meta {
    font-size: 0.8rem;
    color: $color-secondary-text;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  &__remove {
    color: $color-secondary-text !important;
  }

  &__error {
    margin: 8px 0 0;
    font-size: 0.8rem;
    color: rgb(var(--v-theme-error));
  }
}
</style>
