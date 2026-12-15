<template>
  <view class="live-detail-page" :class="{ 'is-fullscreen': isFullscreen }">
    <!-- 一期统一横屏 16:9 直播 / 回放 / 预告布局 -->
    <!-- 顶部状态栏深色安全区 -->
    <view class="dark-safe-top"></view>

    <!-- ==================== 1. 顶部固定 16:9 演播/点播/预告舞台 ==================== -->
    <view class="stage-shell" :class="{ 'is-fullscreen': isFullscreen }">
      <view class="stage-viewport" @tap="toggleControls">
        <!-- 直播中且播放中：展示 16:9 PPT 主画面 + 右下角主播/嘉宾露脸画中画 -->
        <view v-if="isLive && canWatch && isPlaying" class="mobile-ppt-stage">
          <view class="m-ppt-slide">
            <view class="m-ppt-head">
              <text class="m-ppt-kicker">核心持仓与宏观锚点</text>
              <text class="m-ppt-page num-tabular">PPT 06/18</text>
            </view>
            <text class="m-ppt-title">美债 10Y 收益率中枢与四季度哑铃配置</text>
            <view class="m-ppt-grid">
              <view class="m-ppt-box">
                <text class="m-ppt-k">利率中枢</text>
                <text class="m-ppt-v num-tabular">3.85%-4.2%</text>
              </view>
              <view class="m-ppt-box">
                <text class="m-ppt-k">红利底仓</text>
                <text class="m-ppt-v num-tabular">45%</text>
              </view>
              <view class="m-ppt-box">
                <text class="m-ppt-k">成长弹性</text>
                <text class="m-ppt-v num-tabular">35%</text>
              </view>
            </view>
          </view>

          <!-- 右下角主播露脸画中画 -->
          <view class="m-pip-box">
            <view class="m-pip-avatars">
              <image :src="liveItem.creatorAvatar" class="m-pip-av" mode="aspectFill" />
            </view>
            <text class="m-pip-cap">主讲现场</text>
          </view>
        </view>
        <image
          v-else
          :src="liveItem.cover"
          class="stage-poster-img"
          :class="{ 'is-playing': isPlaying }"
          mode="aspectFill"
        />
        <view v-if="!(isLive && canWatch && isPlaying)" class="stage-scrim" :class="{ 'is-upcoming': isUpcoming }"></view>

        <!-- 顶部浮层导航 -->
        <view class="stage-top-bar" @tap.stop>
          <view class="stage-circle-btn" @tap="handleBack" aria-label="返回">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </view>

          <!-- 直播中：小眼睛图标 + 在线人数 -->
          <view v-if="isLive" class="stage-live-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255, 255, 255, 0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <text class="stage-live-txt num-tabular">{{ liveItem.participantsCount }}</text>
          </view>

          <!-- 回放态：顶部标题 -->
          <text v-else-if="isFinished" class="stage-top-title">{{ liveItem.title }}</text>

          <!-- 预告态：占位 -->
          <view v-else class="stage-top-spacer"></view>

          <view class="stage-top-right">
            <view class="stage-circle-btn" @tap="handleShareLive" aria-label="分享">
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

        <!-- 直播中：轻量浮层弹幕（点击播放后随播控显示，可一键关闭防打扰） -->
        <view v-if="isLive && canWatch && danmuEnabled && isPlaying" class="danmu-layer">
          <view
            v-for="(dm, idx) in recentDanmuList"
            :key="dm.id"
            class="danmu-pill"
            :class="'lane-' + (idx % 2)"
          >
            <text class="danmu-author">{{ dm.author }}：</text>
            <text class="danmu-text">{{ dm.content }}</text>
          </view>
        </view>

        <!-- 分支 A：正在直播（可看） -->
        <template v-if="isLive && canWatch">
          <view
            class="stage-center-controls"
            :class="{ 'is-hidden': isPlaying && !controlsVisible }"
            @tap.stop
          >
            <view class="stage-play-btn" @tap="togglePlay">
              <svg v-if="!isPlaying" width="22" height="22" viewBox="0 0 24 24" fill="#ffffff" style="margin-left: 2px;">
                <polygon points="6 4 20 12 6 20 6 4"></polygon>
              </svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="#ffffff">
                <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                <rect x="14" y="4" width="4" height="16" rx="1"></rect>
              </svg>
            </view>
          </view>

          <view class="stage-bottom-bar" @tap.stop>
            <view class="ctrl-hit" @tap="togglePlay">
              <svg v-if="!isPlaying" width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
                <polygon points="6 4 20 12 6 20 6 4"></polygon>
              </svg>
              <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
                <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                <rect x="14" y="4" width="4" height="16" rx="1"></rect>
              </svg>
            </view>
            <view class="stage-bottom-right">
              <view
                class="ctrl-hit danmu-icon-btn"
                :class="{ 'is-off': !danmuEnabled }"
                @tap="danmuEnabled = !danmuEnabled"
                :aria-label="danmuEnabled ? '关闭弹幕' : '开启弹幕'"
              >
                <svg v-if="danmuEnabled" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="3"></rect>
                  <line x1="7" y1="10" x2="12" y2="10"></line>
                  <line x1="15" y1="10" x2="17" y2="10"></line>
                  <line x1="9" y1="14" x2="17" y2="14"></line>
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255, 255, 255, 0.62)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="3"></rect>
                  <line x1="7" y1="10" x2="11" y2="10"></line>
                  <line x1="11" y1="14" x2="17" y2="14"></line>
                  <line x1="4" y1="20" x2="20" y2="4" stroke="#ffffff"></line>
                </svg>
              </view>
              <view class="ctrl-chip" @tap="cycleQuality">
                <text class="ctrl-chip-txt">{{ videoQuality }}</text>
              </view>
              <view class="ctrl-hit" @tap="toggleFullscreen" aria-label="全屏">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3"></path>
                  <path d="M21 8V5a2 2 0 0 0-2-2h-3"></path>
                  <path d="M3 16v3a2 2 0 0 0 2 2h3"></path>
                  <path d="M16 21h3a2 2 0 0 0 2-2v-3"></path>
                </svg>
              </view>
            </view>
          </view>
        </template>

        <!-- 分支 B：即将开播（预告倒计时舞台） -->
        <template v-else-if="isUpcoming">
          <view class="upcoming-center-stage" @tap.stop>
            <text class="upcoming-kicker">距直播开播</text>
            <view class="countdown-row num-tabular">
              <view class="cd-box"><text class="cd-num">{{ countdown.days }}</text><text class="cd-unit">天</text></view>
              <text class="cd-sep">:</text>
              <view class="cd-box"><text class="cd-num">{{ countdown.hours }}</text><text class="cd-unit">时</text></view>
              <text class="cd-sep">:</text>
              <view class="cd-box"><text class="cd-num">{{ countdown.mins }}</text><text class="cd-unit">分</text></view>
              <text class="cd-sep">:</text>
              <view class="cd-box"><text class="cd-num">{{ countdown.secs }}</text><text class="cd-unit">秒</text></view>
            </view>
            <text class="upcoming-time-sub num-tabular">
              {{ liveItem.scheduledStartTime }} · {{ liveItem.participantsCount }}人已预约
            </text>
          </view>
        </template>

        <!-- 分支 C：往期回放（已解锁点播播放器） -->
        <template v-else-if="isFinished && canWatch">
          <view
            class="stage-center-controls"
            :class="{ 'is-hidden': isPlaying && !controlsVisible }"
            @tap.stop
          >
            <view class="seek-btn" @tap="seekReplayBy(-15)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="1 4 1 10 7 10"></polyline>
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
              </svg>
              <text class="seek-btn-txt num-tabular">15s</text>
            </view>

            <view class="stage-play-btn" @tap="togglePlay">
              <svg v-if="!isPlaying" width="22" height="22" viewBox="0 0 24 24" fill="#ffffff" style="margin-left: 2px;">
                <polygon points="6 4 20 12 6 20 6 4"></polygon>
              </svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="#ffffff">
                <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                <rect x="14" y="4" width="4" height="16" rx="1"></rect>
              </svg>
            </view>

            <view class="seek-btn" @tap="seekReplayBy(15)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="23 4 23 10 17 10"></polyline>
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
              </svg>
              <text class="seek-btn-txt num-tabular">15s</text>
            </view>
          </view>

          <view class="stage-bottom-bar" @tap.stop>
            <view class="ctrl-hit" @tap="togglePlay">
              <svg v-if="!isPlaying" width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
                <polygon points="6 4 20 12 6 20 6 4"></polygon>
              </svg>
              <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
                <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                <rect x="14" y="4" width="4" height="16" rx="1"></rect>
              </svg>
            </view>

            <text class="ctrl-timecode num-tabular">{{ formattedReplayTime }}</text>

            <view class="ctrl-rail-touch" @tap="onReplaySeekTap">
              <view class="ctrl-rail">
                <view class="ctrl-rail-fill" :style="{ width: replayProgressPct + '%' }"></view>
                <view class="ctrl-rail-thumb" :style="{ left: replayProgressPct + '%' }"></view>
              </view>
            </view>

            <text class="ctrl-timecode is-dim num-tabular">{{ formatShortDuration(liveItem.recordDuration) }}</text>

            <view class="ctrl-chip" @tap="isSpeedSheetOpen = true">
              <text class="ctrl-chip-txt num-tabular">{{ replaySpeed === 1 ? '倍速' : replaySpeed + 'x' }}</text>
            </view>

            <view class="ctrl-hit" @tap="toggleFullscreen" aria-label="全屏">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 3H5a2 2 0 0 0-2 2v3"></path>
                <path d="M21 8V5a2 2 0 0 0-2-2h-3"></path>
                <path d="M3 16v3a2 2 0 0 0 2 2h3"></path>
                <path d="M16 21h3a2 2 0 0 0 2-2v-3"></path>
              </svg>
            </view>
          </view>
        </template>

        <!-- 分支 D：无权限锁态（直播未开通VIP / 回放需单购或VIP） -->
        <template v-else>
          <view class="stage-lock-overlay" @tap.stop>
            <view class="lock-circle">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </view>
            <text class="lock-msg">{{ lockStageMessage }}</text>
            <view v-if="!isIosPayChannel" class="lock-cta-row">
              <view
                v-if="isLive || (isWithin7Days(liveItem) && !isVipOrAbove)"
                class="lock-btn-emerald"
                @tap="openVipModal"
              >
                <text class="lock-btn-txt">开通会员免费看</text>
              </view>
              <view
                v-if="isFinished"
                class="lock-btn-ghost"
                @tap="openUnlockSheet"
              >
                <text class="lock-btn-txt num-tabular">¥{{ liveItem.replayPrice || 49 }} 单场解锁</text>
              </view>
            </view>
          </view>
        </template>
      </view>
    </view>

    <!-- ==================== 2. 下方独立滚动内容区（标题条滚出后，Tabs 在视频区下方吸顶） ==================== -->
    <scroll-view v-if="!isFullscreen" class="live-scroll-area" scroll-y="true">
      <!-- 讲师与标题紧凑信息条 -->
      <view class="live-meta-header">
        <view class="meta-top-row">
          <view class="host-row">
            <image :src="liveItem.creatorAvatar" class="host-avatar" mode="aspectFill" />
            <view class="host-texts">
              <text class="host-name">{{ liveItem.creator }}</text>
              <text class="host-title">{{ liveItem.creatorTitle }}</text>
            </view>
          </view>

          <!-- 右侧权益/点赞微标 -->
          <view
            v-if="isLive"
            class="like-stat-pill"
            :class="{ 'is-liked': liked, 'is-bumping': isLikeBumping }"
            @tap="handleLiveBurstLike"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" :fill="liked ? '#059669' : 'none'" :stroke="liked ? '#059669' : '#64748b'" stroke-width="2">
              <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
            </svg>
            <text class="like-stat-num num-tabular">{{ likeTotalCount }}</text>
          </view>
          <view v-else-if="isFinished" class="replay-access-tag" :class="replayAccessClass">
            <text class="replay-access-txt num-tabular">{{ replayAccessLabel }}</text>
          </view>
          <view v-else class="upcoming-tag-chip">
            <text class="upcoming-tag-txt">{{ liveItem.columnTag }}</text>
          </view>
        </view>

        <text class="live-headline">{{ liveItem.title }}</text>

        <view v-if="isFinished" class="replay-sub-meta num-tabular">
          <text>{{ liveItem.scheduledStartTime.split(' ')[0] }} 录制</text>
          <text class="dot-sep">·</text>
          <text>{{ liveItem.recordDuration }}</text>
          <text class="dot-sep">·</text>
          <text>{{ liveItem.viewsCount }}次观看</text>
        </view>
      </view>

      <!-- 统一区块背景间距（替代生硬分割线） -->
      <view class="section-bg-gap"></view>

      <!-- 吸顶导航 Tabs（多 Tab 时才显示） -->
      <view v-if="availableTabs.length > 1" class="live-tabs-bar">
        <view
          v-for="tab in availableTabs"
          :key="tab.key"
          class="live-tab-item"
          :class="{ 'is-active': activeTab === tab.key }"
          @tap="activeTab = tab.key"
        >
          <text class="live-tab-txt num-tabular">{{ tab.label }}</text>
          <view class="live-tab-indicator"></view>
        </view>
      </view>

      <!-- Tab：直播间实时互动流 -->
      <view v-if="activeTab === 'chat'" class="chat-panel">
        <!-- 消息流 -->
        <view class="chat-stream-list">
          <view class="system-notice-pill">
            <text class="system-notice-txt">欢迎进入直播间，理性探讨、尊重原创</text>
          </view>

          <view
            v-for="msg in allComments"
            :key="msg.id"
            class="chat-msg-row"
            :class="{ 'is-host': !msg.isSelf && (msg.isHost || msg.isAssistant || msg.role === 'founder'), 'is-self': msg.isSelf }"
          >
            <image
              :src="msg.avatar || '/static/avatar_john.png'"
              class="chat-msg-avatar"
              mode="aspectFill"
            />
            <view class="chat-msg-content-col">
              <view class="chat-msg-head">
                <template v-if="!msg.isSelf">
                  <text v-if="msg.isHost || msg.role === 'founder'" class="msg-role-badge">
                    {{ msg.role === 'founder' ? '星主' : '主讲' }}
                  </text>
                  <text v-else-if="msg.isAssistant" class="msg-role-badge is-assistant">
                    小助理
                  </text>
                </template>
                <text class="msg-author">{{ msg.isSelf ? '我' : msg.author }}</text>
              </view>
              <view class="msg-bubble">
                <text class="msg-body">{{ msg.content }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- Tab：已结束直播纪要富文本（未购买也可直接阅读） -->
      <view v-else-if="activeTab === 'minutes'" class="minutes-panel">
        <view v-if="finishedMinutesMarkdown" class="minutes-rich-card">
          <view class="minutes-doc-body" v-html="renderMinutes(finishedMinutesMarkdown)"></view>
        </view>
        <view v-else class="minutes-empty-card">
          <text class="minutes-empty-txt">本场暂未生成直播纪要</text>
        </view>
      </view>

      <!-- Tab / 区块：简介（统一渲染后台富文本简介 summary） -->
      <view v-else-if="activeTab === 'intro'" class="intro-panel" :class="{ 'is-single-section': isUpcoming }">
        <text v-if="isUpcoming" class="intro-section-title">直播简介</text>

        <view v-if="introRichHtml" class="minutes-rich-card">
          <view class="minutes-doc-body" v-html="introRichHtml"></view>
        </view>
        <view v-else class="minutes-empty-card">
          <text class="minutes-empty-txt">
            {{ isUpcoming ? '主讲人暂未填写本场直播简介' : '暂无直播简介' }}
          </text>
        </view>
      </view>

      <view class="scroll-end-space"></view>
    </scroll-view>

    <!-- ==================== 5. 底部常驻拇指操作栏 ==================== -->
    <view v-if="!isFullscreen" class="live-bottom-bar">
      <!-- 状态 A：直播中且可看 → 聊天输入 + 点赞 -->
      <template v-if="isLive && canWatch">
        <view class="chat-input-pill">
          <input
            v-model="chatDraft"
            class="chat-input-field"
            type="text"
            placeholder="发点什么…"
            confirm-type="send"
            @confirm="submitChatMessage"
          />
        </view>

        <view
          v-if="chatDraft.trim()"
          class="chat-send-pill"
          @tap="submitChatMessage"
        >
          <text class="chat-send-txt">发送</text>
        </view>
        <view v-else class="like-btn-anchor">
          <!-- 连击计数小浮标 -->
          <view v-if="likeCombo >= 2" :key="likeComboKey" class="like-combo-badge num-tabular">
            <text class="like-combo-txt">+{{ likeCombo }}</text>
          </view>

          <!-- 向上飘散的点赞粒子流 -->
          <view class="like-particles-stage">
            <view
              v-for="p in likeParticles"
              :key="p.id"
              class="like-particle"
              :class="'is-' + p.kind"
              :style="{
                '--x1': p.x1 + 'px',
                '--x2': p.x2 + 'px',
                '--rot': p.rot + 'deg',
                '--sc': p.scale,
                '--dur': p.dur + 'ms',
                color: p.color
              }"
            >
              <svg v-if="p.kind === 'thumb'" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
              </svg>
              <svg v-else-if="p.kind === 'heart'" width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              <view v-else class="like-orb-dot" :style="{ background: p.color }"></view>
            </view>
          </view>

          <!-- 点赞扩散涟漪环 -->
          <view v-for="r in likeRipples" :key="r" class="like-ripple-ring"></view>

          <view
            class="chat-like-circle"
            :class="{ 'is-liked': liked, 'is-bumping': isLikeBumping }"
            @tap="handleLiveBurstLike"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" :fill="liked ? '#10b981' : 'none'" :stroke="liked ? '#10b981' : '#475569'" stroke-width="2">
              <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
            </svg>
          </view>
        </view>
      </template>

      <!-- 状态 B：直播预告 → 分享 + 预约开播提醒 -->
      <template v-else-if="isUpcoming">
        <view class="bar-share-btn" @tap="handleShareLive">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
          </svg>
          <text class="bar-share-txt">分享</text>
        </view>

        <view
          class="bar-main-cta"
          :class="{ 'is-reserved': reserved }"
          @tap="learningActions.toggleLiveReserve(liveItem)"
        >
          <text class="bar-main-cta-txt">
            {{ reserved ? '已预约 · 开播前提醒' : '预约开播提醒' }}
          </text>
        </view>
      </template>

      <!-- 状态 C：往期回放（已永久解锁） -->
      <template v-else-if="isFinished && isReplayPurchased(liveItem)">
        <view class="bar-main-cta" @tap="togglePlay">
          <text class="bar-main-cta-txt">{{ isPlaying ? '暂停播放' : '播放回放' }}</text>
        </view>
      </template>

      <!-- 状态 C2：往期回放限免期内（会员可看但未永久购买 → 主按钮引导永久解锁） -->
      <template v-else-if="isFinished && canWatch">
        <view v-if="!isIosPayChannel" class="bar-main-cta is-dark" @tap="openUnlockSheet">
          <text class="bar-main-cta-txt num-tabular">¥{{ liveItem.replayPrice || 49 }} 永久解锁</text>
        </view>
        <view v-else class="bar-main-cta" @tap="togglePlay">
          <text class="bar-main-cta-txt">{{ isPlaying ? '暂停播放' : '播放回放' }}</text>
        </view>
      </template>

      <!-- 状态 D：无权限（H5 支付 / iOS 合规） -->
      <template v-else>
        <template v-if="!isIosPayChannel">
          <view
            v-if="isLive || (isWithin7Days(liveItem) && !isVipOrAbove)"
            class="bar-main-cta"
            @tap="openVipModal"
          >
            <text class="bar-main-cta-txt">开通会员免费看</text>
          </view>
          <view
            v-if="isFinished"
            class="bar-main-cta is-dark"
            @tap="openUnlockSheet"
          >
            <text class="bar-main-cta-txt num-tabular">¥{{ liveItem.replayPrice || 49 }} 单场解锁</text>
          </view>
        </template>
        <view v-else class="bar-main-cta is-disabled">
          <text class="bar-main-cta-txt is-disabled-txt">当前账号暂未解锁</text>
        </view>
      </template>
    </view>

    <!-- 倍速选择面板 -->
    <view v-if="isSpeedSheetOpen" class="modal-mask" @tap="isSpeedSheetOpen = false">
      <view class="action-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <text class="sheet-title">回放倍速</text>
        <view class="speed-grid">
          <view
            v-for="sp in speedOptions"
            :key="sp"
            class="speed-opt"
            :class="{ 'is-active': replaySpeed === sp }"
            @tap="setReplaySpeed(sp)"
          >
            <text class="speed-opt-txt num-tabular">{{ sp }}x</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 单场回放解锁确认面板 -->
    <view v-if="isUnlockSheetOpen" class="modal-mask" @tap="isUnlockSheetOpen = false">
      <view class="action-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="unlock-row">
          <image :src="liveItem.cover" class="unlock-thumb" mode="aspectFill" />
          <view class="unlock-info">
            <text class="unlock-name">{{ liveItem.title }}</text>
            <text class="unlock-sub num-tabular">含高清完整回放（{{ liveItem.recordDuration }}）与会议纪要</text>
          </view>
        </view>
        <view class="unlock-price-box">
          <text class="unlock-price-label">单场解锁价</text>
          <view class="unlock-price-right num-tabular">
            <text v-if="liveItem.originPrice" class="unlock-old">¥{{ liveItem.originPrice }}</text>
            <text class="unlock-val">¥{{ liveItem.replayPrice || 49 }}</text>
          </view>
        </view>
        <view class="unlock-confirm-btn" @tap="confirmUnlockReplay">
          <text class="unlock-confirm-txt num-tabular">确认解锁 ¥{{ liveItem.replayPrice || 49 }}</text>
        </view>
      </view>
    </view>

    <VipJoinModal />
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { appState, actions, isVipOrAbove, isIosPayChannel } from '@/store/community.js';
import {
  learningState,
  learningActions,
  findLiveById,
  canWatchLiveItem,
  isWithin7Days,
  isReplayPurchased,
  isLiveReserved,
  isLiveLiked,
  formatShortDuration
} from '@/store/learning.js';
import VipJoinModal from '@/components/VipJoinModal.vue';
import { renderMinutes } from '@/common/markdown.js';

const defaultLiveDetailMarkdown = `### 直播内容导览

1. **核心观点梳理**：结合最新宏观与产业高频数据，拆解本场核心议题的逻辑主线。
2. **持仓与应对策略**：给出明确的观察指标、风险边界与仓位管理参考。
3. **直播间实时互动**：欢迎在讨论区留下问题，主讲人将在分享间隙及答疑环节集中回应。

> 直播采用腾讯云高清推流，直播结束后将自动生成高清回放与完整文字纪要。`;

const liveId = ref('tm-live-0');
const liveItem = computed(() => findLiveById(liveId.value));

const isLive = computed(() => liveItem.value && liveItem.value.status === 'live');
const isUpcoming = computed(() => liveItem.value && liveItem.value.status === 'upcoming');
const isFinished = computed(() => liveItem.value && liveItem.value.status === 'finished');
const canWatch = computed(() => canWatchLiveItem(liveItem.value));
const reserved = computed(() => liveItem.value && isLiveReserved(liveItem.value.id));
const liked = computed(() => liveItem.value && isLiveLiked(liveItem.value.id));

const likeTotalCount = computed(() => {
  const base = (liveItem.value && liveItem.value.likesCount) || 248;
  const boost = (liveItem.value && learningState.liveLikeBoostMap[liveItem.value.id]) || 0;
  if (boost > 0) return base + boost;
  return base + (liked.value ? 1 : 0);
});

const replayAccessLabel = computed(() => {
  if (!liveItem.value) return '';
  if (isReplayPurchased(liveItem.value)) return '已永久解锁';
  if (isWithin7Days(liveItem.value)) {
    const remain = Math.max(1, 7 - (liveItem.value.daysSinceShelf || 1));
    return `会员限免剩${remain}天`;
  }
  return isIosPayChannel.value ? '单场回放' : `¥${liveItem.value.replayPrice || 49} 单场`;
});

const replayAccessClass = computed(() => {
  if (!liveItem.value) return '';
  if (isReplayPurchased(liveItem.value) || isWithin7Days(liveItem.value)) return 'is-green';
  return 'is-amber';
});

const lockStageMessage = computed(() => {
  if (!liveItem.value) return '';
  if (isLive.value) {
    return isIosPayChannel.value ? '当前账号暂未获得直播权限' : '开通星球会员即可实时进入闭门直播间';
  }
  if (isWithin7Days(liveItem.value)) {
    return isIosPayChannel.value ? '当前账号暂未解锁本场回放' : '上架 7 天内会员免费观看，或单场购买';
  }
  return isIosPayChannel.value ? '当前账号暂未解锁本场回放' : '单场解锁后永久回看完整视频与纪要';
});

// ---------------- 智能 Tab 编排 ----------------
const activeTab = ref('chat');
const availableTabs = computed(() => {
  if (isLive.value) {
    return [
      { key: 'chat', label: `互动 (${allComments.value.length})` },
      { key: 'intro', label: '简介' }
    ];
  }
  if (isUpcoming.value) {
    return [
      { key: 'intro', label: '简介' }
    ];
  }
  return [
    { key: 'minutes', label: '直播纪要' },
    { key: 'intro', label: '直播简介' }
  ];
});

const initTabForItem = (item) => {
  if (!item) return;
  isIntroSheetOpen.value = false;
  if (item.status === 'live') {
    activeTab.value = 'chat';
    isPlaying.value = false;
    controlsVisible.value = true;
  } else if (item.status === 'upcoming') {
    activeTab.value = 'intro';
    isPlaying.value = false;
  } else {
    activeTab.value = 'minutes';
    isPlaying.value = false;
  }
  replayCurrentSec.value = 0;
  stopReplayTimer();
};

// ---------------- 播放与播控 ----------------
const isPlaying = ref(false);
const isFullscreen = ref(false);
const controlsVisible = ref(true);
const danmuEnabled = ref(true);
const videoQuality = ref('超清');
const replaySpeed = ref(1.0);
const speedOptions = [0.75, 1.0, 1.25, 1.5, 2.0];
const isSpeedSheetOpen = ref(false);
const isUnlockSheetOpen = ref(false);
const isIntroSheetOpen = ref(false);

const replayCurrentSec = ref(0);
let replayTimer = null;

const parseZhDurationSec = (str = '1小时38分钟') => {
  const s = String(str);
  const h = (s.match(/(\d+)\s*小时/) || [])[1];
  const m = (s.match(/(\d+)\s*分/) || [])[1];
  const total = (Number(h || 0) * 3600) + (Number(m || 0) * 60);
  return total > 0 ? total : 5400;
};

const replayTotalSec = computed(() => parseZhDurationSec(liveItem.value ? liveItem.value.recordDuration : '1小时38分钟'));

const formatHMS = (sec) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${m}:${r}` : `${m}:${r}`;
};

const formattedReplayTime = computed(() => formatHMS(replayCurrentSec.value));

const replayProgressPct = computed(() => {
  if (!replayTotalSec.value) return 0;
  return Math.min(100, Math.round((replayCurrentSec.value / replayTotalSec.value) * 100));
});

const stopReplayTimer = () => {
  if (replayTimer) {
    clearInterval(replayTimer);
    replayTimer = null;
  }
};

const startReplayTimer = () => {
  stopReplayTimer();
  replayTimer = setInterval(() => {
    const next = replayCurrentSec.value + replaySpeed.value;
    if (next >= replayTotalSec.value) {
      replayCurrentSec.value = replayTotalSec.value;
      isPlaying.value = false;
      stopReplayTimer();
      return;
    }
    replayCurrentSec.value = next;
  }, 1000);
};

// ---------------- 预告倒计时 ----------------
const countdownRemain = ref(98452); // 1天 03:20:52 演示实时倒计时
let countdownTimer = null;

const countdown = computed(() => {
  const t = Math.max(0, countdownRemain.value);
  const days = String(Math.floor(t / 86400)).padStart(2, '0');
  const hours = String(Math.floor((t % 86400) / 3600)).padStart(2, '0');
  const mins = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
  const secs = String(t % 60).padStart(2, '0');
  return { days, hours, mins, secs };
});

const syncIdFromHash = () => {
  if (typeof window === 'undefined') return;
  const hash = window.location.hash || '';
  if (!hash.includes('/pages/column/live-detail')) return;
  const qIdx = hash.indexOf('?');
  if (qIdx < 0) return;
  const params = new URLSearchParams(hash.slice(qIdx + 1));
  const nextId = params.get('id');
  if (nextId && nextId !== liveId.value) {
    liveId.value = nextId;
    initTabForItem(liveItem.value);
  }
};

onMounted(() => {
  countdownTimer = setInterval(() => {
    if (countdownRemain.value > 0) countdownRemain.value -= 1;
  }, 1000);
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', syncIdFromHash);
  }
});

onBeforeUnmount(() => {
  stopReplayTimer();
  if (countdownTimer) clearInterval(countdownTimer);
  if (likeBumpTimer) clearTimeout(likeBumpTimer);
  if (likeComboTimer) clearTimeout(likeComboTimer);
  if (typeof window !== 'undefined') {
    window.removeEventListener('hashchange', syncIdFromHash);
  }
});

onLoad((options) => {
  if (options && options.id) {
    liveId.value = decodeURIComponent(options.id);
  }
  initTabForItem(liveItem.value);
});

// ---------------- 互动聊天与弹幕 ----------------
const chatDraft = ref('');
const fallbackAvatars = ['/static/avatar_rich.png', '/static/avatar_qingxi.jpg', '/static/ziran.jpg'];

const allComments = computed(() => {
  const base = ((liveItem.value && liveItem.value.liveComments) || []).map((c, idx) => ({
    ...c,
    avatar: c.avatar || fallbackAvatars[idx % fallbackAvatars.length]
  }));
  const custom = ((liveItem.value && learningState.customLiveCommentsMap[liveItem.value.id]) || []).map((c) => ({
    ...c,
    isSelf: c.isSelf !== false,
    avatar: c.avatar || '/static/avatar_user_hd.jpg'
  }));
  return [...base, ...custom];
});

const recentDanmuList = computed(() => {
  return allComments.value.slice(-2);
});

const submitChatMessage = () => {
  const text = chatDraft.value.trim();
  if (!text || !liveItem.value) return;
  learningActions.addLiveComment(liveItem.value.id, text, false);
  chatDraft.value = '';
};

// ---------------- 直播简介 & 直播纪要富文本 ----------------
const introRichHtml = computed(() => {
  const raw = (liveItem.value && liveItem.value.summary ? String(liveItem.value.summary) : '').trim();
  if (raw && raw !== '——') return renderMinutes(raw);
  if (isLive.value) return renderMinutes(defaultLiveDetailMarkdown);
  return '';
});

const finishedMinutesMarkdown = computed(() => {
  const md = (liveItem.value && liveItem.value.minutesMarkdown) || '';
  return String(md).trim();
});

// ---------------- 控制事件 ----------------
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

const toggleControls = () => {
  if (!canWatch.value || isUpcoming.value) return;
  controlsVisible.value = !controlsVisible.value;
};

const togglePlay = () => {
  if (!canWatch.value) return;
  isPlaying.value = !isPlaying.value;
  controlsVisible.value = !isPlaying.value;
  if (isFinished.value) {
    if (isPlaying.value) startReplayTimer();
    else stopReplayTimer();
  }
};

const seekReplayBy = (delta) => {
  if (!canWatch.value || !isFinished.value) return;
  replayCurrentSec.value = Math.max(0, Math.min(replayTotalSec.value, replayCurrentSec.value + delta));
};

const onReplaySeekTap = (e) => {
  if (!canWatch.value || !isFinished.value) return;
  if (e && e.detail && typeof e.detail.x === 'number') {
    const query = uni.createSelectorQuery();
    query.select('.ctrl-rail').boundingClientRect((rect) => {
      if (rect && rect.width > 0) {
        const r = Math.max(0, Math.min(1, (e.detail.x - rect.left) / rect.width));
        replayCurrentSec.value = Math.round(r * replayTotalSec.value);
      }
    }).exec();
  }
};

const cycleQuality = () => {
  const list = ['超清', '高清', '流畅'];
  const idx = list.indexOf(videoQuality.value);
  videoQuality.value = list[(idx + 1) % list.length];
  uni.showToast({ title: `清晰度已切至${videoQuality.value}`, icon: 'none' });
};

const setReplaySpeed = (sp) => {
  replaySpeed.value = sp;
  isSpeedSheetOpen.value = false;
  uni.showToast({ title: `已切换 ${sp}x 倍速`, icon: 'none' });
};

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
  controlsVisible.value = true;
};

const likeParticles = ref([]);
const likeRipples = ref([]);
const isLikeBumping = ref(false);
const likeCombo = ref(0);
const likeComboKey = ref(0);
let likeBumpTimer = null;
let likeComboTimer = null;
let particleSeq = 0;

const PRAISE_COLORS = ['#10b981', '#059669', '#f59e0b', '#f43f5e', '#0ea5e9'];

const spawnLikeEffects = () => {
  const rippleId = ++particleSeq;
  likeRipples.value.push(rippleId);
  if (likeRipples.value.length > 4) likeRipples.value.shift();
  setTimeout(() => {
    const idx = likeRipples.value.indexOf(rippleId);
    if (idx > -1) likeRipples.value.splice(idx, 1);
  }, 520);

  const mainKind = particleSeq % 2 === 0 ? 'thumb' : 'heart';
  const colorA = PRAISE_COLORS[particleSeq % PRAISE_COLORS.length];
  const colorB = PRAISE_COLORS[(particleSeq + 2) % PRAISE_COLORS.length];

  const batch = [
    {
      id: ++particleSeq,
      kind: mainKind,
      color: colorA,
      x1: Math.round((Math.random() - 0.5) * 28),
      x2: Math.round((Math.random() - 0.65) * 44),
      rot: Math.round((Math.random() - 0.5) * 28),
      scale: (0.92 + Math.random() * 0.24).toFixed(2),
      dur: 1150 + Math.round(Math.random() * 260)
    },
    {
      id: ++particleSeq,
      kind: 'orb',
      color: colorB,
      x1: Math.round((Math.random() - 0.5) * 34),
      x2: Math.round((Math.random() - 0.55) * 50),
      rot: 0,
      scale: (0.75 + Math.random() * 0.35).toFixed(2),
      dur: 980 + Math.round(Math.random() * 240)
    }
  ];

  likeParticles.value.push(...batch);
  if (likeParticles.value.length > 24) {
    likeParticles.value.splice(0, likeParticles.value.length - 24);
  }

  batch.forEach((p) => {
    setTimeout(() => {
      const idx = likeParticles.value.findIndex(item => item.id === p.id);
      if (idx > -1) likeParticles.value.splice(idx, 1);
    }, p.dur + 80);
  });
};

const handleLiveBurstLike = () => {
  if (!liveItem.value) return;
  learningActions.burstLiveLike(liveItem.value.id);

  // 按钮弹性反馈
  isLikeBumping.value = false;
  setTimeout(() => {
    isLikeBumping.value = true;
  }, 10);
  if (likeBumpTimer) clearTimeout(likeBumpTimer);
  likeBumpTimer = setTimeout(() => {
    isLikeBumping.value = false;
  }, 300);

  // 连击计数
  likeCombo.value += 1;
  likeComboKey.value += 1;
  if (likeComboTimer) clearTimeout(likeComboTimer);
  likeComboTimer = setTimeout(() => {
    likeCombo.value = 0;
  }, 1100);

  spawnLikeEffects();
};

const handleShareLive = () => {
  uni.showToast({ title: '直播链接已复制', icon: 'none' });
};

const openVipModal = () => {
  if (isIosPayChannel.value) return;
  appState.isVipModalVisible = true;
};

const openUnlockSheet = () => {
  if (isIosPayChannel.value) {
    uni.showToast({ title: '当前账号暂未解锁', icon: 'none' });
    return;
  }
  isUnlockSheetOpen.value = true;
};

const confirmUnlockReplay = () => {
  learningActions.purchaseReplay(liveItem.value);
  isUnlockSheetOpen.value = false;
  isPlaying.value = true;
  startReplayTimer();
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

.live-detail-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;

  svg {
    pointer-events: none;
  }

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

/* ==================== 1. 顶部固定 16:9 舞台 ==================== */
.stage-shell {
  flex-shrink: 0;
  width: 100%;
  background: #07152b;

  &.is-fullscreen {
    flex: 1;
    display: flex;
    align-items: center;
  }
}

.stage-viewport {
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

.stage-poster-img {
  width: 100%;
  height: 100%;
  opacity: 0.72;
  transition: transform 0.6s ease, opacity 0.3s ease;

  &.is-playing {
    opacity: 0.88;
    transform: scale(1.02);
  }
}

.stage-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(7, 21, 43, 0.72) 0%,
    rgba(7, 21, 43, 0.22) 40%,
    rgba(7, 21, 43, 0.28) 65%,
    rgba(7, 21, 43, 0.88) 100%
  );

  &.is-upcoming {
    background: linear-gradient(180deg, rgba(7, 21, 43, 0.56) 0%, rgba(7, 21, 43, 0.78) 100%);
  }
}

.stage-top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 8;
  height: 48px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.stage-circle-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(7, 21, 43, 0.46);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &:active {
    transform: scale(0.92);
  }
}

.stage-live-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.44);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  margin-right: auto;
}

.stage-live-txt {
  font-size: 11px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1;
}

.stage-top-title {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stage-top-spacer {
  flex: 1;
}

.stage-top-right {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}

/* 直播弹幕层 */
.danmu-layer {
  position: absolute;
  left: 12px;
  right: 12px;
  top: 48px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 5px;
  pointer-events: none;
}

.danmu-pill {
  align-self: flex-start;
  max-width: 84%;
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.44);
  backdrop-filter: blur(4px);
  overflow: hidden;

  &.lane-1 {
    margin-left: 20px;
  }
}

.danmu-author {
  font-size: 11px;
  font-weight: 600;
  color: #6ee7b7;
  flex-shrink: 0;
  white-space: nowrap;
}

.danmu-text {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 中心控制与播控条 */
.stage-center-controls {
  position: absolute;
  inset: 0;
  z-index: 5;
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

.stage-play-btn {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(16, 185, 129, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.45);

  &:active {
    transform: scale(0.92);
  }
}

.seek-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px;
}

.seek-btn-txt {
  font-size: 9.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
}

.stage-bottom-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 7;
  height: 38px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(180deg, transparent 0%, rgba(7, 21, 43, 0.84) 100%);
}

.ctrl-hit {
  min-width: 28px;
  height: 28px;
  padding: 0 4px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: opacity 0.15s ease, transform 0.12s ease;

  &:active {
    opacity: 0.72;
    transform: scale(0.92);
  }

  svg {
    pointer-events: none;
  }
}

.stage-bottom-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.danmu-icon-btn {
  opacity: 0.96;
}

.ctrl-chip {
  height: 28px;
  padding: 0 6px;
  border-radius: 6px;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: opacity 0.15s ease, transform 0.12s ease;

  &:active {
    opacity: 0.72;
    transform: scale(0.92);
  }
}

.ctrl-chip-txt {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.92);
  line-height: 1;
}

.ctrl-timecode {
  font-size: 10.5px;
  font-weight: 600;
  color: #ffffff;
  flex-shrink: 0;

  &.is-dim {
    color: rgba(255, 255, 255, 0.72);
  }
}

.ctrl-rail-touch {
  flex: 1;
  height: 26px;
  display: flex;
  align-items: center;
}

.ctrl-rail {
  position: relative;
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.26);
  border-radius: 99px;
}

.ctrl-rail-fill {
  height: 100%;
  background: #10b981;
  border-radius: 99px;
}

.ctrl-rail-thumb {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ffffff;
  transform: translate(-50%, -50%);
}

/* 预告倒计时舞台 */
.upcoming-center-stage {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding-top: 20px;
}

.upcoming-kicker {
  font-size: 11.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.76);
  letter-spacing: 0.6px;
}

.countdown-row {
  display: flex;
  align-items: center;
  gap: 5px;
}

.cd-box {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  padding: 5px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.14);
  border: 0.5px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(8px);
}

.cd-num {
  font-size: 17px;
  font-weight: 800;
  color: #ffffff;
}

.cd-unit {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.75);
}

.cd-sep {
  font-size: 14px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.55);
}

.upcoming-time-sub {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.84);
}

/* 锁态 */
.stage-lock-overlay {
  position: absolute;
  inset: 0;
  z-index: 6;
  background: rgba(7, 21, 43, 0.58);
  backdrop-filter: blur(4px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
}

.lock-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  border: 0.5px solid rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
}

.lock-msg {
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  text-align: center;
}

.lock-cta-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lock-btn-emerald {
  padding: 7px 16px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.lock-btn-ghost {
  padding: 7px 14px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.16);
  border: 0.5px solid rgba(255, 255, 255, 0.28);
}

.lock-btn-txt {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
}

/* ==================== 2. 讲师与标题头信息 ==================== */
.live-meta-header {
  flex-shrink: 0;
  background: #ffffff;
  padding: 12px 16px 14px 16px;
}

.section-bg-gap {
  height: 8px;
  background: #f5f6f8;
  flex-shrink: 0;
}

.meta-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.host-row {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  flex: 1;
}

.host-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  flex-shrink: 0;
}

.host-texts {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.host-name {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.host-title {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.like-stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 99px;
  background: #f4f6f5;
  flex-shrink: 0;
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.18s ease;

  &.is-liked {
    background: #ecfdf5;
    .like-stat-num { color: #059669; }
  }

  &.is-bumping {
    transform: scale(1.08);
  }
}

.like-stat-num {
  font-size: 12px;
  font-weight: 700;
  color: #334155;
}

.replay-access-tag {
  padding: 4px 9px;
  border-radius: 99px;
  flex-shrink: 0;

  &.is-green {
    background: #ecfdf5;
    .replay-access-txt { color: #059669; }
  }
  &.is-amber {
    background: #fffbeb;
    .replay-access-txt { color: #b45309; }
  }
}

.replay-access-txt {
  font-size: 11px;
  font-weight: 700;
}

.upcoming-tag-chip {
  padding: 4px 9px;
  border-radius: 99px;
  background: #f4f6f5;
  flex-shrink: 0;
}

.upcoming-tag-txt {
  font-size: 11px;
  font-weight: 600;
  color: #475569;
}

.live-headline {
  font-size: 16.5px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.38;
  letter-spacing: -0.2px;
  display: block;
}

.replay-sub-meta {
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: #64748b;
}

.dot-sep {
  color: #cbd5e1;
}

/* ==================== 3. 吸顶 Tabs（滚动到视频区下方吸顶） ==================== */
.live-tabs-bar {
  position: sticky;
  top: 0;
  z-index: 15;
  background: #ffffff;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.06);
  padding: 0 16px;
  height: 42px;
  display: flex;
  align-items: center;
  gap: 26px;
}

.live-tab-item {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;

  .live-tab-indicator {
    position: absolute;
    left: 50%;
    bottom: 0;
    width: 18px;
    height: 2.5px;
    border-radius: 99px;
    background: transparent;
    transform: translateX(-50%) scaleX(0.4);
    transition: all 0.2s ease;
  }

  &.is-active {
    .live-tab-txt {
      color: #0f172a;
      font-weight: 700;
    }

    .live-tab-indicator {
      background: #10b981;
      transform: translateX(-50%) scaleX(1);
    }
  }
}

.live-tab-txt {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
}

/* ==================== 4. 独立滚动区 ==================== */
.live-scroll-area {
  flex: 1;
  min-height: 0;
  background: #ffffff;
}

/* 直播互动聊天流（小鹅通即时对话气泡流风格） */
.chat-panel {
  padding: 14px 16px 18px;
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

.chat-filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-filter-pill {
  padding: 5px 12px;
  border-radius: 99px;
  background: #ffffff;
  border: 0.5px solid rgba(15, 23, 42, 0.08);

  &.is-active {
    background: #0f172a;
    border-color: #0f172a;
    .chat-filter-txt { color: #ffffff; font-weight: 600; }
  }
}

.chat-filter-txt {
  font-size: 12px;
  color: #475569;
}

.pinned-column-banner {
  padding: 10px 12px;
  border-radius: 12px;
  background: #ecfdf5;
  border: 0.5px solid rgba(16, 185, 129, 0.25);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.pinned-col-left {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.pinned-col-tag {
  font-size: 10.5px;
  font-weight: 700;
  color: #059669;
  background: #ffffff;
  padding: 2px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}

.pinned-col-title {
  font-size: 13px;
  font-weight: 700;
  color: #065f46;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pinned-col-go {
  font-size: 12px;
  font-weight: 700;
  color: #059669;
  flex-shrink: 0;
}

.chat-stream-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.system-notice-pill {
  align-self: center;
  padding: 4px 12px;
  border-radius: 99px;
  background: #f4f5f7;
  margin-bottom: 2px;
}

.system-notice-txt {
  font-size: 11px;
  color: #8c95a3;
}

.chat-msg-row {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 0;
  background: transparent;

  &.is-self {
    flex-direction: row-reverse;
  }
}

.chat-msg-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 2px;
  background: #e2e8f0;
}

.chat-msg-content-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;

  .is-self & {
    align-items: flex-end;
  }
}

.chat-msg-head {
  display: flex;
  align-items: center;
  gap: 5px;

  .is-self & {
    flex-direction: row-reverse;
  }
}

.msg-role-badge {
  font-size: 10px;
  font-weight: 700;
  color: #ffffff;
  background: #10b981;
  padding: 1px 5px;
  border-radius: 4px;
  line-height: 1.3;
}

.msg-author {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.msg-bubble {
  max-width: 84%;
  padding: 8px 12px;
  border-radius: 2px 12px 12px 12px;
  background: #f4f5f7;

  .is-host & {
    background: #ecfdf5;
  }

  .is-self & {
    border-radius: 12px 2px 12px 12px;
    background: #10b981;
  }
}

.msg-body {
  font-size: 13.5px;
  color: #1e293b;
  line-height: 1.52;

  .is-host & {
    color: #064e3b;
  }

  .is-self & {
    color: #ffffff;
  }
}

.chat-empty-hint {
  padding: 32px 0;
  text-align: center;
}

.empty-txt {
  font-size: 12.5px;
  color: #94a3b8;
}

.intro-panel {
  padding: 16px 16px 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: #ffffff;
}

.minutes-panel {
  padding: 16px 16px 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: #ffffff;
}

.intro-section-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
}

.minutes-empty-card {
  padding: 28px 0;
  text-align: center;
}

.minutes-empty-txt {
  font-size: 12.5px;
  color: #94a3b8;
}

.minutes-summary-quote {
  margin: 0 0 16px 0;
  padding: 10px 12px;
  background: #f8fafc;
  border-left: 3px solid #0f172a;
  font-size: 13.5px;
  color: #334155;
  line-height: 1.68;
}

.minutes-doc-body {
  font-size: 13.5px;
  color: #1e293b;
  line-height: 1.75;

  :deep(p) {
    margin: 0 0 10px;
    color: #334155;
  }

  :deep(ol),
  :deep(ul) {
    margin: 0 0 12px;
    padding-left: 18px;
  }

  :deep(li) {
    margin-bottom: 8px;
    color: #334155;
  }

  :deep(strong) {
    color: #0f172a;
    font-weight: 600;
  }

  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    margin: 8px 0;
    display: block;
  }

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4) {
    font-size: 14.5px;
    font-weight: 700;
    color: #0f172a;
    margin: 16px 0 8px;
  }

  :deep(h3:first-child) {
    margin-top: 2px;
  }

  :deep(blockquote) {
    margin: 12px 0 0;
    padding: 9px 12px;
    border-left: 3px solid #10b981;
    background: #f0fdf4;
    color: #065f46;
    font-size: 13px;
    line-height: 1.65;
    border-radius: 0 6px 6px 0;
  }

  :deep(code) {
    background: #f1f5f9;
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 12.5px;
  }

  :deep(a) {
    color: rgb(2, 132, 199);
  }

  :deep(.md-table-wrap) {
    width: 100%;
    overflow-x: auto;
    margin: 10px 0 12px;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    min-width: 300px;
  }

  :deep(th),
  :deep(td) {
    border: 1px solid #e2e8f0;
    padding: 7px 9px;
    font-size: 12px;
    line-height: 1.5;
    text-align: left;
  }

  :deep(th) {
    background: #f8fafc;
    font-weight: 600;
    color: #0f172a;
    white-space: nowrap;
  }
}

.scroll-end-space {
  height: 18px;
}

/* ==================== 5. 底部常驻拇指栏 ==================== */
.live-bottom-bar {
  position: relative;
  z-index: 20;
  overflow: visible;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(18px);
  border-top: 0.5px solid rgba(15, 23, 42, 0.08);
  padding: 9px 14px calc(env(safe-area-inset-bottom) + 9px) 14px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ask-mode-btn {
  height: 36px;
  padding: 0 11px;
  border-radius: 99px;
  background: #f4f6f5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.is-on {
    background: #fef3c7;
    .ask-mode-txt { color: #b45309; font-weight: 700; }
  }
}

.ask-mode-txt {
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
}

.chat-input-pill {
  flex: 1;
  height: 36px;
  border-radius: 99px;
  background: #f4f6f5;
  padding: 0 14px;
  display: flex;
  align-items: center;
}

.chat-input-field {
  flex: 1;
  font-size: 13.5px;
  color: #0f172a;
}

.chat-send-pill {
  height: 36px;
  padding: 0 15px;
  border-radius: 99px;
  background: #10b981;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chat-send-txt {
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;
}

.like-btn-anchor {
  position: relative;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.like-particles-stage {
  position: absolute;
  right: -12px;
  bottom: 34px;
  width: 72px;
  height: 200px;
  pointer-events: none;
  overflow: visible;
  z-index: 40;
}

.like-particle {
  position: absolute;
  left: 50%;
  bottom: 0;
  margin-left: -9px;
  display: flex;
  align-items: center;
  justify-content: center;
  will-change: transform, opacity;
  animation: praiseFloatUp var(--dur, 1200ms) cubic-bezier(0.22, 0.88, 0.35, 1) forwards;
}

.like-orb-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  opacity: 0.85;
}

@keyframes praiseFloatUp {
  0% {
    opacity: 0;
    transform: translate3d(0, 4px, 0) scale(0.35) rotate(0deg);
  }
  16% {
    opacity: 1;
    transform: translate3d(calc(var(--x1) * 0.45), -26px, 0) scale(calc(var(--sc) * 1.12)) rotate(calc(var(--rot) * 0.4));
  }
  55% {
    opacity: 0.92;
    transform: translate3d(var(--x1), -106px, 0) scale(var(--sc)) rotate(var(--rot));
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--x2), -188px, 0) scale(calc(var(--sc) * 0.72)) rotate(calc(var(--rot) * 1.35));
  }
}

.like-ripple-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(16, 185, 129, 0.65);
  pointer-events: none;
  animation: likeRippleOut 480ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes likeRippleOut {
  0% {
    opacity: 0.75;
    transform: scale(0.92);
  }
  100% {
    opacity: 0;
    transform: scale(1.92);
  }
}

.like-combo-badge {
  position: absolute;
  right: 0;
  bottom: 44px;
  padding: 2px 7px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 3px 10px rgba(16, 185, 129, 0.35);
  pointer-events: none;
  z-index: 45;
  animation: comboPop 260ms cubic-bezier(0.22, 1.4, 0.36, 1) forwards;
}

.like-combo-txt {
  font-size: 11px;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.1;
}

@keyframes comboPop {
  0% {
    opacity: 0.6;
    transform: translateY(4px) scale(0.76);
  }
  65% {
    opacity: 1;
    transform: translateY(-2px) scale(1.12);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.chat-like-circle {
  position: relative;
  z-index: 2;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f4f6f5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 0.16s ease, transform 0.12s ease;

  &.is-liked {
    background: #ecfdf5;
  }

  &.is-bumping {
    animation: likeBtnPop 280ms cubic-bezier(0.22, 1.35, 0.36, 1);
  }

  &:active {
    transform: scale(0.86);
  }
}

@keyframes likeBtnPop {
  0% { transform: scale(1); }
  32% { transform: scale(0.84); }
  70% { transform: scale(1.18); }
  100% { transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .like-particles-stage,
  .like-ripple-ring {
    display: none;
  }
}

.bar-share-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 44px;
  flex-shrink: 0;
}

.bar-share-txt {
  font-size: 10.5px;
  color: #64748b;
  font-weight: 500;
}

.bar-main-cta {
  flex: 1;
  height: 42px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 4px 14px -3px rgba(16, 185, 129, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-reserved {
    background: #ecfdf5;
    border: 0.5px solid rgba(16, 185, 129, 0.35);
    box-shadow: none;
    .bar-main-cta-txt { color: #059669; }
  }

  &.is-dark {
    background: #0f172a;
    box-shadow: 0 4px 14px -3px rgba(15, 23, 42, 0.35);
  }

  &.is-disabled {
    background: #f1f5f9;
    box-shadow: none;
  }

  &:active {
    transform: scale(0.98);
  }
}

.bar-main-cta-txt {
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;

  &.is-disabled-txt {
    color: #64748b;
  }
}

/* ==================== 6. 底部弹窗（倍速/解锁） ==================== */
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

.speed-grid {
  display: flex;
  gap: 8px;
}

.speed-opt {
  flex: 1;
  height: 40px;
  border-radius: 10px;
  background: #f4f6f5;
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-active {
    background: #0f172a;
    .speed-opt-txt { color: #ffffff; font-weight: 700; }
  }
}

.speed-opt-txt {
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
}

.unlock-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.unlock-thumb {
  width: 72px;
  height: 48px;
  border-radius: 8px;
  flex-shrink: 0;
}

.unlock-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.unlock-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.unlock-sub {
  font-size: 11.5px;
  color: #64748b;
}

.unlock-price-box {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 12px 14px;
  background: #f5f7f6;
  border-radius: 12px;
}

.unlock-price-label {
  font-size: 13.5px;
  color: #475569;
}

.unlock-price-right {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.unlock-old {
  font-size: 12px;
  color: #94a3b8;
  text-decoration: line-through;
}

.unlock-val {
  font-size: 20px;
  font-weight: 800;
  color: #b45309;
}

.unlock-confirm-btn {
  height: 46px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.unlock-confirm-txt {
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
}

/* ==================== 7. 竖屏沉浸式直播模式 ==================== */
.live-detail-page.is-portrait-live {
  background: #07152b;
}

.portrait-live-stage {
  position: relative;
  width: 100%;
  height: 100vh;
  background: #07152b;
  overflow: hidden;
}

.portrait-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.78;
  transition: opacity 0.35s ease, transform 0.6s ease;

  &.is-playing {
    opacity: 0.94;
    transform: scale(1.015);
  }
}

.portrait-top-scrim {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 140px;
  background: linear-gradient(180deg, rgba(7, 21, 43, 0.78) 0%, rgba(7, 21, 43, 0.28) 65%, transparent 100%);
  pointer-events: none;
  z-index: 2;
}

.portrait-bottom-scrim {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 310px;
  background: linear-gradient(0deg, rgba(7, 21, 43, 0.9) 0%, rgba(7, 21, 43, 0.45) 55%, transparent 100%);
  pointer-events: none;
  z-index: 2;
}

.portrait-top-bar {
  position: absolute;
  top: calc(env(safe-area-inset-top) + 10px);
  left: 12px;
  right: 12px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
}

.portrait-host-pill {
  flex: 1;
  min-width: 0;
  max-width: 196px;
  height: 36px;
  padding: 3px 10px 3px 4px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.48);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  gap: 7px;
}

.portrait-host-av {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
}

.portrait-host-texts {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.portrait-host-name {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.portrait-host-sub {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.portrait-eye-badge {
  margin-left: auto;
  margin-right: 0;
}

.portrait-topic-bar {
  position: absolute;
  top: calc(env(safe-area-inset-top) + 54px);
  left: 14px;
  right: 14px;
  z-index: 8;
  pointer-events: none;
}

.portrait-topic-txt {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.92);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.55);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.portrait-chat-dock {
  position: absolute;
  left: 12px;
  bottom: calc(env(safe-area-inset-bottom) + 64px);
  width: 75%;
  max-width: 300px;
  z-index: 8;
}

.portrait-chat-scroll {
  max-height: 256px;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 12%, #000 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 12%, #000 100%);
}

.portrait-chat-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  padding-top: 12px;
}

.portrait-notice-pill {
  padding: 4px 9px;
  border-radius: 10px;
  background: rgba(7, 21, 43, 0.42);
  backdrop-filter: blur(8px);
}

.portrait-notice-txt {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.76);
  line-height: 1.38;
}

.portrait-chat-item {
  padding: 5px 9px;
  border-radius: 11px;
  background: rgba(7, 21, 43, 0.45);
  backdrop-filter: blur(8px);
  font-size: 12px;
  line-height: 1.44;

  &.is-host {
    background: rgba(6, 78, 59, 0.52);
    border: 0.5px solid rgba(52, 211, 153, 0.28);
  }
}

.p-role-tag {
  display: inline-block;
  font-size: 9.5px;
  font-weight: 700;
  color: #ffffff;
  background: #10b981;
  padding: 1px 5px;
  border-radius: 4px;
  margin-right: 5px;
  vertical-align: 1px;
}

.p-chat-author {
  font-weight: 600;
  color: #93c5fd;

  .is-host & {
    color: #6ee7b7;
  }
}

.p-chat-text {
  color: rgba(255, 255, 255, 0.95);
}

.portrait-bottom-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 12;
  padding: 8px 12px calc(env(safe-area-inset-bottom) + 10px) 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.portrait-input-pill {
  flex: 1;
  min-width: 0;
  height: 36px;
  padding: 0 10px 0 13px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.16);
  border: 0.5px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  gap: 6px;
}

.portrait-input-field {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: #ffffff;
}

.portrait-send-btn {
  padding: 4px 10px;
  border-radius: 99px;
  background: #10b981;
  flex-shrink: 0;
}

.portrait-send-txt {
  font-size: 11.5px;
  font-weight: 700;
  color: #ffffff;
}

.portrait-actions-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.portrait-glass-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(7, 21, 43, 0.48);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
}

.portrait-quality-chip {
  height: 32px;
  padding: 0 8px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.48);
  border: 0.5px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  display: inline-flex;
  align-items: center;
}

.portrait-like-pill {
  height: 32px;
  padding: 0 10px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.52);
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);

  &.is-bumping {
    transform: scale(1.12);
  }
}

.portrait-like-num {
  font-size: 11.5px;
  font-weight: 700;
  color: #ffffff;
}

.action-sheet.is-intro-sheet {
  max-height: 76vh;
  background: #ffffff;
}

.intro-sheet-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.intro-sheet-title {
  flex: 1;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.4;
}

.intro-sheet-close {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.intro-sheet-scroll {
  max-height: 56vh;
}

/* ==================== 一期 16:9 横屏 PPT + 露脸画中画、公告、嘉宾与小助理 ==================== */
.mobile-ppt-stage {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
  padding: 40px 14px 38px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.m-ppt-slide {
  max-width: 72%;
}

.m-ppt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.m-ppt-kicker {
  font-size: 9px;
  font-weight: 700;
  color: #64748b;
}

.m-ppt-page {
  font-size: 9px;
  font-weight: 700;
  color: #1d4ed8;
  background: #dbeafe;
  padding: 1px 5px;
  border-radius: 3px;
}

.m-ppt-title {
  display: block;
  font-size: 12px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.3;
  margin-bottom: 8px;
}

.m-ppt-grid {
  display: flex;
  gap: 6px;
}

.m-ppt-box {
  flex: 1;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.m-ppt-k { font-size: 8.5px; color: #64748b; }
.m-ppt-v { font-size: 11px; font-weight: 800; color: #059669; }

.m-pip-box {
  position: absolute;
  right: 10px;
  bottom: 38px;
  background: linear-gradient(145deg, #1e293b 0%, #0f172a 100%);
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 8px;
  padding: 7px 8px 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.35);
}

.m-pip-avatars {
  display: flex;
  align-items: center;
  gap: 5px;
}

.m-pip-av {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.45);
}

.m-pip-av.is-guest {
  background: #059669;
  display: flex;
  align-items: center;
  justify-content: center;
}

.m-pip-av-txt {
  font-size: 10px;
  font-weight: 700;
  color: #ffffff;
}

.m-pip-cap {
  font-size: 8.5px;
  color: #cbd5e1;
}

.msg-role-badge.is-assistant {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}
</style>
