<template>
  <div class="console-page">
    <!-- 顶部极简运营栏 -->
    <header class="console-header">
      <div class="header-left">
        <button class="nav-back-btn" @click="goBack" title="返回直播管理">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <span class="console-tag">中控台</span>
        <h1 class="console-title" :title="meeting.title">{{ meeting.title }}</h1>
        <span class="console-schedule num-tabular">{{ meeting.scheduledStartTime }}</span>

        <span class="state-chip">
          <span :class="['state-dot', 'is-' + meeting.status]"></span>
          <span v-if="meeting.status === 'live'" class="num-tabular">{{ elapsedLabel }}</span>
          <span v-else>{{ statusLabel }}</span>
        </span>
      </div>

      <div class="header-right">
        <button class="btn-outline" @click="copyWatchUrl">复制观看链接</button>
        <button
          v-if="meeting.status === 'live' || meeting.status === 'interrupted'"
          class="btn-outline"
          @click="actions.togglePushStream(meeting.id)"
        >
          {{ meeting.pushDisabled ? '恢复推流' : '禁用推流' }}
        </button>
        <button
          v-if="meeting.status === 'live' || meeting.status === 'interrupted'"
          class="btn-danger-outline"
          @click="endLiveConfirm"
        >
          结束直播
        </button>
      </div>
    </header>

    <!-- 三栏主控区 -->
    <div class="console-grid">
      <!-- ==================== 左栏：观众实时列表 ==================== -->
      <aside class="console-col audience-col">
        <div class="col-tabs">
          <button
            v-for="tab in audienceTabs"
            :key="tab.key"
            :class="['col-tab', { active: audienceTab === tab.key }]"
            @click="audienceTab = tab.key"
          >
            <span>{{ tab.label }}</span>
            <span class="tab-cnt num-tabular">{{ tab.count }}</span>
          </button>
        </div>

        <div class="audience-filters">
          <div class="search-box">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input v-model="audienceSearch" type="text" placeholder="搜索昵称..." />
            <button
              v-if="audienceSearch"
              type="button"
              class="search-clear-btn"
              aria-label="清空搜索"
              @click="audienceSearch = ''"
            >
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div ref="roleDropdownRef" class="role-dropdown">
            <button
              type="button"
              :class="['role-trigger', { 'is-open': roleDropdownOpen }]"
              @click.stop="roleDropdownOpen = !roleDropdownOpen"
            >
              <span>{{ audienceRoleFilter === 'all' ? '全部' : audienceRoleFilter === 'member' ? '会员' : '访客' }}</span>
              <svg
                :class="['role-chevron', { 'is-rotated': roleDropdownOpen }]"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div v-if="roleDropdownOpen" class="role-menu">
              <button
                v-for="opt in ROLE_FILTER_OPTIONS"
                :key="opt.key"
                type="button"
                :class="['role-option', { active: audienceRoleFilter === opt.key }]"
                @click="audienceRoleFilter = opt.key; roleDropdownOpen = false"
              >
                <span>{{ opt.label }}</span>
                <span v-if="audienceRoleFilter === opt.key" class="role-check">✓</span>
              </button>
            </div>
          </div>
        </div>

        <div class="audience-list">
          <div v-for="person in filteredAudience" :key="person.name" class="aud-row">
            <div class="aud-avatar">
              {{ person.name.slice(0, 1) }}
              <span v-if="person.online" class="aud-online-dot" title="在线"></span>
            </div>

            <div class="aud-main">
              <div class="aud-name-line">
                <span class="aud-name">{{ person.name }}</span>
                <span class="aud-role-tag">{{ person.roleLabel }}</span>
                <span v-if="person.muted" class="aud-flag is-muted">禁言</span>
              </div>
              <div class="aud-sub num-tabular">
                {{ person.online ? '在线' : '离场' }} · {{ person.duration }}
              </div>
            </div>

            <div class="aud-ops">
              <button class="aud-text-btn" @click="actions.toggleMuteLiveUser(meeting.id, person.name)">
                {{ person.muted ? '解禁' : '禁言' }}
              </button>
            </div>
          </div>

          <div v-if="filteredAudience.length === 0" class="empty-block">暂无匹配观众</div>
        </div>
      </aside>

      <!-- ==================== 中栏：画面监看 + 工具条 + 观看数据 ==================== -->
      <main class="console-col stage-ops-col">
        <section class="monitor-card">
          <div class="monitor-ambient" aria-hidden="true">
            <img :src="meeting.cover || DEFAULT_COVER" class="monitor-ambient-img" alt="" />
            <div class="monitor-ambient-veil"></div>
          </div>

          <div class="monitor-stage">
            <img :src="meeting.cover || DEFAULT_COVER" class="monitor-img" alt="实时监看画面" />
            <div class="monitor-scrim"></div>

            <div class="monitor-tl">
              <span class="mon-badge num-tabular">静音监看 · 16:9 1080P</span>
              <span v-if="meeting.pushDisabled" class="mon-badge is-alert">推流已禁用</span>
            </div>

            <div class="monitor-tr" v-if="meeting.status === 'live'">
              <span class="mon-live-chip num-tabular">
                <span class="mon-live-dot"></span>
                2.4 Mbps
              </span>
            </div>

            <div class="monitor-bottom">
              <div class="mon-crew">
                <span>主讲 {{ meeting.creator }}</span>
                <span v-if="meeting.assistants?.length">小助理 {{ meeting.assistants.join('、') }}</span>
              </div>
              <div class="mon-bottom-stats num-tabular">
                <span>{{ meeting.watchCount || 0 }} 在看</span>
                <span>{{ meeting.likesCount || 0 }} 点赞</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 工作区合并卡片：工具切换 + 内容区 -->
        <section class="ops-card">
          <nav class="ops-tabs" aria-label="中控台工具">
            <button :class="['ops-tab', { active: activeTool === 'data' }]" @click="activeTool = 'data'">
              观看数据
            </button>
            <button :class="['ops-tab', { active: activeTool === 'quick' }]" @click="activeTool = 'quick'">
              快捷发送
            </button>
          </nav>

          <div class="ops-body">
            <!-- 面板 1：观看数据 -->
            <div v-if="activeTool === 'data'" class="data-panel">
              <div class="kpi-strip">
                <div class="kpi-cell is-hero">
                  <span class="kpi-lbl">
                    <span class="kpi-live-dot" v-if="meeting.status === 'live'"></span>
                    实时在线
                  </span>
                  <strong class="kpi-val is-hero-val num-tabular">{{ meeting.watchCount || 0 }}</strong>
                </div>
                <div class="kpi-cell">
                  <span class="kpi-lbl">评论数</span>
                  <strong class="kpi-val num-tabular">{{ totalCount }}</strong>
                </div>
                <div class="kpi-cell">
                  <span class="kpi-lbl">发言人数</span>
                  <strong class="kpi-val num-tabular">{{ uniqueCommentUsers }}</strong>
                </div>
                <div class="kpi-cell">
                  <span class="kpi-lbl">累计点赞</span>
                  <strong class="kpi-val num-tabular">{{ meeting.likesCount || 0 }}</strong>
                </div>
                <div class="kpi-cell">
                  <span class="kpi-lbl">已标精选</span>
                  <strong class="kpi-val num-tabular">{{ featuredCount }}</strong>
                </div>
              </div>

            <div class="trend-chart-card">
              <div class="trend-head">
                <span class="trend-title">在线人数趋势</span>
                <div class="trend-meta num-tabular">
                  <span v-if="activeChartPoint" class="trend-hover-readout">
                    {{ activeChartPoint.time }} · {{ activeChartPoint.count }} 人
                  </span>
                  <span class="trend-peak">峰值 {{ peakOnlineCount }}</span>
                </div>
              </div>

              <div class="trend-plot">
                <div class="trend-body">
                  <div class="trend-y-axis num-tabular">
                    <span v-for="tick in chartGeometry.yTicks" :key="tick">{{ tick }}</span>
                  </div>

                  <div class="trend-canvas-wrap" @mouseleave="hoveredChartIdx = null">
                    <div class="trend-grid-lines" aria-hidden="true">
                      <span class="trend-grid-line"></span>
                      <span class="trend-grid-line"></span>
                      <span class="trend-grid-line is-base"></span>
                    </div>

                    <svg viewBox="0 0 100 100" class="trend-svg" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="consoleSlateArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stop-color="#0f172a" stop-opacity="0.14" />
                          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.01" />
                        </linearGradient>
                      </defs>

                      <path :d="chartGeometry.areaPath" fill="url(#consoleSlateArea)" />
                      <path
                        :d="chartGeometry.linePath"
                        fill="none"
                        stroke="#0f172a"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        vector-effect="non-scaling-stroke"
                      />
                    </svg>

                    <div
                      v-if="hoveredChartIdx !== null && chartGeometry.points[hoveredChartIdx]"
                      class="trend-crosshair"
                      :style="{ left: `${chartGeometry.points[hoveredChartIdx].xPct}%` }"
                    ></div>

                    <button
                      v-for="(pt, idx) in chartGeometry.points"
                      :key="pt.time + idx"
                      type="button"
                      class="trend-point-hit"
                      :style="{ left: `${pt.xPct}%` }"
                      :aria-label="`${pt.time} ${pt.count} 人在线`"
                      @mouseenter="hoveredChartIdx = idx"
                      @focus="hoveredChartIdx = idx"
                    >
                      <span
                        :class="[
                          'trend-dot',
                          { 'is-peak': pt.isPeak, 'is-active': hoveredChartIdx === idx }
                        ]"
                        :style="{ top: `${pt.yPct}%` }"
                      ></span>
                    </button>

                    <div
                      v-if="hoveredChartIdx !== null && chartGeometry.points[hoveredChartIdx]"
                      class="trend-tooltip num-tabular"
                      :style="{
                        left: `${Math.min(Math.max(chartGeometry.points[hoveredChartIdx].xPct, 14), 86)}%`,
                        top: `${Math.max(chartGeometry.points[hoveredChartIdx].yPct - 10, 10)}%`
                      }"
                    >
                      <span>{{ chartGeometry.points[hoveredChartIdx].time }}</span>
                      <strong>{{ chartGeometry.points[hoveredChartIdx].count }} 人</strong>
                    </div>
                  </div>
                </div>

                <div class="trend-x-axis num-tabular">
                  <span v-for="(pt, idx) in chartGeometry.points" :key="idx">{{ pt.time }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 面板 2：快捷发送 -->
          <div v-else class="quick-panel">
            <div class="quick-list">
              <div v-for="(phrase, idx) in quickPhrases" :key="idx" class="quick-row">
                <span class="quick-text">{{ phrase }}</span>
                <button class="quick-send-btn" @click="sendQuickPhrase(phrase)">发送</button>
              </div>
            </div>
            <div class="quick-add-bar">
              <input
                v-model="newPhraseDraft"
                type="text"
                class="quick-add-input"
                placeholder="新增快捷场控语..."
                @keyup.enter="addCustomPhrase"
              />
              <button
                class="quick-add-btn"
                :disabled="!newPhraseDraft.trim()"
                @click="addCustomPhrase"
              >
                添加
              </button>
            </div>
          </div>
          </div>
        </section>
      </main>

      <!-- ==================== 右栏：全高讨论区治理 ==================== -->
      <aside class="console-col chat-col">
        <div class="col-tabs">
          <button :class="['col-tab', { active: commentFilter === 'all' }]" @click="commentFilter = 'all'">
            <span>讨论区</span>
            <span class="tab-cnt num-tabular">{{ totalCount }}</span>
          </button>
          <button :class="['col-tab', { active: commentFilter === 'featured' }]" @click="commentFilter = 'featured'">
            <span>已标精选</span>
            <span class="tab-cnt num-tabular">{{ featuredCount }}</span>
          </button>
          <button :class="['col-tab', { active: commentFilter === 'deleted' }]" @click="commentFilter = 'deleted'">
            <span>已删除</span>
            <span class="tab-cnt num-tabular">{{ deletedCount }}</span>
          </button>
        </div>

        <div class="chat-search-bar">
          <div class="search-box">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input v-model="searchText" type="text" placeholder="搜发言人或关键词..." />
            <button
              v-if="searchText"
              type="button"
              class="search-clear-btn"
              aria-label="清空搜索"
              @click="searchText = ''"
            >
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div v-if="meeting.allMuted" class="muted-banner">全体禁言中 · 仅官方身份可发送</div>

        <div class="comments-stream">
          <div
            v-for="cmt in filteredComments"
            :key="cmt.id"
            :class="[
              'chat-item',
              {
                'is-host': cmt.role === 'host' || cmt.role === 'assistant',
                'is-featured': cmt.featured && !cmt.deleted,
                'is-deleted': cmt.deleted,
                'has-ops': !!cmt.deleted || cmt.role === 'member'
              }
            ]"
          >
            <span class="chat-av">{{ cmt.user.slice(0, 1) }}</span>

            <div class="chat-body">
              <div class="chat-name-row">
                <span class="chat-name">
                  <template v-for="(seg, nIdx) in splitHighlightedText(cmt.user)" :key="nIdx">
                    <mark v-if="seg.hit" class="kw-mark">{{ seg.text }}</mark>
                    <span v-else>{{ seg.text }}</span>
                  </template>
                </span>
                <span v-if="cmt.role === 'host'" class="chat-role">主讲</span>
                <span v-else-if="cmt.role === 'assistant'" class="chat-role is-assistant">小助理</span>
                <span class="chat-time num-tabular">{{ cmt.time }}</span>

                <span v-if="cmt.featured && !cmt.deleted" class="status-flag is-featured-flag">已标精选</span>
                <span v-if="cmt.deleted" class="status-flag">已删除</span>
              </div>

              <div class="chat-text">
                <template v-for="(seg, sIdx) in splitHighlightedText(cmt.content)" :key="sIdx">
                  <mark v-if="seg.hit" class="kw-mark">{{ seg.text }}</mark>
                  <span v-else>{{ seg.text }}</span>
                </template>
              </div>

              <div v-if="!cmt.deleted && cmt.role === 'member'" class="chat-ops-row">
                <button
                  :class="['act-btn', { 'is-active': cmt.featured }]"
                  @click="actions.toggleCommentFeatured(meeting.id, cmt.id)"
                >
                  {{ cmt.featured ? '取消精选' : '标为精选' }}
                </button>
                <button class="act-btn" @click="actions.deleteLiveComment(meeting.id, cmt.id)">删评</button>
                <button class="act-btn" @click="actions.toggleMuteLiveUser(meeting.id, cmt.user)">
                  {{ isUserMuted(cmt.user) ? '解禁' : '禁言' }}
                </button>
              </div>
              <div v-else-if="cmt.deleted" class="chat-ops-row">
                <button class="act-btn" @click="restoreComment(cmt)">恢复展示</button>
              </div>
            </div>
          </div>

          <div v-if="filteredComments.length === 0" class="empty-block">暂无讨论消息</div>
        </div>

        <div class="composer-wrap">
          <div class="composer-top">
            <div class="identity-toggle">
              <button :class="['id-btn', { active: replyRole === 'assistant' }]" @click="replyRole = 'assistant'">
                小助理
              </button>
              <button :class="['id-btn', { active: replyRole === 'host' }]" @click="replyRole = 'host'">
                代主讲
              </button>
            </div>

            <label class="mute-switch-label">
              <span>全体禁言</span>
              <button
                type="button"
                role="switch"
                :aria-checked="!!meeting.allMuted"
                :class="['mini-switch', { 'is-on is-danger': !!meeting.allMuted }]"
                @click="actions.toggleAllMuted(meeting.id)"
              >
                <span class="mini-switch-thumb"></span>
              </button>
            </label>
          </div>

          <div class="composer-input-box">
            <input
              v-model="replyDraft"
              type="text"
              class="composer-input"
              placeholder="参与讨论，Enter 发送…"
              @keyup.enter="submitReply"
            />
            <button
              type="button"
              class="composer-icon-send"
              :disabled="!replyDraft.trim()"
              title="发送"
              aria-label="发送"
              @click="submitReply"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 2L11 13" />
                <path d="M22 2L15 22L11 13L2 9L22 2Z" />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </div>

    <ClientToast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { appState, actions } from '../store';
import ClientToast from '../ClientToast.vue';
import type { TencentMeetingRecord } from '../types';

defineOptions({ name: 'CmsLiveConsole' });

const DEFAULT_COVER = 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=900&auto=format&fit=crop&q=80';

const route = useRoute();
const router = useRouter();

const meeting = computed<TencentMeetingRecord>(() => {
  const id = String(route.params.id || route.query.id || '');
  return (
    appState.tencentMeetings.find(m => m.id === id) ||
    appState.tencentMeetings.find(m => m.status === 'live') ||
    appState.tencentMeetings[0]
  );
});

const statusLabel = computed(() => {
  const s = meeting.value.status;
  if (s === 'upcoming') return '待开播';
  if (s === 'live') return '直播中';
  if (s === 'interrupted') return '信号中断';
  if (s === 'cancelled') return '已取消';
  return '已结束';
});

const elapsedSec = ref(1248);
let timerId: ReturnType<typeof setInterval> | null = null;

const ROLE_FILTER_OPTIONS = [
  { key: 'all' as const, label: '全部' },
  { key: 'member' as const, label: '会员' },
  { key: 'guest' as const, label: '访客' }
];
const roleDropdownOpen = ref(false);
const roleDropdownRef = ref<HTMLElement | null>(null);

const onDocClick = (e: MouseEvent) => {
  if (roleDropdownOpen.value && roleDropdownRef.value && !roleDropdownRef.value.contains(e.target as Node)) {
    roleDropdownOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', onDocClick);
  timerId = setInterval(() => {
    if (meeting.value.status === 'live') elapsedSec.value += 1;
  }, 1000);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
  if (timerId) clearInterval(timerId);
});

const elapsedLabel = computed(() => {
  const s = elapsedSec.value;
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
});

// 中栏工具切换
const activeTool = ref<'data' | 'quick'>('data');
const hoveredChartIdx = ref<number | null>(null);
const quickPhrases = ref([
  '欢迎进入闭门直播间，有疑问欢迎在讨论区提出',
  '本场配套 PPT 与数据测算表已上传专栏，欢迎研读',
  '主讲老师正在集中梳理观点，稍后进入互动答疑'
]);
const newPhraseDraft = ref('');

// 右栏讨论控制
const commentFilter = ref<'all' | 'featured' | 'deleted'>('all');
const searchText = ref('');
const replyRole = ref<'assistant' | 'host'>('assistant');
const replyDraft = ref('');

// 左栏观众控制
const audienceTab = ref<'all' | 'online' | 'offline' | 'muted'>('all');
const audienceSearch = ref('');
const audienceRoleFilter = ref<'all' | 'member' | 'guest'>('all');

const isUserMuted = (name: string) => (meeting.value.mutedUsers || []).includes(name);

interface AudiencePerson {
  name: string;
  roleType: 'member' | 'guest';
  roleLabel: string;
  online: boolean;
  muted: boolean;
  duration: string;
}

const audienceList = computed<AudiencePerson[]>(() => {
  const map = new Map<string, AudiencePerson>();
  const mutedSet = new Set(meeting.value.mutedUsers || []);
  const memberNames = new Set(appState.members.map(mb => mb.name));

  (meeting.value.liveComments || []).forEach((c, idx) => {
    if (c.role !== 'member' || map.has(c.user)) return;
    const isMember = memberNames.has(c.user) || idx % 2 === 0;
    map.set(c.user, {
      name: c.user,
      roleType: isMember ? 'member' : 'guest',
      roleLabel: isMember ? '会员' : '访客',
      online: idx % 4 !== 3,
      muted: mutedSet.has(c.user),
      duration: `${18 + idx * 7}分钟`
    });
  });

  (meeting.value.viewRecords || []).forEach((vr, idx) => {
    if (map.has(vr.user)) return;
    const isMember = vr.userRole !== '游客' && vr.userRole !== '访客';
    map.set(vr.user, {
      name: vr.user,
      roleType: isMember ? 'member' : 'guest',
      roleLabel: isMember ? '会员' : '访客',
      online: idx % 3 !== 2,
      muted: mutedSet.has(vr.user),
      duration: vr.watchDuration || '25分钟'
    });
  });

  appState.members.slice(0, 6).forEach((mb, idx) => {
    if (map.has(mb.name)) return;
    map.set(mb.name, {
      name: mb.name,
      roleType: 'member',
      roleLabel: '会员',
      online: idx < 4,
      muted: mutedSet.has(mb.name),
      duration: idx < 4 ? `${12 + idx * 9}分钟` : '8分钟'
    });
  });

  return Array.from(map.values());
});

const audienceTabs = computed(() => {
  const list = audienceList.value;
  return [
    { key: 'all' as const, label: '全部', count: list.length },
    { key: 'online' as const, label: '在线', count: list.filter(i => i.online).length },
    { key: 'offline' as const, label: '离线', count: list.filter(i => !i.online).length },
    { key: 'muted' as const, label: '禁言', count: list.filter(i => i.muted).length }
  ];
});

const filteredAudience = computed(() => {
  const q = audienceSearch.value.trim().toLowerCase();
  return audienceList.value.filter(person => {
    if (audienceTab.value === 'online' && !person.online) return false;
    if (audienceTab.value === 'offline' && person.online) return false;
    if (audienceTab.value === 'muted' && !person.muted) return false;
    if (audienceRoleFilter.value !== 'all' && person.roleType !== audienceRoleFilter.value) return false;
    if (q && !person.name.toLowerCase().includes(q)) return false;
    return true;
  });
});

// 观看数据看板 & 折线图计算
const commentsList = computed(() => meeting.value.liveComments || []);
const totalCount = computed(() => commentsList.value.filter(c => !c.deleted).length);
const featuredCount = computed(() => commentsList.value.filter(c => c.featured && !c.deleted).length);
const deletedCount = computed(() => commentsList.value.filter(c => !!c.deleted).length);
const uniqueCommentUsers = computed(() => new Set(commentsList.value.map(c => c.user)).size);

const onlineSeries = computed(() => {
  if (meeting.value.onlineCurve?.length) return meeting.value.onlineCurve;
  const cur = meeting.value.watchCount || 120;
  return [
    { time: '20:00', count: Math.round(cur * 0.42) },
    { time: '20:10', count: Math.round(cur * 0.72) },
    { time: '20:20', count: Math.round(cur * 0.94) },
    { time: '20:30', count: Math.max(cur, meeting.value.peakOnline || cur) },
    { time: '20:40', count: cur }
  ];
});

const peakOnlineCount = computed(() =>
  Math.max(meeting.value.peakOnline || 0, ...onlineSeries.value.map(p => p.count), 1)
);

const buildSmoothLinePath = (pts: { x: number; y: number }[]) => {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? i : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = Math.min(96, Math.max(4, p1.y + (p2.y - p0.y) / 6));
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = Math.min(96, Math.max(4, p2.y - (p3.y - p1.y) / 6));
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
};

const chartGeometry = computed(() => {
  const pts = onlineSeries.value;
  const maxSeries = Math.max(...pts.map(p => p.count), 1);
  const rawCeiling = Math.max(peakOnlineCount.value, maxSeries, 10);
  const stepUnit = rawCeiling <= 50 ? 10 : rawCeiling <= 200 ? 20 : rawCeiling <= 500 ? 50 : 100;
  const yMax = Math.ceil((rawCeiling * 1.12) / stepUnit) * stepUnit;
  const yTicks = [yMax, Math.round(yMax / 2), 0];

  const padX = 2.5;
  const spanX = 100 - padX * 2;
  const topY = 8;
  const bottomY = 96;
  const stepX = pts.length > 1 ? spanX / (pts.length - 1) : 0;

  const mapped = pts.map((p, idx) => {
    const xPct = pts.length === 1 ? 50 : padX + idx * stepX;
    const ratio = p.count / yMax;
    const yPct = bottomY - ratio * (bottomY - topY);
    return {
      x: xPct,
      y: yPct,
      xPct,
      yPct,
      time: p.time,
      count: p.count,
      isPeak: p.count === maxSeries
    };
  });

  const linePath = buildSmoothLinePath(mapped);
  const areaPath = mapped.length
    ? `${linePath} L ${mapped[mapped.length - 1].x.toFixed(2)} ${bottomY} L ${mapped[0].x.toFixed(2)} ${bottomY} Z`
    : '';

  return { points: mapped, linePath, areaPath, yTicks };
});

const activeChartPoint = computed(() => {
  if (hoveredChartIdx.value === null) return null;
  return chartGeometry.value.points[hoveredChartIdx.value] || null;
});

// 讨论区过滤与关键词克制标注
const filteredComments = computed(() => {
  const q = searchText.value.trim().toLowerCase();
  return commentsList.value.filter(c => {
    if (commentFilter.value === 'all' && c.deleted) return false;
    if (commentFilter.value === 'featured' && (!c.featured || c.deleted)) return false;
    if (commentFilter.value === 'deleted' && !c.deleted) return false;
    if (q && !c.user.toLowerCase().includes(q) && !c.content.toLowerCase().includes(q)) return false;
    return true;
  });
});

const restoreComment = (cmt: { deleted?: boolean }) => {
  cmt.deleted = false;
  actions.showToast('已恢复该条评论展示');
};

const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const splitHighlightedText = (text: string): { text: string; hit: boolean }[] => {
  const kw = searchText.value.trim();
  if (!kw || !text) return [{ text, hit: false }];
  const pattern = new RegExp(`(${escapeRegExp(kw)})`, 'gi');
  const lowerKw = kw.toLowerCase();
  return text
    .split(pattern)
    .filter(Boolean)
    .map(part => ({ text: part, hit: part.toLowerCase() === lowerKw }));
};

const submitReply = () => {
  if (!replyDraft.value.trim()) return;
  actions.sendAdminLiveComment(meeting.value.id, replyRole.value, replyDraft.value);
  replyDraft.value = '';
};

const sendQuickPhrase = (phrase: string) => {
  actions.sendAdminLiveComment(meeting.value.id, 'assistant', phrase);
};

const addCustomPhrase = () => {
  const txt = newPhraseDraft.value.trim();
  if (!txt) return;
  quickPhrases.value.unshift(txt);
  newPhraseDraft.value = '';
  actions.showToast('已添加快捷场控语');
};

const copyWatchUrl = () => {
  const url = `https://wealthplanet.cn/live/${meeting.value.id}`;
  if (navigator.clipboard) navigator.clipboard.writeText(url);
  actions.showToast(`已复制观众入口：${url}`);
};

const endLiveConfirm = () => {
  if (confirm(`确认强制结束直播《${meeting.value.title}》吗？\n结束后将断开推流并生成回放。`)) {
    actions.endLiveSession(meeting.value.id);
  }
};

const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/cms/interaction');
  }
};
</script>

<style scoped>
.console-page {
  --cn-page: #f5f6f8;
  --cn-surface: #ffffff;
  --cn-inset: #f4f5f7;
  --cn-border: #e5e7eb;
  --cn-ink-1: #111827;
  --cn-ink-2: #374151;
  --cn-ink-3: #6b7280;
  --cn-primary: #111827;

  height: 100vh;
  width: 100vw;
  background: var(--cn-page);
  color: var(--cn-ink-1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.num-tabular {
  font-variant-numeric: tabular-nums;
}

/* 顶栏 */
.console-header {
  height: 50px;
  padding: 0 16px;
  background: var(--cn-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.nav-back-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--cn-border);
  background: var(--cn-surface);
  color: var(--cn-ink-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}
.nav-back-btn:hover {
  background: var(--cn-inset);
}

.console-tag {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--cn-ink-2);
  background: var(--cn-inset);
  border: 1px solid var(--cn-border);
  padding: 2px 8px;
  border-radius: 5px;
  flex-shrink: 0;
}

.console-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--cn-ink-1);
  max-width: 320px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.console-schedule {
  font-size: 12px;
  color: var(--cn-ink-3);
  flex-shrink: 0;
}

.state-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 500;
  background: var(--cn-inset);
  color: var(--cn-ink-2);
  flex-shrink: 0;
}

.state-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #9ca3af;
}
.state-dot.is-live { background: #10b981; }
.state-dot.is-interrupted { background: #f59e0b; }

.btn-outline,
.btn-danger-outline {
  height: 28px;
  padding: 0 11px;
  border-radius: 6px;
  border: 1px solid var(--cn-border);
  background: var(--cn-surface);
  color: var(--cn-ink-2);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.btn-outline:hover:not(:disabled) {
  background: var(--cn-inset);
  color: var(--cn-ink-1);
}
.btn-outline:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-danger-outline {
  color: #b91c1c;
  border-color: #fecaca;
}
.btn-danger-outline:hover {
  background: #fef2f2;
}

/* 三栏主体 */
.console-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 276px minmax(0, 1fr) 348px;
  gap: 10px;
  padding: 10px;
}

.console-col {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.audience-col,
.chat-col {
  background: var(--cn-surface);
  border: none;
  border-radius: 10px;
  overflow: hidden;
}

.col-tabs {
  display: flex;
  padding: 6px 10px 0;
  gap: 2px;
  border-bottom: 1px solid var(--cn-border);
  flex-shrink: 0;
}

.col-tab {
  flex: 1;
  height: 34px;
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--cn-ink-3);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  white-space: nowrap;
}
.col-tab.active {
  color: var(--cn-ink-1);
  font-weight: 600;
  border-bottom-color: var(--cn-primary);
}

.tab-cnt {
  font-size: 11px;
  color: var(--cn-ink-3);
}

.search-box {
  flex: 1;
  min-width: 0;
  height: 28px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--cn-inset);
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 0 8px;
}
.search-box input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  font-size: 12px;
  color: var(--cn-ink-1);
  outline: none;
}

.search-clear-btn {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: none;
  background: #cbd5e1;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.14s ease;
}
.search-clear-btn:hover {
  background: #94a3b8;
}

/* 左栏观众列表 */
.audience-filters {
  padding: 8px 10px;
  display: flex;
  gap: 6px;
  border-bottom: 1px solid var(--cn-border);
}

.role-dropdown {
  position: relative;
  flex-shrink: 0;
}

.role-trigger {
  height: 28px;
  padding: 0 8px 0 10px;
  border: 1px solid var(--cn-border);
  border-radius: 6px;
  background: var(--cn-surface);
  color: var(--cn-ink-2);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: border-color 0.14s ease;
}
.role-trigger:hover,
.role-trigger.is-open {
  border-color: #9ca3af;
  color: var(--cn-ink-1);
}

.role-chevron {
  color: #9ca3af;
  transition: transform 0.15s ease;
}
.role-chevron.is-rotated {
  transform: rotate(180deg);
}

.role-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  min-width: 92px;
  background: var(--cn-surface);
  border: 1px solid var(--cn-border);
  border-radius: 8px;
  box-shadow: 0 10px 24px -6px rgba(17, 24, 39, 0.14);
  padding: 4px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.role-option {
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--cn-ink-2);
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.role-option:hover {
  background: var(--cn-inset);
}
.role-option.active {
  background: var(--cn-inset);
  color: var(--cn-ink-1);
  font-weight: 600;
}

.role-check {
  font-size: 11px;
  color: var(--cn-ink-1);
}

.audience-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px;
}

.aud-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border-radius: 7px;
  transition: background 0.12s ease;
}
.aud-row:hover {
  background: var(--cn-inset);
}

.aud-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 11.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-shrink: 0;
}

.aud-online-dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  border: 1.5px solid #ffffff;
}

.aud-main {
  flex: 1;
  min-width: 0;
}

.aud-name-line {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.aud-name {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--cn-ink-1);
  max-width: 96px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.aud-role-tag,
.aud-flag {
  font-size: 10px;
  padding: 0 4px;
  border-radius: 3px;
  background: var(--cn-inset);
  color: var(--cn-ink-3);
}
.aud-flag.is-muted {
  background: #fef2f2;
  color: #b91c1c;
}

.aud-sub {
  font-size: 11px;
  color: var(--cn-ink-3);
  margin-top: 1px;
}

.aud-ops {
  display: inline-flex;
  gap: 6px;
  opacity: 0;
  transition: opacity 0.12s ease;
  flex-shrink: 0;
}
.aud-row:hover .aud-ops {
  opacity: 1;
}

.aud-text-btn {
  background: none;
  border: none;
  padding: 2px 3px;
  font-size: 11.5px;
  color: var(--cn-ink-3);
  cursor: pointer;
}
.aud-text-btn:hover {
  color: var(--cn-ink-1);
  text-decoration: underline;
}

/* ==================== 中栏 ==================== */
.stage-ops-col {
  gap: 10px;
}

.monitor-card {
  position: relative;
  background: linear-gradient(135deg, #0b1120 0%, #111827 52%, #0f172a 100%);
  border: none;
  border-radius: 10px;
  padding: 0;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}

.monitor-ambient {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.monitor-ambient-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(28px) saturate(1.15);
  transform: scale(1.22);
  opacity: 0.42;
}

.monitor-ambient-veil {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at center, rgba(15, 23, 42, 0.14) 0%, rgba(11, 17, 32, 0.68) 100%),
    linear-gradient(90deg, rgba(11, 17, 32, 0.84) 0%, rgba(11, 17, 32, 0.24) 24%, rgba(11, 17, 32, 0.24) 76%, rgba(11, 17, 32, 0.84) 100%);
}

.monitor-stage {
  position: relative;
  z-index: 1;
  height: clamp(210px, 32vh, 286px);
  width: auto;
  max-width: 100%;
  aspect-ratio: 16 / 9;
  margin: 0 auto;
  overflow: hidden;
  background: #0f172a;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06), 0 10px 32px rgba(0, 0, 0, 0.42);
}

.monitor-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.92;
  display: block;
}

.monitor-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(11, 17, 32, 0.44) 0%, transparent 38%, rgba(11, 17, 32, 0.72) 100%);
}

.monitor-tl {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  gap: 6px;
}

.mon-badge {
  font-size: 11px;
  font-weight: 500;
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.62);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #f9fafb;
}
.mon-badge.is-alert {
  background: rgba(185, 28, 28, 0.9);
  border-color: rgba(254, 202, 202, 0.25);
}

.monitor-tr {
  position: absolute;
  top: 10px;
  right: 10px;
}

.mon-live-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 500;
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.62);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #f9fafb;
}

.mon-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
}

.monitor-bottom {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 9px;
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: #e5e7eb;
}

.mon-crew,
.mon-bottom-stats {
  display: inline-flex;
  gap: 12px;
}

/* 合并工具栏与工作区卡片 */
.ops-card {
  flex: 1;
  min-height: 0;
  background: var(--cn-surface);
  border: none;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ops-tabs {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 0 16px;
  height: 40px;
  border-bottom: 1px solid var(--cn-border);
  flex-shrink: 0;
}

.ops-tab {
  position: relative;
  height: 100%;
  padding: 0 2px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--cn-ink-3);
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  transition: color 0.14s ease;
}
.ops-tab:hover {
  color: var(--cn-ink-1);
}
.ops-tab.active {
  color: var(--cn-ink-1);
  font-weight: 600;
  border-bottom-color: var(--cn-primary);
}

.ops-body {
  flex: 1;
  min-height: 0;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.data-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.kpi-strip {
  display: grid;
  grid-template-columns: 1.25fr repeat(4, minmax(0, 1fr));
  gap: 10px;
  flex-shrink: 0;
}

.kpi-cell {
  background: var(--cn-inset);
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  min-width: 0;
}
.kpi-cell.is-hero {
  background: #eef2f6;
  border: none;
}

.kpi-lbl {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--cn-ink-3);
  white-space: nowrap;
}

.kpi-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  flex-shrink: 0;
}

.kpi-val {
  font-size: 18px;
  line-height: 1.15;
  font-weight: 700;
  color: var(--cn-ink-1);
}
.kpi-val.is-hero-val {
  font-size: 20px;
}

.trend-chart-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 12px 14px 10px;
  border: none;
  border-radius: 8px;
  background: #f8f9fb;
}

.trend-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.trend-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--cn-ink-1);
}

.trend-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.trend-hover-readout {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--cn-ink-1);
}

.trend-peak {
  font-size: 11.5px;
  color: var(--cn-ink-3);
}

.trend-plot {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.trend-body {
  flex: 1;
  min-height: 96px;
  display: flex;
  align-items: stretch;
  gap: 8px;
}

.trend-y-axis {
  width: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
  padding: 2px 0;
  font-size: 10.5px;
  color: #9ca3af;
  flex-shrink: 0;
}

.trend-canvas-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
}

.trend-grid-lines {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8px 0 4px;
  pointer-events: none;
}

.trend-grid-line {
  border-top: 1px dashed #eef1f5;
  width: 100%;
}
.trend-grid-line.is-base {
  border-top: 1px solid #e5e7eb;
}

.trend-svg {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  display: block;
}

.trend-crosshair {
  position: absolute;
  top: 6px;
  bottom: 4px;
  width: 1px;
  border-left: 1px dashed #cbd5e1;
  pointer-events: none;
  z-index: 2;
}

.trend-point-hit {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 24px;
  transform: translateX(-50%);
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  z-index: 3;
}

.trend-dot {
  position: absolute;
  left: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #475569;
  border: 1.5px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.08);
  transform: translate(-50%, -50%);
  transition: transform 0.14s ease, background 0.14s ease;
}
.trend-dot.is-peak {
  width: 8px;
  height: 8px;
  background: #0f172a;
  box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.12);
}
.trend-dot.is-active {
  background: #0f172a;
  transform: translate(-50%, -50%) scale(1.35);
}

.trend-tooltip {
  position: absolute;
  transform: translate(-50%, -100%);
  background: #111827;
  color: #ffffff;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  pointer-events: none;
  z-index: 4;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.16);
}
.trend-tooltip strong {
  font-weight: 600;
}

.trend-x-axis {
  display: flex;
  justify-content: space-between;
  padding: 6px 4px 0 36px;
  font-size: 11px;
  color: var(--cn-ink-3);
}

/* 快捷发送 */
.quick-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  min-height: 0;
}

.quick-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.quick-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 7px;
  background: var(--cn-inset);
}

.quick-text {
  font-size: 12.5px;
  color: var(--cn-ink-2);
}

.quick-send-btn {
  height: 24px;
  padding: 0 10px;
  border-radius: 5px;
  border: 1px solid var(--cn-border);
  background: var(--cn-surface);
  color: var(--cn-ink-1);
  font-size: 11.5px;
  font-weight: 500;
  flex-shrink: 0;
  cursor: pointer;
}
.quick-send-btn:hover {
  background: var(--cn-primary);
  border-color: var(--cn-primary);
  color: #ffffff;
}

.quick-add-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quick-add-input {
  flex: 1;
  height: 34px;
  box-sizing: border-box;
  border: 1px solid var(--cn-border);
  border-radius: 6px;
  background: var(--cn-surface);
  padding: 0 10px;
  font-size: 12.5px;
  color: var(--cn-ink-1);
  outline: none;
}

.quick-add-btn {
  height: 34px;
  box-sizing: border-box;
  padding: 0 14px;
  border-radius: 6px;
  border: 1px solid var(--cn-border);
  background: var(--cn-surface);
  color: var(--cn-ink-1);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
}
.quick-add-btn:hover:not(:disabled) {
  background: var(--cn-inset);
}
.quick-add-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* ==================== 右栏：极简克制讨论区 ==================== */
.mute-switch-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--cn-ink-2);
  cursor: pointer;
  user-select: none;
}

.mini-switch {
  width: 28px;
  height: 16px;
  border-radius: 999px;
  border: none;
  background: #d1d5db;
  padding: 2px;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  transition: background 0.14s ease;
}
.mini-switch.is-on {
  background: var(--cn-primary);
}
.mini-switch.is-on.is-danger {
  background: #dc2626;
}
.mini-switch-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.14s ease;
}
.mini-switch.is-on .mini-switch-thumb {
  transform: translateX(12px);
}

.chat-search-bar {
  padding: 8px 12px;
  border-bottom: 1px solid var(--cn-border);
}

.muted-banner {
  background: var(--cn-inset);
  color: var(--cn-ink-2);
  font-size: 11.5px;
  font-weight: 500;
  padding: 6px 12px;
  border-bottom: 1px solid var(--cn-border);
}

.comments-stream {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0;
  display: flex;
  flex-direction: column;
}

.chat-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 9px 14px;
  transition: background 0.12s ease;
}
.chat-item:hover {
  background: #f8fafc;
}
.chat-item.is-host {
  background: rgba(16, 185, 129, 0.045);
}
.chat-item.is-host:hover {
  background: rgba(16, 185, 129, 0.08);
}
.chat-item.is-deleted {
  opacity: 0.45;
}

.chat-av {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.chat-body {
  flex: 1;
  min-width: 0;
}

.chat-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.chat-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #64748b;
}

.chat-role {
  font-size: 10px;
  font-weight: 700;
  color: #059669;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  padding: 0 6px;
  border-radius: 999px;
}
.chat-role.is-assistant {
  color: #2563eb;
  background: #eff6ff;
  border-color: #bfdbfe;
}

.chat-time {
  font-size: 11px;
  color: #94a3b8;
}

.status-flag {
  font-size: 10px;
  font-weight: 500;
  padding: 0 5px;
  border-radius: 4px;
  margin-left: auto;
  background: var(--cn-inset);
  color: var(--cn-ink-3);
}
.status-flag.is-featured-flag {
  color: #059669;
  background: #ecfdf5;
}
.status-flag.is-danger-flag {
  background: #fef2f2;
  color: #b91c1c;
}

.chat-text {
  font-size: 13px;
  line-height: 1.5;
  color: #1e293b;
  margin-top: 2px;
  word-break: break-word;
}

.kw-mark {
  background: #fde047;
  color: #111827;
  font-weight: 600;
  padding: 1px 3px;
  border-radius: 3px;
  box-shadow: inset 0 -1px 0 #eab308;
}

.chat-ops-row {
  position: absolute;
  top: 7px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.12s ease;
  z-index: 2;
}
.chat-item:hover .chat-ops-row,
.chat-item:focus-within .chat-ops-row {
  opacity: 1;
  pointer-events: auto;
}
.chat-item.has-ops:hover .status-flag,
.chat-item.has-ops:focus-within .status-flag {
  opacity: 0;
}

.act-btn {
  height: 22px;
  padding: 0 8px;
  border-radius: 5px;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
}
.act-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}
.act-btn.is-active {
  background: #10b981;
  border-color: #10b981;
  color: #ffffff;
}

.empty-block {
  text-align: center;
  padding: 48px 12px;
  font-size: 12.5px;
  color: #94a3b8;
}

.composer-wrap {
  padding: 10px 12px;
  border-top: 1px solid #f1f5f9;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.composer-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.identity-toggle {
  display: inline-flex;
  background: #e2e8f0;
  border-radius: 6px;
  padding: 2px;
}

.id-btn {
  height: 22px;
  padding: 0 9px;
  border-radius: 4px;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
}
.id-btn.active {
  background: #ffffff;
  color: #0f172a;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}

.composer-input-box {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 4px 0 11px;
  transition: border-color 0.15s ease;
}
.composer-input-box:focus-within {
  border-color: #10b981;
}

.composer-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  background: transparent;
  border: none;
  font-size: 12.5px;
  color: #0f172a;
  outline: none;
}

.composer-icon-send {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: #10b981;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s ease, color 0.15s ease;
}
.composer-icon-send:hover:not(:disabled) {
  background: #059669;
}
.composer-icon-send:disabled {
  background: transparent;
  color: #cbd5e1;
  cursor: not-allowed;
}

@media (max-width: 1180px) {
  .console-grid {
    grid-template-columns: 256px minmax(0, 1fr);
  }
  .chat-col {
    display: none;
  }
}
</style>
