import { computed, reactive, ref, type WritableComputedRef } from 'vue';

export function useModals(names: string[]) {
  const active = ref<string | null>(null);
  const flags: Record<string, WritableComputedRef<boolean>> = {};

  for (const name of names) {
    flags[name] = computed({
      get: () => active.value === name,
      set: (isOpen) => {
        if (isOpen) {
          active.value = name;
        } else if (active.value === name) {
          active.value = null;
        }
      },
    });
  }

  const modals = reactive(flags) as unknown as Record<string, boolean>;

  const closeAll = () => {
    active.value = null;
  };

  return { modals, closeAll };
}
