<template>
  <VBtnToggle
    v-model="model"
    mandatory
    divided
    variant="outlined"
    density="comfortable"
    role="group"
    :aria-label="label"
    class="button-toggle"
  >
    <VBtn
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :aria-pressed="model === option.value"
      :disabled="disabled"
    >
      {{ option.label }}
    </VBtn>
  </VBtnToggle>
</template>

<script setup lang="ts" generic="Value extends string | number">
defineProps<{
  options: readonly { value: Value; label: string }[];
  label: string;
  disabled?: boolean;
}>();

const model = defineModel<Value>({ required: true });
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.button-toggle {
  border-radius: 4px;
  outline: 1px solid $color-line;
  outline-offset: -1px;

  .v-btn {
    color: $color-secondary-text;
    border: 0;
    text-transform: none;
    letter-spacing: normal;
    font-weight: 600;
    }
    &:hover {
      background: $color-bg-muted !important;
      box-shadow: none !important;
    }

  .v-btn--active {
    --v-activated-opacity: 0;
    background: rgb(var(--v-theme-primary));
    color: rgb(var(--v-theme-on-primary));
  }
}
</style>
