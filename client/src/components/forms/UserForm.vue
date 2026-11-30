<template>
  <BaseForm
    :title="formTitle"
    :form-type="formType"
    :is-loading="isLoading"
    :validation="v"
    @cancel="emit('cancel')"
    :submit="save"
  >
    <template v-slot:header>
      <div class="user-form__eyebrow">Пользователи</div>
      <h2 class="user-form__title font-heading">{{ formTitle }}</h2>
      <div
        v-if="showDefaultRoleHint"
        class="user-form__subtitle"
      >
        Роль по умолчанию — редактор
      </div>
    </template>
    <TextField
      v-model="user.userName"
      label="Имя пользователя"
      placeholder="Введите логин"
      icon="mdi-account"
      hide-details="auto"
      :disabled="isLoading"
      :readonly="disabled"
      :error-messages="v.userName.$errors.map((e: any) => e.$message)"
      :error="v.userName.$error"
      @blur="v.userName.$touch"
    />
    <UserPasswordField
      v-if="showPasswordField || canReplacePassword"
      v-model="user.password"
      v-model:replace-password="replacePassword"
      :show-password-field="showPasswordField"
      :can-replace-password="canReplacePassword"
      :disabled="isLoading"
      :error-messages="v.password.$errors.map((error) => unref(error.$message))"
      :error="v.password.$error"
      @blur="v.password.$touch"
    />
    <Select
      v-model="user.roleId"
      label="Роль"
      :items="roleOptions"
      item-title="title"
      item-value="value"
      :disabled="isLoading"
      :readonly="disabled"
      icon="mdi-shield-account"
    >
      <template v-slot:item="{ item, props: itemProps }">
        <VListItem
          v-bind="itemProps"
          :title="item.raw.title"
          :subtitle="item.raw.description"
          class="user-form__role-item"
        >
          <template v-slot:prepend>
            <span
              class="user-form__role-radio"
              :class="{ 'user-form__role-radio--active': item.raw.value === user.roleId }"
            />
          </template>
        </VListItem>
      </template>
    </Select>
    <div
      v-if="user.roleId === ROLE_ADMIN"
      class="user-form__role-info"
    >
      <VIcon icon="mdi-information-outline" size="16" />
      <span>Администратор получит доступ к учётным записям и журналу аудита.</span>
    </div>
  </BaseForm>
</template>

<script setup lang="ts">
import { useUserStore } from '@/store/usersStore';
import { useAuthStore } from '@/store/authStore';
import type { User, UserCreateModel } from '@/logic/types/forms/UserFormModel';
import { FormTypes } from '@/logic/types/FormTypes';
import { ref, computed, watch, unref } from 'vue';
import TextField from '../inputs/TextField.vue';
import useVuelidate from '@vuelidate/core';
import { userRules } from '@/logic/validation/userValidation';
import Select from '../inputs/Select.vue';
import BaseForm from './BaseForm.vue';
import UserPasswordField from './UserPasswordField.vue';
import { ROLE_ADMIN, ROLE_EDITOR, ROLE_LABELS } from '@/logic/constants/roles';

interface UserProps {
  data?: User;
  formType: FormTypes;
  id?: number;
}
interface RoleOption {
  title: string;
  description: string;
  value: number;
}

const roleOptions: RoleOption[] = [
  {
    title: ROLE_LABELS[ROLE_ADMIN],
    description: 'Управление пользователями, документами и журналом аудита',
    value: ROLE_ADMIN,
  },
  {
    title: ROLE_LABELS[ROLE_EDITOR],
    description: 'Правка сотрудников и подразделений без доступа к учётным записям',
    value: ROLE_EDITOR,
  },
];

const props = defineProps<UserProps>();
const store = useUserStore();
const authStore = useAuthStore();

const createUser = (): UserCreateModel => ({
  userName: '',
  password: '',
  roleId: ROLE_EDITOR,
  avatar: '',
});
const user = ref<UserCreateModel>(
  props.data
    ? {
        userName: props.data.userName,
        roleId: props.data.roleId,
        avatar: props.data.avatar,
        password: '',
      }
    : createUser(),
);
const replacePassword = ref(false);
const canReplacePassword = computed(() =>
  props.formType === FormTypes.EDIT && authStore.isAdmin && props.id !== authStore.authUser?.id,
);
const showPasswordField = computed(() =>
  props.formType === FormTypes.ADD || (canReplacePassword.value && replacePassword.value),
);
const rules = computed(() => ({
  userName: userRules.userName,
  password: showPasswordField.value ? userRules.password : {},
}));
const v = useVuelidate(rules, user);

watch(showPasswordField, (visible) => {
  if (visible) return;
  user.value.password = '';
  v.value.password.$reset();
});
const disabled = computed(() => props.formType === FormTypes.SHOW);
const isLoading = computed(() => store.loading);

const showDefaultRoleHint = computed(
  () => props.formType === FormTypes.ADD && user.value.roleId === ROLE_EDITOR,
);

const formTitle = computed(() => {
  switch (props.formType) {
    case FormTypes.EDIT:
      return 'Редактирование пользователя';
    case FormTypes.ADD:
      return 'Добавление пользователя';
    default:
      return 'Просмотр пользователя';
  };
});

const emit = defineEmits(['cancel']);

const save = async () => {
  if (props.formType === FormTypes.EDIT) {
    const { password, ...profile } = user.value;
    await store.updateUser(props.id!, showPasswordField.value ? { ...profile, password } : profile);
  } else if (props.formType === FormTypes.ADD) {
    await store.createUser(user.value);
    await store.getUsers();
  }
};
</script>

<style scoped lang="scss">
@import '@/styles/colors';

.user-form {
  &__eyebrow {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: rgb(var(--v-theme-primary));
  }

  &__title {
    font-size: 1.5rem;
    font-weight: 700;
    color: $color-primary-text;
    margin: 4px 0 0;
  }

  &__subtitle {
    font-size: 0.85rem;
    color: $color-secondary-text;
    margin-top: 4px;
  }

  &__role-info {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 12px;
    background: $color-bg-muted;
    border-radius: 4px;
    color: $color-secondary-text;
    font-size: 0.85rem;
    margin-top: -8px;

    .v-icon {
      margin-top: 1px;
      flex-shrink: 0;
      color: rgb(var(--v-theme-primary));
    }
  }
}

.user-form__role-radio {
  display: inline-flex;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  border-radius: 50%;
  border: 1.5px solid $color-line;
  flex-shrink: 0;

  &--active {
    border-color: rgb(var(--v-theme-primary));
    border-width: 5px;
  }
}

.user-form__role-item {
  align-items: flex-start;

  :deep(.v-list-item-title) {
    font-weight: 600;
    color: $color-primary-text;
  }

  :deep(.v-list-item-subtitle) {
    white-space: normal;
    font-size: 0.8rem;
    color: $color-secondary-text;
    opacity: 1;
  }
}
</style>
