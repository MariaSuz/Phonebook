<template>
  <BaseForm
    :title="formTitle"
    :form-type="formType"
    :is-loading="isLoading"
    :validation="v"
    class="file-form"
    @cancel="emit('cancel')"
    :submit="save"
  >
    <template v-slot:header>
      <div class="file-form__eyebrow">{{ eyebrowText }}</div>
      <h2 class="file-form__title font-heading">{{ titleText }}</h2>
    </template>
    <FileInput
      :model-value="file.fileContent"
      :accept="DOCUMENT_FILE_TYPES.join(',')"
      hint="PDF, DOC, DOCX, XLS, XLSX, TXT, ODS, JPG, PNG · до 20 МБ"
      :disabled="isLoading"
      :readonly="disabled"
      :error-messages="v.fileContent.$errors.map((e: any) => e.$message)"
      @update:model-value="applyFile"
    >
      <template v-if="isLoading" #actions>
        <span class="file-form__file-progress-text">
          {{ formatSize(uploadedBytes) }} / {{ formattedSize }}
        </span>
      </template>
    </FileInput>
    <div class="file-form__field">
      <TextField
        v-model="file.fileName"
        label="Имя файла"
        placeholder="Например: Правила безопасности"
        icon="mdi-file-outline"
        :disabled="isLoading"
        :readonly="disabled"
      />
      <p class="file-form__hint">Так документ будет называться в списке</p>
    </div>
    <Select
      v-model="file.groupId"
      label="Группа документов"
      :items="FILE_GROUPS"
      item-title="title"
      item-value="value"
      placeholder="Выберите группу"
      icon="mdi-folder-outline"
      :disabled="isLoading"
      :readonly="disabled"
      :error-messages="v.groupId.$errors.map((e: any) => e.$message)"
      :error="v.groupId.$error"
      @blur="v.groupId.$touch"
    />
    <TextField
      v-model="file.description"
      label="Описание"
      placeholder="Необязательно"
      icon="mdi-format-align-left"
      :disabled="isLoading"
      :readonly="disabled"
    />
  </BaseForm>
</template>

<script setup lang="ts">
import type { FileUploadModel } from '@/logic/types/forms/FileFormModel';
import { FormTypes } from '@/logic/types/FormTypes';
import { computed, ref } from 'vue';
import TextField from '@/components/inputs/TextField.vue';
import Select from '@/components/inputs/Select.vue';
import { useVuelidate } from '@vuelidate/core';
import { fileRules } from '@/logic/validation/fileValidation';
import { useFileStore } from '@/store/filesStore';
import BaseForm from './BaseForm.vue';
import FileInput from '@/components/inputs/FileInput.vue';
import { FILE_GROUPS } from '@/logic/constants/fileGroups';
import { DOCUMENT_FILE_TYPES } from '@/logic/constants/fileConstants';
import { formatSize } from '@/logic/utils/fileUtils';

const store = useFileStore();
interface fileProps {
  formType: FormTypes;
}

const props = defineProps<fileProps>();

const createfile = (): FileUploadModel => ({
  fileName: '',
  fileContent: null,
  description: '',
  groupId: null,
});
const file = ref<FileUploadModel>(createfile());
const v = useVuelidate(fileRules, file);
const emit = defineEmits(['cancel']);
const isLoading = computed(() => store.loading);
const disabled = computed(() => props.formType === FormTypes.SHOW);

const uploadedBytes = ref(0);

const formTitle = computed(() => {
   switch (props.formType) {
    case FormTypes.ADD:
      return `Добавление нового документа`;
    default:
      return `Просмотр документа`;
  };
});

const eyebrowText = computed(() =>
  props.formType === FormTypes.ADD ? 'Новый документ' : 'Документ',
);

const titleText = computed(() =>
  props.formType === FormTypes.ADD ? 'Добавление документа' : (file.value.fileName || 'Просмотр документа'),
);

const formattedSize = computed(() => formatSize(file.value.fileContent?.size ?? 0));

const applyFile = (selected: File | null) => {
  file.value.fileContent = selected;
  if (selected) {
    v.value.fileContent.$touch();
  } else {
    v.value.fileContent.$reset();
  }
};

const save = async () => {
  uploadedBytes.value = 0;
  if (props.formType === FormTypes.ADD) {
    await store.uploadFile(
      {
        fileName: file.value.fileName,
        fileContent: file.value.fileContent,
        description: file.value.description,
        groupId: file.value.groupId,
      },
      (loaded) => { uploadedBytes.value = loaded; },
    );
  }
};
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.file-form {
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

  &__file-progress-text {
    flex-shrink: 0;
    font-size: 0.8rem;
    color: $color-secondary-text;
  }

  &__hint {
    margin: 6px 0 0;
    font-size: 0.8rem;
    color: $color-secondary-text;
  }
}
</style>
