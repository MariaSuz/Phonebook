import { computed, onBeforeUnmount, ref, type Ref } from 'vue';

interface AvatarValidation {
  $invalid: boolean;
  $touch(): void;
  $reset(): void;
}

export function useAvatar(
  model: Ref<{ avatar?: File | null }>,
  getValidation: () => AvatarValidation,
  getSavedAvatar: () => string | null | undefined,
) {
  const avatarPreviewUrl = ref('');
  const avatarRemoved = ref(false);

  const avatarPreview = computed(() =>
    avatarRemoved.value ? '' : avatarPreviewUrl.value || getSavedAvatar() || '',
  );

  const clearPreview = () => {
    if (avatarPreviewUrl.value) {
      URL.revokeObjectURL(avatarPreviewUrl.value);
      avatarPreviewUrl.value = '';
    }
  };

  const applyAvatar = (avatar: File | null) => {
    model.value.avatar = avatar;
    const validation = getValidation();

    if (!avatar) {
      clearPreview();
      avatarRemoved.value = !!getSavedAvatar();
      validation.$reset();
      return;
    }

    validation.$touch();
    if (validation.$invalid) return;

    clearPreview();
    avatarRemoved.value = false;
    avatarPreviewUrl.value = URL.createObjectURL(avatar);
  };

  const resetAvatar = () => {
    applyAvatar(null);
    avatarRemoved.value = false;
  };

  onBeforeUnmount(clearPreview);

  return {
    avatarPreview,
    avatarRemoved,
    applyAvatar,
    resetAvatar,
  };
}
