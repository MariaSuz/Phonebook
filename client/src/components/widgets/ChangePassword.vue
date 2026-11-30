<template>
  <Modal
    v-model="show"
    width="420"
    :hide-close="isSubmitting"
    :persistent="isSubmitting"
    @close="close"
  >
    <div class="change-password__header">
      <span class="change-password__eyebrow">Учётная запись</span>
      <h3 class="change-password__title font-heading">Изменение пароля</h3>
      <p class="change-password__subtitle">{{ userLabel }}</p>
    </div>
    <div class="change-password__content">
      <TextField
        v-model="authForm.currentPassword"
        label="Текущий пароль"
        placeholder="Введите текущий пароль"
        icon="mdi-lock"
        type="password"
        autocomplete="current-password"
        hide-details="auto"
        :disabled="isSubmitting"
        :error="!!currentPasswordError || v.currentPassword.$error"
        :error-messages="currentPasswordErrors"
        @update:model-value="currentPasswordError = ''"
        @blur="v.currentPassword.$touch"
        @keydown.enter="sendChangePasswordForm"
      />
      <TextField
        v-model="authForm.password"
        label="Новый пароль"
        placeholder="Введите новый пароль"
        icon="mdi-lock"
        type="password"
        autocomplete="new-password"
        hide-details="auto"
        :disabled="isSubmitting"
        :error-messages="v.password.$errors.map(error => error.$message)"
        :error="v.password.$error"
        @blur="v.password.$touch"
        @keydown.enter="sendChangePasswordForm"
      />
      <div
        v-if="isSubmitting"
        class="change-password__status"
      >
        <VProgressCircular
          indeterminate
          size="16"
          width="2"
          color="primary"
        />
        <span>Сохраняем новый пароль. Повторный вход не потребуется.</span>
      </div>
      <ul
        v-else
        class="change-password__rules"
      >
        <li
          v-for="rule in passwordRules"
          :key="rule.key"
          class="change-password__rule"
          :class="ruleStateClass(rule.valid)"
        >
          <VIcon
            :icon="ruleIcon(rule.valid)"
            size="14"
          />
          {{ rule.label }}
        </li>
      </ul>
    </div>
    <template #footer>
      <div class="change-password__actions">
        <ButtonComponent
          title="Отмена"
          buttonType="cancel"
          :disabled="isSubmitting"
          @click="close"
        />
        <ButtonComponent
          :title="isSubmitting ? 'Сохранение...' : 'Сохранить'"
          :loading="isSubmitting"
          :disabled="!authForm.currentPassword || !authForm.password || isSubmitting"
          buttonType="save"
          @click="sendChangePasswordForm"
        />
      </div>
    </template>
  </Modal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useVuelidate } from '@vuelidate/core';
import Modal from '@/components/modals/Modal.vue';
import TextField from '@/components/inputs/TextField.vue';
import ButtonComponent from '@/components/buttons/ButtonComponent.vue';
import { changePasswordRules } from '@/logic/validation/userValidation';
import { useAuthStore } from '@/store/authStore';
import { getRoleName } from '@/logic/constants/roles';
import { useAlertStore } from '@/store/alertStore';

interface ChangePasswordEmits {
  (e: 'save'): void;
  (e: 'cancel'): void;
}

const emits = defineEmits<ChangePasswordEmits>();
const show = defineModel<boolean>({ required: true });

const authStore = useAuthStore();
const alertStore = useAlertStore();

const authForm = ref({ currentPassword: '', password: '' });
const currentPasswordError = ref('');
const isSubmitting = ref(false);
const v = useVuelidate(changePasswordRules, authForm);

const currentPasswordErrors = computed(() =>
  currentPasswordError.value ? [currentPasswordError.value] : v.value.currentPassword.$errors.map(error => error.$message),
);

const roleName = computed(() => getRoleName(authStore.authUser?.roleId));

const userLabel = computed(() => [authStore.authUser?.userName, roleName.value].filter(Boolean).join(' · '));

const isDirty = computed(() => !!authForm.value.password);

const passwordRules = computed(() => [
  {
    key: 'minLength',
    label: 'Минимум 2 символа',
    valid: isDirty.value ? authForm.value.password.length >= 2 : null,
  },
  {
    key: 'noSpaces',
    label: 'Без пробелов',
    valid: isDirty.value ? !/\s/.test(authForm.value.password) : null,
  },
]);

const ruleStateClass = (valid: boolean | null) => {
  if (valid === null) return 'is-neutral';
  return valid ? 'is-valid' : 'is-invalid';
};

const ruleIcon = (valid: boolean | null) => {
  if (valid === null) return 'mdi-circle-outline';
  return valid ? 'mdi-check' : 'mdi-close';
};

watch(show, (visible) => {
  if (visible) return;
  authForm.value = { currentPassword: '', password: '' };
  currentPasswordError.value = '';
  v.value.$reset();
});

const close = () => {
  if (isSubmitting.value) return;
  show.value = false;
  emits('cancel');
};

const sendChangePasswordForm = async () => {
  if (isSubmitting.value) return;
  alertStore.clear();
  currentPasswordError.value = '';
  isSubmitting.value = true;
  try {
    if (!(await v.value.$validate())) return;

    const result = await authStore.changePassword({
      currentPassword: authForm.value.currentPassword,
      newPassword: authForm.value.password,
    });

    if (!result.success) {
      if (result.invalidCurrentPassword) {
        currentPasswordError.value = result.error;
      } else {
        alertStore.error(result.error);
      }
      return;
    }
  } finally {
    isSubmitting.value = false;
  }

  alertStore.success('Пароль изменён');
  show.value = false;
  emits('save');
};
</script>
<style scoped lang="scss">
@import '@/styles/colors';

.change-password {
  &__header {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 28px 32px 20px;
    border-bottom: 1px solid $color-line;
  }

  &__eyebrow {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: $color-secondary-text;
  }

  &__title {
    margin: 0;
    font-size: 1.125rem;
    font-weight: 700;
    color: $color-primary-text;
  }

  &__subtitle {
    margin: 0;
    font-size: 0.85rem;
    color: $color-secondary-text;
  }

  &__content {
    padding: 24px 28px 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__status {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    background: $color-bg-muted;
    border-radius: 4px;
    font-size: 0.85rem;
    color: $color-secondary-text;
    line-height: 1.4;
  }

  &__rules {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 12px 14px;
    list-style: none;
    background: $color-bg-muted;
    border-radius: 4px;
  }

  &__rule {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.82rem;
    color: $color-secondary-text;

    .v-icon {
      color: $color-muted;
    }

    &.is-valid {
      color: $color-primary-text;

      .v-icon {
        color: rgb(var(--v-theme-success));
      }
    }

    &.is-invalid {
      color: rgb(var(--v-theme-error));

      .v-icon {
        color: rgb(var(--v-theme-error));
      }
    }
  }

  &__actions {
    display: flex;
    gap: 16px;
    padding: 20px 28px 28px;

    .btn {
      flex: 1;
    }
  }
}
</style>
