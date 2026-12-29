<template>
  <div v-if="appState.isExpertsModalOpen" class="experts-modal-backdrop" @click.self="closeModal">
    <div class="experts-modal-card animate-scale-up" role="dialog" aria-modal="true">
      <!-- 顶部栏：标题 + 关闭 -->
      <header class="experts-modal-header">
        <div class="header-left">
          <h3 class="modal-title">向他们提问</h3>
          <span class="modal-count">{{ allExperts.length }} 位专家</span>
        </div>

        <button class="modal-close-btn" title="关闭 (Esc)" @click="closeModal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </header>

      <!-- 主体内容区：全员统一双列专家名片墙 -->
      <div class="experts-modal-body">
        <section v-if="allExperts.length" class="experts-dossier-grid">
          <article
            v-for="expert in allExperts"
            :key="expert.id"
            class="expert-dossier-card"
          >
            <div class="dossier-top">
              <img
                :src="expert.avatar"
                :alt="expert.name"
                class="dossier-avatar"
                @click="goProfile(expert.name)"
              />
              <div class="dossier-identity">
                <div class="dossier-name-row">
                  <span class="dossier-name" @click="goProfile(expert.name)">{{ expert.name }}</span>
                  <span :class="['expert-role-tag', `is-${expert.role}`]">
                    {{ getRoleLabel(expert.role) }}
                  </span>
                </div>
                <div class="dossier-title">{{ cleanRoleTitle(expert) }}</div>
              </div>
            </div>

            <p class="dossier-bio">{{ expert.bio }}</p>

            <div class="dossier-footer">
              <div class="expertise-tags-row">
                <span
                  v-for="tag in getExpertTopics(expert)"
                  :key="tag"
                  class="topic-chip"
                >
                  {{ tag }}
                </span>
              </div>

              <button class="btn-ask-soft" @click="handleAsk(expert)">
                向TA提问
              </button>
            </div>
          </article>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { appState, actions, isExpertRole } from '@/stores/community';
import { MemberRecord, UserRole } from '@/types';

const allExperts = computed(() => {
  const roleOrder: Record<string, number> = { founder: 0, partner: 1, guest: 2 };
  return appState.members
    .filter(m => isExpertRole(m.role) && m.status === 'active')
    .sort((a, b) => {
      const ra = roleOrder[a.role] ?? 3;
      const rb = roleOrder[b.role] ?? 3;
      if (ra !== rb) return ra - rb;
      return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
    });
});

const getRoleLabel = (role: UserRole) => {
  if (role === 'founder') return '星主';
  if (role === 'partner') return '合伙人';
  return '嘉宾';
};

const cleanRoleTitle = (m: MemberRecord) => {
  const raw = m.roleTitle || m.notes || '';
  return raw.replace(/^(星主|核心合伙人|合伙人|特邀专家|实战导师|内容助教|特邀智囊|嘉宾)\s*[·/|]\s*/, '').trim();
};

const expertTopicsMap: Record<string, string[]> = {
  'm-1': ['全天候配置', '宏观周期'],
  'm-rich': ['大宗衍生品', '跨市场套利'],
  'm-9': ['量化动量', 'CTA趋势'],
  'm-john': ['海外宽基', 'QDII套利'],
  'm-2': ['财报排雷', '现金流校验'],
  'm-jerry': ['资产负债表', '家庭现金流'],
  'm-8': ['商品周期', '消费龙头'],
};

const getExpertTopics = (m: MemberRecord): string[] => {
  if (expertTopicsMap[m.id]) return expertTopicsMap[m.id];
  if (m.role === 'founder') return ['大类资产', '宏观策略'];
  if (m.role === 'partner') return ['资产配置', '组合实战'];
  return ['深度投研', '专题答疑'];
};

const closeModal = () => {
  actions.closeExpertsModal();
};

const goProfile = (name: string) => {
  closeModal();
  actions.openUserProfile(name);
};

const handleAsk = (expert: MemberRecord) => {
  if (appState.user.role === 'guest') {
    actions.requireVip('开通会员后即可向合伙人/专享专家提问');
    return;
  }
  closeModal();
  actions.openAskModal(expert.name, expert.avatar);
};

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && appState.isExpertsModalOpen) {
    closeModal();
  }
};

onMounted(() => window.addEventListener('keydown', onKeyDown));
onUnmounted(() => window.removeEventListener('keydown', onKeyDown));
</script>

<style scoped>
.experts-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.52);
  backdrop-filter: blur(4px);
  z-index: 1120;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.experts-modal-card {
  width: 100%;
  max-width: 820px;
  max-height: 86vh;
  background: #f8fafc;
  border-radius: 14px;
  box-shadow: 0 24px 64px -12px rgba(15, 23, 42, 0.28);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.8);
}

/* Header */
.experts-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px;
  background: #ffffff;
  border-bottom: 1px solid #eef2f6;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.01em;
}

.modal-count {
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.modal-close-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.modal-close-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

/* Body */
.experts-modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Role Badges */
.expert-role-tag {
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  padding: 3px 7px;
  border-radius: 4px;
  flex-shrink: 0;
}

.expert-role-tag.is-founder {
  background: #fef3c7;
  color: #92400e;
  border: 0.5px solid rgba(212, 155, 42, 0.45);
}

.expert-role-tag.is-partner {
  background: #fff7ed;
  color: #c2410c;
  border: 0.5px solid #fdba74;
}

.expert-role-tag.is-guest {
  background: #f0fdf4;
  color: #047857;
  border: 0.5px solid #a7f3d0;
}

/* Domain Topic Chips */
.expertise-tags-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.topic-chip {
  font-size: 11.5px;
  font-weight: 500;
  color: #475569;
  background: #f1f5f9;
  padding: 3px 8px;
  border-radius: 4px;
  line-height: 1.3;
}

/* Two-Column Dossier Grid */
.experts-dossier-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.expert-dossier-card {
  background: #ffffff;
  border: 1px solid #e8edf3;
  border-radius: 10px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.expert-dossier-card:hover {
  border-color: rgba(16, 185, 129, 0.45);
  box-shadow: 0 8px 22px -12px rgba(15, 23, 42, 0.12);
  transform: translateY(-1px);
}

.dossier-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dossier-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #e2e8f0;
  flex-shrink: 0;
  cursor: pointer;
}

.dossier-identity {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dossier-name-row {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.dossier-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.dossier-name:hover {
  color: #059669;
}

.dossier-title {
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dossier-bio {
  margin: 0;
  font-size: 13px;
  line-height: 1.62;
  color: #475569;
  flex: 1;
}

.dossier-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
}

.btn-ask-soft {
  flex-shrink: 0;
  border: 1px solid rgba(5, 150, 105, 0.28);
  background: #ecfdf5;
  color: #059669;
  font-size: 12.5px;
  font-weight: 600;
  padding: 6px 13px;
  border-radius: 99px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
}

.expert-dossier-card:hover .btn-ask-soft,
.btn-ask-soft:hover {
  background: #059669;
  border-color: #059669;
  color: #ffffff;
}

@media (max-width: 720px) {
  .experts-dossier-grid {
    grid-template-columns: 1fr;
  }
}
</style>
