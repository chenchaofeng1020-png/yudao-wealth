<template>
  <div class="broadcast-studio-page">
    <!-- 极简演播顶栏 -->
    <header class="studio-header">
      <div class="header-left">
        <button class="icon-nav-btn" @click="goBack" title="返回直播管理">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div class="session-meta">
          <h1 class="session-title" :title="meeting.title">{{ meeting.title }}</h1>
          <span class="session-host">{{ meeting.creator }}</span>
        </div>

        <div :class="['live-pill', 'is-' + meeting.status]">
          <span class="live-dot"></span>
          <span v-if="meeting.status === 'live'" class="num-tabular">LIVE · {{ elapsedLabel }}</span>
          <span v-else>{{ statusLabel }}</span>
        </div>

        <span class="header-spec-chip num-tabular">{{ quality }} · 30fps</span>
        <span v-if="meeting.status === 'live'" class="header-online-chip num-tabular">{{ meeting.watchCount || 0 }} 在看</span>
      </div>

      <div class="header-right">
        <div class="obs-trigger-wrap">
          <button
            :class="['header-ghost-btn', { active: showObsPopover }]"
            @click="showObsPopover = !showObsPopover"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            <span>OBS 推流</span>
          </button>

          <div v-if="showObsPopover" class="obs-popover">
            <div class="obs-pop-head">
              <span>第三方推流参数</span>
              <button class="obs-pop-close" @click="showObsPopover = false">✕</button>
            </div>
            <div class="obs-pop-field">
              <span class="obs-pop-label">服务器</span>
              <div class="obs-pop-copy">
                <code>rtmp://push.wealthplanet.cn/live/</code>
                <button @click="copyText('rtmp://push.wealthplanet.cn/live/')">复制</button>
              </div>
            </div>
            <div class="obs-pop-field">
              <span class="obs-pop-label">推流密钥</span>
              <div class="obs-pop-copy">
                <code>{{ meeting.streamCode }}?txSecret={{ meeting.pushKey || 'a9c4f21e' }}</code>
                <button @click="copyText(meeting.pushUrl || '')">复制</button>
              </div>
            </div>
            <div class="obs-pop-actions">
              <button class="obs-tpl-btn" @click="downloadObsPreset">下载 16:9 场景预设</button>
            </div>
          </div>
        </div>

        <button
          :class="['header-ghost-btn', { active: sideCollapsed }]"
          @click="sideCollapsed = !sideCollapsed"
          :title="sideCollapsed ? '展开提问栏' : '收起提问栏'"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="15" y1="3" x2="15" y2="21" />
          </svg>
          <span>{{ sideCollapsed ? '展开互动' : '收起侧栏' }}</span>
        </button>

        <button
          v-if="meeting.status === 'upcoming' || meeting.status === 'interrupted'"
          class="btn-go-live"
          @click="startBroadcast"
        >
          <span class="btn-live-dot"></span>
          <span>开始直播</span>
        </button>
        <button
          v-else-if="meeting.status === 'live'"
          class="btn-end-live"
          @click="endBroadcast"
        >
          结束直播
        </button>
      </div>
    </header>

    <!-- 主演播区 -->
    <div :class="['studio-workspace', { 'is-collapsed': sideCollapsed }]">
      <!-- 左侧：16:9 演播画布 + 悬浮控制坞 -->
      <main class="stage-column">
        <div class="stage-frame-wrap">
          <div class="stage-16x9" :class="'layout-' + layoutMode">
            <!-- 共享屏幕画面（播放本地 PowerPoint / Keynote 窗口） -->
            <div v-if="screenSharing && layoutMode !== 'camera'" class="screen-share-surface">
              <video ref="screenVideoRef" autoplay playsinline muted class="screen-share-video"></video>
              <div class="screen-share-bar">
                <span class="screen-share-dot"></span>
                <span>屏幕共享中</span>
                <button class="screen-stop-btn" @click="stopScreenShare">结束共享</button>
              </div>
            </div>

            <!-- 上传课件 / PPT 演示画面 -->
            <div
              v-else-if="layoutMode !== 'camera'"
              :class="['ppt-canvas', { 'is-image-mode': !!currentSlide.imageUrl }]"
            >
              <div class="ppt-topbar">
                <div class="ppt-topbar-left">
                  <span class="ppt-brand">{{ currentDeckName }}</span>
                  <span v-if="meeting.pptDeck?.fileSize" class="ppt-file-meta num-tabular">{{ meeting.pptDeck.fileSize }}</span>
                </div>
                <div class="ppt-topbar-right">
                  <button class="ppt-upload-mini" @click="triggerPptUpload">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>{{ meeting.pptDeck ? '更换课件' : '上传课件' }}</span>
                  </button>
                  <button v-if="meeting.pptDeck" class="ppt-reset-mini" @click="resetDefaultDeck" title="恢复示例课件">✕</button>
                  <span class="ppt-page-num num-tabular">{{ slideIndex + 1 }} / {{ activeSlides.length }}</span>
                </div>
              </div>

              <div v-if="currentSlide.imageUrl" class="ppt-image-stage">
                <img :src="currentSlide.imageUrl" :alt="currentSlide.title || '课件画面'" class="ppt-image-el" />
              </div>

              <div v-else class="ppt-main">
                <h2 class="ppt-title">{{ currentSlide.title }}</h2>
                <p v-if="currentSlide.subtitle" class="ppt-subtitle">{{ currentSlide.subtitle }}</p>

                <div v-if="currentSlide.metrics?.length" class="ppt-cards">
                  <div v-for="(item, idx) in currentSlide.metrics" :key="idx" class="ppt-card">
                    <span class="ppt-card-label">{{ item.label }}</span>
                    <strong class="ppt-card-value num-tabular">{{ item.value }}</strong>
                    <span class="ppt-card-note">{{ item.note }}</span>
                  </div>
                </div>
              </div>

              <div class="ppt-footer">
                <div class="ppt-pager">
                  <button class="ppt-step-btn" :disabled="slideIndex <= 0" @click="slideIndex--">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                    <span>上一页</span>
                  </button>
                  <button class="ppt-step-btn" :disabled="slideIndex >= activeSlides.length - 1" @click="slideIndex++">
                    <span>下一页</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- 主播摄像头层（画中画 / 左右分屏 / 全屏镜头） -->
            <div
              v-if="cameraOn || layoutMode === 'camera'"
              :class="[
                'cam-layer',
                layoutMode === 'pip' ? 'mode-pip pos-' + pipCorner : '',
                layoutMode === 'split' ? 'mode-split' : '',
                layoutMode === 'camera' ? 'mode-full' : '',
                { 'is-muted-cam': !cameraOn }
              ]"
            >
              <div class="cam-feed-surface">
                <img
                  v-if="cameraOn && meeting.creatorAvatar"
                  :src="meeting.creatorAvatar"
                  class="cam-avatar-ring"
                  :alt="meeting.creator"
                />
                <div v-else class="cam-avatar-fallback">
                  {{ meeting.creator.slice(0, 1) }}
                </div>
                <div class="cam-nameplate">
                  <span class="cam-signal-dot" :class="{ 'is-off': !cameraOn }"></span>
                  <span>{{ meeting.creator }}</span>
                </div>
              </div>

              <button
                v-if="layoutMode === 'pip'"
                class="pip-corner-switch"
                @click="cyclePipCorner"
                title="移动画中画位置"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- 底部悬浮演播控制坞 -->
        <div class="dock-wrapper">
          <div class="floating-dock">
            <!-- 硬件控制 -->
            <div class="dock-group">
              <button
                :class="['dock-btn', { 'is-off': !micOn }]"
                @click="micOn = !micOn"
                :title="micOn ? '静音麦克风' : '开启麦克风'"
              >
                <svg v-if="micOn" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="1" y1="1" x2="23" y2="23" />
                  <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
                  <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
                <span>麦克风</span>
                <span v-if="micOn" class="mic-meter" aria-hidden="true">
                  <i v-for="n in 3" :key="n" :style="{ height: micBars[n - 1] + 'px' }"></i>
                </span>
              </button>

              <button
                :class="['dock-btn', { 'is-off': !cameraOn }]"
                @click="cameraOn = !cameraOn"
                :title="cameraOn ? '关闭摄像头' : '开启摄像头'"
              >
                <svg v-if="cameraOn" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="23 7 16 12 23 17 23 7" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34l1 1L23 7v10" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <span>摄像头</span>
              </button>
            </div>

            <span class="dock-sep"></span>

            <!-- 画面版式可视化切换 -->
            <div class="dock-layout-group">
              <button
                :class="['layout-btn', { active: layoutMode === 'pip' }]"
                @click="layoutMode = 'pip'"
                title="PPT 主画面 + 右下角画中画"
              >
                <svg width="18" height="13" viewBox="0 0 18 13" fill="none">
                  <rect x="0.75" y="0.75" width="16.5" height="11.5" rx="2" stroke="currentColor" stroke-width="1.4" />
                  <rect x="10.5" y="6.8" width="4.8" height="3.6" rx="0.8" fill="currentColor" />
                </svg>
                <span>画中画</span>
              </button>

              <button
                :class="['layout-btn', { active: layoutMode === 'split' }]"
                @click="layoutMode = 'split'"
                title="左 PPT + 右镜头分屏"
              >
                <svg width="18" height="13" viewBox="0 0 18 13" fill="none">
                  <rect x="0.75" y="0.75" width="16.5" height="11.5" rx="2" stroke="currentColor" stroke-width="1.4" />
                  <line x1="11.5" y1="1" x2="11.5" y2="12" stroke="currentColor" stroke-width="1.3" />
                  <rect x="12.5" y="2" width="4" height="9" rx="0.6" fill="currentColor" fill-opacity="0.65" />
                </svg>
                <span>左右分屏</span>
              </button>

              <button
                :class="['layout-btn', { active: layoutMode === 'camera' }]"
                @click="layoutMode = 'camera'"
                title="纯主讲摄像头画面"
              >
                <svg width="18" height="13" viewBox="0 0 18 13" fill="none">
                  <rect x="0.75" y="0.75" width="16.5" height="11.5" rx="2" stroke="currentColor" stroke-width="1.4" />
                  <circle cx="9" cy="5.5" r="2" fill="currentColor" />
                  <path d="M5.5 10.8C6 9 12 9 12.5 10.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                </svg>
                <span>纯镜头</span>
              </button>
            </div>

            <span class="dock-sep"></span>

            <!-- 课件 / 屏幕共享 -->
            <div class="dock-group">
              <input
                ref="pptInputRef"
                type="file"
                accept=".ppt,.pptx,.pdf,.png,.jpg,.jpeg,.webp"
                multiple
                style="display: none"
                @change="handlePptFileChange"
              />
              <button class="dock-btn" @click="triggerPptUpload" title="支持 PPT / PDF 或多张图片课件">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <polyline points="9 15 12 12 15 15" />
                </svg>
                <span>上传课件</span>
              </button>

              <button
                :class="['dock-btn', { 'is-active-source': screenSharing }]"
                @click="toggleScreenShare"
                title="共享本地 PowerPoint / Keynote 播放窗口"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <span>{{ screenSharing ? '停止共享' : '共享屏幕' }}</span>
              </button>
            </div>

            <span class="dock-sep"></span>

            <!-- 画质 -->
            <div class="dock-group">
              <select v-model="quality" class="dock-quality-select" aria-label="推流画质">
                <option value="1080P">1080P 高清</option>
                <option value="720P">720P 标清</option>
              </select>
            </div>
          </div>
        </div>
      </main>

      <!-- 右侧：给主讲看的清爽提问面板 -->
      <aside v-if="!sideCollapsed" class="qa-drawer-col">
        <div class="qa-tabs">
          <button
            :class="['qa-tab', { active: sideTab === 'featured' }]"
            @click="sideTab = 'featured'"
          >
            <span>精选提问</span>
            <span class="qa-count num-tabular">{{ featuredComments.length }}</span>
          </button>
          <button
            :class="['qa-tab', { active: sideTab === 'all' }]"
            @click="sideTab = 'all'"
          >
            <span>全部讨论</span>
            <span class="qa-count num-tabular">{{ activeComments.length }}</span>
          </button>
        </div>

        <div class="qa-list">
          <div
            v-for="(cmt, idx) in displayedComments"
            :key="cmt.id"
            :class="[
              'qa-card',
              {
                'is-featured': cmt.featured && !answeredMap[cmt.id],
                'is-answered': !!answeredMap[cmt.id],
                'is-self': cmt.role === 'host'
              }
            ]"
          >
            <div class="qa-card-head">
              <span v-if="sideTab === 'featured'" class="qa-order num-tabular">#{{ idx + 1 }}</span>
              <span v-if="cmt.role === 'host'" class="qa-badge is-host">主讲</span>
              <span v-else-if="cmt.role === 'assistant'" class="qa-badge is-assistant">小助理</span>
              <span class="qa-user">{{ cmt.user }}</span>
              <span class="qa-time num-tabular">{{ cmt.time }}</span>

              <button
                v-if="sideTab === 'featured'"
                class="qa-done-btn"
                @click="toggleAnswered(cmt.id)"
              >
                {{ answeredMap[cmt.id] ? '已回答' : '标记已答' }}
              </button>
            </div>
            <div class="qa-content">{{ cmt.content }}</div>
          </div>

          <div v-if="displayedComments.length === 0" class="qa-empty">
            {{ sideTab === 'featured' ? '暂无精选提问' : '暂无讨论内容' }}
          </div>
        </div>

        <div class="qa-composer">
          <input
            v-model="replyDraft"
            type="text"
            class="qa-input"
            placeholder="以主讲身份回复..."
            @keyup.enter="sendHostReply"
          />
          <button class="qa-send-btn" :disabled="!replyDraft.trim()" @click="sendHostReply">发送</button>
        </div>
      </aside>
    </div>

    <ClientToast />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { appState, actions } from '../store';
import ClientToast from '../ClientToast.vue';
import type { TencentMeetingRecord, LivePptSlide } from '../types';

defineOptions({ name: 'CmsLiveBroadcast' });

const route = useRoute();
const router = useRouter();

const meeting = computed<TencentMeetingRecord>(() => {
  const id = String(route.params.id || route.query.id || '');
  return (
    appState.tencentMeetings.find(m => m.id === id) ||
    appState.tencentMeetings.find(m => m.status === 'live' || m.status === 'upcoming') ||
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

const layoutMode = ref<'pip' | 'split' | 'camera'>('pip');
const pipCorner = ref<'br' | 'tr' | 'bl' | 'tl'>('br');
const cameraOn = ref(true);
const micOn = ref(true);
const quality = ref<'1080P' | '720P'>('1080P');
const sideCollapsed = ref(false);
const sideTab = ref<'featured' | 'all'>('featured');
const showObsPopover = ref(false);
const replyDraft = ref('');
const answeredMap = reactive<Record<string, boolean>>({});
const slideIndex = ref(0);
const elapsedSec = ref(1248);
const micBars = ref([4, 9, 6]);
const pptInputRef = ref<HTMLInputElement | null>(null);
const screenVideoRef = ref<HTMLVideoElement | null>(null);
const screenSharing = ref(false);
let screenStream: MediaStream | null = null;
const createdObjectUrls: string[] = [];

const DEFAULT_SLIDES: LivePptSlide[] = [
  {
    title: '全球流动性锚点与四季度资产框架',
    subtitle: '美债 10Y 收益率波动区间与风险偏好边际变化',
    metrics: [
      { label: '利率中枢', value: '3.85% – 4.20%', note: '长端利率锚点区间' },
      { label: '防守底仓', value: '45%', note: '红利低波与稳健现金流' },
      { label: '弹性进攻', value: '35%', note: 'AI 算力与自主可控' }
    ]
  },
  {
    title: '多步 Agent 推理成本与算力需求测算',
    subtitle: '复杂工作流平均触发 8-15 次内部调用，推高推理并发门槛',
    metrics: [
      { label: 'Token 增速', value: '+240% YoY', note: '长上下文并发放量' },
      { label: '云厂商 Capex', value: '$2,600 亿+', note: '算力基建资本开支指引' },
      { label: '光互连迭代', value: '800G / 1.6T', note: '集群通信核心瓶颈' }
    ]
  },
  {
    title: '四季度核心持仓结构与止盈纪律',
    subtitle: '以高股息稳固底仓，严格控制景气方向交易回撤',
    metrics: [
      { label: '核心持仓', value: '80%', note: '高股息 + 高景气哑铃' },
      { label: '机动现金', value: '20%', note: '应对海外波动预留' },
      { label: '调仓周期', value: '双周跟踪', note: '按财报兑现度动态校准' }
    ]
  }
];

const activeSlides = computed<LivePptSlide[]>(() =>
  meeting.value.pptDeck?.slides?.length ? meeting.value.pptDeck.slides : DEFAULT_SLIDES
);

const currentDeckName = computed(() =>
  meeting.value.pptDeck?.fileName || 'WEALTH PLANET RESEARCH'
);

const currentSlide = computed<LivePptSlide>(
  () => activeSlides.value[slideIndex.value] || activeSlides.value[0]
);

const formatBytes = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const revokeCreatedUrls = () => {
  while (createdObjectUrls.length) {
    const u = createdObjectUrls.pop();
    if (u) URL.revokeObjectURL(u);
  }
};

const triggerPptUpload = () => {
  pptInputRef.value?.click();
};

const handlePptFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const files = Array.from(input.files || []);
  input.value = '';
  if (!files.length) return;

  if (screenSharing.value) stopScreenShare();
  if (layoutMode.value === 'camera') layoutMode.value = 'pip';

  const imageFiles = files
    .filter(f => f.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(f.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true }));

  if (imageFiles.length > 0) {
    revokeCreatedUrls();
    const slides: LivePptSlide[] = imageFiles.map((f, idx) => {
      const url = URL.createObjectURL(f);
      createdObjectUrls.push(url);
      return {
        title: `第 ${idx + 1} 页 · ${f.name.replace(/\.[^.]+$/, '')}`,
        imageUrl: url
      };
    });
    meeting.value.pptDeck = {
      fileName: imageFiles.length === 1 ? imageFiles[0].name : `${imageFiles[0].name.replace(/\.[^.]+$/, '')} 等 ${imageFiles.length} 页图片`,
      fileType: 'image',
      fileSize: formatBytes(imageFiles.reduce((acc, f) => acc + f.size, 0)),
      slides
    };
    slideIndex.value = 0;
    actions.showToast(`已载入 ${slides.length} 页图片课件`);
    return;
  }

  const doc = files[0];
  const isPdf = /\.pdf$/i.test(doc.name);
  const baseName = doc.name.replace(/\.[^.]+$/, '');
  const sizeLabel = formatBytes(doc.size);
  meeting.value.pptDeck = {
    fileName: doc.name,
    fileType: isPdf ? 'pdf' : 'ppt',
    fileSize: sizeLabel,
    slides: [
      {
        title: baseName,
        subtitle: `已载入 ${isPdf ? 'PDF' : 'PPT'} 课件（${sizeLabel}），支持直播中实时翻页`,
        metrics: [
          { label: '课件格式', value: isPdf ? 'PDF' : 'PPTX', note: '16:9 横屏适配' },
          { label: '文件大小', value: sizeLabel, note: '已完成本地校验' },
          { label: '渲染状态', value: '就绪', note: '生产环境由云转码逐页输出' }
        ]
      },
      {
        title: `${baseName} · 核心观点概览`,
        subtitle: '第 2 页内容预览（正式开播时此处渲染原文件第 2 页高清转码图）',
        metrics: [
          { label: '框架拆解', value: '01', note: '宏观假设与核心逻辑' },
          { label: '数据支撑', value: '02', note: '关键图表与测算模型' },
          { label: '策略结论', value: '03', note: '风险边界与执行节奏' }
        ]
      },
      {
        title: `${baseName} · 问答与总结页`,
        subtitle: '第 3 页内容预览 · 可结合右侧小助理精选提问逐条回复',
        metrics: [
          { label: '协同模式', value: 'PPT + 人像', note: '支持画中画四角切换' },
          { label: '交互联动', value: '已同步', note: '支持左右分屏对照讲解' },
          { label: '录制留档', value: '自动生成', note: '下播后进入回放管理' }
        ]
      }
    ]
  };
  slideIndex.value = 0;
  actions.showToast(`已载入课件：${doc.name}`);
};

const resetDefaultDeck = () => {
  revokeCreatedUrls();
  meeting.value.pptDeck = undefined;
  slideIndex.value = 0;
  actions.showToast('已恢复默认示例课件');
};

const stopScreenShare = () => {
  if (screenStream) {
    screenStream.getTracks().forEach(t => t.stop());
    screenStream = null;
  }
  if (screenVideoRef.value) {
    screenVideoRef.value.srcObject = null;
  }
  screenSharing.value = false;
};

const toggleScreenShare = async () => {
  if (screenSharing.value) {
    stopScreenShare();
    actions.showToast('已结束屏幕共享，切回课件视图');
    return;
  }
  if (!navigator.mediaDevices?.getDisplayMedia) {
    actions.showToast('当前浏览器环境不支持屏幕共享采集');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 30 },
      audio: false
    });
    screenStream = stream;
    screenSharing.value = true;
    if (layoutMode.value === 'camera') layoutMode.value = 'pip';
    const [track] = stream.getVideoTracks();
    if (track) {
      track.onended = () => {
        stopScreenShare();
      };
    }
    await nextTick();
    if (screenVideoRef.value) {
      screenVideoRef.value.srcObject = stream;
    }
    actions.showToast('已开启屏幕共享');
  } catch {
    actions.showToast('已取消屏幕共享');
  }
};

const elapsedLabel = computed(() => {
  const s = elapsedSec.value;
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
});

let timerId: ReturnType<typeof setInterval> | null = null;
let micTimerId: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  layoutMode.value = meeting.value.broadcastLayout || 'pip';
  timerId = setInterval(() => {
    if (meeting.value.status === 'live') elapsedSec.value += 1;
  }, 1000);
  micTimerId = setInterval(() => {
    if (micOn.value) {
      micBars.value = [
        3 + Math.floor(Math.random() * 8),
        4 + Math.floor(Math.random() * 10),
        3 + Math.floor(Math.random() * 7)
      ];
    }
  }, 240);
});

onBeforeUnmount(() => {
  if (timerId) clearInterval(timerId);
  if (micTimerId) clearInterval(micTimerId);
  stopScreenShare();
  revokeCreatedUrls();
});

const activeComments = computed(() =>
  (meeting.value.liveComments || []).filter(c => !c.deleted)
);

const featuredComments = computed(() =>
  activeComments.value.filter(c => c.featured)
);

const displayedComments = computed(() =>
  sideTab.value === 'featured' ? featuredComments.value : activeComments.value
);

const toggleAnswered = (id: string) => {
  answeredMap[id] = !answeredMap[id];
};

const cyclePipCorner = () => {
  const order: ('br' | 'tr' | 'bl' | 'tl')[] = ['br', 'tr', 'bl', 'tl'];
  pipCorner.value = order[(order.indexOf(pipCorner.value) + 1) % order.length];
};

const sendHostReply = () => {
  if (!replyDraft.value.trim()) return;
  actions.sendAdminLiveComment(meeting.value.id, 'host', replyDraft.value);
  replyDraft.value = '';
};

const startBroadcast = () => {
  actions.startLiveSession(meeting.value.id);
};

const endBroadcast = () => {
  if (confirm(`确认结束直播《${meeting.value.title}》吗？\n结束后将停止推流并生成云端回放。`)) {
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

const copyText = (text: string) => {
  if (navigator.clipboard) navigator.clipboard.writeText(text);
  actions.showToast('已复制到剪贴板');
};

const downloadObsPreset = () => {
  const m = meeting.value;
  const preset = {
    sceneName: '财富星球_横屏16比9_PPT与右下角人像',
    resolution: quality.value === '1080P' ? '1920x1080' : '1280x720',
    fps: 30,
    audio: 'AAC 48kHz 128kbps',
    pushServer: 'rtmp://push.wealthplanet.cn/live/',
    streamKey: m.streamCode
  };
  const blob = new Blob([JSON.stringify(preset, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'obs-landscape-16x9.json';
  a.click();
  URL.revokeObjectURL(url);
  actions.showToast('已下载 16:9 OBS 场景预设');
};
</script>

<style scoped>
.broadcast-studio-page {
  --st-page: #111214;
  --st-surface: #18191d;
  --st-elevated: #22242a;
  --st-border: rgba(255, 255, 255, 0.08);
  --st-ink-1: #f4f4f5;
  --st-ink-2: #a1a1aa;
  --st-ink-3: #71717a;
  --st-jade: #10b981;
  --st-jade-dk: #059669;
  --st-live: #ef4444;

  height: 100vh;
  width: 100vw;
  background: var(--st-page);
  color: var(--st-ink-1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.num-tabular {
  font-variant-numeric: tabular-nums;
}

/* 顶栏 */
.studio-header {
  height: 54px;
  padding: 0 20px;
  background: var(--st-surface);
  border-bottom: 1px solid var(--st-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-shrink: 0;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.icon-nav-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--st-border);
  color: var(--st-ink-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;
}
.icon-nav-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--st-ink-1);
}

.session-meta {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.session-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--st-ink-1);
  max-width: 380px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-host {
  font-size: 12.5px;
  color: var(--st-ink-3);
  flex-shrink: 0;
}

.live-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.06);
  color: var(--st-ink-2);
  flex-shrink: 0;
}

.live-pill.is-live {
  background: rgba(239, 68, 68, 0.14);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.25);
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.live-pill.is-live .live-dot {
  background: var(--st-live);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.28);
}

.header-spec-chip,
.header-online-chip {
  font-size: 11.5px;
  font-weight: 500;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--st-ink-2);
  flex-shrink: 0;
}

.header-online-chip {
  background: rgba(16, 185, 129, 0.14);
  color: #34d399;
}

.header-ghost-btn {
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--st-border);
  color: var(--st-ink-2);
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.header-ghost-btn:hover,
.header-ghost-btn.active {
  background: var(--st-elevated);
  color: var(--st-ink-1);
}

.btn-go-live {
  height: 34px;
  padding: 0 16px;
  border-radius: 8px;
  border: none;
  background: var(--st-jade);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: background 0.15s ease;
}
.btn-go-live:hover {
  background: var(--st-jade-dk);
}
.btn-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ffffff;
}

.btn-end-live {
  height: 34px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.14);
  color: #fca5a5;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.btn-end-live:hover {
  background: #dc2626;
  color: #ffffff;
  border-color: #dc2626;
}

/* OBS 推流参数浮层 */
.obs-trigger-wrap {
  position: relative;
}

.obs-popover {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 360px;
  background: var(--st-elevated);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  padding: 14px 16px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.obs-pop-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--st-ink-1);
}

.obs-pop-close {
  background: none;
  border: none;
  color: var(--st-ink-3);
  cursor: pointer;
}

.obs-pop-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.obs-pop-label {
  font-size: 11.5px;
  color: var(--st-ink-3);
}

.obs-pop-copy {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--st-page);
  border: 1px solid var(--st-border);
  border-radius: 7px;
  padding: 6px 8px;
}

.obs-pop-copy code {
  flex: 1;
  min-width: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  color: var(--st-ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.obs-pop-copy button {
  background: rgba(255, 255, 255, 0.08);
  color: var(--st-ink-1);
  border: none;
  border-radius: 5px;
  padding: 3px 9px;
  font-size: 11.5px;
  cursor: pointer;
}

.obs-tpl-btn {
  width: 100%;
  height: 32px;
  border-radius: 7px;
  border: 1px solid var(--st-border);
  background: rgba(255, 255, 255, 0.06);
  color: var(--st-ink-1);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.obs-tpl-btn:hover {
  background: rgba(255, 255, 255, 0.12);
}

/* 工作区主体 */
.studio-workspace {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
}

.studio-workspace.is-collapsed {
  grid-template-columns: minmax(0, 1fr);
}

.stage-column {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 20px 28px 18px;
  gap: 16px;
}

.stage-frame-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stage-16x9 {
  width: 100%;
  max-width: 1040px;
  max-height: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 14px;
  background: #14161a;
  border: 1px solid var(--st-border);
  box-shadow: 0 28px 70px -25px rgba(0, 0, 0, 0.65);
  position: relative;
  overflow: hidden;
  display: flex;
}

.stage-16x9.layout-split .ppt-canvas,
.stage-16x9.layout-split .screen-share-surface {
  width: 72%;
}

/* 共享屏幕画面 */
.screen-share-surface {
  width: 100%;
  height: 100%;
  background: #0b0d10;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.screen-share-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.screen-share-bar {
  position: absolute;
  top: 14px;
  left: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px 5px 12px;
  border-radius: 999px;
  background: rgba(17, 18, 20, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #e4e4e7;
  font-size: 12px;
  backdrop-filter: blur(8px);
}

.screen-share-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--st-jade);
}

.screen-stop-btn {
  height: 22px;
  padding: 0 9px;
  border-radius: 999px;
  border: none;
  background: rgba(239, 68, 68, 0.85);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

/* PPT 演示层 */
.ppt-canvas {
  width: 100%;
  height: 100%;
  background: linear-gradient(155deg, #f8fafc 0%, #eff3f9 100%);
  color: #111827;
  padding: 22px 32px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}

.ppt-canvas.is-image-mode {
  background: #14161a;
  color: #f4f4f5;
  padding: 0;
}

.ppt-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  z-index: 2;
}

.ppt-canvas.is-image-mode .ppt-topbar {
  position: absolute;
  top: 14px;
  left: 16px;
  right: 16px;
}

.ppt-topbar-left,
.ppt-topbar-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.ppt-brand {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #64748b;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ppt-canvas.is-image-mode .ppt-brand {
  background: rgba(17, 18, 20, 0.72);
  color: #e4e4e7;
  padding: 4px 10px;
  border-radius: 999px;
  backdrop-filter: blur(8px);
}

.ppt-file-meta {
  font-size: 11px;
  color: #94a3b8;
}

.ppt-upload-mini,
.ppt-reset-mini {
  height: 26px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: rgba(255, 255, 255, 0.85);
  color: #1e293b;
  font-size: 11.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
  cursor: pointer;
}
.ppt-upload-mini:hover {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.25);
}

.ppt-reset-mini {
  width: 26px;
  padding: 0;
  justify-content: center;
  color: #64748b;
}

.ppt-canvas.is-image-mode .ppt-upload-mini,
.ppt-canvas.is-image-mode .ppt-reset-mini {
  background: rgba(17, 18, 20, 0.75);
  border-color: rgba(255, 255, 255, 0.16);
  color: #f4f4f5;
  backdrop-filter: blur(8px);
}

.ppt-page-num {
  font-size: 11.5px;
  font-weight: 600;
  color: #475569;
  background: rgba(15, 23, 42, 0.06);
  padding: 3px 9px;
  border-radius: 999px;
}

.ppt-canvas.is-image-mode .ppt-page-num {
  background: rgba(17, 18, 20, 0.75);
  color: #e4e4e7;
  backdrop-filter: blur(8px);
}

.ppt-image-stage {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f1115;
}

.ppt-image-el {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ppt-canvas.is-image-mode .ppt-footer {
  position: absolute;
  left: 20px;
  bottom: 16px;
  z-index: 3;
}

.ppt-main {
  max-width: 760px;
}

.ppt-title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.ppt-subtitle {
  margin: 0 0 20px;
  font-size: 13.5px;
  color: #475569;
}

.ppt-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.ppt-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ppt-card-label {
  font-size: 11.5px;
  color: #64748b;
}

.ppt-card-value {
  font-size: 20px;
  font-weight: 700;
  color: #059669;
}

.ppt-card-note {
  font-size: 11.5px;
  color: #475569;
}

.ppt-footer {
  display: flex;
  justify-content: flex-start;
}

.ppt-pager {
  display: inline-flex;
  gap: 6px;
}

.ppt-step-btn {
  height: 30px;
  padding: 0 11px;
  border-radius: 7px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: rgba(255, 255, 255, 0.86);
  color: #1e293b;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}
.ppt-step-btn:hover:not(:disabled) {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.25);
}
.ppt-step-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

/* 摄像头层 */
.cam-layer {
  background: radial-gradient(circle at 50% 35%, #272a32 0%, #16181d 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.cam-layer.mode-pip {
  position: absolute;
  width: 210px;
  height: 124px;
  border-radius: 12px;
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);
  z-index: 4;
}
.cam-layer.pos-br { right: 18px; bottom: 18px; }
.cam-layer.pos-tr { right: 18px; top: 18px; }
.cam-layer.pos-bl { left: 18px; bottom: 56px; }
.cam-layer.pos-tl { left: 18px; top: 48px; }

.cam-layer.mode-split {
  width: 28%;
  height: 100%;
  border-left: 1px solid rgba(15, 23, 42, 0.12);
}

.cam-layer.mode-full {
  width: 100%;
  height: 100%;
}

.cam-feed-surface {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.cam-avatar-ring {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.28);
}

.cam-layer.mode-full .cam-avatar-ring {
  width: 96px;
  height: 96px;
}

.cam-avatar-fallback {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  background: #2e333d;
  color: var(--st-ink-1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
}

.cam-nameplate {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.42);
  color: #e4e4e7;
  font-size: 11.5px;
  font-weight: 500;
}

.cam-signal-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--st-jade);
}
.cam-signal-dot.is-off {
  background: var(--st-ink-3);
}

.pip-corner-switch {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.45);
  border: none;
  color: #e4e4e7;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s ease;
}
.cam-layer.mode-pip:hover .pip-corner-switch {
  opacity: 1;
}

/* 底部悬浮控制坞 */
.dock-wrapper {
  display: flex;
  justify-content: center;
  flex-shrink: 0;
}

.floating-dock {
  background: var(--st-surface);
  border: 1px solid var(--st-border);
  border-radius: 14px;
  padding: 6px 10px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35);
}

.dock-group,
.dock-layout-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.dock-sep {
  width: 1px;
  height: 20px;
  background: var(--st-border);
}

.dock-btn {
  height: 36px;
  padding: 0 12px;
  border-radius: 9px;
  border: none;
  background: transparent;
  color: var(--st-ink-1);
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: background 0.15s ease;
}
.dock-btn:hover {
  background: rgba(255, 255, 255, 0.07);
}
.dock-btn.is-off {
  background: rgba(239, 68, 68, 0.14);
  color: #fca5a5;
}
.dock-btn.is-active-source {
  background: rgba(16, 185, 129, 0.16);
  color: #34d399;
}

.mic-meter {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
  margin-left: 2px;
}
.mic-meter i {
  width: 2.5px;
  border-radius: 99px;
  background: var(--st-jade);
  transition: height 0.18s ease;
}

.layout-btn {
  height: 36px;
  padding: 0 11px;
  border-radius: 9px;
  border: none;
  background: transparent;
  color: var(--st-ink-2);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.layout-btn:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--st-ink-1);
}
.layout-btn.active {
  background: rgba(16, 185, 129, 0.16);
  color: #34d399;
}

.dock-quality-select {
  height: 32px;
  background: var(--st-elevated);
  color: var(--st-ink-1);
  border: 1px solid var(--st-border);
  border-radius: 8px;
  padding: 0 10px;
  font-size: 12px;
  outline: none;
  cursor: pointer;
}

/* 右侧伴随问答栏 */
.qa-drawer-col {
  background: var(--st-surface);
  border-left: 1px solid var(--st-border);
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.qa-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 10px 14px 0;
  gap: 6px;
  border-bottom: 1px solid var(--st-border);
}

.qa-tab {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 8px 4px 10px;
  color: var(--st-ink-3);
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
}
.qa-tab.active {
  color: var(--st-ink-1);
  border-bottom-color: var(--st-jade);
}

.qa-count {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: var(--st-ink-2);
}

.qa-list {
  flex: 1;
  overflow-y: auto;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qa-card {
  background: var(--st-elevated);
  border: 1px solid var(--st-border);
  border-radius: 10px;
  padding: 12px;
  transition: opacity 0.15s ease;
}

.qa-card.is-featured {
  border-color: rgba(245, 158, 11, 0.36);
  background: rgba(245, 158, 11, 0.07);
}

.qa-card.is-answered {
  opacity: 0.48;
}

.qa-card.is-self {
  border-color: rgba(16, 185, 129, 0.3);
  background: rgba(16, 185, 129, 0.08);
}

.qa-card-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  font-size: 12px;
}

.qa-order {
  font-size: 11px;
  font-weight: 700;
  color: #fbbf24;
}

.qa-badge {
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
}
.qa-badge.is-host {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}
.qa-badge.is-assistant {
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
}

.qa-user {
  font-weight: 600;
  color: var(--st-ink-1);
}

.qa-time {
  font-size: 11px;
  color: var(--st-ink-3);
}

.qa-done-btn {
  margin-left: auto;
  background: rgba(255, 255, 255, 0.07);
  border: none;
  border-radius: 5px;
  padding: 2px 7px;
  font-size: 11px;
  color: var(--st-ink-2);
  cursor: pointer;
}
.qa-done-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: var(--st-ink-1);
}

.qa-content {
  font-size: 13px;
  line-height: 1.55;
  color: #e4e4e7;
}

.qa-empty {
  text-align: center;
  color: var(--st-ink-3);
  font-size: 12.5px;
  padding: 48px 12px;
}

.qa-composer {
  padding: 12px 14px;
  border-top: 1px solid var(--st-border);
  display: flex;
  gap: 8px;
}

.qa-input {
  flex: 1;
  min-width: 0;
  height: 36px;
  background: var(--st-page);
  border: 1px solid var(--st-border);
  border-radius: 8px;
  padding: 0 12px;
  color: var(--st-ink-1);
  font-size: 13px;
  outline: none;
}
.qa-input:focus {
  border-color: rgba(16, 185, 129, 0.5);
}

.qa-send-btn {
  height: 36px;
  padding: 0 14px;
  border-radius: 8px;
  border: none;
  background: var(--st-jade);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.qa-send-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (max-width: 1100px) {
  .studio-workspace {
    grid-template-columns: 1fr;
  }
  .qa-drawer-col {
    display: none;
  }
}
</style>
