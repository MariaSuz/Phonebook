<template>
  <div class="error-state">
    <span class="error-state__icon">
      <VIcon
        icon="mdi-alert-circle-outline"
        size="30"
      />
    </span>
    <h2 class="error-state__title font-heading">{{ title }}</h2>
    <p class="error-state__text">{{ info.text }}</p>
    <ButtonComponent
      v-if="info.canRetry"
      title="Обновить"
      prepend-icon="mdi-refresh"
      buttonType="save"
      :loading="loading"
      :disabled="loading"
      @click="emit('retry')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import { getLoadErrorInfo } from '@/logic/utils/errorUtils';

const props = defineProps<{
  title: string;
  error: unknown;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'retry'): void;
}>();

const info = computed(() => getLoadErrorInfo(props.error));
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 420px;
  padding: 40px 20px;
  text-align: center;
  background: rgb(var(--v-theme-surface));
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(43, 31, 31, 0.1);

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: $color-bg-muted;
    color: $color-border;
  }

  &__title {
    margin: 4px 0 0;
    font-size: 1.6rem;
    font-weight: 700;
    color: $color-primary-text;
  }

  &__text {
    max-width: 420px;
    margin: 0 0 6px;
    font-size: 0.9rem;
    line-height: 1.5;
    color: $color-secondary-text;
  }
}
</style>
