<template>
  <div class="profile">
    <Breadcrumbs current="Мой профиль" />
    <div class="profile__header">
      <h1 class="profile__title font-heading">Мой профиль</h1>
    </div>
    <div class="profile__content">
      <ProfileForm
        v-if="user"
        :data="user"
        @change-password="changePass = true"
      />
    </div>
    <ChangePassword v-model="changePass" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import Breadcrumbs from '@/components/buttons/Breadcrumbs.vue';
import ProfileForm from '@/components/forms/ProfileForm.vue';
import ChangePassword from '@/components/widgets/ChangePassword.vue';
import { useAuthStore } from '@/store/authStore';

const authStore = useAuthStore();
const user = computed(() => authStore.authUser);
const changePass = ref(false);
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.profile {
  &__header {
    margin-bottom: 44px;
  }

  &__title {
    font-size: 1.5rem;
    font-weight: 700;
    color: $color-primary-text;
    margin: 0;
  }
}
</style>
