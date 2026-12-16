<template>
  <div class="live-page-root" ref="pageRootRef">
    <!-- ==================== 视图 A：回放详情内页 ==================== -->
    <div v-if="activeReplay" class="replay-detail-view animate-fade-in">
      <header class="detail-nav-bar">
        <button class="btn-back-list" @click="closeReplayDetail">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>返回</span>
        </button>
      </header>

      <div class="detail-main-grid">
        <div class="detail-primary-col">
          <!-- 16:9 播放器或付费墙容器 -->
          <div ref="videoStageRef" class="video-stage-box">
            <div v-if="canWatchReplay(activeReplay)" class="player-canvas">
              <img
                :src="activeReplay.cover"
                :alt="activeReplay.title"
                class="player-backdrop-img"
                :class="{ 'is-playing': isVideoPlaying }"
              />

              <div class="player-center-stage" @click="toggleVideoPlay">
                <button class="btn-circle-play" :title="isVideoPlaying ? '暂停' : '播放'">
                  <svg v-if="!isVideoPlaying" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4"></polygon>
                  </svg>
                  <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                    <rect x="14" y="4" width="4" height="16" rx="1"></rect>
                  </svg>
                </button>
              </div>

              <div class="player-control-bar">
                <button class="ctrl-icon-btn" @click="toggleVideoPlay">
                  <svg v-if="!isVideoPlaying" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                </button>
                <span class="ctrl-timecode num-tabular">
                  {{ simulatedTime }} / {{ activeReplay.recordDuration || '01:38:00' }}
                </span>
                <div class="ctrl-timeline" @click="seekProgress($event)">
                  <div class="ctrl-timeline-fill" :style="{ width: videoProgress + '%' }"></div>
                </div>
                <div class="ctrl-speed-wrap">
                  <button class="speed-toggle-btn" @click="isSpeedMenuOpen = !isSpeedMenuOpen">
                    {{ playbackSpeed === 1 ? '倍速' : playbackSpeed + 'x' }}
                  </button>
                  <div v-if="isSpeedMenuOpen" class="speed-menu-pop">
                    <button
                      v-for="sp in [1.0, 1.25, 1.5, 2.0]"
                      :key="sp"
                      :class="['speed-menu-item', { active: playbackSpeed === sp }]"
                      @click="playbackSpeed = sp; isSpeedMenuOpen = false"
                    >
                      {{ sp }}x
                    </button>
                  </div>
                </div>
                <button class="ctrl-icon-btn" title="全屏观看" @click="toggleFullscreen">
                  <svg v-if="!isFullscreenActive" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M8 3H5a2 2 0 0 0-2 2v3"></path>
                    <path d="M21 8V5a2 2 0 0 0-2-2h-3"></path>
                    <path d="M3 16v3a2 2 0 0 0 2 2h3"></path>
                    <path d="M16 21h3a2 2 0 0 0 2-2v-3"></path>
                  </svg>
                  <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="4 14 10 14 10 20"></polyline>
                    <polyline points="20 10 14 10 14 4"></polyline>
                    <line x1="14" y1="10" x2="21" y2="3"></line>
                    <line x1="3" y1="21" x2="10" y2="14"></line>
                  </svg>
                </button>
              </div>
            </div>

            <!-- 未解锁：克制的居中付费引导 -->
            <div v-else class="locked-stage-canvas">
              <img :src="activeReplay.cover" :alt="activeReplay.title" class="locked-backdrop-img" />
              <div class="locked-editorial-box">
                <div class="locked-icon-circle">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                </div>
                <h4 class="locked-title">
                  {{
                    isWithin7Days(activeReplay)
                      ? '本场回放处于上架 7 天内，VIP 会员免费观看'
                      : '本场回放上架已超 7 天，需单独购买解锁'
                  }}
                </h4>
                <p class="locked-desc">
                  {{
                    isWithin7Days(activeReplay)
                      ? '开通星球会员即可免费畅享每周实时直播与 7 天内新上架回放，或按单场价格直接购买。'
                      : '直播回放上架 7 天内会员免费，超过 7 天后支持单场购买，解锁后可永久回看视频。'
                  }}
                </p>
                <div class="locked-btn-group">
                  <button
                    v-if="isWithin7Days(activeReplay) && !hasMemberPrivilege"
                    class="btn-solid-green"
                    @click="actions.requireVip('开通会员即可免费观看 7 天内上架的直播回放')"
                  >
                    开通会员免费看
                  </button>
                  <button
                    :class="isWithin7Days(activeReplay) && !hasMemberPrivilege ? 'btn-ghost-light' : 'btn-solid-green'"
                    @click="openPurchaseModal(activeReplay)"
                  >
                    ¥{{ activeReplay.replayPrice || 49 }} 单独购买本场
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 标题与主讲人信息 -->
          <div class="detail-article-header">
            <h1 class="detail-headline">{{ cleanTitle(activeReplay.title) }}</h1>
            <div class="detail-author-row">
              <img :src="activeReplay.creatorAvatar" :alt="activeReplay.creator" class="detail-avatar" />
              <div class="detail-author-meta">
                <div class="detail-author-name">{{ activeReplay.creator }}</div>
                <div class="detail-author-sub num-tabular">
                  <span>{{ activeReplay.creatorTitle }}</span>
                  <span class="dot-sep">·</span>
                  <span>录制于 {{ activeReplay.scheduledStartTime }}</span>
                  <span class="dot-sep">·</span>
                  <span>时长 {{ activeReplay.recordDuration || '1小时38分钟' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 直播简介 -->
          <div class="detail-minutes-section">
            <div class="minutes-section-head">
              <h3 class="minutes-section-title">直播简介</h3>
            </div>

            <div
              v-if="activeReplay.summary && activeReplay.summary !== '——'"
              class="minutes-doc-body"
              v-html="renderMinutes(activeReplay.summary)"
            ></div>
            <blockquote v-else class="minutes-summary-quote">
              暂无直播简介
            </blockquote>

            <div v-if="!canWatchReplay(activeReplay)" class="minutes-paywall-card">
              <div class="paywall-card-inner">
                <div class="paywall-card-title">解锁本场完整回放</div>
                <p class="paywall-card-sub">
                  包含 {{ activeReplay.recordDuration || '1小时38分钟' }} 高清实盘推演录播，购买后永久有效
                </p>
                <div class="paywall-card-btns">
                  <button
                    v-if="isWithin7Days(activeReplay) && !hasMemberPrivilege"
                    class="btn-primary-action"
                    @click="actions.requireVip('开通会员即可免费观看 7 天内上架的直播回放')"
                  >
                    开通会员免费看
                  </button>
                  <button class="btn-dark-action" @click="openPurchaseModal(activeReplay)">
                    <span>单独购买本场</span>
                    <span class="btn-sep">|</span>
                    <span class="num-tabular">¥{{ activeReplay.replayPrice || 49 }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧场次权益与往期回放推荐 -->
        <aside class="detail-side-col is-replay-side">
          <!-- 卡片 1：场次权益说明（进度可视化 + 精炼数据卡） -->
          <div class="replay-side-card">
            <div class="replay-side-head">
              <span class="replay-side-label">场次权益</span>
              <span v-if="activeReplay.isPurchased" class="access-pill is-unlocked">已解锁</span>
              <span v-else-if="isWithin7Days(activeReplay)" class="access-pill is-free num-tabular">
                限免剩 {{ Math.max(1, 7 - (activeReplay.daysSinceShelf || 1)) }} 天
              </span>
              <span v-else class="access-pill is-paid">单场付费</span>
            </div>

            <template v-if="activeReplay.isPurchased">
              <div class="access-hero-title is-free">已购买 · 永久有效</div>
              <p class="access-hero-desc">可不限次数观看本场高清录播视频。</p>
            </template>

            <template v-else-if="isWithin7Days(activeReplay)">
              <div class="access-hero-title is-free">
                会员 7 天内免费看
              </div>

              <!-- 7 天限免进度条 -->
              <div class="free-window-meter num-tabular">
                <div class="meter-track">
                  <div
                    class="meter-fill"
                    :style="{ width: `${Math.min(100, Math.round(((activeReplay.daysSinceShelf || 1) / 7) * 100))}%` }"
                  ></div>
                </div>
                <div class="meter-caption">
                  <span>已上架第 {{ activeReplay.daysSinceShelf || 1 }} 天</span>
                  <span>期满恢复 ¥{{ activeReplay.replayPrice || 49 }}</span>
                </div>
              </div>

              <div class="side-cta-stack">
                <button
                  v-if="!hasMemberPrivilege"
                  class="btn-side-full btn-solid-green"
                  @click="actions.requireVip('开通会员即可免费观看 7 天内上架的直播回放')"
                >
                  开通会员免费看
                </button>
                <button
                  class="btn-side-full btn-dark-solid num-tabular"
                  @click="openPurchaseModal(activeReplay)"
                >
                  立即购买解锁 · ¥{{ activeReplay.replayPrice || 49 }}
                </button>
              </div>
            </template>

            <template v-else>
              <div class="access-price-display num-tabular">
                <span class="curr">¥</span>
                <span class="val">{{ activeReplay.replayPrice || 49 }}</span>
                <span v-if="activeReplay.originPrice" class="orig">¥{{ activeReplay.originPrice }}</span>
              </div>
              <p class="access-hero-desc">
                已过 7 天会员免费期，单场解锁后永久回看。
              </p>
              <button class="btn-side-full btn-dark-solid" @click="openPurchaseModal(activeReplay)">
                立即购买解锁
              </button>
            </template>

            <div class="access-shelf-foot num-tabular">
              <span>上架时间</span>
              <span>{{ activeReplay.shelfTime || activeReplay.scheduledStartTime }}</span>
            </div>
          </div>

          <!-- 卡片 2：更多往期回放（迷你封面 + 双行标题 + 权益标记） -->
          <div class="replay-side-card">
            <div class="replay-side-head">
              <span class="replay-side-label">更多往期回放</span>
            </div>

            <div class="related-media-list">
              <div
                v-for="item in shelfReplays.filter(r => r.id !== activeReplay?.id).slice(0, 5)"
                :key="item.id"
                class="related-media-item"
                @click="selectReplayDetail(item)"
              >
                <div class="related-thumb-wrap">
                  <img :src="item.cover" :alt="cleanTitle(item.title)" class="related-thumb-img" />
                  <span v-if="item.recordDuration" class="related-duration num-tabular">
                    {{ item.recordDuration.replace('小时', ':').replace('分钟', '') }}
                  </span>
                </div>

                <div class="related-media-body">
                  <div class="related-media-title" :title="cleanTitle(item.title)">
                    {{ cleanTitle(item.title) }}
                  </div>
                  <div class="related-media-meta num-tabular">
                    <span class="meta-creator">{{ item.creator }}</span>
                    <span class="meta-date">{{ (item.actualStartTime || item.scheduledStartTime).split(' ')[0] }}</span>
                    <span
                      class="related-access-tag"
                      :class="isWithin7Days(item) ? 'is-free' : item.isPurchased ? 'is-unlocked' : 'is-price'"
                    >
                      {{ isWithin7Days(item) ? '限免' : item.isPurchased ? '已解锁' : `¥${item.replayPrice}` }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <!-- ==================== 视图 A2：直播预告详情内页 ==================== -->
    <div v-else-if="activeUpcoming" class="replay-detail-view animate-fade-in">
      <header class="detail-nav-bar">
        <button class="btn-back-list" @click="closeUpcomingDetail">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>返回</span>
        </button>
        <button class="btn-share-page" @click="shareUpcoming(activeUpcoming)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
          </svg>
          <span>分享预告</span>
        </button>
      </header>

      <div class="detail-main-grid">
        <div class="detail-primary-col">
          <!-- 16:9 预告舞台（未开播，无播放器） -->
          <div class="video-stage-box">
            <div class="upcoming-stage-canvas">
              <img :src="activeUpcoming.cover" :alt="activeUpcoming.title" class="locked-backdrop-img" />
              <div class="upcoming-stage-center">
                <span v-if="activeUpcoming.status === 'live'" class="upcoming-live-pill is-live"><span class="live-dot"></span>正在直播</span>
                <span v-else class="upcoming-live-pill">即将开播</span>
                <div class="upcoming-stage-time num-tabular">{{ activeUpcoming.scheduledStartTime }}</div>
                <div class="upcoming-stage-host">
                  <img v-if="activeUpcoming.creatorAvatar" :src="activeUpcoming.creatorAvatar" :alt="activeUpcoming.creator" />
                  <span>{{ activeUpcoming.creator }} · {{ activeUpcoming.creatorTitle }}</span>
                </div>
                <button v-if="activeUpcoming.status === 'live'" class="btn-solid-green" @click="handleJoinLive(activeUpcoming)">
                  进入直播间
                </button>
                <span v-else class="upcoming-wait-hint">开播后可进入直播间参会</span>
              </div>
            </div>
          </div>

          <!-- 标题与主讲人信息 -->
          <div class="detail-article-header">
            <h1 class="detail-headline">{{ cleanTitle(activeUpcoming.title) }}</h1>
            <div class="detail-author-row">
              <img :src="activeUpcoming.creatorAvatar" :alt="activeUpcoming.creator" class="detail-avatar" />
              <div class="detail-author-meta">
                <div class="detail-author-name">{{ activeUpcoming.creator }}</div>
                <div class="detail-author-sub num-tabular">
                  <span>{{ activeUpcoming.creatorTitle }}</span>
                  <span class="dot-sep">·</span>
                  <span>开播于 {{ activeUpcoming.scheduledStartTime }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 直播简介 -->
          <div class="detail-minutes-section">
            <div class="minutes-section-head">
              <h3 class="minutes-section-title">直播简介</h3>
            </div>
            <blockquote class="minutes-summary-quote">
              {{ activeUpcoming.summary || '本场直播的核心议题与参会价值将在开播前更新至此。' }}
            </blockquote>
          </div>
        </div>

        <!-- 右侧参会权益与更多预告 -->
        <aside class="detail-side-col">
          <div class="side-card">
            <div class="side-card-label">参会权益说明</div>

            <template v-if="hasMemberPrivilege">
              <div class="access-state-title is-free">VIP 会员 · 免费参会</div>
              <p class="access-state-desc">会员期内可免费参加全部实时直播，开播后可在直播间直接观看高清推流并参与实时互动。</p>
              <button v-if="activeUpcoming.status === 'live'" class="btn-side-full btn-solid-green" @click="handleJoinLive(activeUpcoming)">
                进入直播间
              </button>
            </template>

            <template v-else>
              <div class="access-state-title">仅限会员参会</div>
              <p class="access-state-desc">实时直播为会员专属权益，开通星球会员后即可免费参加全部直播，并回看 7 天内上架的录播。</p>
              <button class="btn-side-full btn-solid-green" @click="actions.requireVip('实时直播为会员专属权益，开通会员后即可参加')">
                开通会员参会
              </button>
            </template>

            <div class="side-meta-list num-tabular">
              <div class="side-meta-row">
                <span>开播时间</span>
                <span>{{ activeUpcoming.scheduledStartTime }}</span>
              </div>
            </div>
          </div>

          <div class="side-card">
            <div class="side-card-label">更多直播预告</div>
            <div class="related-list">
              <div
                v-for="item in timelineUpcomingItems.filter(u => u.id !== activeUpcoming?.id).slice(0, 5)"
                :key="item.id"
                class="related-item"
                @click="openUpcomingDetail(item)"
              >
                <div class="related-item-title">{{ cleanTitle(item.title) }}</div>
                <div class="related-item-meta num-tabular">
                  <span>{{ item.creator }}</span>
                  <span>·</span>
                  <span>{{ formatShortDateTime(item.scheduledStartTime) }}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <!-- ==================== 视图 A3：直播间内页（横屏 16:9 · 左播右聊） ==================== -->
    <div v-else-if="activeLiveRoom" class="replay-detail-view animate-fade-in">
      <header class="detail-nav-bar">
        <button class="btn-back-list" @click="closeLiveRoom">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>返回</span>
        </button>

        <button class="btn-share-page" @click="shareUpcoming(activeLiveRoom)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
          </svg>
          <span>分享直播</span>
        </button>
      </header>

      <div class="detail-main-grid is-live-room-grid" :class="{ 'is-theater-wide': isTheaterWide }">
        <div class="detail-primary-col">
          <!-- 16:9 横屏播放舞台（PPT 主画面 + 主播露脸画中画） -->
          <div ref="liveStageRef" class="video-stage-box live-room-stage">
            <template v-if="!isLivePlaying">
              <img
                v-if="activeLiveRoom.cover"
                :src="activeLiveRoom.cover"
                :alt="cleanTitle(activeLiveRoom.title)"
                class="live-standby-cover"
              />
              <div v-else class="live-stage-cover"></div>
              <div class="live-stage-vignette is-standby"></div>
              <div class="live-stage-hud num-tabular">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255, 255, 255, 0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <span>{{ liveRoomOnline }}</span>
              </div>
              <div class="live-standby-center" @click="isLivePlaying = true">
                <button type="button" class="btn-circle-play" title="开始观看直播">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4"></polygon>
                  </svg>
                </button>
                <div class="live-standby-title">{{ cleanTitle(activeLiveRoom.title) }}</div>
              </div>
            </template>

            <template v-else>
              <!-- 模拟 16:9 横屏 PPT 演示 + 右下角主播/嘉宾同框画中画 -->
              <div class="live-ppt-stage" @click="isLivePlaying = false">
                <div class="live-ppt-slide">
                  <div class="live-ppt-top">
                    <span>全球利率周期与四季度核心持仓框架</span>
                    <span class="live-ppt-page num-tabular">PPT · 06 / 18</span>
                  </div>
                  <div class="live-ppt-headline">美债 10Y 收益率中枢与四季度哑铃配置应对</div>
                  <div class="live-ppt-cards">
                    <div class="live-ppt-card">
                      <span class="lpc-k">宏观流动性锚点</span>
                      <strong class="lpc-v num-tabular">3.85% – 4.20%</strong>
                      <span class="lpc-d">长端利率回落期优化久期</span>
                    </div>
                    <div class="live-ppt-card">
                      <span class="lpc-k">防守底仓配比</span>
                      <strong class="lpc-v num-tabular">45%</strong>
                      <span class="lpc-d">高股息低波与稳健现金流</span>
                    </div>
                    <div class="live-ppt-card">
                      <span class="lpc-k">景气成长进攻</span>
                      <strong class="lpc-v num-tabular">35%</strong>
                      <span class="lpc-d">AI 推理算力与国产替代</span>
                    </div>
                  </div>
                </div>

                <!-- 右下角主播露脸画中画 -->
                <div class="live-pip-camera" @click.stop>
                  <div class="pip-avatars">
                    <div class="pip-person">
                      <img v-if="activeLiveRoom.creatorAvatar" :src="activeLiveRoom.creatorAvatar" class="pip-av" :alt="activeLiveRoom.creator" />
                      <span class="pip-nm">{{ activeLiveRoom.creator }}</span>
                    </div>
                  </div>
                  <span class="pip-live-cap">主讲现场</span>
                </div>
              </div>

              <div class="live-stage-hud num-tabular">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255, 255, 255, 0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <span>{{ liveRoomOnline }}</span>
              </div>
              <div v-if="danmuEnabled" class="live-danmu-layer">
                <div
                  v-for="(dm, idx) in liveDanmuMessages"
                  :key="dm.id"
                  class="live-danmu-pill"
                  :class="'lane-' + (idx % 2)"
                >
                  <span class="live-danmu-author">{{ dm.name }}：</span>
                  <span class="live-danmu-text">{{ dm.text }}</span>
                </div>
              </div>
              <div class="live-control-bar">
                <button
                  type="button"
                  class="ctrl-icon-btn"
                  title="暂停"
                  @click="isLivePlaying = false"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                </button>
                <div class="ctrl-speed-wrap">
                  <button class="live-ctrl-btn" @click="isQualityMenuOpen = !isQualityMenuOpen">
                    <span>{{ liveQuality }}</span>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                  <div v-if="isQualityMenuOpen" class="speed-menu-pop">
                    <button
                      v-for="q in liveQualityOptions"
                      :key="q"
                      :class="['speed-menu-item', { active: liveQuality === q }]"
                      @click="selectLiveQuality(q)"
                    >
                      {{ q }}
                    </button>
                  </div>
                </div>
                <div class="live-ctrl-right">
                  <button
                    type="button"
                    class="ctrl-icon-btn"
                    :title="danmuEnabled ? '关闭弹幕' : '开启弹幕'"
                    @click="danmuEnabled = !danmuEnabled"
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
                  </button>
                  <button class="live-ctrl-btn" @click="isTheaterWide = !isTheaterWide">
                    {{ isTheaterWide ? '展开讨论' : '宽屏看PPT' }}
                  </button>
                  <button class="live-ctrl-btn" @click="toggleLiveRoomFullscreen">
                    {{ isFullscreenActive ? '退出全屏' : '全屏' }}
                  </button>
                </div>
              </div>
            </template>
          </div>

          <!-- 标题、轻量点赞与主讲人元信息 -->
          <div class="detail-article-header is-live-room-header">
            <div class="live-title-action-row">
              <h1 class="detail-headline">{{ cleanTitle(activeLiveRoom.title) }}</h1>
              <div class="live-like-anchor">
                <!-- 连击计数小浮标 -->
                <span v-if="likeCombo >= 2" :key="likeComboKey" class="like-combo-badge num-tabular">+{{ likeCombo }}</span>

                <!-- 向上飘散的点赞粒子流 -->
                <div class="like-particles-stage">
                  <span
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
                    <span v-else class="like-orb-dot" :style="{ background: p.color }"></span>
                  </span>
                </div>

                <!-- 点赞扩散涟漪环 -->
                <span v-for="r in likeRipples" :key="r" class="like-ripple-ring"></span>

                <button
                  type="button"
                  class="live-like-pill num-tabular"
                  :class="{ 'is-liked': isLiked, 'is-bumping': isLikeBumping }"
                  title="为本场直播点赞"
                  @click="handleLiveBurstLike"
                >
                  <svg v-if="isLiked" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <span>{{ liveRoomLikeCountLabel }}</span>
                </button>
              </div>
            </div>

            <div class="detail-author-row">
              <img :src="activeLiveRoom.creatorAvatar" :alt="activeLiveRoom.creator" class="detail-avatar" />
              <div class="detail-author-meta">
                <div class="detail-author-name">{{ activeLiveRoom.creator }}</div>
                <div class="detail-author-sub num-tabular">
                  <span>{{ activeLiveRoom.creatorTitle }}</span>
                  <span class="dot-sep">·</span>
                  <span>{{ activeLiveRoom.columnTag || '实时闭门路演' }}</span>
                  <span class="dot-sep">·</span>
                  <span>开播于 {{ activeLiveRoom.scheduledStartTime }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 直播简介（与后台富文本简介打通） -->
          <div class="detail-minutes-section">
            <div class="minutes-section-head">
              <h3 class="minutes-section-title">直播简介</h3>
            </div>

            <div
              class="minutes-doc-body"
              v-html="renderMinutes(activeLiveRoom.summary && activeLiveRoom.summary !== '——' ? activeLiveRoom.summary : defaultLiveDetailMarkdown)"
            ></div>
          </div>
        </div>

        <!-- 右侧：实时直播讨论面板（固定视口高度、内部滚动、输入框吸底；宽屏看PPT时自动折叠） -->
        <aside v-if="!isTheaterWide" class="detail-side-col is-live-room-side">
          <div class="live-room-chat-card">
            <div class="live-chat-head">
              <div class="live-chat-head-left">
                <span class="chat-head-title">直播讨论</span>
                <span class="live-online-chip num-tabular">
                  <span class="online-pill-dot"></span>{{ liveRoomOnline }}
                </span>
              </div>

              <div class="chat-filter-pills" role="group" aria-label="讨论消息筛选">
                <button
                  type="button"
                  :class="['chat-filter-btn', { active: !onlyHostChat }]"
                  @click="onlyHostChat = false"
                >
                  全部
                </button>
                <button
                  type="button"
                  :class="['chat-filter-btn', { active: onlyHostChat }]"
                  @click="onlyHostChat = true"
                >
                  主讲·小助理
                </button>
              </div>
            </div>

            <div ref="chatListRef" class="live-chat-list">
              <div
                v-for="msg in displayedLiveChatMessages"
                :key="msg.id"
                class="chat-item is-sidebar-item"
                :class="{ 'is-host': msg.isHost || msg.isAssistant }"
              >
                <span class="chat-av is-sm" :style="{ background: msg.color }">{{ msg.avatarChar }}</span>
                <div class="chat-body">
                  <div class="chat-name-row">
                    <span class="chat-name">{{ msg.name }}</span>
                    <span v-if="msg.isHost" class="chat-role">主讲</span>
                    <span v-else-if="msg.isAssistant" class="chat-role is-assistant">小助理</span>
                    <span class="chat-time num-tabular">{{ msg.time }}</span>
                  </div>
                  <div class="chat-text is-sidebar-text">{{ msg.text }}</div>
                </div>
              </div>
              <div v-if="displayedLiveChatMessages.length === 0" class="live-chat-empty">
                暂无主讲或小助理发言
              </div>
            </div>

            <div class="live-chat-input-bar">
              <input
                v-model="liveRoomDraft"
                class="chat-input is-sidebar-input"
                placeholder="参与讨论，Enter 发送…"
                maxlength="200"
                @keyup.enter="sendLiveRoomChat"
              />
              <button type="button" class="chat-send is-sidebar-send" @click="sendLiveRoomChat">发送</button>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <!-- ==================== 视图 B：直播与回放主画廊 ==================== -->
    <div v-else class="live-list-view">
      <!-- 顶部栏 -->
      <header class="live-top-bar">
        <div class="top-bar-left">
          <h1 class="live-page-title">直播</h1>
        </div>

        <div class="stage-preview-switcher" role="group" aria-label="首屏形态切换">
          <button
            v-for="mode in stagePreviewOptions"
            :key="mode.value"
            type="button"
            :class="['stage-preview-btn', { active: stagePreviewMode === mode.value }]"
            @click="setStagePreviewMode(mode.value)"
          >
            {{ mode.label }}
          </button>
        </div>
      </header>

      <div class="live-content-body">
        <!-- ==================== 1. 首屏视觉重心：左跨2列暗色演播室监视器控制台 + 右跨1列同色系暗金排期看板 ==================== -->
        <section class="adaptive-spotlight-section">
          <!-- 状态 1 & 2：左演播室主控制台 (占2列宽) + 右同色系暗金排期表 (占1列宽) -->
          <div
            v-if="spotlightMode === 'dual_stage' && primaryStageItem"
            class="spotlight-grid-layout"
          >
            <!-- 左主舞台（跨2列：内嵌左侧 16:9 实时监视器画框 + 右侧宽敞路演参会席；多场直播并发时自动轮播） -->
            <div
              class="stage-main-card"
              :class="{ 'is-live-card': primaryStageItem.status === 'live' }"
              @mouseenter="isLiveCarouselPaused = true"
              @mouseleave="isLiveCarouselPaused = false"
            >
              <!-- 左侧：16:9 演播室实时画面监视器窗口 -->
              <div
                class="stage-monitor-screen"
                @click="primaryStageItem.status === 'live' ? handleJoinLive(primaryStageItem) : openUpcomingDetail(primaryStageItem)"
              >
                <img :src="primaryStageItem.cover" :alt="primaryStageItem.title" class="cover-img-fill" />
                <div class="monitor-vignette-scrim"></div>

                <!-- 左上角磨砂黑曜石信号胶囊 -->
                <div
                  class="monitor-live-hud num-tabular"
                  :class="primaryStageItem.status === 'live' ? 'is-live' : 'is-upcoming'"
                >
                  <span :class="primaryStageItem.status === 'live' ? 'hud-live-dot' : 'badge-dot dot-emerald'"></span>
                  <span>{{ primaryStageItem.status === 'live' ? '正在直播' : '即将开播' }}</span>
                  <span class="hud-sep">·</span>
                  <span>
                    {{
                      primaryStageItem.status === 'live'
                        ? `${primaryStageItem.participantsCount || 685}人在线`
                        : `${primaryStageItem.participantsCount || 320}人已报名`
                    }}
                  </span>
                </div>

                <!-- 左下角：未开播时展示开播时间 -->
                <div v-if="primaryStageItem.status !== 'live'" class="monitor-bottom-hud num-tabular">
                  <span>开播时间：{{ formatShortDateTime(primaryStageItem.scheduledStartTime) }}</span>
                </div>

                <!-- 悬浮进入/播放触发器 -->
                <div class="thumb-play-hover">
                  <div class="play-glass-btn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4"></polygon>
                    </svg>
                  </div>
                </div>
              </div>

              <!-- 右侧：路演议题与参会席（多场直播并发时顶部显示轮播切换） -->
              <div class="stage-console-info">
                <div class="console-info-top">
                  <!-- 顶部：直播分类标签 + 多场直播轮播控制 -->
                  <div class="console-ticket-bar num-tabular">
                    <span class="console-topic-tag">
                      {{ primaryStageItem.columnTag || '实时闭门路演' }}
                    </span>

                    <div v-if="isLiveCarousel" class="stage-carousel-ctrl" @click.stop>
                      <div class="stage-carousel-dots" role="tablist" aria-label="切换直播场次">
                        <button
                          v-for="(liveItem, idx) in heroLiveItems"
                          :key="liveItem.id"
                          type="button"
                          role="tab"
                          :aria-selected="liveCarouselIndex === idx"
                          :aria-label="`切换到第 ${idx + 1} 场直播`"
                          :class="['stage-carousel-dot', { active: liveCarouselIndex === idx }]"
                          @click="selectLiveCarousel(idx)"
                        ></button>
                      </div>
                      <button
                        type="button"
                        class="stage-carousel-arrow"
                        aria-label="上一场直播"
                        @click="stepLiveCarousel(-1)"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                      </button>
                      <button
                        type="button"
                        class="stage-carousel-arrow"
                        aria-label="下一场直播"
                        @click="stepLiveCarousel(1)"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- 路演主标题与导读 -->
                  <h2
                    class="stage-main-title"
                    @click="primaryStageItem.status === 'live' ? handleJoinLive(primaryStageItem) : openUpcomingDetail(primaryStageItem)"
                  >
                    {{ cleanTitle(primaryStageItem.title) }}
                  </h2>

                  <p class="stage-main-summary">{{ primaryStageItem.summary }}</p>
                </div>

                <!-- 底部：单行水平主讲人铭牌 + 右侧参会主按钮 -->
                <div class="console-footer-bar">
                  <div class="stage-speaker-clean">
                    <img :src="primaryStageItem.creatorAvatar" :alt="primaryStageItem.creator" class="stage-avatar-sm" />
                    <span class="stage-speaker-name">{{ primaryStageItem.creator }}</span>
                  </div>

                  <button
                    v-if="primaryStageItem.status === 'live'"
                    class="btn-stage-cta"
                    @click="handleJoinLive(primaryStageItem)"
                  >
                    <span>进入直播间</span>
                    <svg class="cta-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </button>
                  <button
                    v-else-if="primaryStageItem.status === 'upcoming'"
                    class="btn-stage-cta"
                    @click="openUpcomingDetail(primaryStageItem)"
                  >
                    <span>查看预告</span>
                    <svg class="cta-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- 右侧：排期时间轴面板（去线框方盒、释放双行完整标题、强化下一场视觉重心） -->
            <div class="stage-schedule-col">
              <div class="schedule-col-head">
                <div class="schedule-head-left">
                  <svg class="schedule-cal-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  <span class="schedule-col-title">后续直播排期</span>
                </div>
              </div>

              <div class="schedule-timeline-list">
                <div
                  v-for="(item, idx) in timelineUpcomingItems"
                  :key="item.id"
                  class="schedule-timeline-item"
                  :class="{ 'is-next': idx === 0 }"
                  @click="openUpcomingDetail(item)"
                >
                  <div class="tl-rail" aria-hidden="true">
                    <span class="tl-dot"></span>
                    <span v-if="idx < timelineUpcomingItems.length - 1" class="tl-line"></span>
                  </div>

                  <div class="tl-card">
                    <div class="tl-meta-row num-tabular">
                      <span class="tl-datetime">
                        {{ getScheduleDatePart(item.scheduledStartTime) }} {{ getScheduleTimePart(item.scheduledStartTime) }}
                      </span>
                      <svg class="tl-hover-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </div>

                    <h4 class="tl-title" :title="cleanTitle(item.title)">
                      {{ cleanTitle(item.title) }}
                    </h4>

                    <div class="tl-speaker-row">
                      <div class="tl-speaker-chip">
                        <img v-if="item.creatorAvatar" :src="item.creatorAvatar" :alt="item.creator" class="cal-host-avatar" />
                        <span class="cal-host-name">{{ item.creator }}</span>
                      </div>
                      <span v-if="item.columnTag" class="tl-bottom-tag">{{ item.columnTag }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 状态 3 & 4：通栏舞台（无后续排期但有进行中直播/单场预告，或无排期空窗期精选回放） -->
          <div
            v-else-if="spotlightBannerItem"
            class="stage-main-card is-full-span"
            :class="{ 'is-live-card': spotlightBannerItem.status === 'live' }"
            @mouseenter="isLiveCarouselPaused = true"
            @mouseleave="isLiveCarouselPaused = false"
            @click="
              spotlightMode === 'featured_replay'
                ? selectReplayDetail(spotlightBannerItem)
                : spotlightBannerItem.status === 'live'
                  ? handleJoinLive(spotlightBannerItem)
                  : openUpcomingDetail(spotlightBannerItem)
            "
          >
            <div class="stage-monitor-screen">
              <img :src="spotlightBannerItem.cover" :alt="spotlightBannerItem.title" class="cover-img-fill" />
              <div class="monitor-vignette-scrim"></div>
              <div
                class="monitor-live-hud num-tabular"
                :class="spotlightBannerItem.status === 'live' ? 'is-live' : 'is-upcoming'"
              >
                <span :class="spotlightBannerItem.status === 'live' ? 'hud-live-dot' : 'badge-dot dot-emerald'"></span>
                <span v-if="spotlightMode === 'featured_replay'">
                  最新上架回放 · 会员限免剩 {{ 7 - (spotlightBannerItem.daysSinceShelf || 1) }} 天
                </span>
                <span v-else-if="spotlightBannerItem.status === 'live'">
                  正在直播 · {{ spotlightBannerItem.participantsCount || 685 }}人在线
                </span>
                <span v-else>
                  即将开播 · {{ formatShortDateTime(spotlightBannerItem.scheduledStartTime) }}
                </span>
              </div>
              <div class="monitor-bottom-hud num-tabular">
                <span>{{ spotlightMode === 'featured_replay' ? `高清云录制 · ${spotlightBannerItem.recordDuration || '01:38:00'}` : '腾讯云高清直播' }}</span>
              </div>
              <div class="thumb-play-hover">
                <div class="play-glass-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4"></polygon>
                  </svg>
                </div>
              </div>
            </div>

            <div class="stage-console-info">
              <div class="console-info-top">
                <div class="console-ticket-bar num-tabular">
                  <span class="console-topic-tag">
                    {{ spotlightBannerItem.columnTag || '实时闭门路演' }}
                  </span>

                  <div v-if="spotlightMode === 'single_stage' && isLiveCarousel" class="stage-carousel-ctrl" @click.stop>
                    <div class="stage-carousel-dots" role="tablist" aria-label="切换直播场次">
                      <button
                        v-for="(liveItem, idx) in heroLiveItems"
                        :key="liveItem.id"
                        type="button"
                        role="tab"
                        :aria-selected="liveCarouselIndex === idx"
                        :aria-label="`切换到第 ${idx + 1} 场直播`"
                        :class="['stage-carousel-dot', { active: liveCarouselIndex === idx }]"
                        @click="selectLiveCarousel(idx)"
                      ></button>
                    </div>
                    <button
                      type="button"
                      class="stage-carousel-arrow"
                      aria-label="上一场直播"
                      @click="stepLiveCarousel(-1)"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                      </svg>
                    </button>
                    <button
                      type="button"
                      class="stage-carousel-arrow"
                      aria-label="下一场直播"
                      @click="stepLiveCarousel(1)"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </button>
                  </div>
                </div>

                <h2 class="stage-main-title">{{ cleanTitle(spotlightBannerItem.title) }}</h2>
                <p class="stage-main-summary">{{ spotlightBannerItem.summary }}</p>
              </div>

              <div class="console-footer-bar">
                <div class="stage-speaker-clean">
                  <img :src="spotlightBannerItem.creatorAvatar" :alt="spotlightBannerItem.creator" class="stage-avatar-sm" />
                  <span class="stage-speaker-name">{{ spotlightBannerItem.creator }}</span>
                  <span v-if="spotlightBannerItem.creatorTitle" class="stage-speaker-title">{{ spotlightBannerItem.creatorTitle }}</span>
                </div>

                <button v-if="spotlightMode === 'featured_replay'" class="btn-stage-cta">
                  <span>观看回放</span>
                  <svg class="cta-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
                <button
                  v-else-if="spotlightBannerItem.status === 'live'"
                  class="btn-stage-cta"
                  @click.stop="handleJoinLive(spotlightBannerItem)"
                >
                  <span>进入直播间</span>
                  <svg class="cta-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
                <button
                  v-else
                  class="btn-stage-cta"
                  @click.stop="openUpcomingDetail(spotlightBannerItem)"
                >
                  <span>查看预告</span>
                  <svg class="cta-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== 2. 往期回放画廊（3 列 16:9 封面卡片，与上方严丝合缝对齐） ==================== -->
        <section class="replay-gallery-section">
          <div class="gallery-section-head">
            <h2 class="gallery-title">往期回放</h2>
          </div>

          <div class="gallery-filter-bar">
            <nav class="category-tabs-nav" aria-label="回放内容分类">
              <button
                type="button"
                :class="['cat-tab-btn', { active: selectedCategory === '' }]"
                @click="selectedCategory = ''"
              >
                全部
              </button>
              <button
                v-for="cat in appState.liveCategories"
                :key="cat"
                type="button"
                :class="['cat-tab-btn', { active: selectedCategory === cat }]"
                @click="selectedCategory = cat"
              >
                {{ cat }}
              </button>
            </nav>

            <div class="gallery-toolbar-right">
              <div ref="accessMenuRef" class="clean-select-wrap">
                <button
                  type="button"
                  class="clean-select-btn"
                  aria-haspopup="listbox"
                  :aria-expanded="isAccessMenuOpen"
                  aria-label="权益筛选"
                  @click="isAccessMenuOpen = !isAccessMenuOpen"
                >
                  <span>{{ currentAccessLabel }}</span>
                  <svg
                    class="select-chevron-icon"
                    :class="{ 'is-open': isAccessMenuOpen }"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                <div v-if="isAccessMenuOpen" class="clean-select-menu" role="listbox">
                  <button
                    v-for="opt in accessOptions"
                    :key="opt.value"
                    type="button"
                    role="option"
                    :aria-selected="accessFilter === opt.value"
                    :class="['clean-select-option', { active: accessFilter === opt.value }]"
                    @click="selectAccessFilter(opt.value)"
                  >
                    <span>{{ opt.label }}</span>
                    <svg v-if="accessFilter === opt.value" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="galleryReplays.length > 0" class="borderless-replay-grid">
            <article
              v-for="rep in galleryReplays"
              :key="rep.id"
              class="editorial-replay-item"
              @click="selectReplayDetail(rep)"
            >
              <!-- 16:9 纯净画框封面图（暗角层次 + 1px内高光描边 + 黑曜石磨砂胶囊） -->
              <div class="replay-thumb-box">
                <img :src="rep.cover" :alt="rep.title" class="cover-img-fill" />
                <div class="cover-scrim-overlay"></div>

                <!-- 统一黑曜石半透明毛玻璃角标（仅靠发光圆点区分状态，不与封面色彩打架） -->
                <span v-if="rep.isPurchased" class="thumb-frosted-badge">
                  <span class="badge-dot dot-slate"></span>
                  <span>已解锁</span>
                </span>
                <span v-else-if="isWithin7Days(rep)" class="thumb-frosted-badge num-tabular">
                  <span class="badge-dot dot-emerald"></span>
                  <span>会员限免 · 剩 {{ 7 - (rep.daysSinceShelf || 1) }} 天</span>
                </span>
                <span v-else class="thumb-frosted-badge num-tabular">
                  <span class="badge-dot dot-amber"></span>
                  <span>¥{{ rep.replayPrice || 49 }}</span>
                </span>

                <!-- 右下角精炼时长胶囊 -->
                <span class="thumb-duration-pill num-tabular">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4"></polygon>
                  </svg>
                  <span>{{ rep.recordDuration || '1小时38分钟' }}</span>
                </span>

                <!-- 悬浮磨砂播放按钮 -->
                <div class="thumb-play-hover">
                  <div class="play-glass-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4"></polygon>
                    </svg>
                  </div>
                </div>
              </div>

              <!-- 封面下方信息区（固定双行标题高度，确保底部主讲人与微胶囊操作项严格水平基线对齐） -->
              <div class="editorial-item-body">
                <h3 class="editorial-item-title" :title="rep.title">
                  {{ cleanTitle(rep.title) }}
                </h3>

                <div class="editorial-item-meta num-tabular">
                  <div class="meta-speaker-left">
                    <img :src="rep.creatorAvatar" :alt="rep.creator" class="meta-avatar-xs" />
                    <span class="meta-speaker-name">{{ rep.creator }}</span>
                    <span class="meta-dot">·</span>
                    <span class="meta-date">{{ rep.scheduledStartTime.split(' ')[0].slice(5) }}</span>
                  </div>

                  <div class="meta-right">
                    <span v-if="rep.isPurchased" class="card-action-pill is-unlocked">
                      <span>已解锁</span>
                      <span class="pill-arrow">→</span>
                    </span>
                    <template v-else-if="isWithin7Days(rep)">
                      <span v-if="hasMemberPrivilege" class="card-action-pill is-free">
                        <span>免费观看</span>
                        <span class="pill-arrow">→</span>
                      </span>
                      <span
                        v-else
                        class="card-action-pill is-free"
                        @click.stop="actions.requireVip('开通会员免费看 7 天内回放')"
                      >
                        <span>会员限免</span>
                        <span class="pill-arrow">→</span>
                      </span>
                    </template>
                    <button
                      v-else
                      class="card-action-pill is-buy num-tabular"
                      @click.stop="openPurchaseModal(rep)"
                    >
                      <span>¥{{ rep.replayPrice || 49 }} 解锁</span>
                      <span class="pill-arrow">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div v-else class="clean-empty-state">
            <p class="empty-text">未找到符合筛选条件的直播回放</p>
            <button class="btn-reset-filter" @click="resetReplayFilters">重置筛选</button>
          </div>
        </section>
      </div>
    </div>

    <!-- ==================== 单场回放购买弹窗 ==================== -->
    <transition name="fade">
      <div
        v-if="purchasingReplay"
        class="checkout-backdrop"
        @click.self="closePurchaseModal"
      >
        <div class="checkout-dialog">
          <div class="checkout-top">
            <h3 class="checkout-heading">解锁单场直播回放</h3>
            <button class="btn-close-dialog" :disabled="isPaying" @click="closePurchaseModal">✕</button>
          </div>

          <div class="checkout-content">
            <div class="checkout-summary-box">
              <div class="checkout-item-title">{{ cleanTitle(purchasingReplay.title) }}</div>
              <div class="checkout-item-sub num-tabular">
                <span>主讲人：{{ purchasingReplay.creator }}</span>
                <span>·</span>
                <span>时长：{{ purchasingReplay.recordDuration || '1小时45分钟' }}</span>
              </div>
            </div>

            <div class="checkout-price-row">
              <span class="price-label">单场解锁价格</span>
              <div class="price-numbers num-tabular">
                <span v-if="purchasingReplay.originPrice" class="orig-strike">
                  ¥{{ purchasingReplay.originPrice }}
                </span>
                <span class="final-amount">¥{{ purchasingReplay.replayPrice || 49 }}</span>
              </div>
            </div>

            <p class="checkout-rule-tip">
              {{
                isWithin7Days(purchasingReplay)
                  ? `本场回放尚在上架 7 天会员免费期内（上架第 ${purchasingReplay.daysSinceShelf || 1} 天），开通会员即可免费观看；单场购买后账号永久有效，可随时观看完整高清回放。`
                  : `本场回放上架已满 ${purchasingReplay.daysSinceShelf} 天（超过 7 天会员免费期），单场购买后账号永久有效，可随时观看完整高清回放。`
              }}
            </p>

            <div class="payment-Channel-row">
              <button
                class="channel-option selected"
                :disabled="isPaying"
              >
                <span class="channel-dot"></span>
                <span>微信支付</span>
              </button>
            </div>
          </div>

          <div class="checkout-actions">
            <button class="btn-dialog-cancel" :disabled="isPaying" @click="closePurchaseModal">取消</button>
            <button class="btn-dialog-confirm num-tabular" :disabled="isPaying" @click="confirmPurchaseReplay">
              {{ isPaying ? '正在通过微信支付…' : `确认支付 ¥${purchasingReplay.replayPrice || 49}` }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { appState, actions } from '@/stores/community';
import { renderMarkdown } from '@/utils/markdown';
import type { TencentMeetingRecord } from '@/types';

// 富文本 / Markdown 内容渲染
const renderMinutes = (src?: string): string => {
  if (!src) return '';
  return src.trimStart().startsWith('<') ? src : renderMarkdown(src);
};

const pageRootRef = ref<HTMLElement | null>(null);

// 当前视角是否具备会员权益（与左下角角色切换联动）
const hasMemberPrivilege = computed(() => {
  if (appState.currentPerspective === 'guest') {
    return false;
  }
  return (
    appState.isVipMember ||
    appState.user.role === 'founder' ||
    appState.user.role === 'vip' ||
    appState.user.role === 'partner'
  );
});

// 首屏舞台形态预览切换（方便开发查看 4 种自适应形态）
type StagePreviewMode = 'dual_stage' | 'full_live' | 'full_upcoming' | 'featured_replay';
const stagePreviewMode = ref<StagePreviewMode>('dual_stage');
const stagePreviewOptions: Array<{ value: StagePreviewMode; label: string }> = [
  { value: 'dual_stage', label: '双栏舞台' },
  { value: 'full_live', label: '通栏直播' },
  { value: 'full_upcoming', label: '通栏预告' },
  { value: 'featured_replay', label: '空窗回放' },
];
const setStagePreviewMode = (mode: StagePreviewMode) => {
  stagePreviewMode.value = mode;
  liveCarouselIndex.value = 0;
};

// 正在直播与预告数据（按预览切换模拟对应排期组合）
const rawLiveList = computed(() =>
  appState.tencentMeetings.filter(m => m.status === 'live')
);
const rawUpcomingList = computed(() =>
  appState.tencentMeetings.filter(m => m.status === 'upcoming')
);

const effectiveLiveList = computed(() => {
  if (stagePreviewMode.value === 'full_upcoming' || stagePreviewMode.value === 'featured_replay') {
    return [];
  }
  return rawLiveList.value;
});
const effectiveUpcomingList = computed(() => {
  if (stagePreviewMode.value === 'full_live' || stagePreviewMode.value === 'featured_replay') {
    return [];
  }
  if (stagePreviewMode.value === 'full_upcoming') {
    return rawUpcomingList.value.slice(0, 1);
  }
  return rawUpcomingList.value;
});

// 主舞台候选场次（多场直播并发时全部参与轮播，无直播时取最近一场预告）
const heroLiveItems = computed<TencentMeetingRecord[]>(() => {
  if (effectiveLiveList.value.length > 0) {
    return effectiveLiveList.value;
  }
  if (effectiveUpcomingList.value.length > 0) {
    return [effectiveUpcomingList.value[0]];
  }
  return [];
});

const isLiveCarousel = computed(() => effectiveLiveList.value.length > 1);
const liveCarouselIndex = ref(0);
const isLiveCarouselPaused = ref(false);
let liveCarouselTimer: number | null = null;

const selectLiveCarousel = (idx: number) => {
  const len = heroLiveItems.value.length;
  if (len <= 0) return;
  liveCarouselIndex.value = ((idx % len) + len) % len;
};

const stepLiveCarousel = (delta: number) => {
  selectLiveCarousel(liveCarouselIndex.value + delta);
};

// 左主舞台焦点场次（多场直播并发时按轮播下标切换）
const primaryStageItem = computed<TencentMeetingRecord | null>(() => {
  if (heroLiveItems.value.length === 0) return null;
  const safeIdx = liveCarouselIndex.value % heroLiveItems.value.length;
  return heroLiveItems.value[safeIdx] || heroLiveItems.value[0];
});

// 右侧排期列表（固定高度内可滚动展示后续待开播场次）
const timelineUpcomingItems = computed<TencentMeetingRecord[]>(() => {
  if (effectiveLiveList.value.length > 0) {
    return effectiveUpcomingList.value;
  }
  return effectiveUpcomingList.value.slice(1);
});

// 自适应焦点模式判定（有后续待开播排期→双栏；无后续排期但有主舞台→通栏；无排期→精选回放）
const spotlightMode = computed<'dual_stage' | 'single_stage' | 'featured_replay'>(() => {
  if (timelineUpcomingItems.value.length > 0) return 'dual_stage';
  if (heroLiveItems.value.length > 0) return 'single_stage';
  return 'featured_replay';
});

// 已上架回放列表（后台下架后 C 端不再展示）
const shelfReplays = computed(() =>
  appState.tencentMeetings.filter(m => m.status === 'finished' && m.isOnShelf === true)
);

// 单场预告或无排期空窗期的通栏焦点对象
const spotlightBannerItem = computed<TencentMeetingRecord | null>(() => {
  if (spotlightMode.value === 'single_stage') return primaryStageItem.value;
  if (spotlightMode.value === 'featured_replay') return shelfReplays.value[0] || null;
  return null;
});

const isWithin7Days = (m: TencentMeetingRecord) => (m.daysSinceShelf ?? 1) <= 7;

const canWatchReplay = (m: TencentMeetingRecord) => {
  if (m.isPurchased) return true;
  if (isWithin7Days(m) && hasMemberPrivilege.value) return true;
  return false;
};

// 顶部筛选（一级按内容分类，右侧按权益类型过滤；关键词搜索复用左侧全站搜索）
const selectedCategory = ref('');
const accessFilter = ref<'all' | 'free7d' | 'unlocked'>('all');
const isAccessMenuOpen = ref(false);
const accessMenuRef = ref<HTMLElement | null>(null);
const accessOptions: Array<{ value: 'all' | 'free7d' | 'unlocked'; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'free7d', label: '7天内限免' },
  { value: 'unlocked', label: '已解锁' },
];
const currentAccessLabel = computed(
  () => accessOptions.find(opt => opt.value === accessFilter.value)?.label || '全部'
);
const selectAccessFilter = (val: 'all' | 'free7d' | 'unlocked') => {
  accessFilter.value = val;
  isAccessMenuOpen.value = false;
};

const filteredReplays = computed(() => {
  return shelfReplays.value.filter(m => {
    if (selectedCategory.value && m.columnTag !== selectedCategory.value) {
      return false;
    }

    if (accessFilter.value === 'free7d' && !isWithin7Days(m)) return false;
    if (accessFilter.value === 'unlocked' && !m.isPurchased) return false;

    return true;
  });
});

const galleryReplays = computed(() => {
  const isDefaultFilter = !selectedCategory.value && accessFilter.value === 'all';
  if (spotlightMode.value === 'featured_replay' && spotlightBannerItem.value && isDefaultFilter) {
    return filteredReplays.value.filter(r => r.id !== spotlightBannerItem.value?.id);
  }
  return filteredReplays.value;
});

const resetReplayFilters = () => {
  selectedCategory.value = '';
  accessFilter.value = 'all';
  isAccessMenuOpen.value = false;
};

const cleanTitle = (rawTitle: string) => {
  return rawTitle
    .replace(/^【.*?】\s*/, '')
    .replace(/^(剖析|解析|洞察|实战):\s*/, '');
};

const formatShortDateTime = (dt: string) => {
  if (!dt) return '';
  const match = dt.match(/(?:(\d{4})-)?0?(\d{1,2})-0?(\d{1,2})\s+(\d{1,2}:\d{2})/);
  if (match) {
    const [, , m, d, time] = match;
    return `${m}月${d}日 ${time}`;
  }
  return dt.replace(/^\d{4}-/, '');
};

const getScheduleDatePart = (dt: string) => {
  if (!dt) return '';
  const match = dt.match(/(?:(\d{4})-)?0?(\d{1,2})-0?(\d{1,2})/);
  if (match) {
    const [, y, m, d] = match;
    return y ? `${y}年${m}月${d}日` : `${m}月${d}日`;
  }
  return dt.split(' ')[0] || '';
};

const getScheduleTimePart = (dt: string) => {
  return dt.split(' ')[1] || '20:00';
};

// 进入直播间：已开播场次打开直播间内页视图；未开播场次打开预告详情
const handleJoinLive = (m: TencentMeetingRecord) => {
  if (!hasMemberPrivilege.value) {
    actions.requireVip('实时直播为会员权益，开通后即可进入直播间参会');
    return;
  }
  if (m.status === 'live') {
    openLiveRoom(m);
  } else {
    openUpcomingDetail(m);
  }
};

// 预告分享：复制分享文案（mock 演示）
const shareUpcoming = (m: TencentMeetingRecord) => {
  const shareText = `「${cleanTitle(m.title)}」将于 ${formatShortDateTime(m.scheduledStartTime)} 开播，邀你一起参会`;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(shareText)
      .then(() => actions.showToast('分享文案已复制，快发给好友一起参会吧'))
      .catch(() => actions.showToast('分享文案已生成，快发给好友一起参会吧'));
  } else {
    actions.showToast('分享文案已生成，快发给好友一起参会吧');
  }
};

// 内页回放详情状态
const activeReplay = ref<TencentMeetingRecord | null>(null);
const isVideoPlaying = ref(true);
const playbackSpeed = ref(1.0);
const isSpeedMenuOpen = ref(false);
const videoStageRef = ref<HTMLElement | null>(null);

// 全屏观看：对播放器容器切换浏览器全屏（全屏状态全局同步，供回放/直播间按钮切换图标）
const isFullscreenActive = ref(false);
const syncFullscreenState = () => {
  isFullscreenActive.value = !!document.fullscreenElement;
};
const handleDocumentClick = (e: MouseEvent) => {
  if (isAccessMenuOpen.value && accessMenuRef.value && !accessMenuRef.value.contains(e.target as Node)) {
    isAccessMenuOpen.value = false;
  }
};
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreenState);
  document.addEventListener('click', handleDocumentClick);
  liveCarouselTimer = window.setInterval(() => {
    if (isLiveCarousel.value && !isLiveCarouselPaused.value && !activeLiveRoom.value && !activeUpcoming.value && !activeReplay.value) {
      stepLiveCarousel(1);
    }
  }, 4500);
});
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreenState);
  document.removeEventListener('click', handleDocumentClick);
  if (liveCarouselTimer) clearInterval(liveCarouselTimer);
  if (likeBumpTimer) clearTimeout(likeBumpTimer);
  if (likeComboTimer) clearTimeout(likeComboTimer);
});

const toggleFullscreen = () => {
  const el = videoStageRef.value;
  if (!el) return;
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else if (el.requestFullscreen) {
    el.requestFullscreen();
  }
};
const videoProgress = ref(24);
const simulatedTime = ref('22:40');

const selectReplayDetail = (rep: TencentMeetingRecord) => {
  activeReplay.value = rep;
  isVideoPlaying.value = true;
  if (pageRootRef.value) {
    pageRootRef.value.scrollTop = 0;
  }
};

const closeReplayDetail = () => {
  activeReplay.value = null;
};

// 内页直播预告详情状态
const activeUpcoming = ref<TencentMeetingRecord | null>(null);

const openUpcomingDetail = (m: TencentMeetingRecord) => {
  activeUpcoming.value = m;
  if (pageRootRef.value) {
    pageRootRef.value.scrollTop = 0;
  }
};

const closeUpcomingDetail = () => {
  activeUpcoming.value = null;
};

// ==================== 视图 A3：直播间内页（直播中，mock 数据驱动） ====================
const activeLiveRoom = ref<TencentMeetingRecord | null>(null);
const isLivePlaying = ref(false);
const isTheaterWide = ref(false);

const openLiveRoom = (m: TencentMeetingRecord) => {
  activeLiveRoom.value = m;
  activeUpcoming.value = null;
  activeReplay.value = null;
  onlyHostChat.value = false;
  isLivePlaying.value = false;
  isTheaterWide.value = false;
  isQualityMenuOpen.value = false;
  if (pageRootRef.value) {
    pageRootRef.value.scrollTop = 0;
  }
};

const closeLiveRoom = () => {
  activeLiveRoom.value = null;
};

// 直播间展示数据（mock）
const liveRoomOnline = ref(685);
const liveRoomStartedMinutes = ref(42);
const isLiked = ref(false);
const liveRoomLikeCount = ref(1286);
const liveRoomLikeCountLabel = computed(() => liveRoomLikeCount.value.toLocaleString('en-US'));

// ===== 直播点赞连击特效（与移动端一致：粒子飘散 + 涟漪 + 按钮弹跳 + 连击计数） =====
interface LikeParticle {
  id: number;
  kind: 'thumb' | 'heart' | 'orb';
  color: string;
  x1: number;
  x2: number;
  rot: number;
  scale: string;
  dur: number;
}

const likeParticles = ref<LikeParticle[]>([]);
const likeRipples = ref<number[]>([]);
const isLikeBumping = ref(false);
const likeCombo = ref(0);
const likeComboKey = ref(0);
let likeBumpTimer: ReturnType<typeof setTimeout> | undefined;
let likeComboTimer: ReturnType<typeof setTimeout> | undefined;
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

  const batch: LikeParticle[] = [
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

  batch.forEach(p => {
    setTimeout(() => {
      const idx = likeParticles.value.findIndex(item => item.id === p.id);
      if (idx > -1) likeParticles.value.splice(idx, 1);
    }, p.dur + 80);
  });
};

const handleLiveBurstLike = () => {
  isLiked.value = true;
  liveRoomLikeCount.value += 1;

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

const defaultLiveDetailMarkdown = `### 直播内容导览

1. **核心观点梳理**：结合最新宏观与产业高频数据，拆解本场核心议题的逻辑主线。
2. **持仓与应对策略**：给出明确的观察指标、风险边界与仓位管理参考。
3. **直播间实时互动**：欢迎在右侧讨论区留下问题，主讲人将在分享间隙及答疑环节集中回应。

> 直播采用腾讯云高清推流，直播结束后将自动生成高清回放。`;

// 直播间控制条：清晰度 / 全屏（mock 演示）
const liveQualityOptions = ['标清 720P', '高清 1080P'];
const liveQuality = ref(liveQualityOptions[0]);
const isQualityMenuOpen = ref(false);
const selectLiveQuality = (q: string) => {
  liveQuality.value = q;
  isQualityMenuOpen.value = false;
  actions.showToast(`直播画质已切换至 ${q}`);
};

const liveStageRef = ref<HTMLElement | null>(null);
const toggleLiveRoomFullscreen = () => {
  const el = liveStageRef.value;
  if (!el) return;
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else if (el.requestFullscreen) {
    el.requestFullscreen();
  }
};

// 直播讨论 mock 评论
interface LiveRoomChatMessage {
  id: string;
  name: string;
  avatarChar: string;
  color: string;
  time: string;
  text: string;
  likes: number;
  isLiked?: boolean;
  isHost?: boolean;
  isAssistant?: boolean;
}

const onlyHostChat = ref(false);

const liveRoomChatMessages = ref<LiveRoomChatMessage[]>([
  { id: 'chat-0', name: '小助理-安安', avatarChar: '助', color: '#2563eb', time: '20:00', likes: 16, isAssistant: true, text: '欢迎进入直播间，本场 PPT 配套数据表已上传专栏，有任何问题直接发在讨论区，我会整理精选提问给主讲老师~' },
  { id: 'chat-1', name: '岚姐', avatarChar: '岚', color: '#64748b', time: '20:12', likes: 12, text: '主播，科创 50 这波回踩到均线附近，是可以开始分批接了吗？' },
  { id: 'chat-2', name: '老林说宏观', avatarChar: '林', color: '#10b981', time: '20:14', likes: 30, isHost: true, text: '分批可以，但注意节奏。我刚在 PPT 第 6 页讲了支撑位判断，稍后复盘结束集中回答仓位问题。' },
  { id: 'chat-3', name: '森林', avatarChar: '森', color: '#f59e0b', time: '20:15', likes: 8, text: '北向今天净流出主要集中在消费吗？' },
  { id: 'chat-4', name: '禾木', avatarChar: '禾', color: '#ec4899', time: '20:18', likes: 21, text: '期待下周的板块机会直播，算力这期已经看了三遍回放。' },
]);

const displayedLiveChatMessages = computed(() =>
  onlyHostChat.value
    ? liveRoomChatMessages.value.filter(msg => msg.isHost || msg.isAssistant)
    : liveRoomChatMessages.value
);

// 直播弹幕开关与浮层内容（与移动端一致：取最新 2 条讨论）
const danmuEnabled = ref(true);
const liveDanmuMessages = computed(() => liveRoomChatMessages.value.slice(-2));

const liveRoomDraft = ref('');
const chatListRef = ref<HTMLElement | null>(null);

const sendLiveRoomChat = () => {
  const text = liveRoomDraft.value.trim();
  if (!text) return;
  const meName = appState.user.name || '我';
  liveRoomChatMessages.value.push({
    id: `chat-me-${Date.now()}`,
    name: meName,
    avatarChar: meName.slice(0, 1),
    color: '#2b84c7',
    time: new Date().toTimeString().slice(0, 5),
    likes: 0,
    text,
  });
  liveRoomDraft.value = '';
  onlyHostChat.value = false;
  nextTick(() => {
    const el = chatListRef.value;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  });
};

const toggleVideoPlay = () => {
  isVideoPlaying.value = !isVideoPlaying.value;
};

const seekProgress = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement;
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
  videoProgress.value = pct;
  const mins = Math.floor((pct / 100) * 98);
  const secs = Math.floor(((pct / 100) * 98 * 60) % 60);
  simulatedTime.value = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

// 单场购买收银台
const purchasingReplay = ref<TencentMeetingRecord | null>(null);
const isPaying = ref(false);

const openPurchaseModal = (rep: TencentMeetingRecord) => {
  purchasingReplay.value = rep;
};

const closePurchaseModal = () => {
  if (isPaying.value) return;
  purchasingReplay.value = null;
};

const confirmPurchaseReplay = () => {
  if (!purchasingReplay.value || isPaying.value) return;
  const target = purchasingReplay.value;
  isPaying.value = true;
  // 模拟拉起微信支付：1 秒后回调支付成功
  setTimeout(() => {
    actions.purchaseMeetingReplay(target.id);
    isPaying.value = false;
    purchasingReplay.value = null;
    activeReplay.value = target;
    isVideoPlaying.value = true;
    if (pageRootRef.value) {
      pageRootRef.value.scrollTop = 0;
    }
  }, 1000);
};
</script>

<style scoped>
/* 整体容器：统一纯白画布 + 直播页专属精致色彩与材质变量 */
.live-page-root {
  --live-jade: #0d7a5f;
  --live-jade-hover: #0a634d;
  --live-jade-soft: rgba(13, 122, 95, 0.08);
  --live-gold: #9a6d1f;
  --live-gold-soft: rgba(184, 134, 43, 0.1);
  --live-gold-border: rgba(184, 134, 43, 0.24);
  --live-ink: #0f172a;
  --live-ink-2: #475569;
  --live-ink-3: #8c99ab;
  --live-hairline: rgba(15, 23, 42, 0.07);
  --live-surface-soft: #f6f8f8;

  width: 100%;
  height: 100%;
  background: #ffffff;
  border-radius: 8px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(15, 23, 42, 0.14) transparent;
}

/* ==================== 1. 顶部栏（克制呼吸感 + 极细空气分割线） ==================== */
.live-top-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 15px 36px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--live-hairline);
}

.top-bar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.live-page-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--live-ink);
  margin: 0;
  letter-spacing: -0.02em;
}

.stage-preview-switcher {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 8px;
  background: #f1f5f9;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.stage-preview-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.stage-preview-btn:hover {
  color: #0f172a;
}

.stage-preview-btn.active {
  background: #ffffff;
  color: #0f172a;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.select-chevron {
  position: absolute;
  right: 2px;
  pointer-events: none;
  color: #64748b;
  transition: transform 0.15s ease, color 0.15s ease;
}

/* ==================== 主体内容容器 ==================== */
.live-content-body {
  padding: 24px 36px 56px;
  display: flex;
  flex-direction: column;
  gap: 34px;
}

/* ==================== 顶部主次舞台（左跨2列深邃演播室控制台 + 右跨1列轻材质排期看板） ==================== */
.spotlight-grid-layout {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  align-items: stretch;
  height: 280px;
}

/* 左侧占 2 列的主导播台：深墨石板渐变 + 墨玉/暗金微环境光 + 1px 顶部高光 */
.stage-main-card {
  grid-column: span 2;
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  box-sizing: border-box;
  background:
    radial-gradient(ellipse 58% 72% at 92% 6%, rgba(16, 152, 118, 0.2), transparent 62%),
    radial-gradient(circle at 10% 100%, rgba(217, 166, 72, 0.08), transparent 44%),
    linear-gradient(135deg, #131f28 0%, #172731 52%, #111b23 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow:
    0 18px 36px -20px rgba(10, 20, 28, 0.45),
    0 4px 12px -6px rgba(10, 20, 28, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  padding: 20px 24px;
  gap: 24px;
  align-items: stretch;
  height: 280px;
  cursor: pointer;
  transition: box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.28s ease;
}

.stage-main-card:hover {
  border-color: rgba(255, 255, 255, 0.13);
  box-shadow:
    0 22px 42px -20px rgba(10, 20, 28, 0.52),
    0 6px 16px -6px rgba(10, 20, 28, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

.stage-main-card.is-full-span,
.stage-main-card.full-span {
  grid-column: 1 / -1;
  grid-template-columns: 420px minmax(0, 1fr);
  padding: 20px 30px;
  gap: 32px;
  height: 280px;
}

.stage-main-card.is-full-span .stage-main-title {
  font-size: 22px;
}

.stage-main-card.is-full-span .stage-main-summary {
  max-width: 620px;
}

.stage-speaker-title {
  font-size: 12px;
  color: rgba(203, 213, 225, 0.68);
  padding-left: 8px;
  border-left: 1px solid rgba(255, 255, 255, 0.14);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 左侧：16:9 演播室实况监视器画面窗（极细高光内框 + 柔和暗角收口） */
.stage-monitor-screen {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  background: #0b131a;
  box-shadow: 0 10px 24px -10px rgba(2, 6, 12, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 0;
}

.stage-monitor-screen::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
  pointer-events: none;
  z-index: 3;
}

.stage-backdrop-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
}

.stage-main-card:hover .stage-backdrop-img,
.stage-main-card:hover .stage-monitor-screen .cover-img-fill {
  transform: scale(1.03);
}

.monitor-vignette-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 45%, transparent 45%, rgba(5, 10, 16, 0.28) 100%),
    linear-gradient(180deg, rgba(5, 10, 16, 0.42) 0%, rgba(5, 10, 16, 0.04) 44%, rgba(5, 10, 16, 0.62) 100%);
  pointer-events: none;
}

/* 监视器左上角磨砂黑曜石信号 HUD（克制高透毛玻璃 + 呼吸扩散红点） */
.monitor-live-hud {
  position: absolute;
  top: 11px;
  left: 11px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.015em;
  background: rgba(10, 16, 22, 0.64);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22), inset 0 0.5px 0 rgba(255, 255, 255, 0.12);
  color: #f8fafc;
  backdrop-filter: blur(12px) saturate(135%);
  -webkit-backdrop-filter: blur(12px) saturate(135%);
}

.monitor-live-hud.is-upcoming {
  border-color: rgba(52, 211, 153, 0.3);
  color: #6ee7b7;
}

.hud-live-dot {
  position: relative;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #f43f5e;
  box-shadow: 0 0 6px rgba(244, 63, 94, 0.7);
  flex-shrink: 0;
}

.hud-live-dot::after {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  border: 1.5px solid rgba(244, 63, 94, 0.65);
  animation: livePulseRing 2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.hud-sep {
  opacity: 0.4;
}

@keyframes livePulseRing {
  0% {
    opacity: 0.85;
    transform: scale(0.8);
  }
  75%, 100% {
    opacity: 0;
    transform: scale(1.9);
  }
}

/* 监视器左下角音轨波形与画质角标 */
.monitor-bottom-hud {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 10px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: rgba(248, 250, 252, 0.9);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.2px;
}

/* 右侧宽敞路演议题与参会凭证区 */
.stage-console-info {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 2px 0;
  gap: 12px;
  min-width: 0;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.console-info-top {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-height: 0;
  overflow: hidden;
}

.console-ticket-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.console-topic-tag {
  display: inline-flex;
  align-items: center;
  padding: 2.5px 9px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.13);
  color: rgba(226, 236, 240, 0.86);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
}

/* 多场直播并发轮播控制（指示点 + 上/下一场切换） */
.stage-carousel-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.stage-carousel-dots {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-right: 4px;
}

.stage-carousel-dot {
  width: 6px;
  height: 6px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.28);
  cursor: pointer;
  transition: width 0.22s ease, background 0.22s ease;
}

.stage-carousel-dot:hover {
  background: rgba(255, 255, 255, 0.55);
}

.stage-carousel-dot.active {
  width: 18px;
  background: #34d399;
}

.stage-carousel-arrow {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(226, 236, 240, 0.85);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.stage-carousel-arrow:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.28);
  color: #ffffff;
}

.stage-main-title {
  font-size: 20px;
  font-weight: 700;
  color: #f8fafc;
  line-height: 1.38;
  letter-spacing: -0.02em;
  text-wrap: balance;
  margin: 2px 0 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.stage-main-summary {
  font-size: 13px;
  color: rgba(203, 217, 226, 0.76);
  line-height: 1.66;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 底部：单行水平主讲人铭牌 + 右侧参会主按钮 */
.console-footer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 12px;
  flex-shrink: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.stage-speaker-clean {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.stage-avatar-sm {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.2), 0 2px 6px rgba(0, 0, 0, 0.24);
  flex-shrink: 0;
}

.stage-speaker-name {
  font-size: 13px;
  font-weight: 600;
  color: rgba(248, 250, 252, 0.92);
  white-space: nowrap;
}

.btn-stage-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 18px;
  border-radius: 9px;
  border: none;
  background: linear-gradient(180deg, #169876 0%, #0e7c60 100%);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  box-shadow:
    0 8px 20px -6px rgba(14, 124, 96, 0.55),
    0 1px 2px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
  cursor: pointer;
  transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.18s ease, filter 0.18s ease;
  flex-shrink: 0;
}

.btn-stage-cta .cta-arrow {
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-stage-cta:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
  box-shadow:
    0 10px 24px -6px rgba(14, 124, 96, 0.65),
    0 2px 4px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.28);
}

.btn-stage-cta:active {
  transform: translateY(0);
}

.btn-stage-cta:hover .cta-arrow {
  transform: translateX(2.5px);
}

/* 主舞台开播提醒按钮（预约态降饱和描边样式） */
.btn-stage-cta.is-reminder {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(110, 231, 183, 0.42);
  color: #6ee7b7;
  box-shadow: none;
}

.btn-stage-cta.is-reminder:hover {
  background: rgba(16, 152, 118, 0.18);
  filter: none;
  box-shadow: none;
}

.btn-stage-cta.is-reminder.is-reminded {
  border-color: rgba(255, 255, 255, 0.22);
  color: rgba(255, 255, 255, 0.78);
}

.btn-stage-cta.is-reminder.is-reminded:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* ==================== 右侧占 1 列：排期时间轴面板（微润底色 + 极细描边 + 隐藏原生滚条 + 底部柔和渐隐） ==================== */
.stage-schedule-col {
  grid-column: span 1;
  position: relative;
  display: flex;
  flex-direction: column;
  height: 280px;
  padding: 15px 14px 10px 18px;
  border-radius: 14px;
  background: var(--live-surface-soft);
  border: 1px solid var(--live-hairline);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
  overflow: hidden;
}

/* 底部微弱渐隐，自然提示可滚动，避免硬截断 */
.stage-schedule-col::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 22px;
  background: linear-gradient(180deg, rgba(246, 248, 248, 0) 0%, #f6f8f8 92%);
  pointer-events: none;
  z-index: 2;
}

.schedule-col-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px 10px 0;
  margin-bottom: 4px;
  border-bottom: 1px solid var(--live-hairline);
  flex-shrink: 0;
}

.schedule-head-left {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.schedule-cal-icon {
  color: var(--live-jade);
  flex-shrink: 0;
}

.schedule-col-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--live-ink);
  letter-spacing: -0.015em;
}

.schedule-timeline-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  justify-content: flex-start;
  gap: 0;
  overflow-y: auto;
  padding: 2px 4px 14px 0;
  scrollbar-width: none;
}

.schedule-timeline-list::-webkit-scrollbar {
  width: 3px;
}

.schedule-timeline-list::-webkit-scrollbar-track {
  background: transparent;
}

.schedule-timeline-list::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
}

.stage-schedule-col:hover .schedule-timeline-list {
  scrollbar-width: thin;
  scrollbar-color: rgba(15, 23, 42, 0.14) transparent;
}

.stage-schedule-col:hover .schedule-timeline-list::-webkit-scrollbar-thumb {
  background: rgba(15, 23, 42, 0.14);
}

.schedule-timeline-list::-webkit-scrollbar-thumb:hover {
  background: rgba(15, 23, 42, 0.26);
}

.schedule-timeline-item {
  display: flex;
  align-items: stretch;
  gap: 10px;
  flex-shrink: 0;
  cursor: pointer;
}

/* 左侧时间轴导轨 */
.tl-rail {
  position: relative;
  width: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
}

.tl-dot {
  margin-top: 13px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--live-surface-soft);
  border: 1.5px solid #cbd5e1;
  z-index: 1;
  transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}

.schedule-timeline-item.is-next .tl-dot {
  width: 7.5px;
  height: 7.5px;
  background: var(--live-jade);
  border-color: var(--live-jade);
  box-shadow: 0 0 0 3.5px rgba(13, 122, 95, 0.14);
}

.schedule-timeline-item:hover .tl-dot {
  border-color: var(--live-jade);
}

.tl-line {
  position: absolute;
  top: 21px;
  bottom: -13px;
  width: 1px;
  background: rgba(15, 23, 42, 0.09);
}

/* 右侧条目（透明无背景，条目间用极淡分割线区分；悬停时浮现精致白卡） */
.tl-card {
  position: relative;
  flex: 1;
  min-width: 0;
  padding: 9px 10px 10px;
  border-radius: 9px;
  background: transparent;
  transition: background-color 0.18s ease, box-shadow 0.18s ease;
}

.schedule-timeline-item:not(:last-child) .tl-card::after {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  height: 1px;
  background: var(--live-hairline);
  transition: opacity 0.15s ease;
}

.schedule-timeline-item:hover .tl-card {
  background: #ffffff;
  box-shadow:
    0 4px 12px -4px rgba(15, 23, 42, 0.08),
    0 0 0 1px rgba(15, 23, 42, 0.04);
}

.schedule-timeline-item:hover .tl-card::after,
.schedule-timeline-item:has(+ .schedule-timeline-item:hover) .tl-card::after {
  opacity: 0;
}

.tl-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 3px;
}

.tl-datetime {
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.01em;
}

.schedule-timeline-item.is-next .tl-datetime {
  color: var(--live-jade);
}

.tl-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--live-ink);
  line-height: 1.42;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  letter-spacing: -0.012em;
  text-wrap: pretty;
  transition: color 0.15s ease;
}

.schedule-timeline-item:hover .tl-title {
  color: var(--live-jade);
}

.tl-speaker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
}

.tl-speaker-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.cal-host-avatar {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.cal-host-name {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
  white-space: nowrap;
}

/* 轻量化细描边标签，去掉厚重灰块感 */
.tl-bottom-tag {
  font-size: 10.5px;
  font-weight: 500;
  color: #64748b;
  background: transparent;
  border: 1px solid rgba(15, 23, 42, 0.09);
  padding: 1px 6.5px;
  border-radius: 5px;
  white-space: nowrap;
  flex-shrink: 0;
}

.schedule-timeline-item.is-next .tl-bottom-tag {
  color: var(--live-jade);
  background: rgba(13, 122, 95, 0.045);
  border-color: rgba(13, 122, 95, 0.2);
}

.tl-hover-chevron {
  color: #94a3b8;
  opacity: 0;
  transform: translateX(-2px);
  transition: all 0.16s ease;
  flex-shrink: 0;
}

.schedule-timeline-item:hover .tl-hover-chevron {
  opacity: 1;
  transform: translateX(0);
  color: var(--live-jade);
}

/* ==================== 预告详情内页：16:9 预告舞台 ==================== */
.upcoming-stage-canvas {
  position: relative;
  width: 100%;
  height: 100%;
}

.upcoming-stage-center {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.25) 0%, rgba(15, 23, 42, 0.72) 100%);
}

.upcoming-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 12px;
  border-radius: 999px;
  border: 1px solid rgba(52, 211, 153, 0.5);
  background: rgba(16, 185, 129, 0.14);
  color: #34d399;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.upcoming-live-pill.is-live {
  border-color: rgba(248, 113, 113, 0.55);
  background: rgba(239, 68, 68, 0.16);
  color: #fca5a5;
}

.upcoming-live-pill .live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.upcoming-stage-time {
  font-size: 30px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.5px;
}

.upcoming-stage-host {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #e2e8f0;
  font-size: 13px;
}

.upcoming-stage-host img {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
}

.upcoming-wait-hint {
  font-size: 12.5px;
  color: rgba(226, 232, 240, 0.75);
}

/* 预告舞台开播提醒按钮（未开播时的主操作） */
.btn-reminder {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 22px;
  border-radius: 6px;
  border: 1px solid rgba(52, 211, 153, 0.55);
  background: rgba(16, 185, 129, 0.14);
  color: #34d399;
  font-size: 13.5px;
  font-weight: 600;
  transition: all 0.18s ease;
}

.btn-reminder:hover {
  background: rgba(16, 185, 129, 0.26);
  color: #6ee7b7;
}

.btn-reminder.is-reminded {
  border-color: rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.82);
}

.btn-reminder.is-reminded:hover {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

/* ==================== 往期回放画廊（独立板块标题 + 内容分类下划线 Tab + 权益过滤与搜索） ==================== */
.replay-gallery-section {
  padding-top: 2px;
}

.gallery-section-head {
  margin-bottom: 10px;
}

.gallery-title {
  font-size: 16.5px;
  font-weight: 700;
  color: var(--live-ink);
  margin: 0;
  letter-spacing: -0.02em;
}

.gallery-filter-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid var(--live-hairline);
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.category-tabs-nav {
  display: flex;
  align-items: center;
  gap: 24px;
  overflow-x: auto;
  scrollbar-width: none;
  margin-bottom: -1px;
}

.category-tabs-nav::-webkit-scrollbar {
  display: none;
}

.cat-tab-btn {
  position: relative;
  padding: 9px 0 12px;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.16s ease;
}

.cat-tab-btn:hover {
  color: var(--live-ink);
}

.cat-tab-btn.active {
  color: var(--live-ink);
  font-weight: 600;
}

.cat-tab-btn::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: var(--live-jade);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.cat-tab-btn.active::after {
  transform: scaleX(1);
}

.gallery-toolbar-right {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-bottom: 9px;
  flex-wrap: wrap;
}

.clean-select-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.clean-select-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 33px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: var(--live-surface-soft);
  color: #334155;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease, color 0.16s ease;
}

.clean-select-btn:hover {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
  color: var(--live-ink);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.select-chevron-icon {
  color: #64748b;
  flex-shrink: 0;
  transition: transform 0.16s ease;
}

.select-chevron-icon.is-open {
  transform: rotate(180deg);
}

.clean-select-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 128px;
  padding: 4px;
  border-radius: 11px;
  background: #ffffff;
  border: none;
  box-shadow:
    0 12px 28px -8px rgba(15, 23, 42, 0.16),
    0 0 0 1px rgba(15, 23, 42, 0.06);
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.clean-select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 7px 10px;
  border-radius: 7px;
  background: transparent;
  color: #334155;
  font-size: 12.5px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.clean-select-option:hover {
  background: var(--live-surface-soft);
  color: var(--live-ink);
}

.clean-select-option.active {
  background: var(--live-jade-soft);
  color: var(--live-jade);
  font-weight: 600;
}

.clean-search-wrap {
  display: flex;
  align-items: center;
  width: 192px;
  height: 33px;
  border: 1px solid transparent;
  border-radius: 9px;
  padding: 0 11px;
  background: var(--live-surface-soft);
  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.clean-search-wrap:hover {
  background: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.clean-search-wrap:focus-within {
  background: #ffffff;
  border-color: rgba(13, 122, 95, 0.45);
  box-shadow: 0 0 0 3px rgba(13, 122, 95, 0.09);
}

.search-svg {
  color: #94a3b8;
  margin-right: 7px;
  flex-shrink: 0;
  transition: color 0.15s ease;
}

.clean-search-wrap:focus-within .search-svg {
  color: var(--live-jade);
}

.clean-search-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 12.5px;
  color: var(--live-ink);
  padding: 0;
}

.clean-search-input:focus {
  box-shadow: none;
}

.clean-search-input::placeholder {
  color: var(--live-ink-3);
}

.btn-clear-q {
  background: transparent;
  color: #94a3b8;
  font-size: 11px;
}

.btn-clear-q:hover {
  color: var(--live-ink);
}

.borderless-replay-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  column-gap: 24px;
  row-gap: 34px;
  align-items: stretch;
}

.editorial-replay-item {
  display: flex;
  flex-direction: column;
  height: 100%;
  cursor: pointer;
}

/* 16:9 纯净图片封面容器 + 暗角渐晕 + 1px 内高光画框 */
.replay-thumb-box {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  background: #0f172a;
  margin-bottom: 12px;
  flex-shrink: 0;
  box-shadow:
    0 2px 6px -2px rgba(15, 23, 42, 0.07),
    0 1px 2px rgba(15, 23, 42, 0.04);
  transition: box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-replay-item:hover .replay-thumb-box {
  box-shadow:
    0 16px 30px -12px rgba(15, 23, 42, 0.18),
    0 4px 10px -4px rgba(15, 23, 42, 0.07);
  transform: translateY(-2px);
}

/* 封面上下微暗角保护层（确保浅色封面下角标依然锐利清晰，中间保持通透） */
.cover-scrim-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    180deg,
    rgba(10, 16, 24, 0.22) 0%,
    transparent 34%,
    transparent 64%,
    rgba(10, 16, 24, 0.56) 100%
  );
  pointer-events: none;
}

.replay-thumb-box::after,
.stage-cover-frame::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.08);
  pointer-events: none;
  z-index: 4;
}

.cover-img-fill {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-replay-item:hover .cover-img-fill,
.stage-cover-frame:hover .cover-img-fill {
  transform: scale(1.035);
}

/* 统一黑曜石半透明毛玻璃角标（轻透细腻，0.5px 边光） */
.thumb-frosted-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 5.5px;
  padding: 3.5px 9px;
  border-radius: 999px;
  background: rgba(12, 18, 26, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px) saturate(135%);
  -webkit-backdrop-filter: blur(10px) saturate(135%);
  color: #f8fafc;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.015em;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);
}

.badge-dot {
  width: 5.5px;
  height: 5.5px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-emerald {
  background: #34d399;
  box-shadow: 0 0 6px rgba(52, 211, 153, 0.65);
}

.dot-amber {
  background: #f5c156;
  box-shadow: 0 0 6px rgba(245, 193, 86, 0.55);
}

.dot-slate {
  background: #cbd5e1;
}

/* 封面右下角时长胶囊 */
.thumb-duration-pill {
  position: absolute;
  bottom: 9px;
  right: 9px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2.5px 7.5px;
  border-radius: 6px;
  background: rgba(12, 18, 26, 0.64);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px) saturate(130%);
  -webkit-backdrop-filter: blur(8px) saturate(130%);
  color: rgba(248, 250, 252, 0.94);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.thumb-duration-pill svg {
  opacity: 0.85;
}

/* 悬浮播放遮罩 */
.thumb-play-hover {
  position: absolute;
  inset: 0;
  z-index: 3;
  background: rgba(10, 16, 24, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.22s ease;
}

.editorial-replay-item:hover .thumb-play-hover,
.stage-cover-frame:hover .thumb-play-hover,
.stage-monitor-screen:hover .thumb-play-hover {
  opacity: 1;
}

.play-glass-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: var(--live-ink);
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 2.5px;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
  transform: scale(0.92);
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-replay-item:hover .play-glass-btn,
.stage-cover-frame:hover .play-glass-btn,
.stage-monitor-screen:hover .play-glass-btn {
  transform: scale(1);
}

/* 封面下方信息区（固定双行标题占位 + 底部严格水平基线对齐 + 避免孤字换行） */
.editorial-item-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: space-between;
  padding: 0 2px;
}

.editorial-item-title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--live-ink);
  line-height: 22px;
  min-height: 44px;
  margin: 0 0 10px 0;
  letter-spacing: -0.015em;
  text-wrap: pretty;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.16s ease;
}

.editorial-replay-item:hover .editorial-item-title {
  color: var(--live-jade);
}

.editorial-item-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 2px;
  font-size: 12px;
  color: var(--live-ink-3);
}

.meta-speaker-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.meta-avatar-xs {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.meta-speaker-name {
  color: var(--live-ink-2);
  font-weight: 500;
  white-space: nowrap;
}

.meta-dot {
  color: rgba(15, 23, 42, 0.18);
}

.meta-date {
  color: var(--live-ink-3);
  white-space: nowrap;
}

/* 卡片右下角去噪化轻操作：常态极轻文字态不抢主视觉，悬浮时浮现精致微胶囊并滑出箭头 */
.card-action-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 7px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.card-action-pill .pill-arrow {
  font-size: 11.5px;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-replay-item:hover .card-action-pill .pill-arrow {
  transform: translateX(2.5px);
}

.card-action-pill.is-free {
  color: var(--live-jade);
  background: transparent;
  border: 1px solid transparent;
  margin-right: -6px;
}

.editorial-replay-item:hover .card-action-pill.is-free {
  background: var(--live-jade-soft);
  border-color: rgba(13, 122, 95, 0.14);
}

.card-action-pill.is-buy {
  color: var(--live-gold);
  background: var(--live-gold-soft);
  border: 1px solid var(--live-gold-border);
  cursor: pointer;
}

.editorial-replay-item:hover .card-action-pill.is-buy,
.card-action-pill.is-buy:hover {
  color: #ffffff;
  background: #131f28;
  border-color: #131f28;
}

.card-action-pill.is-unlocked {
  color: #64748b;
  background: transparent;
  border: 1px solid transparent;
  margin-right: -6px;
  font-weight: 500;
}

.editorial-replay-item:hover .card-action-pill.is-unlocked {
  color: var(--live-ink);
  background: var(--live-surface-soft);
}

.clean-empty-state {
  padding: 52px 20px;
  text-align: center;
  background: var(--live-surface-soft);
  border: 1px solid var(--live-hairline);
  border-radius: 12px;
  color: var(--live-ink-3);
}

.empty-text {
  font-size: 13.5px;
  margin-bottom: 14px;
}

.btn-reset-filter {
  padding: 6px 14px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #ffffff;
  color: var(--live-ink-2);
  font-size: 12.5px;
  font-weight: 500;
  border-radius: 8px;
}

.btn-reset-filter:hover {
  color: var(--live-ink);
  border-color: rgba(15, 23, 42, 0.22);
}

@media (prefers-reduced-motion: reduce) {
  .hud-live-dot::after {
    animation: none;
    opacity: 0.45;
  }
  .stage-main-card,
  .stage-backdrop-img,
  .cover-img-fill,
  .replay-thumb-box,
  .play-glass-btn,
  .btn-stage-cta,
  .btn-stage-cta .cta-arrow,
  .card-action-pill .pill-arrow {
    transition: none;
  }
}

/* ==================== 内页回放详情视图 ==================== */
.replay-detail-view {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.detail-nav-bar {
  position: sticky;
  top: 0;
  z-index: 15;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 36px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #f1f5f9;
}

.btn-back-list {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  color: #334155;
  font-size: 13.5px;
  font-weight: 600;
}

.btn-back-list:hover {
  color: #0f172a;
}

/* 详情导航栏分享按钮 */
.btn-share-page {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.15s ease;
}

.btn-share-page:hover {
  border-color: #10b981;
  color: #059669;
  background: #ecfdf5;
}

.detail-main-grid {
  display: flex;
  gap: 36px;
  padding: 28px 36px 56px;
  align-items: flex-start;
}

.detail-primary-col {
  flex: 1;
  min-width: 0;
}

.video-stage-box {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  background: #0f172a;
  margin-bottom: 24px;
  position: relative;
}

.player-canvas,
.locked-stage-canvas {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.player-backdrop-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45;
  transition: opacity 0.3s ease;
}

.player-backdrop-img.is-playing {
  opacity: 0.3;
}

.locked-backdrop-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(8px) brightness(0.35);
}

.player-center-stage {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-circle-play {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease;
}

.btn-circle-play:hover {
  transform: scale(1.06);
}

.player-control-bar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 20px;
  background: linear-gradient(180deg, transparent 0%, rgba(15, 23, 42, 0.9) 100%);
  color: #f8fafc;
}

.ctrl-icon-btn {
  background: transparent;
  color: #ffffff;
  display: flex;
  align-items: center;
}

.ctrl-timecode {
  font-size: 12px;
  color: #cbd5e1;
}

.ctrl-timeline {
  flex: 1;
  height: 5px;
  background: rgba(255, 255, 255, 0.22);
  border-radius: 99px;
  cursor: pointer;
  overflow: hidden;
}

.ctrl-timeline-fill {
  height: 100%;
  background: #10b981;
}

.ctrl-speed-wrap {
  position: relative;
}

.speed-toggle-btn {
  background: transparent;
  color: #94a3b8;
  font-size: 11.5px;
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
}

.speed-toggle-btn:hover {
  color: #ffffff;
}

.speed-menu-pop {
  position: absolute;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px;
  background: rgba(15, 23, 42, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  min-width: 64px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.speed-menu-item {
  background: transparent;
  color: #94a3b8;
  font-size: 11.5px;
  padding: 4px 10px;
  border-radius: 4px;
  text-align: center;
  white-space: nowrap;
}

.speed-menu-item:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.08);
}

.speed-menu-item.active {
  color: #34d399;
  font-weight: 600;
}

.locked-editorial-box {
  position: relative;
  z-index: 2;
  margin: auto;
  max-width: 440px;
  text-align: center;
  padding: 24px;
  color: #ffffff;
}

.locked-icon-circle {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
}

.locked-title {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 8px 0;
}

.locked-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.55;
  margin: 0 0 18px 0;
}

.locked-btn-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-solid-green {
  padding: 9px 20px;
  border-radius: 6px;
  background: #10b981;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
}

.btn-solid-green:hover {
  background: #059669;
}

.btn-ghost-light {
  padding: 9px 18px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.24);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 500;
}

/* 详情标题与作者行 */
.detail-article-header {
  padding-bottom: 20px;
  margin-bottom: 24px;
  border-bottom: 1px solid #f1f5f9;
}

.detail-headline {
  font-size: 21px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.4;
  margin: 0 0 14px 0;
}

.detail-author-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
}

.detail-author-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.detail-author-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #94a3b8;
  margin-top: 2px;
}

/* 会议纪要与核心要点 */
.minutes-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.minutes-section-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.minutes-summary-quote {
  margin: 0 0 18px 0;
  padding: 12px 16px;
  background: #ffffff;
  border-left: 3px solid #0f172a;
  font-size: 14px;
  color: #334155;
  line-height: 1.7;
}

/* 纪要 Markdown 富文本正文（v-html 渲染，需 :deep 穿透） */
.minutes-doc-body {
  font-size: 14px;
  color: #1e293b;
  line-height: 1.8;
}

.minutes-doc-body :deep(p) {
  margin: 0 0 10px;
}

.minutes-doc-body :deep(ol),
.minutes-doc-body :deep(ul) {
  margin: 0 0 10px;
  padding-left: 22px;
}

.minutes-doc-body :deep(li) {
  margin-bottom: 6px;
}

.minutes-doc-body :deep(h1),
.minutes-doc-body :deep(h2),
.minutes-doc-body :deep(h3),
.minutes-doc-body :deep(h4) {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 16px 0 8px;
}

.minutes-doc-body :deep(blockquote) {
  margin: 10px 0;
  padding: 8px 14px;
  border-left: 3px solid #10b981;
  background: #f0fdf4;
  color: #065f46;
  border-radius: 0 6px 6px 0;
}

.minutes-doc-body :deep(code) {
  background: #f1f5f9;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 13px;
}

.minutes-doc-body :deep(pre) {
  background: #0f172a;
  color: #e2e8f0;
  padding: 12px 14px;
  border-radius: 8px;
  overflow-x: auto;
}

.minutes-doc-body :deep(pre code) {
  background: transparent;
  color: inherit;
  padding: 0;
}

.minutes-doc-body :deep(a) {
  color: rgb(2, 132, 199);
}

.minutes-doc-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
}

.minutes-doc-body :deep(th),
.minutes-doc-body :deep(td) {
  border: 1px solid #e2e8f0;
  padding: 8px 12px;
  font-size: 13px;
  text-align: left;
}

.minutes-doc-body :deep(th) {
  background: #f8fafc;
  font-weight: 600;
  color: #0f172a;
}

.minutes-doc-body.is-locked-blur {
  filter: blur(5px);
  opacity: 0.55;
  user-select: none;
  pointer-events: none;
}

.minutes-paywall-card {
  margin-top: 20px;
  padding: 24px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #ffffff;
  text-align: center;
}

.paywall-card-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 6px;
}

.paywall-card-sub {
  font-size: 13px;
  color: #64748b;
  margin: 0 0 16px 0;
}

.paywall-card-btns {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-primary-action {
  padding: 9px 20px;
  border-radius: 6px;
  background: #10b981;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
}

.btn-dark-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 20px;
  border-radius: 6px;
  background: #0f172a;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
}

.btn-sep {
  opacity: 0.4;
}

.detail-side-col {
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-side-col.is-replay-side {
  width: 320px;
  gap: 16px;
}

.replay-side-card {
  padding: 18px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.03),
    0 8px 20px -14px rgba(15, 23, 42, 0.08);
}

.replay-side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.replay-side-label {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.access-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
}

.access-pill.is-free {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}

.access-pill.is-unlocked {
  background: #f1f5f9;
  color: #334155;
}

.access-pill.is-paid {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
}

.access-hero-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 6px;
}

.access-hero-title.is-free {
  color: #059669;
}

.access-hero-desc {
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.5;
  margin: 0 0 14px 0;
}

.free-window-meter {
  margin: 10px 0 14px;
}

.meter-track {
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  margin-bottom: 7px;
}

.meter-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #10b981, #059669);
  transition: width 0.3s ease;
}

.meter-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: #64748b;
}

.access-shelf-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
  font-size: 11.5px;
  color: #94a3b8;
}

.related-media-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.related-media-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px;
  margin: 0 -7px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.related-media-item:hover {
  background: #f8fafc;
}

.related-thumb-wrap {
  position: relative;
  width: 92px;
  height: 52px;
  border-radius: 6px;
  overflow: hidden;
  background: #0f172a;
  flex-shrink: 0;
}

.related-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.25s ease;
}

.related-media-item:hover .related-thumb-img {
  transform: scale(1.04);
}

.related-duration {
  position: absolute;
  right: 4px;
  bottom: 4px;
  padding: 1px 4px;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.78);
  color: #f8fafc;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.3;
}

.related-media-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 5px;
}

.related-media-title {
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.36;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.15s ease;
}

.related-media-item:hover .related-media-title {
  color: #059669;
}

.related-media-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #94a3b8;
}

.related-media-meta .meta-creator {
  color: #64748b;
  white-space: nowrap;
}

.related-media-meta .meta-date {
  white-space: nowrap;
}

.related-access-tag {
  margin-left: auto;
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  white-space: nowrap;
}

.related-access-tag.is-free {
  background: #ecfdf5;
  color: #059669;
}

.related-access-tag.is-unlocked {
  background: #f1f5f9;
  color: #475569;
}

.related-access-tag.is-price {
  background: #f8fafc;
  color: #334155;
  border: 1px solid #e2e8f0;
}

.side-card {
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
}

.side-card-label {
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 10px;
}

.access-state-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 6px;
}

.access-state-title.is-free {
  color: #059669;
}

.access-price-display {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 6px;
}

.access-price-display .curr {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.access-price-display .val {
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
}

.access-price-display .orig {
  font-size: 12.5px;
  color: #94a3b8;
  text-decoration: line-through;
  margin-left: 4px;
}

.access-state-desc {
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.55;
  margin: 0 0 14px 0;
}

.btn-side-full {
  width: 100%;
  padding: 9px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 14px;
  cursor: pointer;
}

.side-cta-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}

.side-cta-stack .btn-side-full {
  margin-bottom: 0;
}

.btn-dark-solid {
  background: #0f172a;
  color: #ffffff;
}

.side-meta-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
  font-size: 12px;
}

.side-meta-row {
  display: flex;
  justify-content: space-between;
  color: #64748b;
}

.related-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.related-item {
  padding-bottom: 12px;
  border-bottom: 1px solid #f8fafc;
  cursor: pointer;
}

.related-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.related-item-title {
  font-size: 13px;
  font-weight: 500;
  color: #1e293b;
  line-height: 1.4;
  margin-bottom: 4px;
}

.related-item:hover .related-item-title {
  color: #059669;
}

.related-item-meta {
  display: flex;
  gap: 6px;
  font-size: 11.5px;
  color: #94a3b8;
}

/* ==================== 简洁单场购买收银台 ==================== */
.checkout-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 150;
  padding: 20px;
}

.checkout-dialog {
  width: 420px;
  max-width: 94vw;
  background: #ffffff;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 36px -8px rgba(15, 23, 42, 0.2);
  overflow: hidden;
}

.checkout-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f1f5f9;
}

.checkout-heading {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.btn-close-dialog {
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
}

.checkout-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.checkout-summary-box {
  padding: 12px 14px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
}

.checkout-item-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.4;
  margin-bottom: 4px;
}

.checkout-item-sub {
  display: flex;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
}

.checkout-price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.price-label {
  font-size: 13px;
  color: #475569;
}

.price-numbers {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.orig-strike {
  font-size: 12px;
  color: #94a3b8;
  text-decoration: line-through;
}

.final-amount {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
}

.checkout-rule-tip {
  font-size: 12px;
  color: #64748b;
  line-height: 1.5;
  margin: 0;
}

.payment-Channel-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.channel-option {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #334155;
  font-size: 13px;
  font-weight: 500;
}

.channel-option.selected {
  border-color: #0f172a;
  color: #0f172a;
  font-weight: 600;
}

.channel-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1.5px solid #cbd5e1;
}

.channel-option.selected .channel-dot {
  background: #10b981;
  border-color: #10b981;
}

.checkout-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 20px;
  background: #ffffff;
  border-top: 1px solid #f1f5f9;
}

.btn-dialog-cancel {
  padding: 8px 16px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 13px;
}

.btn-dialog-confirm {
  padding: 8px 18px;
  border-radius: 6px;
  background: #0f172a;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
}

/* 支付中：禁止重复操作 */
.btn-dialog-confirm:disabled,
.btn-dialog-cancel:disabled,
.btn-close-dialog:disabled,
.channel-option:disabled {
  opacity: 0.65;
  cursor: default;
}

.btn-dialog-confirm:disabled:hover {
  background: #0f172a;
}

.channel-option:disabled:hover {
  border-color: #0f172a;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ==================== 视图 A3：直播间内页（左视听 + 右侧固定高度讨论面板） ==================== */
.detail-main-grid.is-live-room-grid {
  gap: 24px;
  padding: 22px 36px 40px;
}

.live-room-stage {
  margin-bottom: 18px;
}

.detail-side-col.is-live-room-side {
  width: 344px;
  position: sticky;
  top: 72px;
  height: calc(100vh - 128px);
  min-height: 460px;
  max-height: 620px;
}

.detail-article-header.is-live-room-header {
  padding-bottom: 16px;
  margin-bottom: 18px;
}

.live-title-action-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.live-title-action-row .detail-headline {
  margin: 0;
  flex: 1;
  min-width: 0;
}

.live-like-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.16s ease;
}

.live-like-pill:hover {
  border-color: #10b981;
  color: #059669;
  background: #ecfdf5;
}

.live-like-pill.is-liked {
  border-color: #a7f3d0;
  background: #ecfdf5;
  color: #059669;
}

/* ===== 点赞连击特效（与移动端一致） ===== */
.live-like-anchor {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.live-like-anchor .live-like-pill.is-bumping {
  animation: likeBtnPop 280ms cubic-bezier(0.22, 1.35, 0.36, 1);
}

.like-particles-stage {
  position: absolute;
  right: -10px;
  bottom: 30px;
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
  border-radius: 999px;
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
  bottom: 40px;
  padding: 2px 7px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 3px 10px rgba(16, 185, 129, 0.35);
  pointer-events: none;
  z-index: 45;
  font-size: 11px;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.1;
  animation: comboPop 260ms cubic-bezier(0.22, 1.4, 0.36, 1) forwards;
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

/* 16:9 直播播放舞台（待播封面居中标题 + 点击进入推流播放态） */
.live-room-stage .live-stage-cover {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 70% 30%, rgba(16, 185, 129, 0.35), transparent 55%),
    linear-gradient(140deg, #122032 0%, #1c3a4a 60%, #142a38 100%);
}

.live-standby-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.62);
}

.live-stage-vignette {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(2, 6, 23, 0.34) 0%, rgba(2, 6, 23, 0.04) 46%, rgba(2, 6, 23, 0.54) 100%);
  pointer-events: none;
}

.live-stage-vignette.is-standby {
  background: linear-gradient(180deg, rgba(2, 6, 23, 0.42) 0%, rgba(2, 6, 23, 0.34) 50%, rgba(2, 6, 23, 0.68) 100%);
}

.live-standby-center {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px 36px;
  text-align: center;
  cursor: pointer;
}

.live-standby-title {
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.4;
  max-width: 540px;
  text-shadow: 0 2px 14px rgba(2, 6, 23, 0.65);
}

.live-stage-playing-center {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 36px;
  text-align: center;
  cursor: pointer;
}

.live-playing-title {
  color: rgba(255, 255, 255, 0.85);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-shadow: 0 2px 12px rgba(2, 6, 23, 0.5);
}

.live-stage-hud {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2px;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #f8fafc;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

/* 直播弹幕浮层（与移动端一致：最新 2 条讨论，两行错位展示） */
.live-danmu-layer {
  position: absolute;
  left: 12px;
  right: 12px;
  top: 46px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 5px;
  pointer-events: none;
}

.live-danmu-pill {
  align-self: flex-start;
  max-width: 84%;
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 99px;
  background: rgba(7, 21, 43, 0.44);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  overflow: hidden;
}

.live-danmu-pill.lane-1 {
  margin-left: 20px;
}

.live-danmu-author {
  font-size: 11px;
  font-weight: 600;
  color: #6ee7b7;
  flex-shrink: 0;
  white-space: nowrap;
}

.live-danmu-text {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 画面底部装饰性控制条 */
.live-control-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  background: linear-gradient(180deg, transparent 0%, rgba(2, 6, 23, 0.72) 100%);
}

.live-ctrl-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  color: rgba(255, 255, 255, 0.85);
  font-size: 12.5px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
}

.live-ctrl-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}

.live-ctrl-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.live-signal-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #6ee7b7;
  font-size: 11.5px;
  font-weight: 600;
}

.signal-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
  flex-shrink: 0;
}

/* 右侧实时讨论卡片（固定高度、内部滚动、底部输入吸底） */
.live-room-chat-card {
  height: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.03),
    0 8px 20px -14px rgba(15, 23, 42, 0.1);
}

.live-chat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
  flex-shrink: 0;
}

.live-chat-head-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.live-online-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: #059669;
  background: #ecfdf5;
  border: 1px solid #d1fae5;
  padding: 1.5px 7.5px;
  border-radius: 999px;
}

.chat-filter-pills {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 7px;
  background: #f1f5f9;
}

.chat-filter-btn {
  padding: 3px 8px;
  border-radius: 5.5px;
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
  background: transparent;
  transition: all 0.15s ease;
}

.chat-filter-btn:hover {
  color: #0f172a;
}

.chat-filter-btn.active {
  background: #ffffff;
  color: #0f172a;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}

.live-chat-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px 0;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.live-chat-list::-webkit-scrollbar {
  width: 4px;
}

.live-chat-list::-webkit-scrollbar-track {
  background: transparent;
}

.live-chat-list::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 999px;
}

.chat-item.is-sidebar-item {
  padding: 9px 14px;
  gap: 9px;
}

.chat-item.is-sidebar-item.is-host {
  background: rgba(16, 185, 129, 0.045);
}

.chat-item.is-sidebar-item.is-host:hover {
  background: rgba(16, 185, 129, 0.08);
}

.chat-av.is-sm {
  width: 26px;
  height: 26px;
  font-size: 10.5px;
  margin-top: 1px;
}

.chat-text.is-sidebar-text {
  font-size: 13px;
  line-height: 1.5;
  margin-top: 2px;
}

.live-chat-empty {
  padding: 36px 16px;
  text-align: center;
  font-size: 12.5px;
  color: #94a3b8;
}

.live-chat-input-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-top: 1px solid #f1f5f9;
  background: #f8fafc;
  flex-shrink: 0;
}

.chat-input.is-sidebar-input {
  min-width: 0;
  padding: 8px 11px;
  font-size: 12.5px;
}

.chat-send.is-sidebar-send {
  padding: 8px 14px;
  font-size: 12.5px;
  flex-shrink: 0;
}

/* 直播间讨论项基础样式 */
.chat-head-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
}

.online-pill-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  flex-shrink: 0;
}

.chat-item {
  display: flex;
  gap: 10px;
  padding: 9px 18px;
}

.chat-item:hover {
  background: #f8fafc;
}

.chat-av {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
}

.chat-body {
  min-width: 0;
  flex: 1;
}

.chat-name-row {
  display: flex;
  align-items: center;
  gap: 7px;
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

.chat-time {
  font-size: 11px;
  color: #94a3b8;
}

.chat-text {
  font-size: 13.5px;
  color: #1e293b;
  line-height: 1.55;
  margin-top: 3px;
  word-break: break-word;
}

.chat-input {
  flex: 1;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 9px 13px;
  font-size: 13px;
  color: #0f172a;
  background: #ffffff;
}

.chat-send {
  padding: 9px 22px;
  border-radius: 8px;
  background: #10b981;
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
}

.chat-send:hover {
  background: #059669;
}

/* ==================== 一期横屏 16:9 增强：PPT+画中画、宽屏与小助理 ==================== */
.detail-main-grid.is-live-room-grid.is-theater-wide {
  grid-template-columns: minmax(0, 1fr);
}

.live-ppt-stage {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
  color: #0f172a;
  padding: 46px 28px 54px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  cursor: pointer;
}

.live-ppt-slide {
  max-width: 78%;
}

.live-ppt-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 10px;
}

.live-ppt-page {
  background: #dbeafe;
  color: #1d4ed8;
  padding: 2px 7px;
  border-radius: 4px;
}

.live-ppt-headline {
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.35;
  margin-bottom: 16px;
}

.live-ppt-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.live-ppt-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lpc-k { font-size: 11px; color: #64748b; }
.lpc-v { font-size: 16px; font-weight: 800; color: #059669; }
.lpc-d { font-size: 11px; color: #475569; }

.live-pip-camera {
  position: absolute;
  right: 16px;
  bottom: 52px;
  width: 196px;
  padding: 12px 10px 8px;
  border-radius: 10px;
  background: linear-gradient(145deg, #1e293b 0%, #0f172a 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.28);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.4);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  z-index: 4;
}

.pip-avatars {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pip-person {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}

.pip-av {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 1.5px solid rgba(255, 255, 255, 0.4);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;
}

.pip-av.is-guest-fb {
  background: #059669;
}

.pip-nm {
  font-size: 10.5px;
  color: #e2e8f0;
}

.pip-live-cap {
  font-size: 10px;
  color: #94a3b8;
}

.guest-inline-label {
  color: #059669;
  font-weight: 600;
}

.chat-role.is-assistant {
  color: #1d4ed8;
  background: #eff6ff;
  border-color: #bfdbfe;
}
</style>
