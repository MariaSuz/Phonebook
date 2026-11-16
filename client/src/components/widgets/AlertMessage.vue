<template>
  <Feedback
    :feedback="feedback"
    page
    @close="alertStore.clear()"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Feedback from '@/components/widgets/Feedback.vue';
import { useAlertStore } from '@/store/alertStore';
import type { ActionFeedback } from '@/logic/composables/useActionFeedback';

const alertStore = useAlertStore();

// Глобальное уведомление внизу страницы: результат действий и ошибки
const feedback = computed<ActionFeedback | null>(() => {
  const alert = alertStore.alert;
  if (!alert) return null;
  return {
    type: alert.type,
    message: alert.message,
    duration: alert.duration,
    id: alert.id,
  };
});
</script>
