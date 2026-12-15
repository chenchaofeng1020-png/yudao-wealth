<template>
  <div ref="rootRef" class="sselect-root" @keydown.esc="closeMenu">
    <button
      type="button"
      :class="['sselect-trigger', { 'is-open': isOpen, 'has-value': !!selectedOption }]"
      @click="toggleMenu"
    >
      <span class="sselect-val-wrap">
        <template v-if="selectedOption">
          <img
            v-if="selectedOption.avatar"
            :src="selectedOption.avatar"
            class="sselect-trig-av"
            :alt="selectedOption.label"
          />
          <span v-else-if="selectedOption.showAvatar" class="sselect-trig-av is-fb">
            {{ selectedOption.label.slice(0, 1) }}
          </span>
          <span class="sselect-val-text">{{ selectedOption.label }}</span>
          <span v-if="selectedOption.sub" class="sselect-val-sub">{{ selectedOption.sub }}</span>
        </template>
        <span v-else class="sselect-placeholder">{{ placeholder }}</span>
      </span>

      <span class="sselect-icons">
        <span
          v-if="clearable && modelValue"
          class="sselect-clear"
          title="清空"
          @click.stop="clearValue"
        >
          ✕
        </span>
        <svg
          :class="['sselect-chevron', { 'is-rotated': isOpen }]"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </span>
    </button>

    <transition name="sselect-drop">
      <div v-if="isOpen" class="sselect-popover">
        <div class="sselect-search-row">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref="searchInputRef"
            v-model="keyword"
            type="text"
            class="sselect-search-input"
            :placeholder="searchPlaceholder"
          />
        </div>

        <div class="sselect-list">
          <button
            v-for="opt in filteredOptions"
            :key="opt.value"
            type="button"
            :class="['sselect-option', { 'is-selected': opt.value === modelValue }]"
            @click="selectOption(opt.value)"
          >
            <img v-if="opt.avatar" :src="opt.avatar" class="sselect-opt-av" :alt="opt.label" />
            <span v-else-if="opt.showAvatar" class="sselect-opt-av is-fb">{{ opt.label.slice(0, 1) }}</span>

            <span class="sselect-opt-main">
              <span class="sselect-opt-label">{{ opt.label }}</span>
              <span v-if="opt.sub" class="sselect-opt-sub">{{ opt.sub }}</span>
            </span>

            <svg
              v-if="opt.value === modelValue"
              class="sselect-check"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>

          <div v-if="filteredOptions.length === 0" class="sselect-empty">暂无匹配选项</div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';

export interface SearchSelectOption {
  label: string;
  value: string;
  avatar?: string;
  sub?: string;
  showAvatar?: boolean;
}

const props = withDefaults(
  defineProps<{
    modelValue: string;
    options: SearchSelectOption[];
    placeholder?: string;
    searchPlaceholder?: string;
    clearable?: boolean;
  }>(),
  {
    placeholder: '请选择',
    searchPlaceholder: '输入关键词搜索...',
    clearable: false
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const rootRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);
const isOpen = ref(false);
const keyword = ref('');

const selectedOption = computed(() => props.options.find(o => o.value === props.modelValue));

const filteredOptions = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  if (!q) return props.options;
  return props.options.filter(
    o => o.label.toLowerCase().includes(q) || (o.sub || '').toLowerCase().includes(q)
  );
});

const openMenu = async () => {
  isOpen.value = true;
  keyword.value = '';
  await nextTick();
  searchInputRef.value?.focus();
};

const closeMenu = () => {
  isOpen.value = false;
  keyword.value = '';
};

const toggleMenu = () => {
  if (isOpen.value) closeMenu();
  else openMenu();
};

const selectOption = (val: string) => {
  emit('update:modelValue', val);
  closeMenu();
};

const clearValue = () => {
  emit('update:modelValue', '');
};

const onDocClick = (e: MouseEvent) => {
  if (isOpen.value && rootRef.value && !rootRef.value.contains(e.target as Node)) {
    closeMenu();
  }
};

onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocClick));
</script>

<style scoped>
.sselect-root {
  position: relative;
  width: 100%;
}

.sselect-trigger {
  width: 100%;
  height: 36px;
  padding: 0 10px 0 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  color: #0f172a;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  text-align: left;
}
.sselect-trigger:hover {
  border-color: #94a3b8;
}
.sselect-trigger.is-open {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.sselect-val-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sselect-trig-av,
.sselect-opt-av {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid #e2e8f0;
}
.sselect-trig-av.is-fb,
.sselect-opt-av.is-fb {
  background: #f1f5f9;
  color: #475569;
  font-size: 10.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sselect-val-text {
  color: #0f172a;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sselect-val-sub {
  font-size: 11.5px;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sselect-placeholder {
  color: #94a3b8;
}

.sselect-icons {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  color: #64748b;
}

.sselect-clear {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  font-size: 10px;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.12s ease, background 0.12s ease;
}
.sselect-trigger:hover .sselect-clear {
  opacity: 1;
}
.sselect-clear:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.sselect-chevron {
  transition: transform 0.16s ease;
}
.sselect-chevron.is-rotated {
  transform: rotate(180deg);
  color: #2563eb;
}

.sselect-popover {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  right: 0;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.14);
  z-index: 60;
  overflow: hidden;
}

.sselect-search-row {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-bottom: 1px solid #f1f5f9;
  background: #f8fafc;
}

.sselect-search-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  font-size: 12.5px;
  color: #0f172a;
  outline: none;
}
.sselect-search-input::placeholder {
  color: #94a3b8;
}

.sselect-list {
  max-height: 220px;
  overflow-y: auto;
  padding: 4px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sselect-option {
  width: 100%;
  min-height: 34px;
  padding: 5px 9px;
  border: none;
  border-radius: 6px;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s ease;
}
.sselect-option:hover {
  background: #f8fafc;
}
.sselect-option.is-selected {
  background: #f1f5f9;
}

.sselect-opt-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.sselect-opt-label {
  font-size: 13px;
  font-weight: 500;
  color: #0f172a;
  white-space: nowrap;
}
.sselect-option.is-selected .sselect-opt-label {
  font-weight: 600;
}

.sselect-opt-sub {
  font-size: 11.5px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sselect-check {
  color: #111827;
  flex-shrink: 0;
}

.sselect-empty {
  padding: 20px 10px;
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
}

.sselect-drop-enter-active,
.sselect-drop-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.sselect-drop-enter-from,
.sselect-drop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
