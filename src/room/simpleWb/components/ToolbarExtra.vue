<script setup lang="ts">
import { computed, ref } from 'vue'
import Menu from 'primevue/menu'
import Button from 'primevue/button'
import type { MenuItem } from 'primevue/menuitem'
import { HugeiconsIcon, type IconArray } from '@hugeicons/vue'
import ToolButton from './ToolButton.vue'
import type { PeerPresence } from '@/room/simpleWb/types'
import type { TransportState } from '@/room/simpleWb/core/transport'
import {
  DeleteIcon,
  DuplicateIcon,
  ExportImageIcon,
  ExportJsonIcon,
  ImportIcon,
  MoonIcon,
  PeersIcon,
  RedoIcon,
  SunIcon,
  UndoIcon
} from '../icons.ts'
import wbViewport from "@/room/wbBridge/wbViewport.ts";
import {useUsersStore} from "@/room/users/usersStore.ts";
import {useLocalStore} from "@/stores/localStore.ts";
import {useSimpleWbStore} from "@/room/simpleWb/simpleWbStore.ts";
const us=useUsersStore();
const t = useLocalStore().get;
const wbStore = useSimpleWbStore();

const props = defineProps<{
  canUndo: boolean
  canRedo: boolean
  undoLabel: string | null
  redoLabel: string | null
  selectionCount: number
  objectCount: number
  theme: 'light' | 'dark'
  peers: PeerPresence[]
  syncSupported: boolean
  selfName: string
  selfColor: string
  /** Live transport state, so the user can tell if their edits reach anyone. */
  connection: TransportState
}>()

const emit = defineEmits<{
  undo: []
  redo: []
  duplicate: []
  delete: []
  clear: []
  exportPng: []
  exportJson: []
  import: []
  toggleTheme: []
}>()

const menu = ref<InstanceType<typeof Menu> | null>(null)

const fileItems = computed<MenuItem[]>(() => [
  {
    label: 'Export as PNG',
    icon: 'export-png',
    command: () => emit('exportPng')
  },
  {
    label: 'Export as JSON',
    icon: 'export-json',
    command: () => emit('exportJson')
  },
  { separator: true },
  {
    label: 'Import from JSON…',
    icon: 'import',
    command: () => emit('import')
  },
  { separator: true },
  {
    label: 'Clear board',
    icon: 'clear',
    disabled: props.objectCount === 0,
    command: () => emit('clear')
  }
])

function syncOtherViewportWithMe() {
  // wbStore.syncOtherViewportWithMe = !wbStore.syncOtherViewportWithMe;
  if(!wbStore.syncOtherViewportWithMe){
    wbViewport.forceSendViewport()
  }
}
async function syncMyViewportWithEditor() {
  console.log("syncMyViewportWithEditor");

  //manager.setViewport(1);
}
/** Everyone on the board, this tab first. */
const roster = computed(() => [
  { id: 'self', name: `${props.selfName} (you)`, color: props.selfColor },
  ...props.peers.map((p) => ({ id: p.id, name: p.name, color: p.color }))
])

/**
 * Connection state as a short label plus a colour.
 *
 * The distinction that matters to a user is not the transport's name but whether
 * what they draw is reaching other people, so "Local" is reported as a plain
 * state rather than an error — it is a perfectly working mode, just a solitary
 * one.
 */
const connectionBadge = computed(() => {
  const { status, kind, room, detail } = props.connection
  if (kind === 'broadcast') {
    return { label: 'Local', tone: 'idle', tooltip: detail || 'Syncing between tabs only' }
  }
  switch (status) {
    case 'connected':
      return { label: room || 'Live', tone: 'live', tooltip: detail || `Connected to room "${room}"` }
    case 'connecting':
      return { label: 'Connecting', tone: 'busy', tooltip: detail || 'Connecting to the server' }
    case 'reconnecting':
      return { label: 'Reconnecting', tone: 'busy', tooltip: detail || 'Connection lost, retrying' }
    default:
      return { label: 'Offline', tone: 'down', tooltip: detail || 'Not connected to the server' }
  }
})

const undoTooltip = computed(() =>
    props.undoLabel ? `Undo ${props.undoLabel}` : 'Nothing to undo'
)
const redoTooltip = computed(() =>
    props.redoLabel ? `Redo ${props.redoLabel}` : 'Nothing to redo'
)
</script>

<template>
<!--  <header class="app-header ">-->
    <!--    <div class="brand">
          <span class="brand-dot" aria-hidden="true" />
          <div class="brand-text">
            <h1 class="brand-title">Collab Whiteboard</h1>
            <p class="brand-meta">
              {{ objectCount }} object{{ objectCount === 1 ? '' : 's' }}
              <template v-if="selectionCount"> · {{ selectionCount }} selected</template>
            </p>
          </div>
        </div>-->

<!--    <div class="header-actions">-->
      <div class="action-group" role="group" aria-label="History">
        <ToolButton
            :icon="UndoIcon as IconArray"
            label="Undo"
            :hint="undoTooltip"
            shortcut="Ctrl+Z"
            :disabled="!canUndo"
            @click="emit('undo')"
        />
        <ToolButton
            :icon="RedoIcon as IconArray"
            label="Redo"
            :hint="redoTooltip"
            shortcut="Ctrl+Shift+Z"
            :disabled="!canRedo"
            @click="emit('redo')"
        />
      </div>
      <!--      <slot name="styleBar" />-->
      <span class="header-divider" aria-hidden="true" />

      <div class="action-group" role="group" aria-label="Selection">
        <ToolButton
            :icon="DuplicateIcon as IconArray"
            label="Duplicate"
            shortcut="Ctrl+D"
            :disabled="selectionCount === 0"
            @click="emit('duplicate')"
        />
        <ToolButton
            :icon="DeleteIcon as IconArray"
            label="Delete"
            shortcut="Del"
            :disabled="selectionCount === 0"
            @click="emit('delete')"
        />
      </div>

<!--      <span class="header-divider" aria-hidden="true" />-->

      <!-- Live roster: makes the cross-tab sync visible at a glance. -->
      <!--
            <div
              v-tooltip.bottom="connectionBadge.tooltip"
              class="connection"
              :class="`is-${connectionBadge.tone}`"
              data-testid="connection-status"
              role="status"
              :aria-label="`Connection: ${connectionBadge.tooltip}`"
            >
              <span class="connection-dot" aria-hidden="true" />
              <span class="connection-label">{{ connectionBadge.label }}</span>
            </div>

            <div
              v-tooltip.bottom="
                syncSupported
                  ? `${roster.length} participant${roster.length === 1 ? '' : 's'} connected`
                  : 'Tab sync unavailable in this browser'
              "
              class="peers"
              :class="{ 'is-offline': !syncSupported }"
            >
              <HugeiconsIcon :icon="PeersIcon as IconArray" :size="16" :stroke-width="1.8" />
              <ul class="peer-list">
                <li
                  v-for="person in roster.slice(0, 5)"
                  :key="person.id"
                  class="peer-avatar"
                  :style="{ background: person.color }"
                  :title="person.name"
                >
                  {{ person.name.charAt(0) }}
                </li>
                <li v-if="roster.length > 5" class="peer-avatar peer-avatar&#45;&#45;more">
                  +{{ roster.length - 5 }}
                </li>
              </ul>
            </div>

            <span class="header-divider" aria-hidden="true" />

            <ToolButton
              :icon="(theme === 'dark' ? SunIcon : MoonIcon) as IconArray"
              label="Toggle colour mode"
              :hint="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
              shortcut="Shift+D"
              @click="emit('toggleTheme')"
            />
      -->

<!--      <Button-->
<!--          class="file-button"-->
<!--          severity="secondary"-->
<!--          size="small"-->
<!--          aria-haspopup="true"-->
<!--          aria-controls="file-menu"-->
<!--          label="File"-->
<!--          @click="menu?.toggle($event)"-->
<!--      >-->
<!--        <template #icon>-->
<!--          <HugeiconsIcon :icon="ExportJsonIcon as IconArray" :size="16" :stroke-width="1.8" />-->
<!--        </template>-->
<!--      </Button>-->
  <Button text  severity="secondary" rounded icon="pi pi-ellipsis-v" @click="menu?.toggle($event)" aria-haspopup="true"
          aria-controls="overlay_menu_wb"/>
      <Menu id="file-menu" ref="menu" :model="fileItems" :popup="true">
        <template #start>
          <div  class="actionPanel" style="margin-bottom: 10px">
            <div v-if="!wbStore.loadError && !wbStore.tmpDisable"   style="padding: 10px;display: flex;align-items: center ; gap: 7px ">
              <ToggleSwitch v-model="wbStore.syncMyViewportWithEditor" inputId="reverseLayout"  style="font-size: 10px"
                            @click="syncMyViewportWithEditor"   />
              <label for="reverseLayout"> {{ t('syncMyViewportWithEditor') }} </label>

            </div>
            <div v-if="us.perm.board && !wbStore.loadError && !wbStore.tmpDisable"   style="padding: 10px;display: flex;align-items: center ; gap: 7px ">
              <ToggleSwitch v-model="wbStore.syncOtherViewportWithMe" inputId="reverseLayout"  style="font-size: 10px"
                            @click="syncOtherViewportWithMe"   />
              <label for="reverseLayout"> {{ t('syncOtherViewportWithMe') }} </label>

            </div>
          </div>
        </template>
        <template #itemicon="{ item }">
          <HugeiconsIcon
              :icon="
              (item.icon === 'export-png'
                ? ExportImageIcon
                : item.icon === 'export-json'
                  ? ExportJsonIcon
                  : item.icon === 'import'
                    ? ImportIcon
                    : DeleteIcon) as IconArray
            "
              :size="16"
              :stroke-width="1.8"
          />
        </template>
      </Menu>

</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.4rem 0.6rem 0.4rem 0.75rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
  /* Allow shrinking below content width so the title can ellipsize. */
  flex: 0 1 auto;
  overflow: hidden;
}

.brand-dot {
  width: 10px;
  height: 10px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--app-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--app-accent) 22%, transparent);
}

.brand-text {
  min-width: 0;
}

.brand-title {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 650;
  letter-spacing: -0.01em;
  /* Truncate rather than push the action buttons off the header. */
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.brand-meta {
  margin: 0;
  font-size: 0.6875rem;
  color: var(--app-text-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  /* Controls always win the space fight; the title truncates instead. */
  flex: 0 0 auto;
}

.action-group {
  display: flex;
  gap: 0.125rem;
}

.header-divider {
  width: 1px;
  height: 24px;
  margin: 0 0.15rem;
  background: var(--app-border);
}

.peers {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0 0.35rem;
  color: var(--app-text-muted);
}

.peers.is-offline {
  opacity: 0.5;
}

.connection {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--app-text-muted);
  background: color-mix(in srgb, var(--app-text-muted) 10%, transparent);
  white-space: nowrap;
  /* The room name can be arbitrarily long, so cap it rather than let the badge
     push the toolbar buttons off the header. */
  max-width: 10rem;
  overflow: hidden;
}

.connection-label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.connection-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}

.connection.is-live {
  color: #16a34a;
  background: color-mix(in srgb, #16a34a 14%, transparent);
}

.connection.is-busy {
  color: #d97706;
  background: color-mix(in srgb, #d97706 14%, transparent);
}

.connection.is-busy .connection-dot {
  animation: connection-pulse 1.1s ease-in-out infinite;
}

.connection.is-down {
  color: #dc2626;
  background: color-mix(in srgb, #dc2626 14%, transparent);
}

@keyframes connection-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.25;
  }
}

/* Respect a reduced-motion preference: the colour already carries the meaning. */
@media (prefers-reduced-motion: reduce) {
  .connection.is-busy .connection-dot {
    animation: none;
  }
}

/* On narrow screens keep the dot as the signal and drop the words. */
@media (max-width: 640px) {
  .connection-label {
    display: none;
  }

  .connection {
    padding: 0.3rem;
  }
}

.peer-list {
  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;
}

.peer-avatar {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-left: -6px;
  border: 2px solid var(--app-surface);
  border-radius: 50%;
  color: #fff;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
}

.peer-avatar:first-child {
  margin-left: 0;
}

.peer-avatar--more {
  background: var(--app-text-muted);
}

.file-button {
  margin-left: 0.15rem;
}

@media (max-width: 900px) {
  .brand-meta,
  .peers {
    display: none;
  }
}

@media (max-width: 720px) {
  .app-header {
    gap: 0.5rem;
    padding: 0.35rem 0.4rem;
  }

  .brand-title {
    font-size: 0.8125rem;
  }
}

/* Below this the title cannot coexist with the controls at all, so the brand
   collapses to just its status dot. */
@media (max-width: 560px) {
  .brand-text {
    display: none;
  }
}
</style>
