<template>
  <Modal
    v-model="show"
    class="dialog-card"
    :max-width="maxWidth"
    @close="emits('close')"
  >
    <div
      v-if="eyebrow"
      class="dialog-card__eyebrow"
    >
      {{ eyebrow }}
    </div>
    <div class="dialog-card__body">
      <div
        class="dialog-card__icon"
        :class="`dialog-card__icon--${iconVariant}`"
      >
        <VIcon
          :icon="icon"
          :size="iconSize"
          :color="iconVariant === 'tonal' ? 'primary' : 'white'"
        />
      </div>
      <h3 class="dialog-card__title font-heading">{{ title }}</h3>
      <slot />
    </div>
    <template #footer>
      <div class="dialog-card__footer">
        <slot name="actions" />
      </div>
    </template>
  </Modal>
</template>

<script setup lang="ts">
import Modal from '@/components/modals/Modal.vue';

interface DialogCardProps {
  icon: string;
  title: string;
  eyebrow?: string;
  iconVariant?: 'solid' | 'tonal';
  iconSize?: string | number;
  maxWidth?: string | number;
}

withDefaults(defineProps<DialogCardProps>(), {
  iconVariant: 'solid',
  iconSize: 28,
  maxWidth: 440,
});
const emits = defineEmits<{
  (e: 'close'): void;
}>();

const show = defineModel<boolean>({ required: true });
</script>

<style lang="scss">
@import '@/styles/colors';

.dialog-card {
  &__eyebrow {
    padding: 20px 44px 0 24px;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: $color-secondary-text;

    & + .dialog-card__body {
      padding-top: 16px;
    }
  }

  &__body {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 8px;
    padding: 28px 32px 24px;
  }

  &__icon {
    width: 56px;
    height: 56px;
    flex-shrink: 0;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 8px;

    &--solid {
      background: rgb(var(--v-theme-primary));
    }

    &--tonal {
      background: rgba(var(--v-theme-primary), 0.1);
    }
  }

  &__title {
    margin: 0;
    font-size: 1.125rem;
    font-weight: 700;
    color: $color-primary-text;
  }

  &__text {
    margin: 4px 0 0;
    font-size: 0.95rem;
    line-height: 1.5;
    color: $color-primary-text;

    strong {
      font-weight: 700;
    }

    &--muted {
      color: $color-secondary-text;
    }

    &--accent {
      font-weight: 700;
      color: rgb(var(--v-theme-accent));
    }
  }

  &__note {
    margin: 0;
    font-size: 0.85rem;
    line-height: 1.5;
    color: $color-secondary-text;
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 20px 24px 24px;
    border-top: 1px solid $color-line;
  }
}
</style>
