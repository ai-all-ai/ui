<script setup lang="ts">
import { ref, useId } from 'vue';
import UiButton from './UiButton.vue';
import UiField from './UiField.vue';
import UiSelect from './UiSelect.vue';

withDefaults(
  defineProps<{
    title?: string;
    emailLabel?: string;
    typeLabel?: string;
    exportLabel?: string;
    deleteLabel?: string;
    submitLabel?: string;
    statusLabel?: string;
  }>(),
  {
    title: 'Data request',
    emailLabel: 'Email',
    typeLabel: 'Request',
    exportLabel: 'Export my data',
    deleteLabel: 'Delete my data',
    submitLabel: 'Send request',
    statusLabel: 'Data request recorded.',
  },
);
const emit = defineEmits<{
  submit: [{ email: string; type: 'export' | 'delete'; at: string }];
}>();
const titleId = useId();
const email = ref('');
const type = ref<'export' | 'delete'>('export');
const submitted = ref(false);

const send = () => {
  submitted.value = true;
  emit('submit', { email: email.value.trim(), type: type.value, at: new Date().toISOString() });
};
</script>

<template>
  <section class="data-request" :aria-labelledby="titleId">
    <h2 :id="titleId">{{ title }}</h2>
    <form @submit.prevent="send">
      <UiField v-model="email" :label="emailLabel" name="email" kind="email" required />
      <UiSelect
        v-model="type"
        :label="typeLabel"
        name="requestType"
        :options="[
          { value: 'export', label: exportLabel },
          { value: 'delete', label: deleteLabel },
        ]"
        required
      />
      <div class="actions">
        <UiButton type="submit" variant="primary">{{ submitLabel }}</UiButton>
      </div>
    </form>
    <p v-if="submitted" class="status" role="status">{{ statusLabel }}</p>
  </section>
</template>

<style scoped>
.data-request {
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
    justify-content: flex-end;
  }
  .status {
    margin: 0;
    color: var(--color-ink-700);
  }
}
</style>
