<template>
  <aside class="rightbar-container" ref="rightbarRef">
    <!-- Card 1: Circle Profile Card -->
    <div class="widget-card circle-profile-card">
      <div class="circle-banner-container">
        <img :src="circleBanner" class="circle-banner-img" alt="财不外露" />
        <div class="circle-avatar-wrapper">
          <img :src="avatarRich" class="circle-profile-avatar" alt="Rich" />
        </div>
      </div>

      <div class="circle-card-content">
        <h3 class="circle-brand-name">财不外露</h3>
        <p class="circle-intro-text" :class="{ collapsed: !isIntroExpanded }">
          这里是专注全球资产配置与家庭理财实践的成长基地，由一群深耕资管多年的老伙计打造。我们不堆砌晦涩概念，只输出穿越周期的实战框架与底仓逻辑。提供全方位大类资产配置、公募基金优选、固收与海外宽基配置方案，陪伴每一位星友稳健成长。
        </p>
        <button class="btn-expand-intro" @click="isIntroExpanded = !isIntroExpanded">
          {{ isIntroExpanded ? '收起' : '展开' }}
        </button>
      </div>
    </div>

    <!-- Card 2: Ask Experts Card -->
    <div class="widget-card ask-experts-card">
      <div class="ask-header">
        <div class="ask-title">向他们提问</div>
        <div class="ask-subtitle">{{ expertsSubtitle }}</div>
      </div>
      <div class="ask-divider"></div>

      <div class="experts-list">
        <div
          v-for="expert in featuredExperts"
          :key="expert.name"
          class="expert-item"
        >
          <img
            :src="expert.avatar"
            class="expert-avatar"
            :alt="expert.name"
            @click="actions.openUserProfile(expert.name)"
          />
          <div class="expert-info" @click="actions.openUserProfile(expert.name)">
            <div class="expert-name">{{ expert.name }}</div>
            <div class="expert-desc">{{ expert.desc }}</div>
          </div>
          <button
            class="btn-ask-circle"
            :title="`向 ${expert.name} 提问`"
            @click="handleAsk(expert.name, expert.avatar)"
          >
            问
          </button>
        </div>
      </div>

      <div class="ask-footer">
        <button
          class="btn-more-experts"
          @click="actions.openExpertsModal()"
        >
          全部 {{ expertsCount }} 位专家 &gt;
        </button>
      </div>
    </div>

    <!-- Card 3: 星友活跃榜（全浅色黑金极简排版） -->
    <div class="widget-card leaderboard-widget">
      <div class="widget-title-row">
        <h4 class="widget-title">星友活跃榜</h4>
        <div class="period-text-switch" role="tablist">
          <button
            :class="['period-text-btn', { active: boardPeriod === 'week' }]"
            @click="boardPeriod = 'week'"
          >
            近7天
          </button>
          <span class="period-sep">/</span>
          <button
            :class="['period-text-btn', { active: boardPeriod === 'total' }]"
            @click="boardPeriod = 'total'"
          >
            总榜
          </button>
        </div>
      </div>
      <div class="leaderboard-divider"></div>

      <div class="leaderboard-list">
        <div
          v-for="item in topFiveMembers"
          :key="item.id"
          :class="['lb-row', { 'is-me': item.name === appState.user.name }]"
          @click="actions.openUserProfile(item.name)"
        >
          <span :class="['lb-rank-num', `rank-${item.rank}`]">{{ item.rank }}</span>
          <img
            :src="item.avatar"
            :class="['lb-avatar', { 'is-first': item.rank === 1 }]"
            :alt="item.name"
          />
          <div class="lb-name-wrap">
            <span class="lb-name">{{ item.name }}</span>
            <span v-if="item.name === appState.user.name" class="lb-me-tag">我</span>
          </div>
          <span class="lb-score">{{ item.score }}</span>
        </div>
      </div>

      <div class="lb-footer">
        <template v-if="myRankInfo.eligible && (!myRankInfo.rank || myRankInfo.rank > 5)">
          <div class="lb-my-summary">
            <span class="my-tag">我</span>
            <span class="my-rank-val">{{ myRankInfo.rank ? `第 ${myRankInfo.rank} 名` : '未上榜' }}</span>
            <span class="my-score-val">{{ myRankInfo.score }}</span>
          </div>
          <button
            class="btn-full-board"
            @click="actions.openMembersModal({ view: 'leaderboard', period: boardPeriod })"
          >
            完整榜 &gt;
          </button>
        </template>
        <template v-else>
          <button
            class="btn-full-board btn-full-board-wide"
            @click="actions.openMembersModal({ view: 'leaderboard', period: boardPeriod })"
          >
            查看完整榜单 &gt;
          </button>
        </template>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  appState,
  actions,
  getActivityLeaderboard,
  getCurrentUserRankInfo,
  isExpertRole,
  type LeaderboardPeriod,
} from '@/stores/community';
import circleBanner from '@/assets/circle_banner.png';
import avatarRich from '@/assets/avatar_rich.png';
import avatarJohn from '@/assets/avatar_john.png';
import avatarJerry from '@/assets/avatar_jerry.png';

const rightbarRef = ref<HTMLElement | null>(null);
const isIntroExpanded = ref(false);
const boardPeriod = ref<LeaderboardPeriod>('week');

onMounted(() => {
  if (rightbarRef.value) {
    rightbarRef.value.scrollTop = 0;
  }
});

const featuredExperts = [
  { name: 'Rich', avatar: avatarRich, desc: '金融公司高管，10 年全球对冲基金经验' },
  { name: 'John', avatar: avatarJohn, desc: '国际证券特约员、海外宽基研究' },
  { name: 'Jerry', avatar: avatarJerry, desc: '理财规划导师、家庭资产配置顾问' },
];

const expertsCount = computed(() =>
  appState.members.filter(m => isExpertRole(m.role)).length
);

const expertsSubtitle = computed(() => {
  const coreCount = appState.members.filter(m => m.role === 'founder' || m.role === 'partner').length;
  const guestCount = appState.members.filter(m => m.role === 'guest').length;
  return `星主&合伙人 ${coreCount} 位，嘉宾 ${guestCount} 位`;
});

const topFiveMembers = computed(() => getActivityLeaderboard(boardPeriod.value).slice(0, 5));

const myRankInfo = computed(() => getCurrentUserRankInfo(boardPeriod.value));

const handleAsk = (expertName: string, expertAvatar?: string) => {
  if (appState.user.role === 'guest') {
    actions.requireVip('开通会员后即可向合伙人/专享专家提问');
    return;
  }
  actions.openAskModal(expertName, expertAvatar);
};
</script>

<style scoped>
.rightbar-container {
  width: 324px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  background-color: #f1f5f9;
  padding: 12px 12px 32px 12px;
  user-select: none;
  flex-shrink: 0;
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
  transition: scrollbar-color 0.2s ease;
}

.rightbar-container:hover {
  scrollbar-color: #cbd5e1 transparent;
}

.rightbar-container::-webkit-scrollbar {
  width: 6px;
}

.rightbar-container::-webkit-scrollbar-track {
  background: transparent;
}

.rightbar-container::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.rightbar-container:hover::-webkit-scrollbar-thumb {
  background: #cbd5e1;
}

.rightbar-container::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.widget-card {
  background: var(--bg-card);
  border: none;
  border-radius: 8px;
  padding: 18px;
  box-shadow: var(--shadow-card);
  flex-shrink: 0;
}

/* Card 1: Circle Profile Card */
.circle-profile-card {
  padding: 0;
  overflow: hidden;
}

.circle-banner-container {
  position: relative;
  width: 100%;
  height: 180px;
}

.circle-banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.circle-avatar-wrapper {
  position: absolute;
  right: 18px;
  bottom: -22px;
  width: 66px;
  height: 66px;
  border-radius: 50%;
  border: 3px solid #ffffff;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  background: #ffffff;
  z-index: 2;
}

.circle-profile-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.circle-card-content {
  padding: 16px 20px 18px 20px;
}

.circle-brand-name {
  font-size: 22px;
  font-weight: 900;
  color: var(--primary-navy);
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}

.circle-intro-text {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 6px;
}

.circle-intro-text.collapsed {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.btn-expand-intro {
  background: transparent;
  color: var(--brand-green);
  font-size: 13px;
  font-weight: 600;
  padding: 0;
  cursor: pointer;
}
.btn-expand-intro:hover {
  text-decoration: underline;
}

/* Card 2: Ask Experts Card */
.ask-experts-card {
  padding: 18px 20px;
}

.ask-header {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-bottom: 10px;
}

.ask-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--primary-navy);
}

.ask-subtitle {
  font-size: 12px;
  color: #94a3b8;
  font-weight: 500;
}

.ask-divider {
  height: 1px;
  background: var(--border-light);
  margin-bottom: 8px;
}

.experts-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.expert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.expert-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  cursor: pointer;
}

.expert-info {
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.expert-name {
  font-size: 14px;
  font-weight: 800;
  color: var(--primary-navy);
  transition: color var(--transition-fast);
}

.expert-info:hover .expert-name {
  color: var(--brand-green-hover);
}

.expert-desc {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-ask-circle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1.5px solid var(--brand-green);
  background: #ffffff;
  color: var(--brand-green);
  font-weight: 700;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  flex-shrink: 0;
}
.btn-ask-circle:hover {
  background: var(--brand-green-light);
  border-color: var(--brand-green-hover);
  color: var(--brand-green-hover);
  transform: scale(1.06);
}

.ask-footer {
  margin-top: 10px;
  padding-top: 4px;
}

.btn-more-experts {
  background: transparent;
  color: var(--brand-green);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}
.btn-more-experts:hover {
  text-decoration: underline;
}

/* Card 3: Editorial Light Leaderboard Card */
.leaderboard-widget {
  padding: 18px 20px 14px 20px;
}

.widget-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}

.widget-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--primary-navy);
}

.period-text-switch {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.period-text-btn {
  background: transparent;
  border: none;
  font-size: 12px;
  font-weight: 500;
  color: #94a3b8;
  padding: 2px 0;
  cursor: pointer;
  transition: color var(--transition-fast);
}

.period-text-btn:hover {
  color: var(--primary-navy);
}

.period-text-btn.active {
  color: var(--primary-navy);
  font-weight: 700;
}

.period-sep {
  font-size: 11px;
  color: #cbd5e1;
}

.leaderboard-divider {
  height: 1px;
  background: rgba(15, 23, 42, 0.06);
  margin-bottom: 6px;
}

.leaderboard-list {
  display: flex;
  flex-direction: column;
}

.lb-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 8px;
  margin: 0 -8px;
  border-radius: 7px;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.lb-row:hover {
  background: #f8fafc;
}

.lb-row.is-me {
  background: #f3f6fb;
}

.lb-rank-num {
  width: 18px;
  font-size: 13px;
  font-weight: 700;
  color: #94a3b8;
  text-align: center;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.lb-rank-num.rank-1 {
  color: #b47b19;
  font-weight: 800;
}

.lb-rank-num.rank-2 {
  color: #475569;
  font-weight: 800;
}

.lb-rank-num.rank-3 {
  color: #9a5b32;
  font-weight: 800;
}

.lb-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.lb-avatar.is-first {
  padding: 1.5px;
  background: #ffffff;
  border: 1.5px solid #d4a446;
}

.lb-name-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.lb-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--primary-navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lb-row:hover .lb-name {
  color: var(--brand-green-hover);
}

.lb-me-tag {
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  padding: 2.5px 5px;
  border-radius: 4px;
  background: #0f172a;
  color: #ffffff;
  flex-shrink: 0;
}

.lb-score {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--primary-navy);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  flex-shrink: 0;
}

.lb-footer {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid rgba(15, 23, 42, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.lb-my-summary {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.my-tag {
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  background: #0f172a;
  color: #ffffff;
  padding: 2.5px 5px;
  border-radius: 4px;
  flex-shrink: 0;
}

.my-rank-val {
  font-size: 12px;
  font-weight: 700;
  color: var(--primary-navy);
  white-space: nowrap;
}

.my-score-val {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.btn-full-board {
  background: transparent;
  border: none;
  color: var(--brand-green);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  white-space: nowrap;
}

.btn-full-board:hover {
  text-decoration: underline;
}

.btn-full-board-wide {
  width: 100%;
  text-align: left;
}
</style>
