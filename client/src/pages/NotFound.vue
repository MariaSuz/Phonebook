<template>
  <div class="not-found">
    <NotFoundIllustration class="not-found__image" />
    <div class="not-found__code">404</div>
    <h1 class="not-found__title">Страница не существует</h1>
  </div>
</template>

<script setup lang="ts">
import NotFoundIllustration from '@/assets/svg/NotFoundIllustration.vue';
</script>

<style lang="scss">
@import '@/styles/colors';

.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: calc(100vh - 160px);
  padding: 24px;
  box-sizing: border-box;
  text-align: center;

  &__image {
    width: 320px;
    max-width: 100%;
    height: auto;
  }

  &__code {
    font-family: 'Spectral', Georgia, serif;
    font-size: 112px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.02em;
    color: $color-border;
    margin-top: 8px;
  }

  &__title {
    margin: 0;
    font-family: 'Spectral', Georgia, serif;
    font-size: 28px;
    font-weight: 700;
    color: $color-primary-text;
  }
}
</style>
