<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import type { IconArray } from '@hugeicons/vue'

/**
 * A single square icon button used throughout the chrome.
 *
 * Touch targets are 40px (44px on coarse pointers) to stay comfortable on
 * phones, which is why this isn't just a PrimeVue Button with an icon slot.
 */
const props = withDefaults(
  defineProps<{
    icon: IconArray
    label: string
    active?: boolean
    disabled?: boolean
    shortcut?: string
    /**
     * Richer tooltip text. Use this for state-dependent wording ("Undo Draw
     * rectangle") so `label` — the accessible name — stays stable.
     */
    hint?: string
  }>(),
  { active: false, disabled: false, shortcut: undefined, hint: undefined }
)

defineEmits<{ click: [] }>()

const tooltip = () => {
  const text = props.hint || props.label
  return props.shortcut ? `${text} (${props.shortcut})` : text
}
</script>

<template>
  <button
    v-tooltip.bottom="{ value: tooltip(), showDelay: 400 }"
    type="button"
    class="tool-button"
    :class="{ 'is-active': active }"
    :disabled="disabled"
    :aria-label="label"
    :aria-pressed="active"
    @click="$emit('click')"
  >
    <HugeiconsIcon :icon="icon" :size="18" :stroke-width="1.7" />
  </button>
</template>

<style scoped>
.tool-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex: 0 0 auto;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--app-text-muted);
  cursor: pointer;
  transition:
    background-color 120ms ease,
    color 120ms ease,
    border-color 120ms ease;
  /* Prevent the browser turning a drawing drag into a scroll/zoom. */
  touch-action: manipulation;
}

.tool-button:hover:not(:disabled) {
  background: var(--app-surface-2);
  color: var(--app-text);
}

.tool-button.is-active {
  background: color-mix(in srgb, var(--app-accent) 14%, transparent);
  border-color: color-mix(in srgb, var(--app-accent) 40%, transparent);
  color: var(--app-accent);
}

.tool-button:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

@media (pointer: coarse) {
/*  .tool-button {
    width: 44px;
    height: 44px;
  }*/
}
</style>
