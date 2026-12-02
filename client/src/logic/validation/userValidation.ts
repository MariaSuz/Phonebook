import { helpers, required, minLength } from '@vuelidate/validators';
import {
  AVATAR_FILE_TYPES,
  MAX_AVATAR_FILE_SIZE,
} from '@/logic/constants/fileConstants';
import { validFileSize, validFileType } from '../utils/fileUtils';

export const userRules = {
  userName: {
    required: helpers.withMessage(
      'Имя пользователя обязательно для заполнения',
      required,
    ),
    minLength: helpers.withMessage(
      'Логин должен содержать минимум 2 символа',
      minLength(2),
    ),
    // запрет на пробелы
    noSpaces: helpers.withMessage(
      'Логин не может содержать пробелы',
      (value: string) => !value || !/\s/.test(value),
    ),
  },
  password: {
    required: helpers.withMessage('Пароль обязателен для заполнения', required),
    minLength: helpers.withMessage(
      'Пароль должен содержать минимум 2 символа',
      minLength(2),
    ),
    // нет пробелов
    noSpaces: helpers.withMessage(
      'Пароль не может содержать пробелы',
      (value: string) => !value || !/\s/.test(value),
    ),
  },
  avatar: {
    fileType: helpers.withMessage(
      'Разрешены только JPG и PNG',
      (value?: File | null) => validFileType(value, AVATAR_FILE_TYPES),
    ),
    fileSize: helpers.withMessage(
      'Максимальный размер фото 5 МБ',
      (value?: File | null) => validFileSize(value, MAX_AVATAR_FILE_SIZE),
    ),
  },
};

export const changePasswordRules = {
  currentPassword: {
    required: helpers.withMessage('Введите текущий пароль', (value: string | null) => !!value),
  },
  password: userRules.password,
};
