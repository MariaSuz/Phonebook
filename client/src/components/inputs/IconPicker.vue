<template>
  <div class="icon-picker">
    <div class="icon-picker__head">
      <span class="icon-picker__label">{{ label }}</span>
      <span class="icon-picker__value">{{ modelValue }}</span>
    </div>
    <div
      class="icon-picker__grid"
      role="radiogroup"
      :aria-label="label"
    >
      <button
        v-for="item in items"
        :key="item.icon"
        type="button"
        role="radio"
        class="icon-picker__item"
        :class="{ 'icon-picker__item--active': item.icon === modelValue }"
        :aria-checked="item.icon === modelValue"
        :disabled="disabled"
        @click="emit('update:modelValue', item.icon)"
      >
        <VIcon
          :icon="item.icon"
          size="26"
        />
        <span class="icon-picker__caption">{{ item.title }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface IconOption {
  icon: string;
  title: string;
}

interface IconPickerProps {
  modelValue?: string;
  label?: string;
  disabled?: boolean;
  items?: IconOption[];
}

withDefaults(defineProps<IconPickerProps>(), {
  label: 'Иконка',
  items: () => [
    { icon: 'mdi-web', title: 'Сайт' },
    { icon: 'mdi-database', title: 'База данных' },
    { icon: 'mdi-server', title: 'Сервер' },
    { icon: 'mdi-email-outline', title: 'Почта' },
    { icon: 'mdi-cloud-outline', title: 'Облако' },
  ],
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.icon-picker {
  margin-bottom: 22px;

  &__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  &__label {
    font-weight: 700;
    color: $color-primary-text;
  }

  &__value {
    font-size: 0.85rem;
    color: $color-muted;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
  }

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 92px;
    padding: 10px 6px;
    border: 1px solid $color-line;
    border-radius: 6px;
    background: #fff;
    color: $color-secondary-text;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s, color 0.15s;

    &:hover:not(:disabled),
    &:focus-visible {
      border-color: $color-border-hover;
      color: $color-primary-text;
      outline: none;
    }

    &:disabled {
      opacity: 0.6;
      cursor: default;
    }

    &--active {
      border: 2px solid $color-border;
      background: $color-bg-muted;
      color: $color-border;
      font-weight: 700;
    }
  }

  &__caption {
    font-size: 0.8rem;
    line-height: 1.2;
    text-align: center;
  }
}
</style>