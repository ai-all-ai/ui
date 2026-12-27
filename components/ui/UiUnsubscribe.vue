<script setup lang="ts">
import { ref, useId } from 'vue';
import UiButton from './UiButton.vue';

const props = withDefaults(
  defineProps<{
    title?: string;
    text?: string;
    email?: string;
    action?: string;
    token?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    statusLabel?: string;
  }>(),
  {
    title: 'Unsubscribe',
    text: 'Stop future marketing emails.',
    email: '',
    action: '',
    token: '',
    confirmLabel: 'Confirm unsubscribe',
    cancelLabel: 'Cancel',
    statusLabel: 'Unsubscribe request confirmed.',
  },
);
const emit = defineEmits<{
  unsubscribe: [{ email: string; token: string }];
  cancel: [];
}>();
const titleId = useId();
const submitted = ref(false);

const submit = () => {
  submitted.value = true;
  emit('unsubscribe', { email: props.email, token: props.token });
};
</script>

<template>
  <section class="unsubscribe" :aria-labelledby="titleId">
    <h2 :id="titleId">{{ title }}</h2>
    <p>{{ text }}</p>
    <form :action="action || undefined" method="post" @submit.prevent="submit">
      <input v-if="email" type="hidden" name="email" :value="email" />
      <input v-if="token" type="hidden" name="token" :value="token" />
      <div class="actions">
        <UiButton type="button" variant="outline" @click="emit('cancel')">{{
          cancelLabel
        }}</UiButton>
        <UiButton type="submit" variant="primary">{{ confirmLabel }}</UiButton>
      </div>
    </form>
    <p v-if="submitted" class="status" role="status">{{ statusLabel }}</p>
  </section>
</template>

<style scoped>
.unsubscribe {
  display: grid;
  gap: var(--space-3);
  max-width: 32rem;
  padding: var(--space-4);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  h2,
  p {
    margin: 0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
    margin-top: var(--space-3);
  }
  .status {
    color: var(--color-ink-700);
  }
}
</style>
