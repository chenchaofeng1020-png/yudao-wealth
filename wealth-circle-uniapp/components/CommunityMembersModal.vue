<template>
  <view v-if="appState.isMembersModalVisible" class="members-modal-backdrop" @tap.self="close">
    <view class="members-sheet" @tap.stop>
      <view class="sheet-header-surface">
        <view class="sheet-handle"></view>
        <view class="sheet-head">
          <view class="sheet-title-row">
            <text class="sheet-title">向他们提问</text>
            <text class="sheet-count num-tabular">{{ expertList.length }} 位专家</text>
          </view>
          <view class="btn-sheet-close" @tap="close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </view>
        </view>
      </view>

      <!-- 可提问专家名片墙（全员统一卡片风格） -->
      <scroll-view class="members-scroll-list" scroll-y="true">
        <view v-if="expertList.length" class="experts-showcase-body">
          <view
            v-for="m in expertList"
            :key="m.id"
            class="expert-dossier-card"
            @tap="goProfile(m)"
          >
            <view class="dossier-top">
              <image :src="m.avatar" class="dossier-avatar" mode="aspectFill" />
              <view class="dossier-identity">
                <view class="m-name-line">
                  <text class="dossier-name">{{ m.name }}</text>
                  <text class="expert-role-tag" :class="'is-' + m.role">
                    {{ getRoleLabel(m.role) }}
                  </text>
                </view>
                <text v-if="formatExpertTitle(m)" class="dossier-title">
                  {{ formatExpertTitle(m) }}
                </text>
              </view>
            </view>

            <text v-if="m.bio" class="dossier-bio">{{ m.bio }}</text>

            <view class="dossier-footer">
              <view class="topic-tags-row">
                <text
                  v-for="tag in getExpertTopics(m)"
                  :key="tag"
                  class="topic-chip"
                >{{ tag }}</text>
              </view>
              <view class="btn-ask-soft" @tap.stop="handleAsk(m)">
                向TA提问
              </view>
            </view>
          </view>
        </view>

        <view v-else class="empty-members-state">
          <text class="empty-main-hint">暂无可提问对象</text>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { appState, actions } from '../store/community.js';

const isExpert = (m) => ['founder', 'partner', 'guest'].includes(m.role);

const formatExpertTitle = (m) => {
  const raw = (m && m.roleTitle) || '';
  return raw.replace(/^(星主|核心合伙人|合伙人|特邀专家|嘉宾)\s*[·/|]\s*/, '').trim();
};

const parseDays = (text) => parseInt(String(text || '').replace(/[^\d]/g, ''), 10) || 0;

const expertList = computed(() => {
  const roleOrder = { founder: 0, partner: 1, guest: 2 };
  return (appState.members || [])
    .filter(m => isExpert(m))
    .sort((a, b) => {
      const ra = roleOrder[a.role] ?? 3;
      const rb = roleOrder[b.role] ?? 3;
      if (ra !== rb) return ra - rb;
      return parseDays(b.joinedDays) - parseDays(a.joinedDays);
    });
});

const expertTopicsMap = {
  'm-founder': ['全天候配置', '宏观周期'],
  'm-rich': ['大宗衍生品', '跨市场套利'],
  'm-john': ['海外宽基', 'QDII套利'],
  'm-jerry': ['资产配置', '家庭现金流'],
  'm-ruoqi': ['先进封装', 'AI产业链']
};

const getExpertTopics = (m) => {
  if (m && expertTopicsMap[m.id]) return expertTopicsMap[m.id];
  if (m && m.role === 'founder') return ['大类资产', '宏观策略'];
  if (m && m.role === 'partner') return ['资产配置', '组合实战'];
  return ['深度投研', '专题答疑'];
};

const getRoleLabel = (role) => {
  const map = {
    founder: '星主',
    partner: '合伙人',
    guest: '嘉宾'
  };
  return map[role] || '专家';
};

const close = () => {
  appState.isMembersModalVisible = false;
};

const goProfile = (member) => {
  appState.isMembersModalVisible = false;
  uni.navigateTo({ url: `/pages/member/profile?name=${encodeURIComponent(member.name)}` });
};

const handleAsk = (member) => {
  if (actions.checkVipPermission('向星主与嘉宾提问为会员专享，开通会员立即向专家提问')) {
    appState.isMembersModalVisible = false;
    uni.navigateTo({ url: `/pages/feed/publish?mode=question&target=${encodeURIComponent(member.name)}` });
  }
};
</script>

<style lang="scss" scoped>
.members-modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.48);
  z-index: 1050;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

@media screen and (min-width: 641px) {
  .members-modal-backdrop {
    left: 50%;
    right: auto;
    width: 420px;
    transform: translateX(-50%);
  }
}

.members-sheet {
  width: 100%;
  max-width: 420px;
  background: #f6f7f9;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  max-height: 84vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.sheet-header-surface {
  background: #ffffff;
  padding: 10px 16px 12px;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}

.sheet-handle {
  width: 36px;
  height: 4px;
  border-radius: 99px;
  background: rgba(15, 23, 42, 0.14);
  margin: 0 auto 10px;
}

.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sheet-title-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.sheet-title {
  font-size: 16.5px;
  font-weight: 800;
  color: #0f172a;
}

.sheet-count {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
}

.num-tabular {
  font-variant-numeric: tabular-nums;
}

.btn-sheet-close {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
}

/* 可提问专家名片墙 */
.members-scroll-list {
  flex: 1;
  min-height: 220px;
  max-height: calc(84vh - 64px);
}

.experts-showcase-body {
  padding: 12px 14px calc(20px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 专家名片（全员统一） */
.expert-dossier-card {
  background: #ffffff;
  border: 0.5px solid rgba(15, 23, 42, 0.07);
  border-radius: 8px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
}

.dossier-top {
  display: flex;
  align-items: center;
  gap: 11px;
}

.dossier-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
  background: #f1f5f9;
}

.dossier-identity {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.m-name-line {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dossier-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
}

.dossier-title {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dossier-bio {
  font-size: 12.5px;
  line-height: 1.58;
  color: #475569;
}

.dossier-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 9px;
  border-top: 0.5px solid #f1f5f9;
}

/* 角色标签（对齐 PC 端） */
.expert-role-tag {
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  padding: 2.5px 6px;
  border-radius: 4px;
  flex-shrink: 0;

  &.is-founder {
    background: #fef3c7;
    color: #92400e;
    border: 0.5px solid rgba(212, 155, 42, 0.45);
  }

  &.is-partner {
    background: #fff7ed;
    color: #c2410c;
    border: 0.5px solid #fdba74;
  }

  &.is-guest {
    background: #f0fdf4;
    color: #047857;
    border: 0.5px solid #a7f3d0;
  }
}

/* 擅长领域标签 */
.topic-tags-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.topic-chip {
  font-size: 11px;
  font-weight: 500;
  color: #475569;
  background: #f1f5f9;
  padding: 2.5px 7px;
  border-radius: 4px;
  line-height: 1.3;
}

.btn-ask-soft {
  flex-shrink: 0;
  background: #ecfdf5;
  color: #059669;
  border: 0.5px solid rgba(5, 150, 105, 0.3);
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 99px;
  white-space: nowrap;
  cursor: pointer;

  &:active {
    background: #059669;
    border-color: #059669;
    color: #ffffff;
  }
}

.empty-members-state {
  padding: 44px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-main-hint {
  font-size: 13.5px;
  color: #94a3b8;
}
</style>
