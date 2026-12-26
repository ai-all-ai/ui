<script setup lang="ts">
// Card grid: up to 2, 3 or 4 equal columns, adapting to its available width. Cards go in the slot.
defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    columns?: 2 | 3 | 4;
  }>(),
  {
    columns: 2,
  },
);
</script>

<template>
  <div class="cards-frame">
    <div
      v-bind="$attrs"
      class="cards"
      :class="{ '-cols-3': columns === 3, '-cols-4': columns === 4 }"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.cards-frame {
  container-type: inline-size;
  min-width: 0;
  & > .cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--grid-gutter, var(--space-4));
  }
  & > .cards.-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  & > .cards.-cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@container (width < 48rem) {
  .cards-frame > .cards,
  .cards-frame > .cards.-cols-3 {
    grid-template-columns: minmax(0, 1fr);
  }
}
@container (width < 64rem) {
  .cards-frame > .cards.-cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (width < 30rem) {
  .cards-frame > .cards.-cols-4 {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
