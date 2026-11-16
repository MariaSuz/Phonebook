<template>
  <Transition name="feedback">
    <div
      v-if="feedback"
      ref="feedbackRef"
      :key="feedback.id"
      class="feedback"
      :class="[`feedback--${feedback.type}`, { 'feedback--page': page }]"
      :role="isError ? 'alert' : 'status'"
      @click="onClick"
    >
      <VIcon
        class="feedback__icon"
        :icon="isError ? 'mdi-alert-circle-outline' : 'mdi-check-circle-outline'"
        size="20"
      />
      <div class="feedback__body">
        <div class="feedback__title">{{ isError ? 'Ошибка' : 'Успех' }}</div>
        <div
          v-if="feedback.message"
          class="feedback__message"
        >
          {{ feedback.message }}
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { ActionFeedback } from '@/logic/composables/useActionFeedback';

const props = defineProps<{
  feedback: ActionFeedback | null;
  page?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();


const feedbackRef = ref<HTMLElement | null>(null);
const isError = computed(() => props.feedback?.type === 'error');


//Закрытие ошибки при клике
const onClick = () => {
  if (isError.value) emit('close');
};

//Вниз прокручиваем при отправке и показе
watch(
  () => props.feedback?.id,
  (id) => {
    if (!id || props.page) return;
    feedbackRef.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  { flush: 'post' },
);
</script>

<style lang="scss">
@import '@/styles/colors';

.feedback {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 18px 14px 22px;
  margin: 0 28px 28px;
  border: 1px solid $color-line;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
  color: $color-primary-text;
  text-align: left;
  box-shadow: 0 8px 24px rgba(43, 31, 31, 0.12);

  // Цвет типа — только в полосе слева и иконке
  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 4px;
    background: var(--feedback-accent);
  }

  &--success {
    --feedback-accent: #{$color-result-success};
  }

  &--error {
    --feedback-accent: #{$color-result-error};
    cursor: pointer;
  }

  &--page {
    position: fixed;
    left: 50%;
    bottom: 28px;
    z-index: 3000;
    width: min(460px, calc(100vw - 32px));
    margin: 0 0 0 calc(min(460px, 100vw - 32px) / -2);
    padding: 12px 16px 12px 20px;
    box-shadow: 0 12px 28px rgba(43, 31, 31, 0.16);

    .feedback__title {
      font-size: 15px;
    }

    .feedback__message {
      font-size: 13px;
    }
  }

  &__icon {
    flex-shrink: 0;
    margin-top: 1px;
    color: var(--feedback-accent);
  }

  &__body {
    min-width: 0;
  }

  &__title {
    font-weight: 600;
    line-height: 1.4;
  }

  &__message {
    margin-top: 2px;
    font-size: 0.85rem;
    color: $color-secondary-text;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
}

.feedback-enter-active,
.feedback-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.feedback-enter-from,
.feedback-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>