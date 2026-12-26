<script setup lang="ts">
// Media frame: a photo cropped to a fixed ratio, or a grey placeholder with an icon until the photo exists.
// `caption` (or the slot of the same name) goes under the frame, outside the part that crops, so it is never cut.
withDefaults(
  defineProps<{
    src?: string;
    alt: string;
    ratio?: string;
    priority?: boolean;
    round?: boolean;
    caption?: string;
  }>(),
  { src: undefined, ratio: '4 / 3', priority: false, round: false, caption: undefined },
);
</script>

<template>
  <component
    :is="caption || $slots.caption ? 'figure' : 'div'"
    class="media"
    :class="{ '-empty': !src, '-round': round, '-captioned': caption || $slots.caption }"
    :style="caption || $slots.caption ? undefined : { aspectRatio: ratio }"
  >
    <img
      v-if="src"
      class="img"
      :style="caption || $slots.caption ? { aspectRatio: ratio } : undefined"
      :src="src"
      :alt="alt"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      decoding="async"
    />
    <span
      v-else
      class="empty"
      :style="caption || $slots.caption ? { aspectRatio: ratio } : undefined"
      role="img"
      :aria-label="alt"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9.5a1 1 0 100-.01" />
      </svg>
    </span>
    <figcaption v-if="caption || $slots.caption" class="caption">
      <slot name="caption">{{ caption }}</slot>
    </figcaption>
  </component>
</template>

<style scoped>
.media {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-sm);
  background: var(--color-placeholder);
  &.-round {
    border-radius: var(--radius-lg);
  }
  & > .img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  & > .empty {
    display: grid;
    width: 100%;
    height: 100%;
    place-items: center;
    color: var(--color-ink-400);
  }
  & > .empty > svg {
    width: 2.5rem;
    height: 2.5rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.2;
  }
  /* with a caption the picture crops itself and the frame around it clips nothing */
  &.-captioned {
    margin: 0;
    overflow: visible;
    border-radius: 0;
    background: none;
    & > .img,
    & > .empty {
      display: grid;
      height: auto;
      border-radius: var(--radius-sm);
      background: var(--color-placeholder);
    }
    & > .caption {
      margin-top: var(--space-2);
      color: var(--color-ink-500);
      font-size: var(--text-sm);
    }
  }
  &.-captioned.-round > .img,
  &.-captioned.-round > .empty {
    border-radius: var(--radius-lg);
  }
}
</style>
