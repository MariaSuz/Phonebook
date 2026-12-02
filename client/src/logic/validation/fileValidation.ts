import { helpers, required } from '@vuelidate/validators';
import {
  DOCUMENT_FILE_TYPES,
  MAX_DOCUMENT_FILE_SIZE,
} from '@/logic/constants/fileConstants';
import { validFileSize, validFileType } from '../utils/fileUtils';


export const fileRules = {
  groupId: {
    required: helpers.withMessage('Выберите группу документов', required),
  },
  fileContent: {
    required: helpers.withMessage('Обязательно для заполнения', required),
    fileType: helpers.withMessage(
      'Неверный тип файла. Разрешены: PDF, JPG, PNG, TXT, Excel файлы, Word файлы',
      (value: File | null) => validFileType(value, DOCUMENT_FILE_TYPES),
    ),
    fileSize: helpers.withMessage(
      'Максимальный размер файла — 20 МБ',
      (value: File | null) => validFileSize(value, MAX_DOCUMENT_FILE_SIZE),
    ),
  },
};
