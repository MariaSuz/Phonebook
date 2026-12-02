<template>
  <div
    class="phone-book-not-found"
    role="status"
  >
    <SearchEmptyIllustration class="phone-book-not-found-image" />
    <div class="phone-book-not-found-content">
      <h2 class="phone-book-not-found-title font-heading">Ничего не найдено</h2>
      <p class="phone-book-not-found-text">
        По запросу «{{ searchValue }}» {{ isDepartmentSearch ? 'отделы не найдены' : 'нет сотрудников или отделов' }}.
      </p>
      <p class="phone-book-not-found-text">
        Проверьте написанное или попробуйте другой запрос
      </p>
      <ButtonComponent
        title="Сбросить поиск"
        buttonType="save"
        class="phone-book-not-found-button"
        @click="emit('reset')"
      />
      <p class="phone-book-not-found-hint">
        {{ isDepartmentSearch ? 'Можно искать по названию отдела' : 'Можно искать по ФИО, должности, кабинету или телефону' }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import SearchEmptyIllustration from '@/assets/svg/SearchEmptyIllustration.vue';

defineProps<{
  searchValue: string;
  isDepartmentSearch: boolean;
}>();

const emit = defineEmits<{
  (e: 'reset'): void;
}>();
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.phone-book-not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 56px;
  max-width: 1100px;
  margin: 0 auto;
  padding: 100px 24px;

  &-image {
    width: 300px;
    height: auto;
    flex-shrink: 0;
  }

  &-content {
    flex: 1;
    min-width: 0;
  }

  &-title {
    margin: 0 0 16px;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.25;
    color: $color-primary-text;
  }

  &-text {
    margin: 0;
    font-size: 1rem;
    line-height: 1.6;
    color: $color-primary-text;
  }

  &-button {
    margin-top: 28px;
  }

  &-hint {
    margin: 24px 0 0;
    font-size: 0.875rem;
    line-height: 1.5;
    color: $color-secondary-text;
  }
}
</style>
