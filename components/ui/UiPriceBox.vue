<script setup lang="ts">
import UiEdgeMark from './UiEdgeMark.vue';

// Price box: base and extras lines over a box with the total and a note. Money is formatted with Intl; cents show only when there are any.
// `selected` makes it one of several plans: true or false draws a card frame of the same size, true adds the brand border
// and the edge mark. The control that chooses the plan (a radio, a button) stays with the page.
const props = withDefaults(
  defineProps<{
    baseLabel: string;
    base: number;
    extrasLabel: string;
    extras: number;
    totalLabel: string;
    total: number;
    note?: string;
    renewalLabel?: string;
    renewalText?: string;
    cancellationLabel?: string;
    cancellationText?: string;
    currency?: string;
    locale?: string;
    selected?: boolean;
  }>(),
  {
    note: '',
    renewalLabel: '',
    renewalText: '',
    cancellationLabel: '',
    cancellationText: '',
    currency: 'EUR',
    locale: undefined,
    selected: undefined,
  },
);
const money = (value: number, sign = false) =>
  new Intl.NumberFormat(props.locale, {
    style: 'currency',
    currency: props.currency,
    ...(Number.isInteger(value) && { maximumFractionDigits: 0 }),
    signDisplay: sign ? 'always' : 'auto',
  }).format(value);
</script>

<template>
  <div class="pbox" :class="{ '-card': selected !== undefined, '-selected': selected }">
    <UiEdgeMark v-if="selected" />
    <p class="line">
      <span>{{ baseLabel }}</span><span>{{ money(base) }}</span>
    </p>
    <p class="line">
      <span>{{ extrasLabel }}</span><span>{{ money(extras, true) }}</span>
    </p>
    <p class="total" aria-live="polite">
      <span class="total-label">{{ totalLabel }}</span>
      <span class="total-value">{{ money(total) }}</span>
      <span v-if="note" class="note">{{ note }}</span>
    </p>
    <dl v-if="renewalText || cancellationText" class="subscription">
      <div v-if="renewalText">
        <dt>{{ renewalLabel || 'Renewal' }}</dt>
        <dd>{{ renewalText }}</dd>
      </div>
      <div v-if="cancellationText">
        <dt>{{ cancellationLabel || 'Cancellation' }}</dt>
        <dd>{{ cancellationText }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.pbox {
  display: grid;
  gap: var(--space-2);
  &.-card {
    position: relative;
    padding: var(--space-4);
    border: 1px solid var(--color-line-strong);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
  &.-selected {
    border-color: var(--color-brand);
  }
  & > .line {
    display: flex;
    justify-content: space-between;
    margin: 0;
    color: var(--color-ink-700);
    font-size: var(--text-sm);
  }
  & > .total {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 0 var(--space-3);
    margin: var(--space-2) 0 0;
    padding: var(--space-4);
    border-radius: var(--radius-md);
    background: var(--color-accent-soft);
  }
  & > .total > .total-label {
    font-weight: 600;
  }
  & > .total > .total-value {
    font-family: var(--font-display);
    font-size: var(--text-2xl);
    font-weight: var(--font-weight-heading);
  }
  & > .total > .note {
    grid-column: 2;
    justify-self: end;
    color: var(--color-ink-600);
    font-size: var(--text-xs);
  }
  & > .subscription {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: var(--space-2);
    margin: 0;
    dt {
      font-size: var(--text-sm);
      font-weight: 600;
    }
    dd {
      margin: var(--space-1) 0 0;
      color: var(--color-ink-700);
      font-size: var(--text-sm);
    }
  }
}
</style>
