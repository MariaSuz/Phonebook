import { isAxiosError } from 'axios';
import { useAlertStore } from '@/store/alertStore';

const DEFAULT_MESSAGE = 'Произошла неизвестная ошибка';

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || DEFAULT_MESSAGE;
  }
  if (error instanceof Error) {
    return error.message || DEFAULT_MESSAGE;
  }
  return DEFAULT_MESSAGE;
}

export function showError(error: unknown): never {
  useAlertStore().error(getErrorMessage(error));
  throw error;
}

export interface LoadErrorInfo {
  text: string;
  canRetry: boolean;
}

// Текст для экрана «не удалось загрузить»: по-человечески, без кодов
export function getLoadErrorInfo(error: unknown): LoadErrorInfo {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (!error.response) {
      return { text: 'Нет связи с сервером. Проверьте подключение и обновите страницу.', canRetry: true };
    }
    if (status === 403) {
      return { text: 'У вас нет доступа к этому разделу.', canRetry: false };
    }
    if (status && status >= 500) {
      return { text: 'Сервер временно недоступен. Попробуйте обновить страницу через пару минут.', canRetry: true };
    }
  }
  return { text: getErrorMessage(error), canRetry: true };
}
