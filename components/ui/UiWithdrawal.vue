<script setup lang="ts">
import { ref, useId } from 'vue';
import UiButton from './UiButton.vue';
import UiField from './UiField.vue';

withDefaults(
  defineProps<{
    title?: string;
    referenceLabel?: string;
    nameLabel?: string;
    addressLabel?: string;
    nextLabel?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    backLabel?: string;
    statusLabel?: string;
  }>(),
  {
    title: 'Withdraw from contract',
    referenceLabel: 'Order or contract',
    nameLabel: 'Name',
    addressLabel: 'Acknowledgement address',
    nextLabel: 'Continue',
    confirmLabel: 'Confirm withdrawal',
    cancelLabel: 'Cancel',
    backLabel: 'Back',
    statusLabel: 'Withdrawal request confirmed.',
  },
);
const emit = defineEmits<{
  confirm: [{ reference: string; name: string; address: string; at: string }];
  cancel: [];
}>();
const titleId = useId();
const step = ref<'start' | 'confirm'>('start');
const reference = ref('');
const name = ref('');
const address = ref('');
const submitted = ref(false);

const continueForm = () => {
  if (reference.value.trim()) step.value = 'confirm';
};
const confirm = () => {
  submitted.value = true;
  emit('confirm', {
    reference: reference.value.trim(),
    name: name.value.trim(),
    address: address.value.trim(),
    at: new Date().toISOString(),
  });
};
</script>

<template>
  <section class="withdrawal" :aria-labelledby="titleId">
    <h2 :id="titleId">{{ title }}</h2>
    <form v-if="step === 'start'" @submit.prevent="continueForm">
      <UiField v-model="reference" :label="referenceLabel" name="reference" required />
      <div class="actions">
        <UiButton type="button" variant="outline" @click="emit('cancel')">{{
          cancelLabel
        }}</UiButton>
        <UiButton type="submit" variant="primary">{{ nextLabel }}</UiButton>
      </div>
    </form>
    <form v-else @submit.prevent="confirm">
      <UiField v-model="name" :label="nameLabel" name="name" autocomplete="name" required />
      <UiField
        v-model="address"
        :label="addressLabel"
        name="address"
        autocomplete="email"
        required
      />
      <div class="actions">
        <UiButton type="button" variant="outline" @click="step = 'start'">{{ backLabel }}</UiButton>
        <UiButton type="submit" variant="primary">{{ confirmLabel }}</UiButton>
      </div>
    </form>
    <p v-if="submitted" class="status" role="status">{{ statusLabel }}</p>
  </section>
</template>

<style scoped>
.withdrawal {
  display: grid;
  gap: var(--space-3);
  max-width: 32rem;
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  h2 {
    margin: 0;
  }
  form {
    display: grid;
    gap: var(--space-3);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
  }
  .status {
    margin: 0;
    color: var(--color-ink-700);
  }
}
</style>
