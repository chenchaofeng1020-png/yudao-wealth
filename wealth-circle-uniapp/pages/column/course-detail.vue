<template>
  <view class="course-detail-page" :class="{ 'is-fullscreen': isFullscreen }">
    <!-- 顶部状态栏深色安全区（与黑色视频舞台无缝衔接） -->
    <view class="dark-safe-top"></view>

    <!-- 1. 顶部固定 16:9 沉浸式播放舞台（看课时始终吸顶，下方目录独立滚动） -->
    <view class="player-shell" :class="{ 'is-fullscreen': isFullscreen }">
      <view class="player-viewport" @tap="toggleControlsVisible">
        <!-- 背景封面或音频模式背景 -->
        <image
          :src="course.cover"
          class="player-poster-img"
          :class="{ 'is-audio': isAudioMode, 'is-playing': isPlaying }"
          mode="aspectFill"
        />
        <view class="player-scrim" :class="{ 'is-audio': isAudioMode, 'is-playing': isPlaying }"></view>

        <!-- 顶部浮层导航栏（返回 + 当前课时 + 音频听课/分享） -->
        <view class="player-top-bar" :class="{ 'is-dimmed': isPlaying && !controlsVisible }" @tap.stop>
          <view class="player-nav-btn" @tap="handleBack" aria-label="返回">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </view>

          <text class="player-top-title">
            {{ activeLesson ? `${activeLesson.index} ${cleanLessonTitle(activeLesson.title)}` : course.title }}
          </text>

          <view class="player-top-right">
            <view
              v-if="canPlayCurrentLesson"
              class="player-nav-pill"
              :class="{ 'is-on': isAudioMode }"
              @tap="toggleAudioMode"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
              </svg>
              <text class="nav-pill-txt">{{ isAudioMode ? '视频' : '音频' }}</text>
            </view>

            <view class="player-nav-btn" @tap="handleShareCourse" aria-label="分享">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
            </view>
          </view>
        </view>

        <!-- 音频听课视觉中心 -->
        <view v-if="canPlayCurrentLesson && isAudioMode" class="audio-stage-center" @tap.stop="togglePlay">
          <view class="audio-disc-wrap" :class="{ 'is-spinning': isPlaying }">
            <image :src="course.instructorAvatar" class="audio-disc-avatar" mode="aspectFill" />
          </view>
          <view class="audio-wave-bars" :class="{ 'is-active': isPlaying }">
            <view class="wave-bar w1"></view>
            <view class="wave-bar w2"></view>
            <view class="wave-bar w3"></view>
            <view class="wave-bar w4"></view>
            <view class="wave-bar w5"></view>
          </view>
          <text class="audio-stage-hint">{{ isPlaying ? '后台音频听课中' : '音频模式 · 点击播放' }}</text>
        </view>

        <!-- 视频播放中心控件（可播态：已购 或 第1节免费试看） -->
        <view
          v-else-if="canPlayCurrentLesson"
          class="player-center-controls"
          :class="{ 'is-hidden': isPlaying && !controlsVisible }"
          @tap.stop
        >
          <view class="seek-jump-btn" @tap="seekBy(-15)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1 4 1 10 7 10"></polyline>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
            </svg>
            <text class="seek-jump-txt num-tabular">15s</text>
          </view>

          <view class="play-main-btn" @tap="togglePlay">
            <svg v-if="!isPlaying" width="22" height="22" viewBox="0 0 24 24" fill="#ffffff" style="margin-left: 2px;">
              <polygon points="6 4 20 12 6 20 6 4"></polygon>
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="#ffffff">
              <rect x="6" y="4" width="4" height="16" rx="1"></rect>
              <rect x="14" y="4" width="4" height="16" rx="1"></rect>
            </svg>
          </view>

          <view class="seek-jump-btn" @tap="seekBy(15)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
            <text class="seek-jump-txt num-tabular">15s</text>
          </view>
        </view>

        <!-- 未解锁锁态遮罩（点击第2节及以后时） -->
        <view v-else class="player-locked-stage" @tap.stop>
          <view class="lock-icon-badge">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </view>
          <text class="lock-stage-title">
            {{ isIosPayChannel ? '当前账号暂未解锁本课程' : '解锁全套高清视频，永久无限次复看' }}
          </text>
          <view class="lock-stage-actions">
            <view class="lock-btn-ghost" @tap="playTrialLesson">
              <text class="lock-btn-ghost-txt">试看第01节</text>
            </view>
            <view v-if="!isIosPayChannel" class="lock-btn-primary" @tap="openPurchaseSheet">
              <text class="lock-btn-primary-txt num-tabular">¥{{ course.price }} 解锁</text>
            </view>
          </view>
        </view>

        <!-- 试看提醒胶囊（未购用户正在试看第1节） -->
        <view
          v-if="!unlocked && canPlayCurrentLesson"
          class="trial-float-banner"
          @tap.stop="openPurchaseSheet"
        >
          <text class="trial-float-txt">免费试看前 3 分钟</text>
          <text v-if="!isIosPayChannel" class="trial-float-link">解锁全套 ›</text>
        </view>

        <!-- 底部播放控制条（进度条 + 时间码 + 倍速 + 清晰度 + 全屏） -->
        <view
          v-if="canPlayCurrentLesson"
          class="player-control-bar"
          :class="{ 'is-dimmed': isPlaying && !controlsVisible }"
          @tap.stop
        >
          <view class="ctrl-icon-hit" @tap="togglePlay">
            <svg v-if="!isPlaying" width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
              <polygon points="6 4 20 12 6 20 6 4"></polygon>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
              <rect x="6" y="4" width="4" height="16" rx="1"></rect>
              <rect x="14" y="4" width="4" height="16" rx="1"></rect>
            </svg>
          </view>

          <text class="ctrl-time num-tabular">{{ formattedCurrentTime }}</text>

          <view class="ctrl-progress-touch" @tap="onSeekBarTap">
            <view class="ctrl-progress-rail">
              <view class="ctrl-progress-fill" :style="{ width: progressPct + '%' }"></view>
              <view class="ctrl-progress-thumb" :style="{ left: progressPct + '%' }"></view>
            </view>
          </view>

          <text class="ctrl-time is-total num-tabular">{{ activeLesson ? activeLesson.duration : '00:00' }}</text>

          <view class="ctrl-text-btn" @tap="isSpeedSheetOpen = true">
            <text class="ctrl-btn-label num-tabular">{{ playerSpeed === 1 ? '倍速' : playerSpeed + 'x' }}</text>
          </view>

          <view class="ctrl-icon-hit" @tap="toggleFullscreen" aria-label="全屏">
            <svg v-if="!isFullscreen" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3"></path>
              <path d="M21 8V5a2 2 0 0 0-2-2h-3"></path>
              <path d="M3 16v3a2 2 0 0 0 2 2h3"></path>
              <path d="M16 21h3a2 2 0 0 0 2-2v-3"></path>
            </svg>
            <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="4 14 10 14 10 20"></polyline>
              <polyline points="20 10 14 10 14 4"></polyline>
              <line x1="14" y1="10" x2="21" y2="3"></line>
              <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>
          </view>
        </view>
      </view>
    </view>

    <!-- 2. 下方主滚动内容区（非全屏时展示） -->
    <scroll-view v-if="!isFullscreen" class="detail-scroll-body" scroll-y="true">
      <!-- 课程核心头信息 -->
      <view class="course-header-card">
        <!-- 未购价格行（H5） -->
        <view v-if="!unlocked && !isIosPayChannel" class="header-price-row">
          <view class="price-main-wrap num-tabular">
            <text class="p-sym">¥</text>
            <text class="p-val">{{ course.price }}</text>
            <text v-if="course.originPrice" class="p-old">¥{{ course.originPrice }}</text>
          </view>
          <text class="header-students num-tabular">{{ course.studentsCount }} 人在学</text>
        </view>

        <text class="course-headline">{{ course.title }}</text>

        <view class="course-meta-line">
          <view class="instructor-chip">
            <image :src="course.instructorAvatar" class="instructor-mini-img" mode="aspectFill" />
            <text class="instructor-mini-name">{{ course.instructor }}</text>
            <text class="meta-dot">·</text>
            <text class="instructor-mini-role">{{ course.level }}</text>
          </view>
          <text class="course-spec-mini num-tabular">共{{ course.lessonsCount }}节 · {{ course.totalDuration }}</text>
        </view>

        <!-- 已购用户学习进度条 -->
        <view v-if="unlocked" class="enrolled-progress-box">
          <view class="prog-bar-row">
            <view class="prog-track">
              <view class="prog-fill" :style="{ width: progressOverviewPct + '%' }"></view>
            </view>
            <text class="prog-label num-tabular">已学 {{ completedCount }}/{{ course.lessonsCount }} 节</text>
          </view>
        </view>
      </view>

      <!-- 吸顶 3-Tab 栏（目录 / 介绍 / 笔记） -->
      <view class="detail-tabs-bar">
        <view
          class="detail-tab-item"
          :class="{ 'is-active': activeTab === 'catalog' }"
          @tap="activeTab = 'catalog'"
        >
          <text class="detail-tab-txt num-tabular">目录 ({{ course.lessons.length }})</text>
          <view class="detail-tab-line"></view>
        </view>

        <view
          class="detail-tab-item"
          :class="{ 'is-active': activeTab === 'intro' }"
          @tap="activeTab = 'intro'"
        >
          <text class="detail-tab-txt">介绍</text>
          <view class="detail-tab-line"></view>
        </view>

        <view
          class="detail-tab-item"
          :class="{ 'is-active': activeTab === 'notes' }"
          @tap="activeTab = 'notes'"
        >
          <text class="detail-tab-txt num-tabular">笔记{{ courseNotes.length ? ` (${courseNotes.length})` : '' }}</text>
          <view class="detail-tab-line"></view>
        </view>
      </view>

      <!-- Tab 1：课程目录（标准移动播放列表习惯） -->
      <view v-if="activeTab === 'catalog'" class="tab-panel catalog-panel">
        <view
          v-for="(ls, idx) in course.lessons"
          :key="ls.id"
          class="lesson-row"
          :class="{
            'is-active': activeLesson && activeLesson.id === ls.id,
            'is-locked': !unlocked && idx > 0
          }"
          @tap="selectLesson(ls, idx)"
        >
          <!-- 左侧序号或正在播放音浪 -->
          <view class="lesson-left-index">
            <view v-if="activeLesson && activeLesson.id === ls.id && isPlaying" class="mini-eq">
              <view class="m-bar b1"></view>
              <view class="m-bar b2"></view>
              <view class="m-bar b3"></view>
            </view>
            <svg
              v-else-if="unlocked && isLessonCompleted(course.id, ls.id)"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#10b981"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <text v-else class="lesson-num-txt num-tabular">{{ ls.index }}</text>
          </view>

          <!-- 中间课时标题与精简元信息 -->
          <view class="lesson-body-col">
            <text class="lesson-name">{{ cleanLessonTitle(ls.title) }}</text>
            <text v-if="activeLesson && activeLesson.id === ls.id && ls.summary" class="lesson-active-summary">
              {{ ls.summary }}
            </text>
            <view class="lesson-meta-row">
              <text class="lesson-dur num-tabular">{{ ls.duration }}</text>
              <text v-if="ls.moduleTag" class="lesson-mod">{{ ls.moduleTag }}</text>
              <text v-if="!unlocked && idx === 0" class="lesson-trial-tag">试看</text>
              <text v-else-if="activeLesson && activeLesson.id === ls.id" class="lesson-playing-tag">
                {{ isPlaying ? '正在播放' : '当前选中' }}
              </text>
            </view>
          </view>

          <!-- 右侧播放/锁图标 -->
          <view class="lesson-right-icon">
            <svg
              v-if="unlocked || idx === 0"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              :fill="activeLesson && activeLesson.id === ls.id ? '#059669' : '#94a3b8'"
            >
              <polygon points="6 4 20 12 6 20 6 4"></polygon>
            </svg>
            <svg
              v-else
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#cbd5e1"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </view>
        </view>
      </view>

      <!-- Tab 2：课程介绍（讲师背书 + 模块大纲 + 权益说明） -->
      <view v-else-if="activeTab === 'intro'" class="tab-panel intro-panel">
        <view class="intro-block">
          <text class="intro-section-title">课程导读</text>
          <text class="intro-body-text">{{ course.description }}</text>
        </view>

        <view class="intro-block">
          <text class="intro-section-title">主讲导师</text>
          <view class="instructor-card">
            <image :src="course.instructorAvatar" class="instructor-card-avatar" mode="aspectFill" />
            <view class="instructor-card-info">
              <text class="instructor-card-name">{{ course.instructor }}</text>
              <text class="instructor-card-title">{{ course.instructorTitle }}</text>
            </view>
          </view>
        </view>

        <view class="intro-block">
          <text class="intro-section-title">知识模块</text>
          <view class="modules-grid">
            <view v-for="(mod, mIdx) in course.modules" :key="mod" class="module-pill-card">
              <text class="module-idx num-tabular">0{{ mIdx + 1 }}</text>
              <text class="module-name">{{ mod }}</text>
            </view>
          </view>
        </view>

        <view class="intro-block">
          <text class="intro-section-title">课程规格</text>
          <view class="rights-list">
            <view class="rights-row">
              <text class="rights-k">课时安排</text>
              <text class="rights-v num-tabular">共 {{ course.lessonsCount }} 节 · 总时长 {{ course.totalDuration }}</text>
            </view>
            <view class="rights-row">
              <text class="rights-k">观看权益</text>
              <text class="rights-v">解锁后永久有效，支持倍速与音频听课</text>
            </view>
            <view class="rights-row is-last">
              <text class="rights-k">所属分类</text>
              <text class="rights-v">{{ course.categoryLabel }} · {{ course.level }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Tab 3：时间戳学习笔记 -->
      <view v-else class="tab-panel notes-panel">
        <view class="note-composer-card">
          <view class="note-composer-head">
            <text class="note-ts-badge num-tabular">
              第{{ activeLesson ? activeLesson.index : '01' }}节 · {{ formattedCurrentTime }}
            </text>
          </view>
          <textarea
            v-model="noteDraft"
            class="note-textarea"
            :maxlength="300"
            placeholder="记录当前时间点的思考与要点"
          />
          <view class="note-composer-foot">
            <view class="btn-save-note" :class="{ 'is-disabled': !noteDraft.trim() }" @tap="handleSaveNote">
              <text class="btn-save-note-txt">保存笔记</text>
            </view>
          </view>
        </view>

        <view v-if="courseNotes.length > 0" class="notes-list">
          <view v-for="n in courseNotes" :key="n.id" class="note-item-card" @tap="jumpToNote(n)">
            <view class="note-item-top">
              <view class="note-jump-pill">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="#059669">
                  <polygon points="6 4 20 12 6 20 6 4"></polygon>
                </svg>
                <text class="note-jump-txt num-tabular">第{{ n.lessonIndex }}节 {{ n.timestamp }}</text>
              </view>
              <text class="note-time-ago">{{ n.createdAt }}</text>
            </view>
            <text class="note-content-txt">{{ n.content }}</text>
          </view>
        </view>
        <view v-else class="notes-empty">
          <text class="notes-empty-txt">暂无笔记，播放时随时记下关键要点</text>
        </view>
      </view>

      <view class="bottom-safe-spacer"></view>
    </scroll-view>

    <!-- 3. 底部固定拇指操作栏（严格区分已购学习态 vs 未购转化态） -->
    <view v-if="!isFullscreen" class="bottom-action-bar">
      <view class="bar-left-icons">
        <view class="bar-icon-action" @tap="toggleFavorite">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            :fill="favorited ? '#d97706' : 'none'"
            :stroke="favorited ? '#d97706' : '#475569'"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
          <text class="bar-icon-txt" :class="{ 'is-on': favorited }">{{ favorited ? '已收藏' : '收藏' }}</text>
        </view>

        <view class="bar-icon-action" @tap="activeTab = 'notes'">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 20h9"></path>
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
          </svg>
          <text class="bar-icon-txt">记笔记</text>
        </view>
      </view>

      <!-- 已购态：上一节/下一节或主播放按钮 -->
      <view v-if="unlocked" class="bar-right-ctas">
        <view class="bar-btn-ghost" @tap="playNextLesson">
          <text class="bar-btn-ghost-txt">下一节</text>
        </view>
        <view class="bar-btn-primary" @tap="togglePlay">
          <text class="bar-btn-primary-txt">
            {{ isPlaying ? '暂停播放' : (currentSeconds > 0 ? '继续播放' : '开始学习') }}
          </text>
        </view>
      </view>

      <!-- 未购态（H5） -->
      <view v-else-if="!isIosPayChannel" class="bar-right-ctas">
        <view class="bar-btn-ghost" @tap="playTrialLesson">
          <text class="bar-btn-ghost-txt">试看</text>
        </view>
        <view class="bar-btn-primary is-gold-cta" @tap="openPurchaseSheet">
          <text class="bar-btn-primary-txt num-tabular">¥{{ course.price }} 立即购买</text>
        </view>
      </view>

      <!-- 未购态（iOS 合规） -->
      <view v-else class="bar-right-ctas">
        <view class="bar-btn-ghost" @tap="playTrialLesson">
          <text class="bar-btn-ghost-txt">试看第01节</text>
        </view>
        <view class="bar-btn-disabled">
          <text class="bar-btn-disabled-txt">暂未解锁</text>
        </view>
      </view>
    </view>

    <!-- 倍速选择面板 -->
    <view v-if="isSpeedSheetOpen" class="modal-mask" @tap="isSpeedSheetOpen = false">
      <view class="action-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <text class="sheet-title">播放倍速</text>
        <view class="speed-options-grid">
          <view
            v-for="sp in speedOptions"
            :key="sp"
            class="speed-chip"
            :class="{ 'is-active': playerSpeed === sp }"
            @tap="setSpeed(sp)"
          >
            <text class="speed-chip-txt num-tabular">{{ sp }}x</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 购课确认收银台抽屉 -->
    <view v-if="isPurchaseSheetOpen" class="modal-mask" @tap="isPurchaseSheetOpen = false">
      <view class="action-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="pay-course-row">
          <image :src="course.cover" class="pay-course-thumb" mode="aspectFill" />
          <view class="pay-course-meta">
            <text class="pay-course-name">{{ course.title }}</text>
            <text class="pay-course-sub num-tabular">共 {{ course.lessonsCount }} 节 · 永久有效</text>
          </view>
        </view>
        <view class="pay-price-summary">
          <text class="pay-sum-label">应付金额</text>
          <view class="pay-sum-right num-tabular">
            <text v-if="course.originPrice" class="pay-sum-old">¥{{ course.originPrice }}</text>
            <text class="pay-sum-val">¥{{ course.price }}</text>
          </view>
        </view>
        <view class="pay-confirm-btn" @tap="confirmPurchase">
          <text class="pay-confirm-txt num-tabular">确认支付 ¥{{ course.price }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { isIosPayChannel } from '@/store/community.js';
import {
  learningState,
  learningActions,
  findCourseById,
  isCourseUnlocked,
  getCourseCompletedCount,
  getCourseProgressPct,
  isLessonCompleted,
  isCourseFavorited,
  cleanLessonTitle
} from '@/store/learning.js';

const courseId = ref('course-hk-ipo');
const course = computed(() => findCourseById(courseId.value));
const unlocked = computed(() => isCourseUnlocked(course.value));
const favorited = computed(() => isCourseFavorited(course.value.id));
const completedCount = computed(() => getCourseCompletedCount(course.value));
const progressOverviewPct = computed(() => getCourseProgressPct(course.value));
const courseNotes = computed(() => learningState.courseNotesMap[course.value.id] || []);

const activeTab = ref('catalog');
const activeLessonIndex = ref(0);
const activeLesson = computed(() => {
  const lessons = (course.value && course.value.lessons) || [];
  return lessons[activeLessonIndex.value] || lessons[0] || null;
});

// 未购用户允许试看第01节（idx === 0），已购用户畅看全部
const canPlayCurrentLesson = computed(() => {
  return unlocked.value || activeLessonIndex.value === 0;
});

// ---------------- 播放器交互状态 ----------------
const isPlaying = ref(false);
const isAudioMode = ref(false);
const isFullscreen = ref(false);
const controlsVisible = ref(true);
const playerSpeed = ref(1.0);
const speedOptions = [0.75, 1.0, 1.25, 1.5, 2.0];
const isSpeedSheetOpen = ref(false);
const isPurchaseSheetOpen = ref(false);
const noteDraft = ref('');

const currentSeconds = ref(0);
let playTimer = null;

const parseDurationToSec = (str = '20:00') => {
  const parts = String(str).split(':').map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 1200;
};

const totalSeconds = computed(() => parseDurationToSec(activeLesson.value ? activeLesson.value.duration : '20:00'));

const formatSec = (sec) => {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
};

const formattedCurrentTime = computed(() => formatSec(currentSeconds.value));

const progressPct = computed(() => {
  if (!totalSeconds.value) return 0;
  return Math.min(100, Math.round((currentSeconds.value / totalSeconds.value) * 100));
});

const stopTimer = () => {
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
  }
};

const startTimer = () => {
  stopTimer();
  playTimer = setInterval(() => {
    const next = currentSeconds.value + playerSpeed.value;
    // 未购试看上限 180 秒
    if (!unlocked.value && next >= 180) {
      currentSeconds.value = 180;
      isPlaying.value = false;
      stopTimer();
      controlsVisible.value = true;
      uni.showToast({ title: '试看已结束，解锁后看全集', icon: 'none' });
      return;
    }
    if (next >= totalSeconds.value) {
      currentSeconds.value = totalSeconds.value;
      isPlaying.value = false;
      stopTimer();
      controlsVisible.value = true;
      return;
    }
    currentSeconds.value = next;
  }, 1000);
};

onLoad((options) => {
  if (options && options.id) {
    courseId.value = decodeURIComponent(options.id);
  }
  const c = course.value;
  if (c) {
    const isBuy = isCourseUnlocked(c);
    activeTab.value = isBuy ? 'catalog' : 'intro';
    if (isBuy) {
      const lastId = learningState.lastLessonMap[c.id];
      const idx = c.lessons.findIndex(l => l.id === lastId);
      activeLessonIndex.value = idx >= 0 ? idx : 0;
    } else {
      activeLessonIndex.value = 0;
    }
  }
});

onBeforeUnmount(() => {
  stopTimer();
});

const handleBack = () => {
  if (isFullscreen.value) {
    isFullscreen.value = false;
    return;
  }
  const pages = getCurrentPages();
  if (pages && pages.length > 1) {
    uni.navigateBack();
  } else {
    uni.switchTab({ url: '/pages/column/index' });
  }
};

const toggleControlsVisible = () => {
  if (!canPlayCurrentLesson.value) return;
  controlsVisible.value = !controlsVisible.value;
};

const togglePlay = () => {
  if (!canPlayCurrentLesson.value) {
    openPurchaseSheet();
    return;
  }
  isPlaying.value = !isPlaying.value;
  if (isPlaying.value) {
    if (unlocked.value && activeLesson.value) {
      learningActions.markLessonPlayed(course.value.id, activeLesson.value.id);
    }
    startTimer();
  } else {
    stopTimer();
  }
};

const seekBy = (delta) => {
  if (!canPlayCurrentLesson.value) return;
  const maxSec = unlocked.value ? totalSeconds.value : Math.min(180, totalSeconds.value);
  currentSeconds.value = Math.max(0, Math.min(maxSec, currentSeconds.value + delta));
};

const onSeekBarTap = (e) => {
  if (!canPlayCurrentLesson.value) return;
  // 简化点击进度推进（兼容 H5 / uni-app）
  const maxSec = unlocked.value ? totalSeconds.value : Math.min(180, totalSeconds.value);
  let ratio = (currentSeconds.value / Math.max(1, totalSeconds.value)) + 0.12;
  if (ratio > 0.95) ratio = 0.05;
  if (e && e.detail && typeof e.detail.x === 'number') {
    const query = uni.createSelectorQuery();
    query.select('.ctrl-progress-rail').boundingClientRect((rect) => {
      if (rect && rect.width > 0) {
        const r = Math.max(0, Math.min(1, (e.detail.x - rect.left) / rect.width));
        currentSeconds.value = Math.min(maxSec, Math.round(r * totalSeconds.value));
      } else {
        currentSeconds.value = Math.min(maxSec, Math.round(ratio * totalSeconds.value));
      }
    }).exec();
  } else {
    currentSeconds.value = Math.min(maxSec, Math.round(ratio * totalSeconds.value));
  }
};

const selectLesson = (ls, idx) => {
  activeLessonIndex.value = idx;
  currentSeconds.value = 0;
  if (unlocked.value || idx === 0) {
    isPlaying.value = true;
    controlsVisible.value = true;
    if (unlocked.value) {
      learningActions.markLessonPlayed(course.value.id, ls.id);
    }
    startTimer();
  } else {
    isPlaying.value = false;
    stopTimer();
    controlsVisible.value = true;
    uni.showToast({
      title: isIosPayChannel.value ? '当前账号暂未解锁' : '购课解锁全部课时',
      icon: 'none'
    });
  }
};

const playTrialLesson = () => {
  activeLessonIndex.value = 0;
  currentSeconds.value = 0;
  isPlaying.value = true;
  controlsVisible.value = true;
  startTimer();
};

const playNextLesson = () => {
  const lessons = (course.value && course.value.lessons) || [];
  if (!lessons.length) return;
  const nextIdx = (activeLessonIndex.value + 1) % lessons.length;
  selectLesson(lessons[nextIdx], nextIdx);
};

const toggleAudioMode = () => {
  isAudioMode.value = !isAudioMode.value;
};

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
  controlsVisible.value = true;
};

const setSpeed = (sp) => {
  playerSpeed.value = sp;
  isSpeedSheetOpen.value = false;
  uni.showToast({ title: `已切换 ${sp}x 倍速`, icon: 'none' });
};

const toggleFavorite = () => {
  learningActions.toggleFavoriteCourse(course.value.id);
};

const handleShareCourse = () => {
  uni.showToast({ title: '课程链接已复制', icon: 'none' });
};

const openPurchaseSheet = () => {
  if (isIosPayChannel.value) {
    uni.showToast({ title: '仅支持已购账号观看', icon: 'none' });
    return;
  }
  isPurchaseSheetOpen.value = true;
};

const confirmPurchase = () => {
  learningActions.purchaseCourse(course.value);
  isPurchaseSheetOpen.value = false;
  activeTab.value = 'catalog';
  isPlaying.value = true;
  if (activeLesson.value) {
    learningActions.markLessonPlayed(course.value.id, activeLesson.value.id);
  }
  startTimer();
};

const handleSaveNote = () => {
  if (!noteDraft.value.trim()) return;
  learningActions.addCourseNote(
    course.value.id,
    activeLesson.value,
    formattedCurrentTime.value,
    noteDraft.value
  );
  noteDraft.value = '';
};

const jumpToNote = (note) => {
  const lessons = (course.value && course.value.lessons) || [];
  const idx = lessons.findIndex(l => l.id === note.lessonId);
  if (idx >= 0) {
    activeLessonIndex.value = idx;
  }
  if (canPlayCurrentLesson.value) {
    currentSeconds.value = parseDurationToSec(note.timestamp);
    isPlaying.value = true;
    startTimer();
  }
};
</script>

<style lang="scss">
page {
  background-color: #ffffff !important;
  height: 100%;
  overflow: hidden;
}
</style>

<style lang="scss" scoped>
.num-tabular {
  font-variant-numeric: tabular-nums;
}

.course-detail-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;

  &.is-fullscreen {
    background: #07152b;
  }
}

.dark-safe-top {
  flex-shrink: 0;
  height: constant(safe-area-inset-top);
  height: env(safe-area-inset-top);
  background: #07152b;
}

/* ==================== 1. 顶部固定视频播放舞台 ==================== */
.player-shell {
  flex-shrink: 0;
  width: 100%;
  background: #07152b;

  &.is-fullscreen {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.player-viewport {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #07152b;
  overflow: hidden;

  .is-fullscreen & {
    height: 100%;
    aspect-ratio: auto;
  }
}

.player-poster-img {
  width: 100%;
  height: 100%;
  opacity: 0.72;
  transition: transform 0.6s ease, filter 0.3s ease, opacity 0.3s ease;

  &.is-playing {
    opacity: 0.88;
    transform: scale(1.02);
  }

  &.is-audio {
    filter: blur(18px);
    opacity: 0.34;
    transform: scale(1.12);
  }
}

.player-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(7, 21, 43, 0.72) 0%,
    rgba(7, 21, 43, 0.2) 38%,
    rgba(7, 21, 43, 0.25) 62%,
    rgba(7, 21, 43, 0.86) 100%
  );

  &.is-audio {
    background: radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.14), rgba(7, 21, 43, 0.88) 72%);
  }
}

.player-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 6;
  height: 48px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: opacity 0.25s ease;

  &.is-dimmed {
    opacity: 0.72;
  }
}

.player-nav-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(7, 21, 43, 0.42);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &:active {
    transform: scale(0.92);
  }
}

.player-top-title {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.94);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-top-right {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}

.player-nav-pill {
  height: 28px;
  padding: 0 9px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.5);
  border: 0.5px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &.is-on {
    background: rgba(16, 185, 129, 0.9);
    border-color: transparent;
  }
}

.nav-pill-txt {
  font-size: 11px;
  font-weight: 600;
  color: #ffffff;
}

/* 音频听课舞台 */
.audio-stage-center {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
}

.audio-disc-wrap {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  padding: 3px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.28);

  &.is-spinning {
    animation: slowDiscSpin 16s linear infinite;
  }
}

@keyframes slowDiscSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.audio-disc-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.audio-wave-bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 14px;

  .wave-bar {
    width: 2.5px;
    border-radius: 99px;
    background: #34d399;
    height: 4px;
  }

  &.is-active .wave-bar {
    animation: wavePulse 0.8s ease-in-out infinite alternate;
  }

  .w1 { animation-delay: 0s; height: 6px; }
  .w2 { animation-delay: 0.15s; height: 12px; }
  .w3 { animation-delay: 0.3s; height: 14px; }
  .w4 { animation-delay: 0.2s; height: 9px; }
  .w5 { animation-delay: 0.4s; height: 6px; }
}

@keyframes wavePulse {
  from { transform: scaleY(0.35); }
  to { transform: scaleY(1); }
}

.audio-stage-hint {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.84);
  font-weight: 500;
}

/* 中心播控 */
.player-center-controls {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
  transition: opacity 0.25s ease;

  &.is-hidden {
    opacity: 0;
    pointer-events: none;
  }
}

.play-main-btn {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(16, 185, 129, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.45);
  transition: transform 0.14s ease;

  &:active {
    transform: scale(0.92);
  }
}

.seek-jump-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px;
  opacity: 0.88;

  &:active {
    transform: scale(0.9);
  }
}

.seek-jump-txt {
  font-size: 9.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
}

/* 未解锁锁态 */
.player-locked-stage {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  background: rgba(7, 21, 43, 0.52);
  backdrop-filter: blur(4px);
}

.lock-icon-badge {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  border: 0.5px solid rgba(255, 255, 255, 0.24);
  display: flex;
  align-items: center;
  justify-content: center;
}

.lock-stage-title {
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  text-align: center;
}

.lock-stage-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 2px;
}

.lock-btn-ghost {
  padding: 7px 14px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.14);
  border: 0.5px solid rgba(255, 255, 255, 0.28);
}

.lock-btn-ghost-txt {
  font-size: 12px;
  font-weight: 600;
  color: #ffffff;
}

.lock-btn-primary {
  padding: 7px 16px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.lock-btn-primary-txt {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
}

/* 试看浮条 */
.trial-float-banner {
  position: absolute;
  left: 12px;
  bottom: 42px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.72);
  border: 0.5px solid rgba(255, 255, 255, 0.18);
}

.trial-float-txt {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
}

.trial-float-link {
  font-size: 11px;
  font-weight: 700;
  color: #fbbf24;
}

/* 底部播控条 */
.player-control-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 6;
  height: 38px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(180deg, transparent 0%, rgba(7, 21, 43, 0.82) 100%);
  transition: opacity 0.25s ease;

  &.is-dimmed {
    opacity: 0.75;
  }
}

.ctrl-icon-hit {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ctrl-time {
  font-size: 10.5px;
  font-weight: 600;
  color: #ffffff;
  flex-shrink: 0;

  &.is-total {
    color: rgba(255, 255, 255, 0.72);
  }
}

.ctrl-progress-touch {
  flex: 1;
  height: 26px;
  display: flex;
  align-items: center;
}

.ctrl-progress-rail {
  position: relative;
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.26);
  border-radius: 99px;
}

.ctrl-progress-fill {
  height: 100%;
  background: #10b981;
  border-radius: 99px;
}

.ctrl-progress-thumb {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ffffff;
  transform: translate(-50%, -50%);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
}

.ctrl-text-btn {
  padding: 3px 7px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.14);
  flex-shrink: 0;
}

.ctrl-btn-label {
  font-size: 10.5px;
  font-weight: 700;
  color: #ffffff;
}

/* ==================== 2. 下方主体内容滚动区 ==================== */
.detail-scroll-body {
  flex: 1;
  min-height: 0;
  background: #f4f6f5;
}

.course-header-card {
  background: #ffffff;
  padding: 16px 16px 14px 16px;
}

.header-price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8px;
}

.price-main-wrap {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.p-sym {
  font-size: 14px;
  font-weight: 700;
  color: #b45309;
}

.p-val {
  font-size: 24px;
  font-weight: 800;
  color: #b45309;
  letter-spacing: -0.5px;
}

.p-old {
  font-size: 12.5px;
  color: #94a3b8;
  text-decoration: line-through;
  margin-left: 5px;
}

.header-students {
  font-size: 12px;
  color: #64748b;
}

.course-headline {
  font-size: 19px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.35;
  letter-spacing: -0.3px;
  display: block;
  margin-bottom: 10px;
}

.course-meta-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.instructor-chip {
  display: flex;
  align-items: center;
  gap: 6px;
}

.instructor-mini-img {
  width: 20px;
  height: 20px;
  border-radius: 50%;
}

.instructor-mini-name {
  font-size: 12.5px;
  font-weight: 600;
  color: #334155;
}

.instructor-mini-role {
  font-size: 12px;
  color: #64748b;
}

.meta-dot {
  color: #cbd5e1;
  font-size: 12px;
}

.course-spec-mini {
  font-size: 12px;
  color: #64748b;
}

.enrolled-progress-box {
  margin-top: 12px;
  padding-top: 11px;
  border-top: 0.5px solid rgba(15, 23, 42, 0.06);
}

.prog-bar-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.prog-track {
  flex: 1;
  height: 5px;
  background: #e6ece9;
  border-radius: 99px;
  overflow: hidden;
}

.prog-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
  border-radius: 99px;
}

.prog-label {
  font-size: 12px;
  font-weight: 600;
  color: #059669;
  flex-shrink: 0;
}

/* 吸顶 3-Tab */
.detail-tabs-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  margin-top: 8px;
  background: #ffffff;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.06);
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 28px;
  height: 44px;
}

.detail-tab-item {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;

  .detail-tab-line {
    position: absolute;
    left: 50%;
    bottom: 0;
    width: 20px;
    height: 2.5px;
    border-radius: 99px;
    background: transparent;
    transform: translateX(-50%) scaleX(0.4);
    transition: all 0.2s ease;
  }

  &.is-active {
    .detail-tab-txt {
      color: #0f172a;
      font-weight: 700;
    }

    .detail-tab-line {
      background: #10b981;
      transform: translateX(-50%) scaleX(1);
    }
  }
}

.detail-tab-txt {
  font-size: 14.5px;
  font-weight: 500;
  color: #64748b;
}

/* Tab 面板 */
.tab-panel {
  background: #ffffff;
  min-height: 360px;
}

/* 目录列表 */
.catalog-panel {
  padding: 4px 0 12px 0;
}

.lesson-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.05);
  transition: background-color 0.14s ease;

  &:active {
    background: #f8faf9;
  }

  &.is-active {
    background: #f2fbf7;

    .lesson-name {
      color: #047857;
      font-weight: 700;
    }
  }

  &.is-locked {
    .lesson-name {
      color: #475569;
    }
  }
}

.lesson-left-index {
  width: 22px;
  padding-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.lesson-num-txt {
  font-size: 13px;
  font-weight: 700;
  color: #94a3b8;
}

.mini-eq {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;

  .m-bar {
    width: 2.5px;
    background: #10b981;
    border-radius: 1px;
    animation: wavePulse 0.75s ease-in-out infinite alternate;
  }

  .b1 { height: 7px; animation-delay: 0s; }
  .b2 { height: 12px; animation-delay: 0.2s; }
  .b3 { height: 6px; animation-delay: 0.4s; }
}

.lesson-body-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.lesson-name {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.42;
}

.lesson-active-summary {
  font-size: 12px;
  color: #475569;
  line-height: 1.5;
}

.lesson-meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.lesson-dur {
  font-size: 11.5px;
  color: #64748b;
}

.lesson-mod {
  font-size: 11px;
  color: #64748b;
  background: #f1f5f3;
  padding: 1px 6px;
  border-radius: 4px;
}

.lesson-trial-tag {
  font-size: 10.5px;
  font-weight: 700;
  color: #059669;
  background: #ecfdf5;
  padding: 1px 6px;
  border-radius: 4px;
}

.lesson-playing-tag {
  font-size: 11px;
  font-weight: 600;
  color: #059669;
}

.lesson-right-icon {
  padding-top: 3px;
  flex-shrink: 0;
}

/* 介绍面板 */
.intro-panel {
  padding: 18px 16px 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.intro-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.intro-section-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.intro-body-text {
  font-size: 14px;
  color: #334155;
  line-height: 1.68;
}

.instructor-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #f5f7f6;
  border-radius: 12px;
}

.instructor-card-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  flex-shrink: 0;
}

.instructor-card-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.instructor-card-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.instructor-card-title {
  font-size: 12.5px;
  color: #64748b;
}

.modules-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.module-pill-card {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  background: #f5f7f6;
  border-radius: 9px;
}

.module-idx {
  font-size: 11px;
  font-weight: 700;
  color: #059669;
}

.module-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.rights-list {
  background: #f5f7f6;
  border-radius: 12px;
  padding: 0 14px;
}

.rights-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.06);

  &.is-last {
    border-bottom: none;
  }
}

.rights-k {
  font-size: 13px;
  color: #64748b;
  flex-shrink: 0;
}

.rights-v {
  font-size: 13px;
  font-weight: 500;
  color: #0f172a;
  text-align: right;
}

/* 笔记面板 */
.notes-panel {
  padding: 14px 16px 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.note-composer-card {
  background: #f5f7f6;
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.note-ts-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  color: #059669;
  background: #ecfdf5;
  padding: 2px 8px;
  border-radius: 99px;
}

.note-textarea {
  width: 100%;
  height: 68px;
  font-size: 13.5px;
  color: #0f172a;
  line-height: 1.5;
}

.note-composer-foot {
  display: flex;
  justify-content: flex-end;
}

.btn-save-note {
  padding: 6px 14px;
  border-radius: 99px;
  background: #0f172a;

  &.is-disabled {
    opacity: 0.4;
  }
}

.btn-save-note-txt {
  font-size: 12px;
  font-weight: 600;
  color: #ffffff;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.note-item-card {
  padding: 13px 14px;
  background: #ffffff;
  border: 0.5px solid rgba(15, 23, 42, 0.08);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;

  &:active {
    background: #f8faf9;
  }
}

.note-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.note-jump-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 99px;
  background: #ecfdf5;
}

.note-jump-txt {
  font-size: 11px;
  font-weight: 700;
  color: #059669;
}

.note-time-ago {
  font-size: 11px;
  color: #94a3b8;
}

.note-content-txt {
  font-size: 13.5px;
  color: #1e293b;
  line-height: 1.55;
}

.notes-empty {
  padding: 32px 0;
  text-align: center;
}

.notes-empty-txt {
  font-size: 13px;
  color: #94a3b8;
}

.bottom-safe-spacer {
  height: 24px;
}

/* ==================== 3. 底部固定拇指操作栏 ==================== */
.bottom-action-bar {
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(18px);
  border-top: 0.5px solid rgba(15, 23, 42, 0.08);
  padding: 10px 14px calc(env(safe-area-inset-bottom) + 10px) 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.bar-left-icons {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-left: 4px;
}

.bar-icon-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 38px;

  &:active {
    transform: scale(0.92);
  }
}

.bar-icon-txt {
  font-size: 10.5px;
  font-weight: 500;
  color: #64748b;

  &.is-on {
    color: #d97706;
    font-weight: 600;
  }
}

.bar-right-ctas {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.bar-btn-ghost {
  height: 42px;
  padding: 0 16px;
  border-radius: 99px;
  background: #f1f5f3;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &:active {
    transform: scale(0.97);
  }
}

.bar-btn-ghost-txt {
  font-size: 13.5px;
  font-weight: 600;
  color: #1e293b;
}

.bar-btn-primary {
  flex: 1;
  height: 42px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 4px 14px -3px rgba(16, 185, 129, 0.42);
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-gold-cta {
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    box-shadow: 0 4px 14px -3px rgba(15, 23, 42, 0.35);
  }

  &:active {
    transform: scale(0.98);
  }
}

.bar-btn-primary-txt {
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
}

.bar-btn-disabled {
  flex: 1;
  height: 42px;
  border-radius: 99px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bar-btn-disabled-txt {
  font-size: 13.5px;
  font-weight: 600;
  color: #64748b;
}

/* ==================== 4. 倍速与购课确认面板 ==================== */
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(7, 21, 43, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.action-sheet {
  background: #ffffff;
  border-radius: 22px 22px 0 0;
  padding: 10px 18px calc(env(safe-area-inset-bottom) + 18px) 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sheet-handle {
  width: 38px;
  height: 4px;
  border-radius: 99px;
  background: rgba(15, 23, 42, 0.14);
  margin: 0 auto;
}

.sheet-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  text-align: center;
}

.speed-options-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.speed-chip {
  flex: 1;
  height: 40px;
  border-radius: 10px;
  background: #f4f6f5;
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-active {
    background: #0f172a;
    .speed-chip-txt {
      color: #ffffff;
      font-weight: 700;
    }
  }
}

.speed-chip-txt {
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
}

.pay-course-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pay-course-thumb {
  width: 72px;
  height: 48px;
  border-radius: 8px;
  flex-shrink: 0;
}

.pay-course-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pay-course-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.pay-course-sub {
  font-size: 12px;
  color: #64748b;
}

.pay-price-summary {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 12px 14px;
  background: #f5f7f6;
  border-radius: 12px;
}

.pay-sum-label {
  font-size: 13.5px;
  color: #475569;
  font-weight: 500;
}

.pay-sum-right {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.pay-sum-old {
  font-size: 12px;
  color: #94a3b8;
  text-decoration: line-through;
}

.pay-sum-val {
  font-size: 20px;
  font-weight: 800;
  color: #b45309;
}

.pay-confirm-btn {
  height: 46px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.pay-confirm-txt {
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
}
</style>
