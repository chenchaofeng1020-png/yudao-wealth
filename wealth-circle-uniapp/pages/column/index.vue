<template>
  <view class="academy-page">
    <!-- 顶部状态栏安全区衬底 -->
    <view class="status-bar-spacer"></view>

    <!-- 1. 顶部吸顶融合导航（克制标题 + 快捷入口 + 原生下划线 Tab） -->
    <view class="academy-top-header">
      <view class="header-brand-row">
        <text class="academy-title">学院</text>
        <view class="header-actions-row">
          <view class="header-asset-btn" @tap="openUnlockedDrawer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
            <text class="asset-btn-label">已购</text>
            <text class="asset-btn-count num-tabular">{{ unlockedTotalCount }}</text>
          </view>

          <view class="header-icon-btn" @tap="openSearchDrawer" aria-label="搜索">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1e293b" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </view>
        </view>
      </view>

      <!-- 原生级下划线导航栏 -->
      <view class="lens-tabs-row">
        <view
          v-for="lens in lensOptions"
          :key="lens.key"
          class="lens-tab-item"
          :class="{ 'is-active': activeLens === lens.key }"
          @tap="switchLens(lens.key)"
        >
          <view class="lens-tab-label-wrap">
            <text class="lens-tab-text">{{ lens.label }}</text>
            <view
              v-if="lens.key === 'live' && liveSpotlight && liveSpotlight.status === 'live'"
              class="lens-live-dot"
            ></view>
          </view>
          <view class="lens-tab-indicator"></view>
        </view>
      </view>
    </view>

    <!-- ==================== 视图 A：全部（学院聚合大厅） ==================== -->
    <view v-if="activeLens === 'all'" class="hub-container">
      <!-- 1. 直播演播焦点舞台 -->
      <view class="hub-block hub-live-block">
        <view class="block-head">
          <text class="block-title">直播与回放</text>
          <view class="block-more" @tap="switchLens('live')">
            <text class="block-more-txt">全部</text>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </view>
        </view>

        <!-- 自适应演播主卡（多场并发时切换为顶部轮播） -->
        <view v-if="heroLiveList.length" class="hero-carousel-wrap is-hub">
          <swiper
            v-if="heroLiveList.length > 1"
            class="hero-swiper"
            :current="heroSwiperIdx"
            :autoplay="true"
            :interval="4500"
            :duration="420"
            :circular="true"
            @change="onHeroSwiperChange"
          >
            <swiper-item v-for="item in heroLiveList" :key="item.id">
              <view class="studio-hero-card is-in-swiper" @tap="goLiveDetail(item)">
                <image :src="item.cover" class="studio-hero-bg" mode="aspectFill" />
                <view class="studio-hero-scrim"></view>

                <view class="studio-hero-content">
                  <view class="studio-top-meta">
                    <view class="studio-status-pill" :class="'is-' + getHeroCardMode(item)">
                      <view v-if="getHeroCardMode(item) === 'live'" class="live-eq-bars">
                        <view class="eq-bar b1"></view>
                        <view class="eq-bar b2"></view>
                        <view class="eq-bar b3"></view>
                      </view>
                      <view v-else class="status-dot-mini" :class="'is-' + getHeroCardMode(item)"></view>
                      <text class="studio-status-txt num-tabular">{{ getHeroCardHud(item) }}</text>
                    </view>
                    <text class="studio-cat-tag">{{ item.columnTag }}</text>
                  </view>

                  <view class="studio-bottom-block">
                    <text class="studio-hero-title">{{ item.title }}</text>
                    <view class="studio-hero-footer">
                      <view class="studio-speaker">
                        <image :src="item.creatorAvatar" class="speaker-avatar" mode="aspectFill" />
                        <text class="speaker-name">{{ item.creator }}</text>
                      </view>

                      <view v-if="getHeroCardMode(item) === 'live'" class="studio-cta is-live">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="6 4 20 12 6 20 6 4"></polygon>
                        </svg>
                        <text class="studio-cta-txt">进入直播间</text>
                      </view>
                      <view
                        v-else-if="getHeroCardMode(item) === 'upcoming'"
                        class="studio-cta"
                        :class="isLiveReserved(item.id) ? 'is-muted' : 'is-live'"
                        @tap.stop="learningActions.toggleLiveReserve(item)"
                      >
                        <text class="studio-cta-txt">{{ isLiveReserved(item.id) ? '已预约' : '预约直播' }}</text>
                      </view>
                      <view v-else class="studio-cta is-live">
                        <text class="studio-cta-txt">观看回放</text>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
            </swiper-item>
          </swiper>

          <view v-else class="studio-hero-card is-in-swiper" @tap="goLiveDetail(heroLiveList[0])">
            <image :src="heroLiveList[0].cover" class="studio-hero-bg" mode="aspectFill" />
            <view class="studio-hero-scrim"></view>

            <view class="studio-hero-content">
              <view class="studio-top-meta">
                <view class="studio-status-pill" :class="'is-' + getHeroCardMode(heroLiveList[0])">
                  <view v-if="getHeroCardMode(heroLiveList[0]) === 'live'" class="live-eq-bars">
                    <view class="eq-bar b1"></view>
                    <view class="eq-bar b2"></view>
                    <view class="eq-bar b3"></view>
                  </view>
                  <view v-else class="status-dot-mini" :class="'is-' + getHeroCardMode(heroLiveList[0])"></view>
                  <text class="studio-status-txt num-tabular">{{ getHeroCardHud(heroLiveList[0]) }}</text>
                </view>
                <text class="studio-cat-tag">{{ heroLiveList[0].columnTag }}</text>
              </view>

              <view class="studio-bottom-block">
                <text class="studio-hero-title">{{ heroLiveList[0].title }}</text>
                <view class="studio-hero-footer">
                  <view class="studio-speaker">
                    <image :src="heroLiveList[0].creatorAvatar" class="speaker-avatar" mode="aspectFill" />
                    <text class="speaker-name">{{ heroLiveList[0].creator }}</text>
                  </view>

                  <view v-if="getHeroCardMode(heroLiveList[0]) === 'live'" class="studio-cta is-live">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4"></polygon>
                    </svg>
                    <text class="studio-cta-txt">进入直播间</text>
                  </view>
                  <view
                    v-else-if="getHeroCardMode(heroLiveList[0]) === 'upcoming'"
                    class="studio-cta"
                    :class="isLiveReserved(heroLiveList[0].id) ? 'is-muted' : 'is-live'"
                    @tap.stop="learningActions.toggleLiveReserve(heroLiveList[0])"
                  >
                    <text class="studio-cta-txt">{{ isLiveReserved(heroLiveList[0].id) ? '已预约' : '预约直播' }}</text>
                  </view>
                  <view v-else class="studio-cta is-live">
                    <text class="studio-cta-txt">观看回放</text>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <view v-if="heroLiveList.length > 1" class="hero-dots-row">
            <view
              v-for="(item, idx) in heroLiveList"
              :key="item.id"
              class="hero-dot"
              :class="{ 'is-active': heroSwiperIdx === idx }"
              @tap="heroSwiperIdx = idx"
            ></view>
          </view>
        </view>

        <!-- 近期回放与竖屏直播贴边横滑轨道 -->
        <scroll-view class="bleed-scroll-rail replay-rail" :scroll-x="true" :show-scrollbar="false">
          <view class="rail-track">
            <view
              v-for="rep in hubLiveRailItems"
              :key="rep.id"
              class="replay-card-mini"
              @tap="goLiveDetail(rep)"
            >
              <view class="replay-thumb-box">
                <image :src="rep.cover" class="replay-thumb-img" mode="aspectFill" />
                <view class="replay-thumb-scrim"></view>
                <view class="replay-corner-pill">
                  <view
                    class="corner-dot"
                    :class="rep.status === 'live' ? 'is-live' : getReplayBadgeClass(rep)"
                  ></view>
                  <text class="corner-txt num-tabular">
                    {{ rep.status === 'live' ? '直播中' : getReplayCornerLabel(rep) }}
                  </text>
                </view>
                <text class="replay-dur-txt num-tabular">
                  {{ rep.status === 'live' ? `${rep.participantsCount}在线` : formatShortDuration(rep.recordDuration) }}
                </text>
              </view>
              <text class="replay-mini-title">{{ rep.title }}</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- 2. 体系课程贴边横滑橱窗 -->
      <view class="hub-block hub-course-block">
        <view class="block-head">
          <text class="block-title">体系课程</text>
          <view class="block-more" @tap="switchLens('course')">
            <text class="block-more-txt num-tabular">全部 {{ coursesList.length }}</text>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </view>
        </view>

        <scroll-view class="bleed-scroll-rail course-rail" :scroll-x="true" :show-scrollbar="false">
          <view class="rail-track">
            <view
              v-for="course in hubOrderedCourses"
              :key="course.id"
              class="course-rail-card"
              @tap="goCourseDetail(course)"
            >
              <view class="course-rail-cover-wrap">
                <image :src="course.cover" class="course-rail-cover" mode="aspectFill" />
                <view class="course-rail-scrim"></view>
                <view class="course-level-tag">
                  <text class="course-level-txt">{{ course.level }}</text>
                </view>
                <text class="course-rail-meta num-tabular">{{ course.lessonsCount }}节 · {{ course.totalDuration }}</text>
              </view>

              <view class="course-rail-body">
                <text class="course-rail-title">{{ course.title }}</text>
                <view class="course-rail-author-row">
                  <image :src="course.instructorAvatar" class="author-tiny-avatar" mode="aspectFill" />
                  <text class="course-rail-author">{{ course.instructor }}</text>
                </view>

                <!-- 已购课程：进度条 + 继续学习 -->
                <view v-if="isCourseUnlocked(course)" class="course-rail-progress">
                  <view class="progress-track">
                    <view
                      class="progress-fill"
                      :style="{ width: getCourseProgressPct(course) + '%' }"
                    ></view>
                  </view>
                  <view class="progress-info-row">
                    <text class="progress-txt num-tabular">已学 {{ getCourseCompletedCount(course) }}/{{ course.lessonsCount }} 节</text>
                    <text class="progress-go">继续 ›</text>
                  </view>
                </view>

                <!-- 未购课程：克制价格与人数 -->
                <view v-else class="course-rail-price-row">
                  <template v-if="!isIosPayChannel">
                    <view class="price-inline num-tabular">
                      <text class="price-sym">¥</text>
                      <text class="price-num">{{ course.price }}</text>
                      <text v-if="course.originPrice" class="price-old">¥{{ course.originPrice }}</text>
                    </view>
                    <text class="students-count num-tabular">{{ course.studentsCount }}人在学</text>
                  </template>
                  <template v-else>
                    <text class="students-count num-tabular">{{ course.studentsCount }}人在学</text>
                    <text class="ios-lock-txt">未解锁</text>
                  </template>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- ==================== 视图 B：直播与回放专场 ==================== -->
    <view v-else-if="activeLens === 'live'" class="lens-pane">
      <!-- 1. 焦点演播主卡（多场直播并发时自动轮播，单场时静态展示） -->
      <view v-if="heroLiveList.length" class="hero-carousel-wrap is-tall">
        <swiper
          v-if="heroLiveList.length > 1"
          class="hero-swiper is-tall"
          :current="heroSwiperIdx"
          :autoplay="true"
          :interval="4500"
          :duration="420"
          :circular="true"
          @change="onHeroSwiperChange"
        >
          <swiper-item v-for="item in heroLiveList" :key="item.id">
            <view class="studio-hero-card is-tall is-in-swiper" @tap="goLiveDetail(item)">
              <image :src="item.cover" class="studio-hero-bg" mode="aspectFill" />
              <view class="studio-hero-scrim"></view>
              <view class="studio-hero-content">
                <view class="studio-top-meta">
                  <view class="studio-status-pill" :class="'is-' + getHeroCardMode(item)">
                    <view v-if="getHeroCardMode(item) === 'live'" class="live-eq-bars">
                      <view class="eq-bar b1"></view>
                      <view class="eq-bar b2"></view>
                      <view class="eq-bar b3"></view>
                    </view>
                    <view v-else class="status-dot-mini" :class="'is-' + getHeroCardMode(item)"></view>
                    <text class="studio-status-txt num-tabular">{{ getHeroCardHud(item) }}</text>
                  </view>
                  <text class="studio-cat-tag">{{ item.columnTag }}</text>
                </view>

                <view class="studio-bottom-block">
                  <text class="studio-hero-title">{{ item.title }}</text>
                  <view class="studio-hero-footer">
                    <view class="studio-speaker">
                      <image :src="item.creatorAvatar" class="speaker-avatar" mode="aspectFill" />
                      <text class="speaker-name">{{ item.creator }}</text>
                    </view>
                    <view v-if="getHeroCardMode(item) === 'live'" class="studio-cta is-live">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4"></polygon>
                      </svg>
                      <text class="studio-cta-txt">进入直播间</text>
                    </view>
                    <view
                      v-else-if="getHeroCardMode(item) === 'upcoming'"
                      class="studio-cta"
                      :class="isLiveReserved(item.id) ? 'is-muted' : 'is-live'"
                      @tap.stop="learningActions.toggleLiveReserve(item)"
                    >
                      <text class="studio-cta-txt">{{ isLiveReserved(item.id) ? '已预约' : '预约直播' }}</text>
                    </view>
                    <view v-else class="studio-cta is-live">
                      <text class="studio-cta-txt">观看回放</text>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </swiper-item>
        </swiper>

        <view v-else class="studio-hero-card is-tall is-in-swiper" @tap="goLiveDetail(heroLiveList[0])">
          <image :src="heroLiveList[0].cover" class="studio-hero-bg" mode="aspectFill" />
          <view class="studio-hero-scrim"></view>
          <view class="studio-hero-content">
            <view class="studio-top-meta">
              <view class="studio-status-pill" :class="'is-' + getHeroCardMode(heroLiveList[0])">
                <view v-if="getHeroCardMode(heroLiveList[0]) === 'live'" class="live-eq-bars">
                  <view class="eq-bar b1"></view>
                  <view class="eq-bar b2"></view>
                  <view class="eq-bar b3"></view>
                </view>
                <view v-else class="status-dot-mini" :class="'is-' + getHeroCardMode(heroLiveList[0])"></view>
                <text class="studio-status-txt num-tabular">{{ getHeroCardHud(heroLiveList[0]) }}</text>
              </view>
              <text class="studio-cat-tag">{{ heroLiveList[0].columnTag }}</text>
            </view>

            <view class="studio-bottom-block">
              <text class="studio-hero-title">{{ heroLiveList[0].title }}</text>
              <view class="studio-hero-footer">
                <view class="studio-speaker">
                  <image :src="heroLiveList[0].creatorAvatar" class="speaker-avatar" mode="aspectFill" />
                  <text class="speaker-name">{{ heroLiveList[0].creator }}</text>
                </view>
                <view v-if="getHeroCardMode(heroLiveList[0]) === 'live'" class="studio-cta is-live">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4"></polygon>
                  </svg>
                  <text class="studio-cta-txt">进入直播间</text>
                </view>
                <view
                  v-else-if="getHeroCardMode(heroLiveList[0]) === 'upcoming'"
                  class="studio-cta"
                  :class="isLiveReserved(heroLiveList[0].id) ? 'is-muted' : 'is-live'"
                  @tap.stop="learningActions.toggleLiveReserve(heroLiveList[0])"
                >
                  <text class="studio-cta-txt">{{ isLiveReserved(heroLiveList[0].id) ? '已预约' : '预约直播' }}</text>
                </view>
                <view v-else class="studio-cta is-live">
                  <text class="studio-cta-txt">观看回放</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view v-if="heroLiveList.length > 1" class="hero-dots-row">
          <view
            v-for="(item, idx) in heroLiveList"
            :key="item.id"
            class="hero-dot"
            :class="{ 'is-active': heroSwiperIdx === idx }"
            @tap="heroSwiperIdx = idx"
          ></view>
        </view>
      </view>

      <!-- 2. 直播排期（精致 iOS 分组日程卡） -->
      <view class="pane-section-head">
        <text class="block-title">直播排期</text>
        <text class="pane-head-meta num-tabular">{{ liveUpcomingList.length }} 场预告</text>
      </view>

      <view class="schedule-grouped-card">
        <view
          v-for="(item, idx) in liveUpcomingList"
          :key="item.id"
          class="schedule-row"
          :class="{ 'is-last': idx === liveUpcomingList.length - 1 }"
          @tap="goLiveDetail(item)"
        >
          <text class="schedule-topic">{{ item.title }}</text>

          <view class="schedule-bottom-row">
            <view class="schedule-meta-left">
              <text class="schedule-time-pill num-tabular">{{ item.dateBadge }} {{ item.timeBadge }}</text>
              <image :src="item.creatorAvatar" class="schedule-avatar" mode="aspectFill" />
              <text class="schedule-speaker">{{ item.creator }}</text>
              <text class="meta-sep">·</text>
              <text class="schedule-cnt num-tabular">{{ item.participantsCount }}人预约</text>
            </view>

            <view
              class="schedule-action-pill"
              :class="{ 'is-reserved': isLiveReserved(item.id) }"
              @tap.stop="learningActions.toggleLiveReserve(item)"
            >
              <text class="schedule-action-txt">{{ isLiveReserved(item.id) ? '已预约' : '预约' }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 3. 往期回放（单行不换行横向筛选 + 精致列表） -->
      <view class="pane-section-head is-spaced">
        <text class="block-title">往期回放</text>
        <view class="access-dropdown-wrap">
          <view v-if="accessMenuOpen" class="dropdown-backdrop" @tap="accessMenuOpen = false"></view>
          <view class="access-switch-btn" :class="{ 'is-open': accessMenuOpen }" @tap.stop="accessMenuOpen = !accessMenuOpen">
            <text class="access-switch-txt">{{ currentReplayAccessLabel }}</text>
            <svg
              class="access-chevron"
              :class="{ 'is-open': accessMenuOpen }"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.3"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </view>

          <view v-if="accessMenuOpen" class="access-dropdown-menu" @tap.stop>
            <view
              v-for="opt in replayAccessOptions"
              :key="opt.key"
              class="access-dropdown-item"
              :class="{ 'is-active': replayAccessFilter === opt.key }"
              @tap="selectReplayAccessFilter(opt.key)"
            >
              <text class="access-dropdown-txt">{{ opt.label }}</text>
              <svg
                v-if="replayAccessFilter === opt.key"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#059669"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </view>
          </view>
        </view>
      </view>

      <scroll-view class="chips-scroll-bar" :scroll-x="true" :show-scrollbar="false">
        <view class="chips-track">
          <view
            class="chip-pill"
            :class="{ 'is-active': selectedLiveCategory === '' }"
            @tap="selectedLiveCategory = ''"
          >
            <text class="chip-pill-txt">全部</text>
          </view>
          <view
            v-for="cat in liveCategories"
            :key="cat"
            class="chip-pill"
            :class="{ 'is-active': selectedLiveCategory === cat }"
            @tap="selectedLiveCategory = cat"
          >
            <text class="chip-pill-txt">{{ cat }}</text>
          </view>
        </view>
      </scroll-view>

      <view v-if="filteredReplays.length > 0" class="replay-list-card">
        <view
          v-for="(rep, idx) in filteredReplays"
          :key="rep.id"
          class="replay-list-row"
          :class="{ 'is-last': idx === filteredReplays.length - 1 }"
          @tap="goLiveDetail(rep)"
        >
          <view class="replay-list-thumb">
            <image :src="rep.cover" class="replay-thumb-img" mode="aspectFill" />
            <view class="replay-thumb-scrim"></view>
            <view class="replay-corner-pill is-compact">
              <view class="corner-dot" :class="getReplayBadgeClass(rep)"></view>
              <text class="corner-txt num-tabular">{{ getReplayCornerLabel(rep) }}</text>
            </view>
            <text class="replay-dur-txt num-tabular">{{ formatShortDuration(rep.recordDuration) }}</text>
          </view>

          <view class="replay-list-info">
            <text class="replay-list-title">{{ rep.title }}</text>
            <view class="replay-list-meta">
              <text class="replay-list-author">{{ rep.creator }}</text>
              <text class="meta-sep">·</text>
              <text class="replay-list-date num-tabular">{{ rep.scheduledStartTime.split(' ')[0] }}</text>
            </view>
            <view class="replay-list-foot">
              <text class="replay-list-cat">{{ rep.columnTag }}</text>
              <text class="replay-list-link" :class="getReplayActionClass(rep)">
                {{ getReplayActionLabel(rep) }} ›
              </text>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty-state-box">
        <text class="empty-hint">暂无符合条件的回放</text>
        <view class="btn-reset-chip" @tap="selectedLiveCategory = ''; replayAccessFilter = 'all'">
          <text class="btn-reset-txt">重置筛选</text>
        </view>
      </view>
    </view>

    <!-- ==================== 视图 C：体系课程专场 ==================== -->
    <view v-else-if="activeLens === 'course'" class="lens-pane">
      <!-- 分类筛选（强制单行不折行） -->
      <scroll-view class="chips-scroll-bar" :scroll-x="true" :show-scrollbar="false">
        <view class="chips-track">
          <view
            v-for="cat in courseCategoryTabs"
            :key="cat.key"
            class="chip-pill"
            :class="{ 'is-active': selectedCourseCategory === cat.key }"
            @tap="selectedCourseCategory = cat.key"
          >
            <text class="chip-pill-txt">{{ cat.label }}</text>
          </view>
        </view>
      </scroll-view>

      <!-- 精致书架式课程列表（对标得到 / 极客时间 / 小鹅通移动端） -->
      <view v-if="filteredCourses.length > 0" class="course-shelf-list">
        <view
          v-for="course in filteredCourses"
          :key="course.id"
          class="course-shelf-card"
          @tap="goCourseDetail(course)"
        >
          <view class="shelf-cover-wrap">
            <image :src="course.cover" class="shelf-cover-img" mode="aspectFill" />
            <view class="shelf-cover-scrim"></view>
            <text class="shelf-level-txt">{{ course.level }}</text>
            <text class="shelf-count-txt num-tabular">{{ course.lessonsCount }}节</text>
          </view>

          <view class="shelf-info-col">
            <view class="shelf-top-part">
              <text class="shelf-title">{{ course.title }}</text>
              <text class="shelf-desc">{{ course.description }}</text>
            </view>

            <view class="shelf-bottom-part">
              <view class="shelf-author-row">
                <image :src="course.instructorAvatar" class="author-tiny-avatar" mode="aspectFill" />
                <text class="shelf-author-txt">{{ course.instructor }}</text>
                <text class="meta-sep">·</text>
                <text class="shelf-dur-txt num-tabular">{{ course.totalDuration }}</text>
              </view>

              <view class="shelf-footer-row">
                <template v-if="isCourseUnlocked(course)">
                  <view class="shelf-progress-wrap">
                    <view class="progress-track is-inline">
                      <view
                        class="progress-fill"
                        :style="{ width: getCourseProgressPct(course) + '%' }"
                      ></view>
                    </view>
                    <text class="shelf-prog-txt num-tabular">{{ getCourseCompletedCount(course) }}/{{ course.lessonsCount }}节</text>
                  </view>
                  <view class="shelf-enter-btn">
                    <text class="shelf-enter-txt">继续学习</text>
                  </view>
                </template>
                <template v-else-if="!isIosPayChannel">
                  <view class="price-inline num-tabular">
                    <text class="price-sym">¥</text>
                    <text class="price-num">{{ course.price }}</text>
                    <text v-if="course.originPrice" class="price-old">¥{{ course.originPrice }}</text>
                  </view>
                  <text class="students-count num-tabular">{{ course.studentsCount }}人在学</text>
                </template>
                <template v-else>
                  <text class="students-count num-tabular">{{ course.studentsCount }}人在学</text>
                  <text class="ios-lock-txt">未解锁</text>
                </template>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty-state-box">
        <text class="empty-hint">暂无符合分类的课程</text>
        <view class="btn-reset-chip" @tap="selectedCourseCategory = 'all'">
          <text class="btn-reset-txt">查看全部课程</text>
        </view>
      </view>
    </view>

    <!-- ==================== 视图 D：深度专栏（按专栏分组整合查看） ==================== -->
    <view v-if="activeLens === 'all' || activeLens === 'column'" class="wx-column-section" :class="{ 'is-standalone': activeLens === 'column' }">
      <view v-if="activeLens === 'all'" class="wx-section-head">
        <text class="block-title">深度专栏</text>
        <view class="block-more" @tap="switchLens('column')">
          <text class="block-more-txt num-tabular">{{ sortedColumns.length }} 个专栏</text>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </view>
      </view>

      <!-- 横向单行专栏分组栏 + 右侧极简无边框全部分组图标 -->
      <view class="col-group-nav-bar" :class="{ 'is-sticky': activeLens === 'column' }">
        <scroll-view
          class="col-group-scroll"
          :scroll-x="true"
          :show-scrollbar="false"
          :scroll-into-view="groupScrollAnchor"
          :scroll-with-animation="true"
          @wheel="onGroupBarWheel"
        >
          <view class="col-group-track">
            <view
              v-for="col in sortedColumns"
              :key="col.id"
              :id="'col-tab-' + col.id"
              class="chip-pill"
              :class="{ 'is-active': selectedColumnId === col.id }"
              @tap="selectColumnGroup(col.id)"
            >
              <text class="chip-pill-txt">{{ col.title }}</text>
            </view>
          </view>
        </scroll-view>

        <view class="col-group-all-wrap">
          <view class="col-group-fade"></view>
          <view
            class="col-group-all-btn"
            aria-label="查看全部分组"
            @tap="openAllGroupsSheet"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
              <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
              <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
              <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
            </svg>
          </view>
        </view>
      </view>

      <!-- 当前专栏整合文章列表 -->
      <view v-if="visibleColumnArticles.length > 0" class="wx-article-feed">
        <view
          v-for="item in visibleColumnArticles"
          :key="item.chapter.id"
          class="wx-article-card"
          :class="{ 'is-read': isArticleRead(item.chapter.id) }"
          @tap="handleOpenChapter(item.col.id, item.chapter.id)"
        >
          <!-- 主内容行：左标题摘要 + 右侧封面图 -->
          <view class="wx-art-body-row">
            <view class="wx-art-left">
              <text
                class="wx-art-title"
                :class="{ 'is-read': isArticleRead(item.chapter.id) }"
              >
                <text v-if="isNewBadge(item.chapter)" class="wx-art-new">新</text>{{ item.chapter.title }}
              </text>
              <text
                v-if="item.chapter.summary"
                class="wx-art-summary"
                :class="{ 'is-read': isArticleRead(item.chapter.id) }"
              >
                {{ item.chapter.summary }}
              </text>
            </view>

            <image :src="item.thumb" class="wx-art-thumb" mode="aspectFill" />
          </view>

          <!-- 底部作者与状态行 -->
          <view class="wx-art-meta-row">
            <view class="wx-art-meta-left">
              <image :src="item.avatar" class="wx-art-avatar" mode="aspectFill" />
              <text class="wx-art-author" :class="{ 'is-read': isArticleRead(item.chapter.id) }">{{ item.author }}</text>
              <template v-if="item.chapter.createdAt">
                <text class="wx-art-dot">·</text>
                <text class="wx-art-date num-tabular">{{ item.chapter.createdAt.split(' ')[0] }}</text>
              </template>
            </view>
            <view class="wx-art-meta-right">
              <text v-if="item.chapter.isFreeTrial && !isVipOrAbove" class="wx-art-trial">试读</text>
              <view v-if="!isArticleRead(item.chapter.id)" class="wx-art-unread-dot"></view>
              <text v-else class="wx-art-read-txt">已读</text>
            </view>
          </view>
        </view>

        <!-- 全部大厅底部进入完整专栏目录 -->
        <view
          v-if="activeLens === 'all' && activeColumnArticles.length > visibleColumnArticles.length"
          class="wx-view-all-btn"
          @tap="switchLens('column')"
        >
          <text class="wx-view-all-txt num-tabular">查看本专栏全部 {{ activeColumnArticles.length }} 篇 ›</text>
        </view>
      </view>

      <view v-else class="empty-state-box">
        <text class="empty-hint">该专栏暂无收录文章</text>
      </view>
    </view>

    <!-- 轻量工具面板 A：已购与可看（层级高于 TabBar，不再被遮挡） -->
    <view v-if="isUnlockedDrawerOpen" class="utility-mask" @tap="isUnlockedDrawerOpen = false">
      <view class="utility-sheet" @tap.stop>
        <view class="sheet-drag-bar"></view>
        <view class="utility-head">
          <text class="utility-title">已购与可看</text>
          <view class="utility-close" @tap="isUnlockedDrawerOpen = false">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </view>
        </view>

        <scroll-view class="utility-scroll" scroll-y="true">
          <view class="unlocked-group">
            <text class="unlocked-group-label num-tabular">体系课程 ({{ unlockedCoursesList.length }})</text>
            <view
              v-for="c in unlockedCoursesList"
              :key="c.id"
              class="unlocked-row"
              @tap="isUnlockedDrawerOpen = false; goCourseDetail(c)"
            >
              <image :src="c.cover" class="unlocked-thumb" mode="aspectFill" />
              <view class="unlocked-info">
                <text class="unlocked-title">{{ c.title }}</text>
                <text class="unlocked-sub num-tabular">已学 {{ getCourseCompletedCount(c) }}/{{ c.lessonsCount }} 节</text>
              </view>
              <text class="unlocked-go">继续 ›</text>
            </view>
          </view>

          <view class="unlocked-group">
            <text class="unlocked-group-label num-tabular">可看回放 ({{ unlockedReplaysList.length }})</text>
            <view
              v-for="r in unlockedReplaysList"
              :key="r.id"
              class="unlocked-row"
              @tap="isUnlockedDrawerOpen = false; goLiveDetail(r)"
            >
              <image :src="r.cover" class="unlocked-thumb" mode="aspectFill" />
              <view class="unlocked-info">
                <text class="unlocked-title">{{ r.title }}</text>
                <text class="unlocked-sub num-tabular">{{ getReplayCornerLabel(r) }} · {{ r.recordDuration }}</text>
              </view>
              <text class="unlocked-go">观看 ›</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 轻量工具面板 B：学院全局搜索（层级高于 TabBar） -->
    <view v-if="isSearchOpen" class="utility-mask" @tap="isSearchOpen = false">
      <view class="utility-sheet is-tall" @tap.stop>
        <view class="sheet-drag-bar"></view>
        <view class="search-bar-header">
          <view class="search-input-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              v-model="academySearchQuery"
              class="search-field-input"
              type="text"
              placeholder="搜索课程、直播或专栏"
              :focus="isSearchOpen"
            />
            <text v-if="academySearchQuery" class="search-clear-btn" @tap="academySearchQuery = ''">清空</text>
          </view>
          <text class="search-cancel-btn" @tap="isSearchOpen = false">取消</text>
        </view>

        <scroll-view class="utility-scroll" scroll-y="true">
          <view v-if="!academySearchQuery.trim()" class="search-empty-tip">
            <text class="empty-hint">输入关键词检索课程、直播回放或专栏</text>
          </view>

          <view v-else-if="searchTotalCount === 0" class="search-empty-tip">
            <text class="empty-hint">未找到相关内容</text>
          </view>

          <view v-else class="search-results-wrap">
            <view v-if="searchMatchedCourses.length" class="search-group">
              <text class="search-group-title">体系课程</text>
              <view
                v-for="c in searchMatchedCourses"
                :key="c.id"
                class="search-result-row"
                @tap="isSearchOpen = false; goCourseDetail(c)"
              >
                <text class="result-badge is-course">课程</text>
                <text class="result-title">{{ c.title }}</text>
              </view>
            </view>

            <view v-if="searchMatchedLives.length" class="search-group">
              <text class="search-group-title">直播与回放</text>
              <view
                v-for="l in searchMatchedLives"
                :key="l.id"
                class="search-result-row"
                @tap="isSearchOpen = false; goLiveDetail(l)"
              >
                <text class="result-badge is-live">{{ l.status === 'finished' ? '回放' : '直播' }}</text>
                <text class="result-title">{{ l.title }}</text>
              </view>
            </view>

            <view v-if="searchMatchedChapters.length" class="search-group">
              <text class="search-group-title">专栏文章</text>
              <view
                v-for="item in searchMatchedChapters"
                :key="item.chapter.id"
                class="search-result-row"
                @tap="isSearchOpen = false; handleOpenChapter(item.col.id, item.chapter.id)"
              >
                <text class="result-badge is-column">专栏</text>
                <text class="result-title">{{ item.chapter.title }}</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 轻量工具面板 C：全部分组底部抽屉（层级高于 TabBar） -->
    <view v-if="isAllGroupsOpen" class="utility-mask" @tap="isAllGroupsOpen = false">
      <view class="utility-sheet" @tap.stop>
        <view class="sheet-drag-bar"></view>
        <view class="utility-head">
          <view class="groups-sheet-title-wrap">
            <text class="utility-title">全部分组</text>
            <text class="groups-sheet-count num-tabular">{{ sortedColumns.length }}</text>
          </view>
          <view class="utility-close" @tap="isAllGroupsOpen = false">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </view>
        </view>

        <scroll-view class="utility-scroll" scroll-y="true">
          <view class="col-groups-grid">
            <view
              v-for="col in sortedColumns"
              :key="col.id"
              class="col-group-grid-card"
              :class="{ 'is-active': selectedColumnId === col.id }"
              @tap="handlePickGroupFromSheet(col.id)"
            >
              <text class="col-group-card-title">{{ col.title }}</text>
              <view class="col-group-card-foot">
                <text class="col-group-card-meta num-tabular">{{ (col.chapters || []).length }} 篇</text>
                <svg
                  v-if="selectedColumnId === col.id"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#059669"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <text
                  v-else-if="getColumnUnreadCount(col) > 0"
                  class="col-group-card-unread num-tabular"
                >{{ getColumnUnreadCount(col) }} 未读</text>
                <text v-else class="col-group-card-read">已读</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 专栏分享与 VIP 开通弹窗 -->
    <ColumnShareModal />
    <VipJoinModal />
  </view>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { appState, actions, isVipOrAbove, isIosPayChannel } from '@/store/community.js';
import {
  learningState,
  learningActions,
  isCourseUnlocked,
  getCourseCompletedCount,
  getCourseProgressPct,
  isWithin7Days,
  isReplayPurchased,
  canWatchReplay,
  isLiveReserved,
  formatShortDuration,
  unlockedCoursesList,
  unlockedReplaysList,
  unlockedTotalCount
} from '@/store/learning.js';
import ColumnShareModal from '@/components/ColumnShareModal.vue';
import VipJoinModal from '@/components/VipJoinModal.vue';

// ---------------- 视图 Tab 切换 ----------------
const activeLens = ref('all');
const lensOptions = [
  { key: 'all', label: '全部' },
  { key: 'live', label: '直播' },
  { key: 'course', label: '课程' },
  { key: 'column', label: '专栏' }
];

const switchLens = (key) => {
  if (activeLens.value === key) return;
  activeLens.value = key;
  closePopovers();
  uni.pageScrollTo({ scrollTop: 0, duration: 0 });
};

// ---------------- 跳转二级详情页（彻底取代抽屉） ----------------
const goCourseDetail = (course) => {
  if (!course) return;
  uni.navigateTo({
    url: `/pages/column/course-detail?id=${encodeURIComponent(course.id)}`
  });
};

const goLiveDetail = (item) => {
  if (!item) return;
  uni.navigateTo({
    url: `/pages/column/live-detail?id=${encodeURIComponent(item.id)}`
  });
};

// ---------------- 直播与回放数据 ----------------
const liveCategories = computed(() => learningState.liveCategories);
const liveSpotlight = computed(() => learningState.liveSpotlight);
const livePortrait = computed(() => learningState.livePortrait);
const liveUpcomingList = computed(() => learningState.liveUpcomingList);
const liveReplayList = computed(() => learningState.liveReplayList);

const hubLiveRailItems = computed(() => {
  return liveReplayList.value.slice(0, 6);
});

const selectedLiveCategory = ref('');
const replayAccessFilter = ref('all');
const accessMenuOpen = ref(false);
const replayAccessOptions = [
  { key: 'all', label: '全部' },
  { key: 'free7d', label: '7天限免' },
  { key: 'unlocked', label: '已解锁' }
];

const currentReplayAccessLabel = computed(() => {
  const found = replayAccessOptions.find(o => o.key === replayAccessFilter.value);
  return found ? found.label : '全部';
});

const selectReplayAccessFilter = (key) => {
  replayAccessFilter.value = key;
  accessMenuOpen.value = false;
};

const heroSwiperIdx = ref(0);

const heroLiveList = computed(() => {
  const liveItems = [];
  const seen = new Set();
  [liveSpotlight.value, livePortrait.value].forEach(item => {
    if (item && item.status === 'live' && !seen.has(item.id)) {
      seen.add(item.id);
      liveItems.push(item);
    }
  });
  if (liveItems.length > 0) return liveItems;
  if (liveUpcomingList.value.length > 0) return [liveUpcomingList.value[0]];
  if (liveReplayList.value.length > 0) return [liveReplayList.value[0]];
  return [];
});

const onHeroSwiperChange = (e) => {
  heroSwiperIdx.value = e?.detail?.current ?? 0;
};

const getHeroCardMode = (item) => {
  if (!item) return 'replay';
  if (item.status === 'live') return 'live';
  if (item.status === 'upcoming') return 'upcoming';
  return 'replay';
};

const getHeroCardHud = (item) => {
  if (!item) return '';
  if (item.status === 'live') return '直播中';
  if (item.status === 'upcoming') return `预告 · ${item.dateBadge} ${item.timeBadge}`;
  const remain = Math.max(1, 7 - (item.daysSinceShelf || 1));
  return isWithin7Days(item) ? `最新回放 · 限免剩${remain}天` : '精选回放';
};

const getReplayBadgeClass = (rep) => {
  if (isReplayPurchased(rep)) return 'is-unlocked';
  if (isWithin7Days(rep)) return 'is-free';
  return 'is-paid';
};

const getReplayCornerLabel = (rep) => {
  if (isReplayPurchased(rep)) return '已解锁';
  if (isWithin7Days(rep)) {
    const remain = Math.max(1, 7 - (rep.daysSinceShelf || 1));
    return `限免剩${remain}天`;
  }
  return isIosPayChannel.value ? '单场解锁' : `¥${rep.replayPrice || 49}`;
};

const getReplayActionLabel = (rep) => {
  if (canWatchReplay(rep)) return '观看回放';
  if (isIosPayChannel.value) return '未解锁';
  if (isWithin7Days(rep) && !isVipOrAbove.value) return '会员免费';
  return `¥${rep.replayPrice || 49} 解锁`;
};

const getReplayActionClass = (rep) => {
  return canWatchReplay(rep) ? 'is-green' : 'is-amber';
};

const filteredReplays = computed(() => {
  return liveReplayList.value.filter(rep => {
    if (selectedLiveCategory.value && rep.columnTag !== selectedLiveCategory.value) return false;
    if (replayAccessFilter.value === 'free7d') return isWithin7Days(rep);
    if (replayAccessFilter.value === 'unlocked') return isReplayPurchased(rep);
    return true;
  });
});

// ---------------- 课程数据 ----------------
const coursesList = computed(() => learningState.courses);
const selectedCourseCategory = ref('all');
const courseCategoryTabs = [
  { key: 'all', label: '全部' },
  { key: 'foundation', label: '基础与工具' },
  { key: 'market', label: '市场与产业' },
  { key: 'strategy', label: '组合与风控' },
  { key: 'purchased', label: '已购课程' }
];

const hubOrderedCourses = computed(() => {
  return [...coursesList.value].sort((a, b) => {
    const ua = isCourseUnlocked(a) ? 1 : 0;
    const ub = isCourseUnlocked(b) ? 1 : 0;
    return ub - ua;
  });
});

const filteredCourses = computed(() => {
  if (selectedCourseCategory.value === 'all') return coursesList.value;
  if (selectedCourseCategory.value === 'purchased') {
    return coursesList.value.filter(c => isCourseUnlocked(c));
  }
  return coursesList.value.filter(c => c.category === selectedCourseCategory.value);
});

// ---------------- 已购与全局搜索 ----------------
const isUnlockedDrawerOpen = ref(false);
const isSearchOpen = ref(false);
const academySearchQuery = ref('');

const openUnlockedDrawer = () => {
  isUnlockedDrawerOpen.value = true;
};

const openSearchDrawer = () => {
  isSearchOpen.value = true;
};

const searchMatchedCourses = computed(() => {
  const q = academySearchQuery.value.trim().toLowerCase();
  if (!q) return [];
  return coursesList.value.filter(c => c.title.toLowerCase().includes(q) || c.instructor.toLowerCase().includes(q));
});

const searchMatchedLives = computed(() => {
  const q = academySearchQuery.value.trim().toLowerCase();
  if (!q) return [];
  const all = [
    ...(liveSpotlight.value ? [liveSpotlight.value] : []),
    ...liveUpcomingList.value,
    ...liveReplayList.value
  ];
  return all.filter(l => l.title.toLowerCase().includes(q) || l.creator.toLowerCase().includes(q));
});

const searchMatchedChapters = computed(() => {
  const q = academySearchQuery.value.trim().toLowerCase();
  if (!q) return [];
  const matches = [];
  (appState.columns || []).forEach(col => {
    (col.chapters || []).forEach(chapter => {
      if (chapter.title.toLowerCase().includes(q)) {
        matches.push({ col, chapter });
      }
    });
  });
  return matches.slice(0, 12);
});

const searchTotalCount = computed(() => {
  return searchMatchedCourses.value.length + searchMatchedLives.value.length + searchMatchedChapters.value.length;
});

// ---------------- 深度专栏（对齐 PC 端：按专栏分组整合查看，无「全部」） ----------------
const sortedColumns = computed(() => {
  return [...(appState.columns || [])].sort((a, b) => (b.sortNo ?? 0) - (a.sortNo ?? 0));
});

const selectedColumnId = ref('');
const groupScrollAnchor = ref('');
const isAllGroupsOpen = ref(false);

watch(
  sortedColumns,
  (cols) => {
    if (!cols.length) {
      selectedColumnId.value = '';
      return;
    }
    const exists = cols.some(c => c.id === selectedColumnId.value);
    if (!exists) {
      selectedColumnId.value = cols[0].id;
    }
  },
  { immediate: true }
);

const syncGroupScrollAnchor = (colId) => {
  if (!colId) return;
  groupScrollAnchor.value = '';
  nextTick(() => {
    groupScrollAnchor.value = `col-tab-${colId}`;
  });
};

const selectColumnGroup = (colId) => {
  if (!colId) return;
  selectedColumnId.value = colId;
  syncGroupScrollAnchor(colId);
  if (activeLens.value === 'column') {
    uni.pageScrollTo({ scrollTop: 0, duration: 120 });
  }
};

const openAllGroupsSheet = () => {
  isAllGroupsOpen.value = true;
};

const handlePickGroupFromSheet = (colId) => {
  isAllGroupsOpen.value = false;
  selectColumnGroup(colId);
};

// 桌面端鼠标滚轮在横向分组栏上可直接横向滚动
const onGroupBarWheel = (e) => {
  if (!e || typeof e.deltaY !== 'number' || Math.abs(e.deltaY) <= Math.abs(e.deltaX || 0)) return;
  const scrollContainer = e.currentTarget?.querySelector?.('.uni-scroll-view') || e.currentTarget;
  if (!scrollContainer || scrollContainer.scrollWidth <= scrollContainer.clientWidth) return;
  e.preventDefault();
  scrollContainer.scrollLeft += e.deltaY;
};

const columnAvatarPool = [
  '/static/avatar_rich.png',
  '/static/avatar_qingxi.jpg',
  '/static/ziran.jpg',
  '/static/dall2.jpg',
  '/static/dall3.jpg'
];

const subThumbPool = [
  'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=260&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=260&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=260&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=260&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1554469384-e58fac16e23a?w=260&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=260&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=260&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=260&auto=format&fit=crop&q=80'
];

const getColumnAvatar = (col, colIdx) => {
  if (col && col.authorAvatar && !col.authorAvatar.includes('avatar_mark') && !col.authorAvatar.includes('avatar_john') && !col.authorAvatar.includes('avatar_jerry')) {
    return col.authorAvatar;
  }
  return columnAvatarPool[colIdx % columnAvatarPool.length];
};

const activeColumn = computed(() => {
  return sortedColumns.value.find(c => c.id === selectedColumnId.value) || sortedColumns.value[0] || null;
});

const activeColumnIndex = computed(() => {
  if (!activeColumn.value) return 0;
  const idx = sortedColumns.value.findIndex(c => c.id === activeColumn.value.id);
  return idx >= 0 ? idx : 0;
});

const activeColumnArticles = computed(() => {
  const col = activeColumn.value;
  if (!col) return [];
  const colIdx = activeColumnIndex.value;
  const chapters = [...(col.chapters || [])].sort((a, b) => (b.sortNo ?? 0) - (a.sortNo ?? 0));
  return chapters.map((chapter, idx) => {
    const thumb = idx === 0 && col.cover
      ? col.cover
      : subThumbPool[(colIdx * 3 + idx) % subThumbPool.length];
    return {
      col,
      chapter,
      author: chapter.author || col.author,
      avatar: getColumnAvatar(col, colIdx),
      thumb
    };
  });
});

const visibleColumnArticles = computed(() => {
  if (activeLens.value === 'all') {
    return activeColumnArticles.value.slice(0, 5);
  }
  return activeColumnArticles.value;
});

const isArticleRead = (articleId) => appState.readArticleIds.includes(articleId);

const getColumnUnreadCount = (col) => {
  if (!col || !col.chapters) return 0;
  return col.chapters.filter(ch => !isArticleRead(ch.id)).length;
};

const isNewBadge = (chapter) => {
  if (isArticleRead(chapter.id) || chapter.isNew === false) return false;
  if (!chapter.createdAt) return chapter.isNew === true;
  const t = new Date(String(chapter.createdAt).replace(/-/g, '/')).getTime();
  return Date.now() - t <= 7 * 24 * 3600 * 1000;
};

const handleOpenChapter = (colId, chapterId) => {
  appState.selectedColumnId = colId;
  appState.selectedArticleId = chapterId;
  actions.markArticleRead(chapterId);
  uni.navigateTo({
    url: `/pages/column/reader?id=${chapterId}&colId=${colId}`
  });
};

const closePopovers = () => {
  accessMenuOpen.value = false;
  isAllGroupsOpen.value = false;
};
</script>

<style lang="scss">
page {
  background-color: #f6f7f9 !important;
}
</style>

<style lang="scss" scoped>
:deep(page) {
  background-color: #f6f7f9 !important;
}

.num-tabular {
  font-variant-numeric: tabular-nums;
}

.academy-page {
  --ac-bg: #f6f7f9;
  --ac-surface: #ffffff;
  --ac-inset: #f1f5f9;
  --ac-inset-active: #e2e8f0;
  --ac-hairline: rgba(15, 23, 42, 0.05);
  --ac-ink-1: #0f172a;
  --ac-ink-2: #475569;
  --ac-ink-3: #64748b;
  --ac-ink-4: #94a3b8;
  --ac-accent: #059669;
  --ac-accent-bright: #10b981;
  --ac-accent-soft: #ecfdf5;
  --ac-r-card: 8px;
  --ac-r-media: 6px;
  --ac-r-tag: 4px;

  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
  padding-bottom: calc(env(safe-area-inset-bottom) + 84px);
  background-color: var(--ac-bg);
  min-height: 100vh;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

.status-bar-spacer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  background: rgba(255, 255, 255, 0.96);
  height: constant(safe-area-inset-top);
  height: env(safe-area-inset-top);
}

/* ==================== 1. 顶部吸顶导航 ==================== */
.academy-top-header {
  position: sticky;
  top: constant(safe-area-inset-top);
  top: env(safe-area-inset-top);
  z-index: 55;
  height: 88px;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(20px) saturate(160%);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  padding: 10px 16px 0 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.06);
}

.header-brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 36px;
}

.academy-title {
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.4px;
}

.header-actions-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-asset-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 12px;
  background: var(--ac-inset);
  border-radius: 99px;
  color: var(--ac-ink-2);
  transition: transform 0.14s ease, background-color 0.14s ease;

  &:active {
    transform: scale(0.96);
    background: var(--ac-inset-active);
  }
}

.asset-btn-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ac-ink-1);
}

.asset-btn-count {
  font-size: 12px;
  font-weight: 700;
  color: var(--ac-accent);
}

.header-icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--ac-inset);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.14s ease, background-color 0.14s ease;

  &:active {
    transform: scale(0.94);
    background: var(--ac-inset-active);
  }
}

.lens-tabs-row {
  display: flex;
  align-items: flex-end;
  gap: 28px;
  height: 38px;
}

.lens-tab-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 36px;
  padding: 0 1px 9px;
  box-sizing: border-box;

  .lens-tab-indicator {
    position: absolute;
    left: 50%;
    bottom: 0;
    width: 20px;
    height: 2.5px;
    border-radius: 99px;
    background: transparent;
    transition: background-color 0.2s ease, transform 0.2s ease;
    transform: translateX(-50%) scaleX(0.4);
  }

  &.is-active {
    .lens-tab-text {
      color: var(--ac-ink-1);
      font-weight: 700;
    }

    .lens-tab-indicator {
      background: var(--ac-ink-1);
      transform: translateX(-50%) scaleX(1);
    }
  }
}

.lens-tab-label-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.lens-tab-text {
  font-size: 15px;
  font-weight: 500;
  color: var(--ac-ink-3);
  line-height: 1.2;
}

.lens-live-dot {
  position: absolute;
  top: 1px;
  right: -8px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #ef4444;
  animation: liveDotPulse 1.8s ease-in-out infinite;
}

@keyframes liveDotPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.82); }
}

/* ==================== 2. 融合大厅区块 ==================== */
.hub-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hub-block {
  background: var(--ac-surface);
  padding: 16px 0 18px 0;
}

.block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  margin-bottom: 12px;
}

.block-title {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.25px;
}

.block-more {
  display: flex;
  align-items: center;
  gap: 2px;
  color: #64748b;
  padding: 4px 0;

  &:active {
    opacity: 0.65;
  }
}

.block-more-txt {
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
}

.pane-head-meta {
  font-size: 12px;
  color: #94a3b8;
  font-weight: 500;
}

/* ==================== 3. 演播焦点主卡（含多场并发轮播） ==================== */
.hero-carousel-wrap {
  &.is-hub {
    margin: 0 16px;
  }

  &.is-tall {
    margin-bottom: 18px;
  }
}

.hero-swiper {
  width: 100%;
  height: 186px;
  border-radius: var(--ac-r-card);
  overflow: hidden;
  box-shadow: 0 8px 22px -10px rgba(15, 23, 42, 0.28);

  &.is-tall {
    height: 196px;
  }
}

.hero-dots-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin-top: 10px;
}

.hero-dot {
  width: 5px;
  height: 4px;
  border-radius: 99px;
  background: #cbd5e1;
  transition: all 0.22s ease;

  &.is-active {
    width: 16px;
    background: var(--ac-ink-1);
  }
}

.studio-hero-card {
  position: relative;
  margin: 0 16px;
  height: 186px;
  border-radius: var(--ac-r-card);
  overflow: hidden;
  background: var(--ac-ink-1);
  box-shadow: 0 8px 22px -10px rgba(15, 23, 42, 0.28);
  transition: transform 0.16s ease;

  &.is-tall {
    margin: 0 0 20px 0;
    height: 196px;
  }

  &.is-in-swiper {
    margin: 0;
    box-shadow: none;
  }

  &:active {
    transform: scale(0.988);
  }
}

.studio-hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.86;
}

.studio-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 18, 34, 0.16) 0%, rgba(10, 18, 34, 0.34) 48%, rgba(10, 18, 34, 0.88) 100%);
}

.studio-hero-content {
  position: relative;
  z-index: 2;
  height: 100%;
  padding: 14px 16px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.studio-top-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.studio-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 99px;
  background: rgba(15, 23, 42, 0.72);
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);

  &.is-live {
    background: rgba(220, 38, 38, 0.88);
    border-color: rgba(255, 255, 255, 0.2);
  }
}

.live-eq-bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 10px;
}

.eq-bar {
  width: 2px;
  background: #ffffff;
  border-radius: 1px;
  animation: eqBounce 0.9s ease-in-out infinite alternate;

  &.b1 { height: 6px; animation-delay: 0s; }
  &.b2 { height: 10px; animation-delay: 0.25s; }
  &.b3 { height: 5px; animation-delay: 0.45s; }
}

@keyframes eqBounce {
  from { transform: scaleY(0.4); }
  to { transform: scaleY(1); }
}

.status-dot-mini {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;

  &.is-upcoming { background: #fbbf24; }
}

.studio-status-txt {
  font-size: 11px;
  font-weight: 600;
  color: #ffffff;
  line-height: 1;
}

.studio-cat-tag {
  font-size: 11px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.92);
  padding: 3px 9px;
  border-radius: 99px;
  background: rgba(15, 23, 42, 0.42);
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
  line-height: 1.2;
}

.studio-bottom-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.studio-hero-title {
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.36;
  letter-spacing: -0.25px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.studio-hero-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.studio-speaker {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  flex: 1;
}

.speaker-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.35);
  flex-shrink: 0;
}

.speaker-name {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.88);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.studio-cta {
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 13px;
  border-radius: 99px;
  flex-shrink: 0;

  &.is-live {
    background: #ffffff;
    color: #0f172a;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.24);

    .studio-cta-txt {
      color: #0f172a;
    }
  }

  &.is-muted {
    background: rgba(255, 255, 255, 0.18);
    border: 0.5px solid rgba(255, 255, 255, 0.28);
    color: #ffffff;
  }
}

.studio-cta-txt {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
}

/* ==================== 4. 贴边横滑轨道（回放 & 课程） ==================== */
.bleed-scroll-rail {
  width: 100%;
  white-space: nowrap;
}

.replay-rail {
  margin-top: 14px;
}

.rail-track {
  display: inline-flex;
  gap: 12px;
  padding: 0 16px;
}

.replay-card-mini {
  width: 168px;
  flex-shrink: 0;
  display: inline-flex;
  flex-direction: column;
  white-space: normal;
  vertical-align: top;
  transition: transform 0.14s ease;

  &:active {
    transform: scale(0.98);
  }
}

.replay-thumb-box {
  position: relative;
  width: 168px;
  height: 95px;
  border-radius: var(--ac-r-media);
  overflow: hidden;
  background: var(--ac-ink-1);
  margin-bottom: 8px;
}

.replay-thumb-img {
  width: 100%;
  height: 100%;
}

.replay-thumb-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.18) 0%, transparent 45%, rgba(15, 23, 42, 0.72) 100%);
}

.replay-corner-pill {
  position: absolute;
  top: 7px;
  left: 7px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border-radius: 99px;
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(6px);

  &.is-compact {
    top: 6px;
    left: 6px;
    padding: 2px 6px;
  }
}

.corner-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;

  &.is-live { background: #ef4444; box-shadow: 0 0 6px rgba(239, 68, 68, 0.7); }
  &.is-free { background: #34d399; }
  &.is-unlocked { background: #cbd5e1; }
  &.is-paid { background: #fbbf24; }
}

.corner-txt {
  font-size: 10px;
  font-weight: 600;
  color: #ffffff;
  line-height: 1;
}

.replay-dur-txt {
  position: absolute;
  right: 7px;
  bottom: 6px;
  font-size: 10.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.94);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7);
}

.replay-mini-title {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.38;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.meta-sep {
  font-size: 11px;
  color: #cbd5e1;
}

/* 体系课程横滑卡 */
.course-rail-card {
  width: 236px;
  flex-shrink: 0;
  background: var(--ac-surface);
  border-radius: var(--ac-r-card);
  border: 0.5px solid var(--ac-hairline);
  box-shadow: 0 2px 10px -4px rgba(15, 23, 42, 0.06);
  overflow: hidden;
  display: inline-flex;
  flex-direction: column;
  white-space: normal;
  vertical-align: top;
  transition: transform 0.14s ease;

  &:active {
    transform: scale(0.985);
  }
}

.course-rail-cover-wrap {
  position: relative;
  width: 100%;
  height: 124px;
  background: var(--ac-ink-1);
}

.course-rail-cover {
  width: 100%;
  height: 100%;
}

.course-rail-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.16) 0%, transparent 45%, rgba(15, 23, 42, 0.74) 100%);
}

.course-level-tag {
  position: absolute;
  top: 9px;
  left: 9px;
  padding: 3px 7px;
  border-radius: var(--ac-r-tag);
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(6px);
}

.course-level-txt {
  font-size: 10px;
  font-weight: 600;
  color: #ffffff;
  line-height: 1;
}

.course-rail-meta {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.94);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.65);
}

.course-rail-body {
  padding: 11px 12px 12px 12px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.course-rail-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 5px;
}

.course-rail-author-row {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 11px;
}

.author-tiny-avatar {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  flex-shrink: 0;
}

.course-rail-author {
  font-size: 11.5px;
  color: #64748b;
}

.course-rail-progress {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.progress-track {
  height: 4px;
  background: var(--ac-inset-active);
  border-radius: 99px;
  overflow: hidden;

  &.is-inline {
    width: 64px;
  }
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
  border-radius: 99px;
}

.progress-info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.progress-txt {
  font-size: 11px;
  color: #475569;
  font-weight: 500;
}

.progress-go {
  font-size: 11.5px;
  font-weight: 700;
  color: #059669;
}

.course-rail-price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-top: 2px;
}

.price-inline {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price-sym {
  font-size: 11.5px;
  font-weight: 700;
  color: #b45309;
}

.price-num {
  font-size: 16px;
  font-weight: 800;
  color: #b45309;
}

.price-old {
  font-size: 11px;
  color: #94a3b8;
  text-decoration: line-through;
  margin-left: 3px;
}

.students-count {
  font-size: 11px;
  color: #94a3b8;
}

.ios-lock-txt {
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
}

/* ==================== 5. 直播与课程专场（修复标签换行 + 精致卡片） ==================== */
.lens-pane {
  padding: 14px 16px 24px 16px;
}

.pane-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;

  &.is-spaced {
    margin-top: 20px;
  }
}

.schedule-grouped-card {
  background: var(--ac-surface);
  border-radius: var(--ac-r-card);
  border: 0.5px solid var(--ac-hairline);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.025);
  overflow: hidden;
}

.schedule-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 13px 14px;
  border-bottom: 0.5px solid var(--ac-hairline);
  transition: background-color 0.14s ease;

  &.is-last {
    border-bottom: none;
  }

  &:active {
    background: var(--ac-inset);
  }
}

.schedule-topic {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ac-ink-1);
  line-height: 1.38;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.schedule-bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.schedule-meta-left {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  overflow: hidden;
}

.schedule-time-pill {
  font-size: 11px;
  font-weight: 700;
  color: var(--ac-accent);
  background: var(--ac-accent-soft);
  padding: 2px 7px;
  border-radius: var(--ac-r-tag);
  line-height: 1.35;
  flex-shrink: 0;
}

.schedule-avatar {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  flex-shrink: 0;
}

.schedule-speaker {
  font-size: 11.5px;
  color: #475569;
  white-space: nowrap;
}

.schedule-cnt {
  font-size: 11px;
  color: #94a3b8;
  white-space: nowrap;
}

.schedule-action-pill {
  height: 26px;
  padding: 0 12px;
  border-radius: 99px;
  background: #0f172a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.14s ease;

  &:active {
    transform: scale(0.95);
  }

  &.is-reserved {
    background: #ecfdf5;
    border: 0.5px solid rgba(16, 185, 129, 0.35);

    .schedule-action-txt {
      color: #059669;
    }
  }
}

.schedule-action-txt {
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1;
  color: #ffffff;
}

.access-dropdown-wrap {
  position: relative;
  z-index: 46;
}

.dropdown-backdrop {
  position: fixed;
  inset: 0;
  z-index: 45;
  background: transparent;
}

.access-switch-btn {
  position: relative;
  z-index: 48;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 0 11px;
  background: var(--ac-surface);
  border: 0.5px solid var(--ac-hairline);
  border-radius: 99px;
  color: var(--ac-ink-2);
  transition: border-color 0.15s ease;

  &.is-open {
    border-color: rgba(15, 23, 42, 0.22);
  }
}

.access-switch-txt {
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  color: var(--ac-ink-2);
}

.access-chevron {
  transition: transform 0.18s ease;
  &.is-open {
    transform: rotate(180deg);
  }
}

.access-dropdown-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 118px;
  background: var(--ac-surface);
  border: 0.5px solid var(--ac-hairline);
  border-radius: var(--ac-r-media);
  padding: 4px;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.11);
  z-index: 50;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.access-dropdown-item {
  height: 34px;
  padding: 0 10px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  &:active {
    background: var(--ac-inset);
  }

  &.is-active {
    background: var(--ac-accent-soft);
    .access-dropdown-txt {
      color: var(--ac-accent);
      font-weight: 700;
    }
  }
}

.access-dropdown-txt {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--ac-ink-2);
  white-space: nowrap;
}

/* 横向单行不换行筛选胶囊（彻底修复两行折断问题） */
.chips-scroll-bar {
  width: calc(100% + 32px);
  margin: 0 -16px 12px -16px;
  white-space: nowrap;
}

.chips-track {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
}

.chip-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  white-space: nowrap;
  height: 30px;
  padding: 0 13px;
  border-radius: 99px;
  background: var(--ac-surface);
  border: 0.5px solid var(--ac-hairline);
  transition: all 0.15s ease;

  &.is-active {
    background: var(--ac-ink-1);
    border-color: var(--ac-ink-1);

    .chip-pill-txt {
      color: #ffffff;
      font-weight: 600;
    }
  }
}

.chip-pill-txt {
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  white-space: nowrap;
  line-height: 1;
}

/* 往期回放分组卡 */
.replay-list-card {
  background: var(--ac-surface);
  border-radius: var(--ac-r-card);
  border: 0.5px solid var(--ac-hairline);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.025);
  overflow: hidden;
}

.replay-list-row {
  display: flex;
  gap: 12px;
  padding: 13px 14px;
  border-bottom: 0.5px solid var(--ac-hairline);
  transition: background-color 0.14s ease;

  &.is-last {
    border-bottom: none;
  }

  &:active {
    background: var(--ac-inset);
  }
}

.replay-list-thumb {
  position: relative;
  width: 132px;
  height: 78px;
  border-radius: var(--ac-r-media);
  overflow: hidden;
  background: var(--ac-ink-1);
  flex-shrink: 0;
}

.replay-list-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.replay-list-title {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.replay-list-meta {
  display: flex;
  align-items: center;
  gap: 4px;
}

.replay-list-author,
.replay-list-date {
  font-size: 11px;
  color: #64748b;
}

.replay-list-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.replay-list-cat {
  font-size: 11px;
  color: var(--ac-ink-3);
  background: var(--ac-inset);
  padding: 2px 7px;
  border-radius: var(--ac-r-tag);
}

.replay-list-link {
  font-size: 12px;
  font-weight: 600;

  &.is-green { color: var(--ac-accent); }
  &.is-amber { color: #b45309; }
}

/* 课程书架卡片列表（高密度、去原型灰框） */
.course-shelf-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.course-shelf-card {
  background: var(--ac-surface);
  border-radius: var(--ac-r-card);
  border: 0.5px solid var(--ac-hairline);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.025);
  padding: 12px;
  display: flex;
  gap: 12px;
  transition: transform 0.14s ease, background-color 0.14s ease;

  &:active {
    transform: scale(0.99);
    background: var(--ac-inset);
  }
}

.shelf-cover-wrap {
  position: relative;
  width: 112px;
  height: 132px;
  border-radius: var(--ac-r-media);
  overflow: hidden;
  background: var(--ac-ink-1);
  flex-shrink: 0;
}

.shelf-cover-img {
  width: 100%;
  height: 100%;
}

.shelf-cover-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.22) 0%, transparent 45%, rgba(15, 23, 42, 0.76) 100%);
}

.shelf-level-txt {
  position: absolute;
  top: 7px;
  left: 7px;
  padding: 2px 6px;
  border-radius: var(--ac-r-tag);
  background: rgba(15, 23, 42, 0.72);
  font-size: 10px;
  font-weight: 600;
  color: #ffffff;
}

.shelf-count-txt {
  position: absolute;
  left: 8px;
  bottom: 7px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.94);
}

.shelf-info-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.shelf-top-part {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shelf-title {
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.32;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.shelf-desc {
  font-size: 12px;
  color: #64748b;
  line-height: 1.48;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.shelf-bottom-part {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shelf-author-row {
  display: flex;
  align-items: center;
  gap: 5px;
}

.shelf-author-txt,
.shelf-dur-txt {
  font-size: 11.5px;
  color: #64748b;
}

.shelf-footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.shelf-progress-wrap {
  display: flex;
  align-items: center;
  gap: 7px;
}

.shelf-prog-txt {
  font-size: 11px;
  font-weight: 600;
  color: #059669;
}

.shelf-enter-btn {
  height: 26px;
  padding: 0 11px;
  border-radius: 99px;
  background: var(--ac-accent-soft);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.shelf-enter-txt {
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1;
  color: var(--ac-accent);
}

.empty-state-box {
  padding: 44px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-hint {
  font-size: 13px;
  color: var(--ac-ink-4);
}

.btn-reset-chip {
  height: 32px;
  padding: 0 16px;
  background: var(--ac-accent-soft);
  border-radius: 99px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-reset-txt {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  color: var(--ac-accent);
}

/* ==================== 6. 深度专栏区（按专栏分组整合查看） ==================== */
.wx-column-section {
  padding: 10px 16px 24px 16px;
  background: var(--ac-bg);

  &.is-standalone {
    padding-top: 0;
  }
}

.wx-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.col-group-nav-bar {
  position: relative;
  z-index: 42;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100% + 32px);
  margin: 0 -16px 10px -16px;
  padding: 10px 0 8px 0;
  background: var(--ac-bg);

  &.is-sticky {
    position: sticky;
    top: calc(constant(safe-area-inset-top) + 88px);
    top: calc(env(safe-area-inset-top) + 88px);
    background: rgba(246, 247, 249, 0.96);
    backdrop-filter: blur(16px) saturate(150%);
    -webkit-backdrop-filter: blur(16px) saturate(150%);
  }
}

.col-group-scroll {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}

.col-group-track {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  padding: 0 28px 0 16px;
}

.col-group-all-wrap {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding-right: 6px;
  background: var(--ac-bg);
}

.col-group-fade {
  position: absolute;
  left: -26px;
  top: 0;
  bottom: 0;
  width: 26px;
  pointer-events: none;
  background: linear-gradient(90deg, rgba(246, 247, 249, 0) 0%, #f6f7f9 100%);
}

.col-group-all-btn {
  width: 34px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  color: var(--ac-ink-2);
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;

  &:active {
    background: rgba(15, 23, 42, 0.06);
    color: var(--ac-ink-1);
  }
}

.wx-article-feed {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wx-article-card {
  background: var(--ac-surface);
  border-radius: var(--ac-r-card);
  border: 0.5px solid var(--ac-hairline);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.025);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  transition: transform 0.14s ease, background-color 0.14s ease;

  &:active {
    transform: scale(0.99);
    background: var(--ac-inset);
  }
}

.wx-art-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.wx-art-meta-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.wx-art-avatar {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  flex-shrink: 0;
  background: #e2e8f0;
}

.wx-art-author {
  font-size: 11.5px;
  font-weight: 600;
  color: #475569;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &.is-read {
    color: #94a3b8;
    font-weight: 500;
  }
}

.wx-art-date {
  font-size: 11.5px;
  color: var(--ac-ink-4);
  flex-shrink: 0;
}

.wx-art-dot {
  font-size: 11px;
  color: #cbd5e1;
  flex-shrink: 0;
}

.wx-art-meta-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.wx-art-trial {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ac-accent);
  background: var(--ac-accent-soft);
  padding: 1px 6px;
  border-radius: var(--ac-r-tag);
  line-height: 1.4;
}

.wx-art-unread-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3b82f6;
}

.wx-art-read-txt {
  font-size: 11px;
  color: var(--ac-ink-4);
}

.wx-art-new {
  display: inline-block;
  vertical-align: 1.5px;
  margin-right: 5px;
  font-size: 10px;
  font-weight: 700;
  color: #ea580c;
  background: #fff7ed;
  padding: 1px 5px;
  border-radius: var(--ac-r-tag);
  line-height: 1.3;
}

.wx-art-body-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.wx-art-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.wx-art-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.42;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  &.is-read {
    color: #94a3b8;
    font-weight: 500;
  }
}

.wx-art-summary {
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;

  &.is-read {
    color: #cbd5e1;
  }
}

.wx-art-thumb {
  width: 100px;
  height: 70px;
  border-radius: var(--ac-r-media);
  flex-shrink: 0;
  background: var(--ac-inset);
}

.wx-view-all-btn {
  margin-top: 2px;
  height: 42px;
  background: var(--ac-surface);
  border-radius: var(--ac-r-card);
  border: 0.5px solid var(--ac-hairline);
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    background: var(--ac-inset);
  }
}

.wx-view-all-txt {
  font-size: 13px;
  font-weight: 600;
  color: #059669;
}

/* ==================== 7. 轻量工具面板（z-index > 998，绝不被 TabBar 遮挡） ==================== */
.utility-mask {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(7, 21, 43, 0.42);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

@media screen and (min-width: 641px) {
  .utility-mask {
    left: 50%;
    right: auto;
    width: 420px;
    transform: translateX(-50%);
  }
}

.utility-sheet {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 12px 12px 0 0;
  max-height: 76vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: calc(env(safe-area-inset-bottom) + 12px);

  &.is-tall {
    height: 82vh;
  }
}

.groups-sheet-title-wrap {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.groups-sheet-count {
  font-size: 13px;
  font-weight: 700;
  color: var(--ac-accent);
}

.col-groups-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding-bottom: 12px;
}

.col-group-grid-card {
  background: var(--ac-bg);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: var(--ac-r-card);
  padding: 12px;
  min-height: 76px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.15s ease, background-color 0.15s ease;

  &:active {
    transform: scale(0.98);
  }

  &.is-active {
    background: var(--ac-accent-soft);
    border-color: rgba(5, 150, 105, 0.42);

    .col-group-card-title {
      color: #065f46;
    }

    .col-group-card-meta {
      color: var(--ac-accent);
    }
  }
}

.col-group-card-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ac-ink-1);
  line-height: 1.38;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.col-group-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.col-group-card-meta {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--ac-ink-3);
}

.col-group-card-unread {
  font-size: 11px;
  font-weight: 600;
  color: #3b82f6;
}

.col-group-card-read {
  font-size: 11px;
  color: var(--ac-ink-4);
}

.sheet-drag-bar {
  width: 38px;
  height: 4px;
  background: rgba(15, 23, 42, 0.14);
  border-radius: 99px;
  margin: 10px auto 6px auto;
  flex-shrink: 0;
}

.utility-head {
  padding: 6px 16px 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.06);
}

.utility-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

.utility-close {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--ac-inset);
  display: flex;
  align-items: center;
  justify-content: center;
}

.utility-scroll {
  flex: 1;
  min-height: 180px;
  padding: 14px 16px;
  box-sizing: border-box;
}

.unlocked-group {
  margin-bottom: 18px;
}

.unlocked-group-label {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 10px;
  display: block;
}

.unlocked-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 0;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.05);

  &:last-child { border-bottom: none; }
}

.unlocked-thumb {
  width: 68px;
  height: 44px;
  border-radius: var(--ac-r-media);
  flex-shrink: 0;
  background: var(--ac-ink-1);
}

.unlocked-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.unlocked-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.unlocked-sub {
  font-size: 11.5px;
  color: #64748b;
}

.unlocked-go {
  font-size: 12px;
  font-weight: 600;
  color: #059669;
  flex-shrink: 0;
}

.search-bar-header {
  padding: 6px 16px 12px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.06);
}

.search-input-box {
  flex: 1;
  height: 36px;
  background: var(--ac-inset);
  border-radius: 99px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 7px;
}

.search-field-input {
  flex: 1;
  font-size: 13.5px;
  color: #0f172a;
}

.search-clear-btn {
  font-size: 12px;
  color: #64748b;
}

.search-cancel-btn {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  flex-shrink: 0;
}

.search-empty-tip {
  padding: 44px 0;
  text-align: center;
}

.search-results-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.search-group-title {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 2px;
}

.search-result-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.05);
}

.result-badge {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: var(--ac-r-tag);
  flex-shrink: 0;

  &.is-course { background: #ecfdf5; color: #059669; }
  &.is-live { background: #fef2f2; color: #dc2626; }
  &.is-column { background: #f1f5f9; color: #475569; }
}

.result-title {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
