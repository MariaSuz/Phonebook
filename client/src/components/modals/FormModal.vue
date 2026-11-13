<template>
  <Modal
    v-model="show"
    :width="width"
  >
    <Component
      :is="formComponent"
      :key="`${formType}-${id ?? ''}`"
      :data="data"
      :id="id"
      :department-id="departmentId"
      :form-type="formType"
      @cancel="close"
    />
  </Modal>
</template>

<script setup lang="ts">
import Modal from '@/components/modals/Modal.vue';
import { FormTypes } from '@/logic/types/FormTypes';
import type { Component } from 'vue';

interface ModalProps {
  data?: any;
  formComponent: Component;
  formType: FormTypes;
  id?: number;
  departmentId?: number;
  width?: string | number;
}

withDefaults(defineProps<ModalProps>(), {
  width: 750,
});

const emit = defineEmits<{
  (e: 'cancel'): void;
}>();

const show = defineModel<boolean>({ required: true });

const close = () => {
  show.value = false;
  emit('cancel');
};
</script>
