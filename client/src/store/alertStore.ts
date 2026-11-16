import { defineStore } from 'pinia';
import { ref } from 'vue';

export const ALERT_DURATION = 5000;
export const ALERT_SUCCESS_DURATION = 2000;

type AlertType = 'success' | 'error';

interface Alert {
  message: string;
  type: AlertType;
  duration: number;
  id: number;
}

export const useAlertStore = defineStore('alert', () => {
  const alert = ref<Alert | null>(null);
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  function clearTimer() {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  }

  function show(type: AlertType, message: string, duration: number) {
    clearTimer();
    alert.value= {
      message,
      type,
      duration,
      id: Date.now(),
    };
    timeoutId = setTimeout(() => {
      clear();
    }, duration);
  }

  function error(message: string) {
    show('error', message, ALERT_DURATION);
  }

  function success(message: string) {
    show('success', message, ALERT_SUCCESS_DURATION);
  }

  function clear() {
    clearTimer();
    alert.value= null;
  }
  return {
    alert,
    error,
    success,
    clear,
  }
});
