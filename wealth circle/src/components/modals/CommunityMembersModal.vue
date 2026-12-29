<template>
  <div v-if="appState.isMembersModalOpen" class="members-modal-backdrop" @click.self="closeModal">
    <div class="members-modal-card animate-scale-up" role="dialog" aria-modal="true">
      <!-- 顶部栏：极简刊物式双视图切换 -->
      <div class="modal-header">
        <div class="view-tabs" role="tablist">
          <button
            :class="['view-tab-btn', { active: activeView === 'leaderboard' }]"
            @click="activeView = 'leaderboard'"
          >
            星友活跃榜
          </button>
          <button
            :class="['view-tab-btn', { active: activeView === 'directory' }]"
            @click="activeView = 'directory'"
          >
            成员名录
          </button>
        </div>

        <div class="header-right-actions">
          <!-- 规则说明触发器（仅活跃榜可见） -->
          <div v-if="activeView === 'leaderboard'" class="rules-trigger-wrap">
            <button
              class="btn-rules-icon"
              :class="{ active: isRulesOpen }"
              title="活跃度计分规则"
              @click.stop="isRulesOpen = !isRulesOpen"
            >
              ?
            </button>
            <div v-if="isRulesOpen" class="rules-popover" @click.stop>
              <div class="rules-pop-title">活跃度计分规则</div>
              <div class="rules-grid">
                <div class="rule-row"><span>阅读资讯 / 专栏</span><strong>+5 · 日上限25</strong></div>
                <div class="rule-row"><span>看直播 / 回放 / 课程</span><strong>+10 · 日上限20</strong></div>
                <div class="rule-row"><span>每日访问星球</span><strong>+5 · 日上限5</strong></div>
                <div class="rule-row"><span>有效评论（≥10字）</span><strong>+5 · 日上限20</strong></div>
                <div class="rule-row"><span>发起提问（会员）</span><strong>+5 · 日上限10</strong></div>
                <div class="rule-row"><span>点赞 / 分享内容</span><strong>+2 · 日上限10</strong></div>
                <div class="rule-row"><span>获星主 / 嘉宾回复</span><strong>+15 · 不限</strong></div>
              </div>
              <div class="rules-footnote">近7天/近30天按滚动窗口统计，总榜长期累计；仅统计会员与星友，删评或取消赞同步扣回</div>
            </div>
          </div>

          <button class="modal-close-btn" @click="closeModal" title="关闭弹窗 (Esc)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <!-- ==================== 视图一：星友活跃榜（全浅色纸面黑金排版） ==================== -->
      <template v-if="activeView === 'leaderboard'">
        <div ref="lbScrollRef" class="members-scroll-body" @click="isRulesOpen = false">
          <!-- 顶部清透铂金舞台区（胶囊切换 + 立体白阶梯 Top 3） -->
          <div class="top-platinum-stage">
            <div class="period-pill-wrap">
              <div class="period-pill-track">
                <button
                  v-for="p in periodTabs"
                  :key="p.key"
                  :class="['period-pill-btn', { active: currentPeriod === p.key }]"
                  @click="currentPeriod = p.key"
                >
                  {{ p.label }}
                </button>
              </div>
            </div>

            <div v-if="podiumOrdered.length" class="pedestal-stage">
              <div
                v-for="entry in podiumOrdered"
                :key="entry.id"
                :id="entry.name === appState.user.name ? 'pc-lb-me-row' : undefined"
                :class="['pedestal-col', `pedestal-rank-${entry.rank}`, { 'is-me': entry.name === appState.user.name }]"
                @click="goProfile(entry.name)"
              >
                <div class="pedestal-avatar-box">
                  <div class="pedestal-avatar-ring">
                    <img :src="entry.avatar" class="pedestal-avatar" :alt="entry.name" />
                  </div>
                  <span :class="['pedestal-medal', `m-${entry.rank}`]">{{ entry.rank }}</span>
                </div>
                <div class="pedestal-body">
                  <div class="pedestal-name-row">
                    <span class="pedestal-name">{{ entry.name }}</span>
                    <span v-if="entry.name === appState.user.name" class="me-ink-badge">我</span>
                  </div>
                  <span class="pedestal-days">NO. {{ entry.memberNo }} · {{ getJoinedDays(entry.joinedAt) }}</span>
                  <span class="pedestal-score">{{ entry.score }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 本人不在 Top 3 时：清爽内缩圆角摘要卡 -->
          <div
            v-if="myRank.eligible && (!myRank.rank || myRank.rank > 3)"
            class="my-inset-card"
            :class="{ clickable: Boolean(myRank.rank) }"
            :title="myRank.rank ? '点击定位到我的位置' : ''"
            @click="scrollToMe"
          >
            <div class="my-rank-left">
              <span class="my-rank-num">{{ myRank.rank ?? '--' }}</span>
              <img :src="appState.user.avatar" class="my-rank-avatar" :alt="appState.user.name" />
              <div class="my-rank-meta">
                <div class="my-rank-name-line">
                  <span class="my-rank-name">{{ appState.user.name }}</span>
                  <span class="me-ink-badge">我</span>
                </div>
                <span v-if="myRank.rank && myRank.gapToPrev > 0" class="my-rank-gap">
                  NO. {{ myRank.memberNo }} · 距前一名差 {{ myRank.gapToPrev }}
                </span>
                <span v-else class="my-rank-gap">
                  {{ myRank.memberNo ? `NO. ${myRank.memberNo} · 暂未上榜` : '暂未上榜' }}
                </span>
              </div>
            </div>
            <div class="my-rank-right">
              <span class="my-score-num">{{ myRank.score }}</span>
            </div>
          </div>

          <!-- 第 4~50 名连贯无框列表 -->
          <div class="editorial-list">
            <div
              v-for="entry in restList"
              :key="entry.id"
              :id="entry.name === appState.user.name ? 'pc-lb-me-row' : undefined"
              :class="['ledger-row', { 'is-me': entry.name === appState.user.name }]"
              @click="goProfile(entry.name)"
            >
              <span class="ledger-rank">{{ entry.rank }}</span>
              <img :src="entry.avatar" class="ledger-avatar" :alt="entry.name" />
              <div class="ledger-meta">
                <div class="ledger-name-line">
                  <span class="ledger-name">{{ entry.name }}</span>
                  <span v-if="entry.name === appState.user.name" class="me-ink-badge">我</span>
                </div>
                <span class="ledger-days">NO. {{ entry.memberNo }} · 同行 {{ getJoinedDays(entry.joinedAt) }}</span>
              </div>
              <span class="ledger-score">{{ entry.score }}</span>
            </div>
          </div>

          <!-- 官方身份静默落款 -->
          <div v-if="!myRank.eligible" class="official-colophon">
            当前为{{ getRoleLabel(appState.user.role) }}身份 · 不参与星友排行
          </div>
        </div>
      </template>

      <!-- ==================== 视图二：成员名录（按角色分组展示） ==================== -->
      <template v-else>
        <div class="members-scroll-body">
          <div v-if="officialMembers.length || regularMembers.length" class="dir-groups-wrap">
            <!-- 分组一：星主、合伙人、嘉宾、小助理 -->
            <section v-if="officialMembers.length" class="dir-group-section">
              <div class="dir-group-head">
                <div class="dir-group-title-wrap">
                  <span class="dir-group-title">星主、合伙人、嘉宾、小助理</span>
                  <span class="dir-group-count">{{ officialMembers.length }}</span>
                </div>
              </div>

              <div class="members-grid">
                <div
                  v-for="m in officialMembers"
                  :key="m.id"
                  class="member-item-card"
                >
                  <div class="item-avatar-wrap" @click="goProfile(m.name)">
                    <img :src="m.avatar" class="member-avatar" :alt="m.name" />
                  </div>

                  <div class="item-info" @click="goProfile(m.name)">
                    <div class="info-top-row">
                      <span class="member-name">{{ m.name }}</span>
                      <span :class="['role-badge', `badge-${m.role}`]">
                        {{ getRoleLabel(m.role) }}
                      </span>
                    </div>
                  </div>

                  <div class="item-action-wrap">
                    <span class="joined-days-text">
                      <strong class="member-no-tag">NO. {{ m.memberNo }}</strong>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <!-- 分组二：会员 & 星友（右侧弱化提供「最新加入 / 最早加入」切换） -->
            <section v-if="regularMembers.length" class="dir-group-section">
              <div class="dir-group-head">
                <div class="dir-group-title-wrap">
                  <span class="dir-group-title">会员 &amp; 星友</span>
                  <span class="dir-group-count">{{ regularMembers.length }}</span>
                </div>

                <button
                  :class="['dir-tenure-toggle', { active: sortByTenure }]"
                  @click="sortByTenure = !sortByTenure"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 15l5 5 5-5"></path>
                    <path d="M7 9l5-5 5 5"></path>
                  </svg>
                  <span>{{ sortByTenure ? '最早加入' : '最新加入' }}</span>
                </button>
              </div>

              <div class="members-grid">
                <div
                  v-for="m in regularMembers"
                  :key="m.id"
                  class="member-item-card"
                >
                  <div class="item-avatar-wrap" @click="goProfile(m.name)">
                    <img :src="m.avatar" class="member-avatar" :alt="m.name" />
                  </div>

                  <div class="item-info" @click="goProfile(m.name)">
                    <div class="info-top-row">
                      <span class="member-name">{{ m.name }}</span>
                      <span :class="['role-badge', `badge-${m.role}`]">
                        {{ getRoleLabel(m.role) }}
                      </span>
                    </div>
                  </div>

                  <div class="item-action-wrap">
                    <span class="joined-days-text">
                      <strong class="member-no-tag">NO. {{ m.memberNo }}</strong> · 同行 {{ getJoinedDays(m.joinedAt) }}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div v-else class="empty-search-state">
            <div class="empty-title">暂无星友记录</div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import {
  appState,
  actions,
  getActivityLeaderboard,
  getCurrentUserRankInfo,
  getMemberNoMap,
  type LeaderboardPeriod,
} from '@/stores/community';
import { UserRole } from '@/types';

const activeView = ref<'leaderboard' | 'directory'>('directory');
const sortByTenure = ref(false);
const currentPeriod = ref<LeaderboardPeriod>('week');
const isRulesOpen = ref(false);
const lbScrollRef = ref<HTMLElement | null>(null);

watch(
  () => appState.isMembersModalOpen,
  (open) => {
    if (open) {
      activeView.value = appState.membersModalView;
      sortByTenure.value = false;
      currentPeriod.value = appState.membersModalPeriod;
      isRulesOpen.value = false;
    }
  }
);

const periodTabs: { key: LeaderboardPeriod; label: string }[] = [
  { key: 'week', label: '近7天' },
  { key: 'month', label: '近30天' },
  { key: 'total', label: '总榜' },
];

const rankedMembers = computed(() => getActivityLeaderboard(currentPeriod.value));
const podiumOrdered = computed(() => {
  const top3 = rankedMembers.value.slice(0, 3);
  if (top3.length < 3) return top3;
  return [top3[1], top3[0], top3[2]];
});
const restList = computed(() => rankedMembers.value.slice(3));
const myRank = computed(() => getCurrentUserRankInfo(currentPeriod.value));

const getJoinedDaysNum = (joinedAt: string) => {
  if (!joinedAt) return 1;
  const start = new Date(joinedAt).getTime();
  const now = new Date('2024-09-18').getTime();
  return Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
};

const isOfficialRole = (role: UserRole) => ['founder', 'partner', 'guest', 'assistant'].includes(role);

const indexedMembers = computed(() => {
  const noMap = getMemberNoMap();
  return appState.members.map((m, idx) => ({
    ...m,
    memberNo: (typeof m.memberNo === 'number' && m.memberNo > 0) ? m.memberNo : (noMap[m.id] || idx + 1),
  }));
});

const officialMembers = computed(() => {
  const roleOrder: Record<string, number> = { founder: 0, partner: 1, guest: 2, assistant: 3 };
  return indexedMembers.value
    .filter(m => isOfficialRole(m.role))
    .sort((a, b) => {
      const ra = roleOrder[a.role] ?? 9;
      const rb = roleOrder[b.role] ?? 9;
      if (ra !== rb) return ra - rb;
      return a.memberNo - b.memberNo;
    });
});

const regularMembers = computed(() => {
  const list = indexedMembers.value.filter(m => !isOfficialRole(m.role));
  if (sortByTenure.value) {
    // 同行最久在前（编号最小在前）
    return list.sort((a, b) => a.memberNo - b.memberNo);
  }
  // 默认按最新加入在前（编号最大在前）
  return list.sort((a, b) => b.memberNo - a.memberNo);
});

const getRoleLabel = (role: UserRole) => {
  switch (role) {
    case 'founder': return '星主';
    case 'partner': return '合伙人';
    case 'guest': return '嘉宾';
    case 'assistant': return '小助理';
    case 'vip': return '会员';
    default: return '星友';
  }
};

const getJoinedDays = (joinedAt: string) => {
  return `${getJoinedDaysNum(joinedAt)} 天`;
};

const scrollToMe = () => {
  if (!myRank.value.rank) return;
  const el = document.getElementById('pc-lb-me-row');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};

const closeModal = () => {
  isRulesOpen.value = false;
  actions.closeMembersModal();
};

const goProfile = (name: string) => {
  closeModal();
  actions.openUserProfile(name);
};

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && appState.isMembersModalOpen) {
    closeModal();
  }
};

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<style scoped>
.members-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.52);
  backdrop-filter: blur(4px);
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.members-modal-card {
  width: 100%;
  max-width: 720px;
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 24px 56px -16px rgba(15, 23, 42, 0.22);
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  overflow: hidden;
}

/* Header */
.modal-header {
  padding: 0 24px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}

.view-tabs {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 100%;
}

.view-tab-btn {
  position: relative;
  height: 100%;
  background: transparent;
  border: none;
  font-size: 15.5px;
  font-weight: 600;
  color: #94a3b8;
  padding: 0;
  cursor: pointer;
  transition: color 0.15s;
}

.view-tab-btn:hover {
  color: var(--primary-navy);
}

.view-tab-btn.active {
  color: var(--primary-navy);
  font-weight: 800;
}

.view-tab-btn.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: #0f172a;
}

.header-right-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Rules Popover */
.rules-trigger-wrap {
  position: relative;
}

.btn-rules-icon {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.14);
  background: #ffffff;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-rules-icon:hover,
.btn-rules-icon.active {
  border-color: #0f172a;
  color: #0f172a;
}

.rules-popover {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 280px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 10px;
  box-shadow: 0 16px 36px -8px rgba(15, 23, 42, 0.16);
  padding: 16px 18px;
  z-index: 30;
}

.rules-pop-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--primary-navy);
  margin-bottom: 10px;
}

.rules-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.rule-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #475569;
}

.rule-row strong {
  color: var(--primary-navy);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.rules-footnote {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(15, 23, 42, 0.06);
  font-size: 11px;
  color: #94a3b8;
  line-height: 1.5;
}

.modal-close-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  padding: 6px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close-btn:hover {
  background: #f8fafc;
  color: var(--primary-navy);
}

/* Scroll Body */
.members-scroll-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 0 16px;
}

/* ==================== Cool-Platinum Editorial Leaderboard ==================== */
.top-platinum-stage {
  background: linear-gradient(180deg, #e7eef8 0%, #f1f5fb 62%, #f8fafd 100%);
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.period-pill-wrap {
  padding: 16px 24px 28px;
  display: flex;
  justify-content: center;
}

.period-pill-track {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  width: 240px;
  background: rgba(15, 23, 42, 0.055);
  border-radius: 99px;
  padding: 3px;
}

.period-pill-btn {
  height: 30px;
  border-radius: 99px;
  border: none;
  background: transparent;
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.16s ease;
}

.period-pill-btn:hover {
  color: #0f172a;
}

.period-pill-btn.active {
  background: #ffffff;
  color: #0f172a;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

/* Top 3 Sculptural White Pedestals */
.pedestal-stage {
  display: grid;
  grid-template-columns: 1fr 1.12fr 1fr;
  gap: 12px;
  padding: 0 36px;
  align-items: end;
}

.pedestal-col {
  position: relative;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.pedestal-col.pedestal-rank-1 {
  z-index: 2;
}

.pedestal-avatar-box {
  position: relative;
  margin-bottom: -24px;
  z-index: 3;
}

.pedestal-avatar-ring {
  padding: 2.5px;
  border-radius: 50%;
  background: #ffffff;
  border: 1.5px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.14);
}

.pedestal-rank-1 .pedestal-avatar-ring {
  border: 1.8px solid #d49b2a;
  box-shadow: 0 8px 22px -6px rgba(180, 123, 25, 0.34);
}

.pedestal-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

.pedestal-rank-1 .pedestal-avatar {
  width: 64px;
  height: 64px;
}

.pedestal-medal {
  position: absolute;
  left: 50%;
  bottom: -7px;
  transform: translateX(-50%);
  width: 19px;
  height: 19px;
  border-radius: 50%;
  border: 2px solid #ffffff;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
}

.pedestal-medal.m-1 {
  background: linear-gradient(135deg, #e5b34c 0%, #b88218 100%);
  color: #ffffff;
}

.pedestal-medal.m-2 {
  background: linear-gradient(135deg, #94a3b8 0%, #64748b 100%);
  color: #ffffff;
}

.pedestal-medal.m-3 {
  background: linear-gradient(135deg, #c98a5b 0%, #9a5b32 100%);
  color: #ffffff;
}

.pedestal-body {
  width: 100%;
  border-radius: 14px 14px 0 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.72) 100%);
  box-shadow: 0 -2px 14px -6px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 10px 18px;
  transition: transform 0.15s ease;
}

.pedestal-col:hover .pedestal-body {
  background: #ffffff;
}

.pedestal-rank-1 .pedestal-body {
  padding: 44px 12px 24px;
  background: #ffffff;
  box-shadow: 0 -4px 22px -6px rgba(15, 23, 42, 0.1);
}

.pedestal-rank-3 .pedestal-body {
  padding: 40px 10px 12px;
}

.pedestal-col.is-me .pedestal-body {
  background: linear-gradient(180deg, #ffffff 0%, #f3f7ff 100%);
}

.pedestal-name-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  max-width: 100%;
}

.pedestal-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--primary-navy);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pedestal-days {
  margin-top: 3px;
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.pedestal-score {
  margin-top: 6px;
  font-size: 18px;
  font-weight: 800;
  color: #1e293b;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.pedestal-rank-1 .pedestal-score {
  font-size: 22px;
  color: #0f172a;
}

/* Crisp Deep-Ink Self Badge */
.me-ink-badge {
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  padding: 2.5px 5.5px;
  border-radius: 4px;
  background: #0f172a;
  color: #ffffff;
  flex-shrink: 0;
}

/* Continuous Ledger List (4+) */
.editorial-list {
  display: flex;
  flex-direction: column;
  padding-top: 4px;
}

.ledger-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 28px;
  cursor: pointer;
  transition: background 0.15s;
}

.ledger-row::after {
  content: '';
  position: absolute;
  left: 68px;
  right: 28px;
  bottom: 0;
  height: 1px;
  background: rgba(15, 23, 42, 0.055);
}

.ledger-row:last-child::after {
  display: none;
}

.ledger-row:hover {
  background: #f8fafc;
}

.ledger-row.is-me {
  margin: 4px 16px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #f3f6fb;
}

.ledger-row.is-me::after {
  display: none;
}

.ledger-row.is-me .ledger-rank {
  color: #0f172a;
  font-weight: 800;
}

.ledger-rank {
  width: 24px;
  font-size: 13.5px;
  font-weight: 600;
  color: #94a3b8;
  text-align: center;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.ledger-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
}

.ledger-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ledger-name-line {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ledger-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary-navy);
}

.ledger-days {
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.ledger-score {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--primary-navy);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  flex-shrink: 0;
}

.official-colophon {
  padding: 20px 24px 8px;
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
}

/* 非 Top 3 时的清爽内缩卡片 */
.my-inset-card {
  margin: 14px 24px 6px;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background: #f3f6fb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  transition: background 0.15s;
}

.my-inset-card.clickable {
  cursor: pointer;
}

.my-inset-card.clickable:hover {
  background: #ebf0f8;
}

.my-rank-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.my-rank-num {
  width: 24px;
  font-size: 15px;
  font-weight: 800;
  color: #0f172a;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.my-rank-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 1.5px solid #0f172a;
}

.my-rank-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.my-rank-name-line {
  display: flex;
  align-items: center;
  gap: 6px;
}

.my-rank-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--primary-navy);
}

.my-rank-gap {
  font-size: 11.5px;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.my-rank-right {
  display: flex;
  align-items: baseline;
  gap: 4px;
  flex-shrink: 0;
}

.my-score-num {
  font-size: 17px;
  font-weight: 800;
  color: var(--primary-navy);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.my-score-unit {
  font-size: 11px;
  color: #94a3b8;
}

/* ==================== Directory View ==================== */
.dir-groups-wrap {
  padding: 16px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dir-group-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dir-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.dir-group-title-wrap {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.dir-group-title {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
}

.dir-group-count {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.dir-tenure-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.dir-tenure-toggle:hover {
  color: #475569;
  background: #f8fafc;
}

.dir-tenure-toggle.active {
  color: #059669;
  background: rgba(5, 150, 105, 0.08);
  font-weight: 600;
}

.dir-group-section .members-grid {
  padding: 0;
}

.role-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
}

.role-tab-btn {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 12.5px;
  font-weight: 600;
  padding: 5px 12px;
  border-radius: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  transition: all 0.15s;
}

.role-tab-btn:hover {
  background: #f8fafc;
  color: var(--primary-navy);
}

.role-tab-btn.active {
  background: var(--primary-navy);
  border-color: var(--primary-navy);
  color: #ffffff;
}

.role-tab-btn.active .tab-count {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.tab-count {
  font-size: 11px;
  font-weight: 700;
  background: #f1f5f9;
  color: #64748b;
  padding: 1px 6px;
  border-radius: 10px;
}

.members-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 24px 0;
}

.member-item-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 10px;
  background: #ffffff;
  transition: all 0.15s;
}

.member-item-card:hover {
  border-color: #cbd5e1;
  background: #fafbfc;
}

.item-avatar-wrap {
  position: relative;
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  cursor: pointer;
}

.member-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: pointer;
}

.info-top-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.member-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--primary-navy);
}

.item-info:hover .member-name {
  color: var(--brand-green-hover);
}

.role-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
}

.badge-founder {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}

.badge-partner {
  background: #ede9fe;
  color: #6d28d9;
  border: 1px solid #ddd6fe;
}

.badge-guest {
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}

.badge-vip {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}

.badge-member {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.joined-days-text {
  font-size: 11.5px;
  color: #94a3b8;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.member-no-tag {
  font-weight: 600;
  color: #475569;
}

.member-headline {
  font-size: 12.5px;
  font-weight: 600;
  color: #334155;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-bio-text {
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-action-wrap {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 8px;
}

.btn-action-primary {
  background: var(--brand-green);
  color: #ffffff;
  border: none;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-action-primary:hover {
  background: var(--brand-green-hover);
}

.empty-search-state {
  padding: 48px 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--primary-navy);
}

.btn-reset-search {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #334155;
  font-size: 12.5px;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
}
</style>
