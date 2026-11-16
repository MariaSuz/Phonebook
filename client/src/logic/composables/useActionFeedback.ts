import { onScopeDispose, ref } from 'vue';
import { getErrorMessage } from '@/logic/utils/errorUtils';

export const ERROR_DURATION = 6000;

export interface ActionFeedback {
  type: 'success' | 'error';
  message?: string;
  duration: number;
  id: number;
}

// Ошибка внутри формы (например, неверный логин/пароль)
export function useActionFeedback() {
  const feedback = ref<ActionFeedback | null>(null);
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let counter = 0;

  function clearFeedback() {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    feedback.value = null;
  }

  function showError(error: unknown) {
    clearFeedback();
    feedback.value = {
      type: 'error',
      message: getErrorMessage(error),
      duration: ERROR_DURATION,
      id: ++counter,
    };
    timeoutId = setTimeout(clearFeedback, ERROR_DURATION);
  }

  onScopeDispose(clearFeedback);

  return { feedback, showError, clearFeedback };
}
