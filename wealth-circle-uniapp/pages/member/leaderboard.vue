<template>
  <view class="lb-page">
    <!-- 顶部清透铂金浅色固定导航栏（双视图样式完全一致） -->
    <view class="custom-nav-bar" :class="{ 'is-scrolled': isScrolled }">
      <view class="nav-safe-inset"></view>
      <view class="nav-content-row">
        <view class="nav-icon-slot" @tap="handleGoBack">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </view>

        <view class="nav-view-tabs">
          <view
            class="nav-view-tab"
            :class="{ 'is-active': activeView === 'leaderboard' }"
            @tap="switchView('leaderboard')"
          >
            <text class="nav-view-tab-txt">星友活跃榜</text>
            <view class="nav-view-tab-line"></view>
          </view>
          <view
            class="nav-view-tab"
            :class="{ 'is-active': activeView === 'directory' }"
            @tap="switchView('directory')"
          >
            <text class="nav-view-tab-txt">全部星友</text>
            <view class="nav-view-tab-line"></view>
          </view>
        </view>

        <view v-if="activeView === 'leaderboard'" class="nav-icon-slot" @tap="isRulesVisible = true">
          <view class="rules-q-btn">?</view>
        </view>
        <view v-else class="nav-icon-slot"></view>
      </view>
    </view>

    <!-- ==================== 视图一：星友活跃榜 ==================== -->
    <template v-if="activeView === 'leaderboard'">
    <!-- 顶部浅铂金舞台区（含导航占位 + 胶囊切换 + 立体阶梯领奖台） -->
    <view class="top-platinum-stage">
      <view class="nav-placeholder"></view>

      <!-- iOS 胶囊分段切换 -->
      <view class="period-pill-wrap">
        <view class="period-pill-track">
          <view
            v-for="tab in periodTabs"
            :key="tab.key"
            class="period-pill-item"
            :class="{ active: currentPeriod === tab.key }"
            @tap="currentPeriod = tab.key"
          >
            <text class="period-pill-text">{{ tab.label }}</text>
          </view>
        </view>
      </view>

      <!-- Top 3 纯白阶梯底座荣誉区 -->
      <view v-if="podiumOrdered.length" class="pedestal-stage">
        <view
          v-for="item in podiumOrdered"
          :key="item.id"
          :id="item.name === appState.user.name ? 'm-lb-me-row' : undefined"
          class="pedestal-col"
          :class="['rank-' + item.rank, { 'is-me': item.name === appState.user.name }]"
          @tap="goProfile(item.name)"
        >
          <view class="pedestal-avatar-box">
            <view class="pedestal-avatar-ring">
              <image :src="item.avatar" class="pedestal-avatar" mode="aspectFill" />
            </view>
            <text class="pedestal-medal" :class="'m-' + item.rank">{{ item.rank }}</text>
          </view>

          <view class="pedestal-body">
            <view class="pedestal-name-row">
              <text class="pedestal-name ellipsis-1">{{ item.name }}</text>
              <text v-if="item.name === appState.user.name" class="me-ink-badge">我</text>
            </view>
            <text class="pedestal-days">NO. {{ item.memberNo }} · {{ item.joinedDays }}</text>
            <text class="pedestal-score">{{ item.score }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 主体白纸区 -->
    <view class="list-sheet-surface">
      <!-- 本人不在 Top 3 时：清爽的内缩圆角胶囊摘要卡（不再是通栏土黄横条） -->
      <view
        v-if="myRank.eligible && (!myRank.rank || myRank.rank > 3)"
        class="my-inset-card"
        @tap="scrollToMe"
      >
        <view class="my-inset-left">
          <text class="my-inset-rank">{{ myRank.rank ?? '--' }}</text>
          <image :src="myAvatarUrl" class="my-inset-avatar" mode="aspectFill" />
          <view class="my-inset-meta">
            <view class="my-inset-name-row">
              <text class="my-inset-name">{{ appState.user.name }}</text>
              <text class="me-ink-badge">我</text>
            </view>
            <text v-if="myRank.rank && myRank.gapToPrev > 0" class="my-inset-gap">
              NO. {{ myRank.memberNo }} · 距前一名差 {{ myRank.gapToPrev }}
            </text>
            <text v-else class="my-inset-gap">
              {{ myRank.memberNo ? `NO. ${myRank.memberNo} · 暂未上榜` : '暂未上榜' }}
            </text>
          </view>
        </view>

        <view class="my-inset-right">
          <text class="my-inset-score">{{ myRank.score }}</text>
        </view>
      </view>

      <!-- 第 4~50 名连贯清爽列表 -->
      <view v-if="restList.length" class="editorial-list">
        <view
          v-for="(item, index) in restList"
          :key="item.id"
          :id="item.name === appState.user.name ? 'm-lb-me-row' : undefined"
          class="ledger-row"
          :class="{ 'is-me': item.name === appState.user.name, 'has-divider': index < restList.length - 1 && item.name !== appState.user.name }"
          @tap="goProfile(item.name)"
        >
          <text class="ledger-rank">{{ item.rank }}</text>
          <image :src="item.avatar" class="ledger-avatar" mode="aspectFill" />
          <view class="ledger-meta">
            <view class="ledger-name-line">
              <text class="ledger-name ellipsis-1">{{ item.name }}</text>
              <text v-if="item.name === appState.user.name" class="me-ink-badge">我</text>
            </view>
            <text class="ledger-days">NO. {{ item.memberNo }} · 同行 {{ item.joinedDays }}</text>
          </view>
          <text class="ledger-score">{{ item.score }}</text>
        </view>
      </view>

      <!-- 官方身份静默落款 -->
      <view v-if="!myRank.eligible" class="official-colophon">
        <text class="official-colophon-txt">当前为{{ officialRoleLabel }}身份 · 不参与星友排行</text>
      </view>
    </view>
    </template>

    <!-- ==================== 视图二：全部星友（按角色分组展示） ==================== -->
    <view v-else class="directory-view">
      <view class="nav-placeholder"></view>

      <view v-if="officialMembers.length || regularMembers.length" class="dir-groups-wrap">
        <!-- 分组一：星主、合伙人、嘉宾、小助理 -->
        <view v-if="officialMembers.length" class="dir-section-block">
          <view class="dir-section-head">
            <view class="dir-section-title-wrap">
              <text class="dir-section-title">星主、合伙人、嘉宾、小助理</text>
              <text class="dir-section-count">{{ officialMembers.length }}</text>
            </view>
          </view>

          <view class="dir-member-list">
            <view
              v-for="m in officialMembers"
              :key="m.id"
              class="dir-member-card"
              @tap="goProfile(m.name)"
            >
              <image :src="m.avatar" class="dir-avatar" mode="aspectFill" />
              <view class="dir-info">
                <view class="dir-name-line">
                  <text class="dir-name ellipsis-1">{{ m.name }}</text>
                  <text class="dir-role-chip" :class="'chip-' + m.role">{{ getRoleLabel(m.role) }}</text>
                </view>
                <view class="dir-meta-line">
                  <text class="dir-member-no">NO. {{ m.memberNo }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 分组二：会员 & 星友（右侧弱化提供「最新加入 / 最早加入」切换） -->
        <view v-if="regularMembers.length" class="dir-section-block">
          <view class="dir-section-head">
            <view class="dir-section-title-wrap">
              <text class="dir-section-title">会员 &amp; 星友</text>
              <text class="dir-section-count">{{ regularMembers.length }}</text>
            </view>

            <view
              class="dir-tenure-toggle"
              :class="{ 'is-active': sortByTenure }"
              @tap="sortByTenure = !sortByTenure"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 15l5 5 5-5"></path>
                <path d="M7 9l5-5 5 5"></path>
              </svg>
              <text class="dir-tenure-txt">{{ sortByTenure ? '最早加入' : '最新加入' }}</text>
            </view>
          </view>

          <view class="dir-member-list">
            <view
              v-for="m in regularMembers"
              :key="m.id"
              class="dir-member-card"
              @tap="goProfile(m.name)"
            >
              <image :src="m.avatar" class="dir-avatar" mode="aspectFill" />
              <view class="dir-info">
                <view class="dir-name-line">
                  <text class="dir-name ellipsis-1">{{ m.name }}</text>
                  <text class="dir-role-chip" :class="'chip-' + m.role">{{ getRoleLabel(m.role) }}</text>
                </view>
                <view class="dir-meta-line">
                  <text class="dir-member-no">NO. {{ m.memberNo }}</text>
                  <text class="dir-meta-dot">·</text>
                  <text class="dir-days">同行 {{ m.joinedDays }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view v-else class="dir-empty-box">
        <text class="dir-empty-txt">暂无星友记录</text>
      </view>
    </view>

    <!-- 计分规则底部抽屉 -->
    <view v-if="isRulesVisible" class="rules-mask" @tap="isRulesVisible = false">
      <view class="rules-sheet" @tap.stop>
        <view class="rules-handle"></view>
        <view class="rules-head">
          <text class="rules-title">活跃度计分规则</text>
          <view class="rules-close" @tap="isRulesVisible = false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </view>
        </view>
        <view class="rules-list">
          <view class="rule-item"><text class="rule-k">阅读资讯 / 专栏</text><text class="rule-v">+5 · 日上限25</text></view>
          <view class="rule-item"><text class="rule-k">看直播 / 回放 / 课程</text><text class="rule-v">+10 · 日上限20</text></view>
          <view class="rule-item"><text class="rule-k">每日访问星球</text><text class="rule-v">+5 · 日上限5</text></view>
          <view class="rule-item"><text class="rule-k">有效评论（≥10字）</text><text class="rule-v">+5 · 日上限20</text></view>
          <view class="rule-item"><text class="rule-k">发起提问（会员）</text><text class="rule-v">+5 · 日上限10</text></view>
          <view class="rule-item"><text class="rule-k">点赞 / 分享内容</text><text class="rule-v">+2 · 日上限10</text></view>
          <view class="rule-item"><text class="rule-k">获星主 / 嘉宾回复</text><text class="rule-v">+15 · 不限</text></view>
        </view>
        <text class="rules-note">近7天/近30天按滚动窗口统计，总榜长期累计；仅统计会员与星友，删评或取消赞同步扣回</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad, onPageScroll } from '@dcloudio/uni-app';
import {
  appState,
  actions,
  getActivityLeaderboard,
  getCurrentUserRankInfo,
  getMemberNoMap
} from '../../store/community.js';

const scrollTop = ref(0);
const isScrolled = computed(() => scrollTop.value > 12);
const activeView = ref('leaderboard');
const currentPeriod = ref('week');
const sortByTenure = ref(false); // 默认按最新加入（大编号在前），开启后按同行天数降序（加入最久在前）
const isRulesVisible = ref(false);

onLoad((query) => {
  if (query && query.view === 'directory') {
    activeView.value = 'directory';
  }
  if (query && query.sort === 'days') {
    sortByTenure.value = true;
  }
});

const switchView = (view) => {
  if (activeView.value === view) return;
  activeView.value = view;
  isRulesVisible.value = false;
  uni.pageScrollTo({ scrollTop: 0, duration: 0 });
};

const isOfficialRole = (role) => ['founder', 'partner', 'guest', 'assistant'].includes(role);

const indexedMembers = computed(() => {
  const noMap = getMemberNoMap();
  return (appState.members || []).map((m, idx) => ({
    ...m,
    memberNo: (typeof m.memberNo === 'number' && m.memberNo > 0) ? m.memberNo : (noMap[m.id] || idx + 1)
  }));
});

const officialMembers = computed(() => {
  const roleOrder = { founder: 0, partner: 1, guest: 2, assistant: 3 };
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

const getRoleLabel = (role) => {
  const map = {
    founder: '星主',
    partner: '合伙人',
    guest: '嘉宾',
    assistant: '小助理',
    vip: '会员',
    member: '星友'
  };
  return map[role] || '星友';
};

onPageScroll((e) => {
  scrollTop.value = Math.max(0, e.scrollTop || 0);
});

const periodTabs = [
  { key: 'week', label: '近7天' },
  { key: 'month', label: '近30天' },
  { key: 'total', label: '总榜' }
];

const rankedList = computed(() => getActivityLeaderboard(currentPeriod.value));
const podiumOrdered = computed(() => {
  const top3 = rankedList.value.slice(0, 3);
  if (top3.length < 3) return top3;
  return [top3[1], top3[0], top3[2]];
});
const restList = computed(() => rankedList.value.slice(3));
const myRank = computed(() => getCurrentUserRankInfo(currentPeriod.value));
const myAvatarUrl = computed(() => {
  const matched = rankedList.value.find(item => item.name === appState.user.name);
  return (matched && matched.avatar) || appState.user.avatar || '/static/avatar_user_hd.jpg';
});
const officialRoleLabel = computed(() => {
  const map = {
    founder: '星主',
    partner: '合伙人',
    guest_expert: '嘉宾',
    assistant: '小助理'
  };
  return map[appState.currentPerspective] || '官方';
});

const scrollToMe = () => {
  if (!myRank.value.rank) return;
  if (myRank.value.rank <= 3) {
    uni.pageScrollTo({ scrollTop: 0, duration: 260 });
    return;
  }
  const query = uni.createSelectorQuery();
  query.select('#m-lb-me-row').boundingClientRect();
  query.selectViewport().scrollOffset();
  query.exec((res) => {
    if (res && res[0] && res[1]) {
      const targetTop = Math.max(0, res[0].top + res[1].scrollTop - 140);
      uni.pageScrollTo({ scrollTop: targetTop, duration: 280 });
    }
  });
};

const handleGoBack = () => {
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
  } else {
    uni.switchTab({ url: '/pages/profile/index' });
  }
};

const goProfile = (name) => {
  uni.navigateTo({ url: `/pages/member/profile?name=${encodeURIComponent(name)}` });
};
</script>

<style lang="scss" scoped>
.lb-page {
  min-height: 100vh;
  background-color: #ffffff;
  padding-bottom: calc(28px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

/* 顶部固定导航栏（通透融入浅铂金天光底） */
.custom-nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  max-width: 420px;
  margin: 0 auto;
  z-index: 100;
  background-color: transparent;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;

  &.is-scrolled {
    background-color: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(14px);
    box-shadow: 0 0.5px 0 rgba(15, 23, 42, 0.08);
  }
}

.nav-safe-inset {
  height: constant(safe-area-inset-top);
  height: env(safe-area-inset-top);
}

.nav-content-row {
  height: 44px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-icon-slot {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-view-tabs {
  display: flex;
  align-items: center;
  gap: 22px;
  height: 44px;
}

.nav-view-tab {
  position: relative;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  .nav-view-tab-line {
    position: absolute;
    left: 50%;
    bottom: 2px;
    width: 20px;
    height: 2.5px;
    border-radius: 99px;
    background: transparent;
    transform: translateX(-50%) scaleX(0.4);
    transition: background-color 0.2s ease, transform 0.2s ease;
  }

  &.is-active {
    .nav-view-tab-txt {
      color: #0f172a;
      font-weight: 700;
    }

    .nav-view-tab-line {
      background: #0f172a;
      transform: translateX(-50%) scaleX(1);
    }
  }
}

.nav-view-tab-txt {
  font-size: 15.5px;
  font-weight: 500;
  color: #64748b;
  letter-spacing: 0.1px;
}

.rules-q-btn {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.2px solid rgba(15, 23, 42, 0.22);
  color: #475569;
  font-size: 11.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-placeholder {
  height: calc(44px + constant(safe-area-inset-top));
  height: calc(44px + env(safe-area-inset-top));
}

/* 顶部清透铂金浅色舞台 */
.top-platinum-stage {
  background: linear-gradient(180deg, #e7eef8 0%, #f1f5fb 62%, #f8fafd 100%);
  padding-bottom: 0;
}

/* iOS 轻胶囊周期切换 */
.period-pill-wrap {
  padding: 8px 16px 26px;
  display: flex;
  justify-content: center;
}

.period-pill-track {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  width: 224px;
  background-color: rgba(15, 23, 42, 0.055);
  border-radius: 99px;
  padding: 3px;
}

.period-pill-item {
  height: 30px;
  border-radius: 99px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;

  &.active {
    background-color: #ffffff;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);

    .period-pill-text {
      color: #0f172a;
      font-weight: 700;
    }
  }
}

.period-pill-text {
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
}

/* Top 3 雕塑感白阶梯底座 */
.pedestal-stage {
  display: grid;
  grid-template-columns: 1fr 1.12fr 1fr;
  gap: 8px;
  padding: 0 14px;
  align-items: end;
}

.pedestal-col {
  position: relative;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;

  &.rank-1 {
    z-index: 2;

    .pedestal-avatar-ring {
      padding: 2.5px;
      border: 1.8px solid #d49b2a;
      box-shadow: 0 8px 20px -6px rgba(180, 123, 25, 0.32);
    }

    .pedestal-avatar {
      width: 60px;
      height: 60px;
    }

    .pedestal-body {
      padding: 42px 8px 22px;
      background: linear-gradient(180deg, #ffffff 0%, #ffffff 78%, rgba(255, 255, 255, 0.72) 100%);
      box-shadow: 0 -4px 20px -6px rgba(15, 23, 42, 0.09);
    }

    .pedestal-score {
      font-size: 20px;
      color: #0f172a;
    }
  }

  &.rank-2 .pedestal-body {
    padding: 38px 6px 16px;
  }

  &.rank-3 .pedestal-body {
    padding: 38px 6px 10px;
  }

  &.is-me .pedestal-body {
    background: linear-gradient(180deg, #ffffff 0%, #f4f8ff 100%);
  }
}

.pedestal-avatar-box {
  position: relative;
  margin-bottom: -22px;
  z-index: 3;
}

.pedestal-avatar-ring {
  padding: 2px;
  border-radius: 50%;
  background-color: #ffffff;
  border: 1.5px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.14);
}

.pedestal-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: block;
  background-color: #e2e8f0;
}

.pedestal-medal {
  position: absolute;
  left: 50%;
  bottom: -7px;
  transform: translateX(-50%);
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #ffffff;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;

  &.m-1 {
    background: linear-gradient(135deg, #e5b34c 0%, #b88218 100%);
    color: #ffffff;
  }

  &.m-2 {
    background: linear-gradient(135deg, #94a3b8 0%, #64748b 100%);
    color: #ffffff;
  }

  &.m-3 {
    background: linear-gradient(135deg, #c98a5b 0%, #9a5b32 100%);
    color: #ffffff;
  }
}

.pedestal-body {
  width: 100%;
  border-radius: 14px 14px 0 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.72) 100%);
  box-shadow: 0 -2px 14px -6px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}

.pedestal-name-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  max-width: 100%;
}

.pedestal-name {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.pedestal-days {
  margin-top: 2px;
  font-size: 10.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.pedestal-score {
  margin-top: 5px;
  font-size: 16.5px;
  font-weight: 800;
  color: #1e293b;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

/* 精致深墨「我」标 */
.me-ink-badge {
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1;
  padding: 2.5px 5px;
  border-radius: 4px;
  background-color: #0f172a;
  color: #ffffff;
  flex-shrink: 0;
}

/* 下方白纸承托区 */
.list-sheet-surface {
  background-color: #ffffff;
  border-top: 0.5px solid rgba(15, 23, 42, 0.06);
  padding-top: 6px;
}

/* 本人不在 Top 3 时的清爽内缩卡片 */
.my-inset-card {
  margin: 10px 16px 8px;
  padding: 12px 15px;
  border-radius: 12px;
  background-color: #f3f6fb;
  border: 0.5px solid rgba(15, 23, 42, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.my-inset-left {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.my-inset-rank {
  width: 22px;
  font-size: 14px;
  font-weight: 800;
  color: #0f172a;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.my-inset-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1.5px solid #ffffff;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.1);
  flex-shrink: 0;
}

.my-inset-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.my-inset-name-row {
  display: flex;
  align-items: center;
  gap: 5px;
}

.my-inset-name {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.my-inset-gap {
  font-size: 11px;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.my-inset-right {
  display: flex;
  align-items: baseline;
  gap: 2px;
  flex-shrink: 0;
}

.my-inset-score {
  font-size: 16.5px;
  font-weight: 800;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.my-inset-unit {
  font-size: 11px;
  color: #64748b;
}

/* 第 4~50 名连贯清爽列表 */
.editorial-list {
  display: flex;
  flex-direction: column;
  padding-top: 2px;
}

.ledger-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 20px;

  &.has-divider::after {
    content: '';
    position: absolute;
    left: 58px;
    right: 20px;
    bottom: 0;
    height: 0.5px;
    background-color: rgba(15, 23, 42, 0.055);
  }

  &.is-me {
    margin: 4px 12px;
    padding: 12px 10px;
    border-radius: 10px;
    background-color: #f3f6fb;

    .ledger-rank {
      color: #0f172a;
      font-weight: 800;
    }
  }
}

.ledger-rank {
  width: 22px;
  font-size: 13.5px;
  font-weight: 600;
  color: #94a3b8;
  text-align: center;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.ledger-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 0.5px solid rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
  background-color: #f1f5f9;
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
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
}

.ledger-days {
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.ledger-score {
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  flex-shrink: 0;
}

.ellipsis-1 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.official-colophon {
  padding: 24px 20px 16px;
  text-align: center;
}

.official-colophon-txt {
  font-size: 12px;
  color: #94a3b8;
}

/* ==================== 视图二：全部星友目录（两类角色分组） ==================== */
.directory-view {
  min-height: 100vh;
  background: linear-gradient(180deg, #e7eef8 0%, #f1f5fb 76px, #f6f7f9 148px);
}

.dir-groups-wrap {
  padding: 12px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.dir-section-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dir-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 2px 2px 0;
}

.dir-section-title-wrap {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.dir-section-title {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
}

.dir-section-count {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.dir-tenure-toggle {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 6px;
  border-radius: 6px;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease;

  &:active {
    background: rgba(15, 23, 42, 0.04);
  }

  &.is-active {
    color: #059669;
    background: rgba(5, 150, 105, 0.07);

    .dir-tenure-txt {
      color: #059669;
      font-weight: 600;
    }
  }
}

.dir-tenure-txt {
  font-size: 11.5px;
  font-weight: 500;
  color: #94a3b8;
  line-height: 1;
}

.dir-member-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dir-member-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: #ffffff;
  border-radius: 8px;
  border: 0.5px solid rgba(15, 23, 42, 0.06);
  cursor: pointer;

  &:active {
    background: #f8fafc;
  }
}

.dir-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
  background-color: #f1f5f9;
}

.dir-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dir-name-line {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dir-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
}

.dir-role-chip {
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  padding: 2px 5px;
  border-radius: 4px;
  flex-shrink: 0;

  &.chip-founder,
  &.chip-partner,
  &.chip-guest {
    background: #fff7ed;
    color: #ea580c;
    border: 0.5px solid #fdba74;
  }

  &.chip-vip,
  &.chip-member {
    background: #eff6ff;
    color: #2563eb;
    border: 0.5px solid #93c5fd;
  }
}

.dir-headline {
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  line-height: 1.3;
}

.dir-meta-line {
  display: flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.dir-right {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.dir-member-no {
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.dir-meta-dot {
  font-size: 11.5px;
  color: #cbd5e1;
}

.dir-days {
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.dir-ask-btn {
  background: #059669;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 99px;
  white-space: nowrap;
}

.dir-empty-box {
  padding: 60px 20px;
  text-align: center;
}

.dir-empty-txt {
  font-size: 13.5px;
  color: #94a3b8;
}

/* 规则抽屉 */
.rules-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 200;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

@media screen and (min-width: 641px) {
  .rules-mask {
    left: 50%;
    right: auto;
    width: 420px;
    transform: translateX(-50%);
  }
}

.rules-sheet {
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  background: #ffffff;
  border-top-left-radius: 18px;
  border-top-right-radius: 18px;
  padding: 10px 22px calc(22px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.rules-handle {
  width: 34px;
  height: 3.5px;
  border-radius: 2px;
  background: rgba(15, 23, 42, 0.12);
  margin: 0 auto 14px;
}

.rules-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.rules-title {
  font-size: 15.5px;
  font-weight: 800;
  color: #0f172a;
}

.rules-close {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rules-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rule-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.rule-k {
  font-size: 13.5px;
  color: #475569;
}

.rule-v {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.rules-note {
  display: block;
  margin-top: 14px;
  padding-top: 10px;
  border-top: 0.5px solid rgba(15, 23, 42, 0.07);
  font-size: 11.5px;
  color: #94a3b8;
  line-height: 1.5;
}
</style>
