<script setup lang="ts">
import { onMounted, ref, useId } from 'vue';
import UiButton from './UiButton.vue';

const props = withDefaults(
  defineProps<{
    title?: string;
    text?: string;
    minAge?: number;
    minAgeLabel?: string;
    storageKey?: string;
    confirmLabel?: string;
    rejectLabel?: string;
  }>(),
  {
    title: 'Age check',
    text: 'Confirm that you meet the age requirement.',
    minAge: 18,
    minAgeLabel: 'Minimum age:',
    storageKey: 'ui-age-check',
    confirmLabel: 'I meet the age requirement',
    rejectLabel: 'I am younger',
  },
);
const emit = defineEmits<{
  confirm: [choice: { eligible: boolean; minAge: number; at: string }];
}>();
const titleId = useId();
const open = ref(true);

onMounted(() => {
  try {
    if (localStorage.getItem(props.storageKey) === 'confirmed') open.value = false;
  } catch {
    // storage blocked: keep the gate for this page
  }
});

const choose = (eligible: boolean) => {
  const choice = { eligible, minAge: props.minAge, at: new Date().toISOString() };
  if (eligible) {
    try {
      localStorage.setItem(props.storageKey, 'confirmed');
    } catch {
      // storage blocked: close only for this page
    }
  }
  open.value = false;
  emit('confirm', choice);
};
</script>

<template>
  <section v-if="open" class="age-gate" :aria-labelledby="titleId">
    <h2 :id="titleId">{{ title }}</h2>
    <p>{{ text }}</p>
    <p class="age">{{ minAgeLabel }} {{ minAge }}</p>
    <div class="actions">
      <UiButton type="button" variant="outline" @click="choose(false)">{{ rejectLabel }}</UiButton>
      <UiButton type="button" variant="primary" @click="choose(true)">{{ confirmLabel }}</UiButton>
    </div>
  </section>
</template>

<style scoped>
.age-gate {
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
  .age {
    color: var(--color-ink-700);
    font-size: var(--text-sm);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
  }
}
</style>
