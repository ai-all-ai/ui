<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
    text?: string;
    provenanceUrl?: string;
    provenanceLabel?: string;
    ariaLabel?: string;
  }>(),
  {
    label: 'AI-generated or AI-altered',
    text: '',
    provenanceUrl: '',
    provenanceLabel: 'View provenance',
    ariaLabel: 'AI-generated content disclosure',
  },
);
</script>

<template>
  <aside class="ai-label" :aria-label="ariaLabel">
    <b>{{ label }}</b>
    <span v-if="text">{{ text }}</span>
    <a v-if="provenanceUrl" :href="provenanceUrl">{{ provenanceLabel }}</a>
  </aside>
</template>

<style scoped>
.ai-label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-block: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  background: var(--color-surface-soft, var(--color-surface));
  color: var(--color-ink);
  font-size: var(--text-sm);
  b {
    font-weight: 700;
  }
  a {
    color: var(--color-brand);
  }
}
</style>
