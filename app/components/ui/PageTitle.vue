<script setup lang="ts">
// The title of a screen: one per page, always the first heading. Four
// sizes besides the default (30 px, the line of a plain page): `lg` 30 px
// tight, for a card or a welcome; `md` 26 px; `sm` 22 px, for a screen
// that only says a state; `bar` 18 px, in a top bar.
const props = defineProps<{ size?: 'lg' | 'md' | 'sm' | 'bar' }>();
const sizes = {
  lg: 'text-[30px] leading-[1.1] font-bold',
  md: 'text-[26px] leading-[1.15] font-bold',
  sm: 'text-[22px] leading-[1.2] font-semibold',
  bar: 'text-lg leading-[1.15] font-bold',
};
const classes = computed(() =>
  props.size ? sizes[props.size] : 'text-3xl font-bold',
);
</script>

<template>
  <h1 class="font-display break-words" :class="classes"><slot /></h1>
</template>
