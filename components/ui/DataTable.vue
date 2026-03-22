<template>
  <div class="card p-0 overflow-hidden">
    <!-- Header slot -->
    <div v-if="$slots.header" class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
      <slot name="header" />
    </div>

    <!-- Table -->
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="table-header border-b border-slate-200">
            <th v-if="selectable" class="px-4 py-3 w-10">
              <input type="checkbox"
                :checked="allSelected"
                @change="e => $emit('select-all', (e.target as HTMLInputElement).checked)"
                class="rounded border-slate-300" />
            </th>
            <th v-for="col in columns" :key="col.key"
              class="px-4 py-3"
              :class="col.align === 'right' ? 'text-right' : 'text-left'">
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-if="loading">
            <td :colspan="totalCols" class="text-center py-12">
              <div class="flex items-center justify-center gap-2 text-slate-400">
                <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Chargement…
              </div>
            </td>
          </tr>
          <tr v-else-if="!rows.length">
            <td :colspan="totalCols" class="text-center py-12 text-slate-400 text-sm">
              {{ emptyText || 'Aucun résultat' }}
            </td>
          </tr>
          <tr v-else v-for="(row, i) in rows" :key="rowKey ? row[rowKey] : i"
            class="hover:bg-slate-50 transition-colors"
            :class="rowClass?.(row)">
            <td v-if="selectable" class="px-4 py-3">
              <input type="checkbox"
                :value="row[rowKey || 'id']"
                :checked="selected.includes(row[rowKey || 'id'])"
                @change="e => $emit('toggle-row', row[rowKey || 'id'], (e.target as HTMLInputElement).checked)"
                class="rounded border-slate-300" />
            </td>
            <slot :row="row" :index="i" />
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="total > 0" class="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
      <span>{{ (page - 1) * perPage + 1 }}–{{ Math.min(page * perPage, total) }} sur {{ total }}</span>
      <div class="flex gap-2">
        <button @click="$emit('prev')" :disabled="page <= 1"
          class="btn-secondary text-xs py-1 px-3 disabled:opacity-40">
          ← Préc.
        </button>
        <button @click="$emit('next')" :disabled="page * perPage >= total"
          class="btn-secondary text-xs py-1 px-3 disabled:opacity-40">
          Suiv. →
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Column { key: string; label: string; align?: 'left' | 'right' }

const props = defineProps<{
  columns:    Column[]
  rows:       any[]
  total?:     number
  page?:      number
  perPage?:   number
  loading?:   boolean
  selectable?: boolean
  selected?:  any[]
  allSelected?: boolean
  rowKey?:    string
  emptyText?: string
  rowClass?:  (row: any) => string
}>()

defineEmits(['select-all', 'toggle-row', 'prev', 'next'])

const totalCols = computed(() =>
  props.columns.length + (props.selectable ? 1 : 0)
)
</script>
