<template>
  <BaseForm
    title="Данные профиля"
    :form-type="FormTypes.EDIT"
    :is-loading="isLoading"
    :validation="v"
    class="profile-form"
    :submit="save"
    @cancel="reset"
  >
    <template #actions-hint>
      <p class="profile-form__hint">
        Изменения фото сохраняются по кнопке «Сохранить».
      </p>
    </template>
    <div class="profile-form__layout">
      <aside class="profile-form__photo">
        <AvatarInput
          :model-value="form.avatar"
          variant="profile"
          :preview="avatarPreview"
          :disabled="isLoading"
          :error-messages="v.avatar.$errors.map((e: any) => e.$message)"
          @update:model-value="applyAvatar"
        />
      </aside>
      <div class="profile-form__details">
        <div class="profile-form__heading">
          <span class="profile-form__eyebrow">Учётная запись</span>
          <h2 class="profile-form__title">Данные профиля</h2>
        </div>
        <div class="profile-form__row">
          <span class="profile-form__label">Логин</span>
          <div class="profile-form__login">{{ data.userName }}</div>
        </div>
        <div class="profile-form__row">
          <span class="profile-form__label">Роль</span>
          <div class="profile-form__role">
            <VIcon icon="mdi-shield-outline" size="22" />
            <span>{{ roleName }}</span>
          </div>
        </div>
        <div class="profile-form__password">
          <div class="profile-form__password-info">
            <VIcon
              class="profile-form__password-icon"
              icon="mdi-key-outline"
              size="26"
            />
            <div>
              <h3 class="profile-form__password-title">Пароль</h3>
              <p class="profile-form__password-hint">Для входа в систему</p>
            </div>
          </div>
          <ButtonComponent
            title="Изменить пароль"
            buttonType="cancel"
            type="button"
            :disabled="isLoading"
            @click="emit('change-password')"
          />
        </div>
      </div>
    </div>
  </BaseForm>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import useVuelidate from '@vuelidate/core';
import BaseForm from './BaseForm.vue';
import AvatarInput from '../inputs/AvatarInput.vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import { useAvatar } from '@/logic/composables/useAvatar';
import { getRoleName } from '@/logic/constants/roles';
import { FormTypes } from '@/logic/types/FormTypes';
import type { User } from '@/logic/types/forms/UserFormModel';
import { userRules } from '@/logic/validation/userValidation';
import { useUserStore } from '@/store/usersStore';

const props = defineProps<{ data: User }>();
const emit = defineEmits<{
  (e: 'save', user: User): void;
  (e: 'change-password'): void;
}>();

const store = useUserStore();
const form = ref<{ avatar: File | null }>({
  avatar: null,
});

const v = useVuelidate({ avatar: userRules.avatar }, form);

const { avatarPreview, avatarRemoved, applyAvatar, resetAvatar } = useAvatar(
  form,
  () => v.value.avatar,
  () => props.data.avatar,
);

const isLoading = computed(() => store.loading);
const roleName = computed(() => getRoleName(props.data.roleId));

const reset = () => {
  resetAvatar();
};

const save = async (): Promise<boolean> => {
  if (isLoading.value) return false;
  if (!form.value.avatar && !avatarRemoved.value) return false;

  const data = new FormData();
  if (form.value.avatar) {
    data.append('avatar', form.value.avatar);
  } else {
    data.append('removeAvatar', 'true');
  }

  const user = await store.updateUser(props.data.id, data);
  emit('save', user);

  return true;
};
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.profile-form {
  max-width: 1200px;
  border: 1px solid $color-line;
  border-radius: 4px;
  box-shadow: none;

  :deep(.base-form__header) {
    display: none;
  }

  :deep(.base-form__content) {
    padding: 0;
    gap: 0;
  }

  :deep(.base-form__actions) {
    padding: 20px 28px;
    gap: 12px;
  }

  &__layout {
    display: flex;
    flex-wrap: wrap;
  }

  &__photo {
    flex: 1 1 260px;
    min-width: 0;
    padding: 48px 28px;
    box-sizing: border-box;
    background: $color-bg-muted;
    border-right: 1px solid $color-line;
  }

  &__hint {
    align-self: center;
    margin: 0 auto 0 0;
    font-size: 0.875rem;
    color: $color-secondary-text;
  }

  &__details {
    flex: 3 1 480px;
    min-width: 0;
    padding: 32px 36px 40px;
    box-sizing: border-box;
  }

  &__heading {
    margin-bottom: 24px;
  }

  &__eyebrow {
    display: block;
    margin-bottom: 8px;
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgb(var(--v-theme-primary));
  }

  &__title {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: $color-primary-text;
  }

  &__row {
    display: grid;
    grid-template-columns: 132px minmax(0, 1fr);
    align-items: center;
    gap: 20px;
    min-height: 64px;
    border-bottom: 1px solid $color-line;
  }

  &__label {
    font-size: 0.9375rem;
    font-weight: 500;
    color: $color-secondary-text;
  }

  &__login {
    overflow-wrap: anywhere;
    font-size: 1rem;
    font-weight: 600;
    color: $color-primary-text;
  }

  &__role {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    font-size: 1rem;
    color: $color-primary-text;

    .v-icon {
      flex-shrink: 0;
      color: rgb(var(--v-theme-primary));
    }
  }

  &__password {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-top: 40px;
    padding-top: 28px;
    border-top: 1px solid $color-line;
  }

  &__password-info {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__password-icon {
    color: rgb(var(--v-theme-primary));
  }

  &__password-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: $color-primary-text;
  }

  &__password-hint {
    margin: 6px 0 0;
    font-size: 0.875rem;
    color: $color-secondary-text;
  }
}
</style>
