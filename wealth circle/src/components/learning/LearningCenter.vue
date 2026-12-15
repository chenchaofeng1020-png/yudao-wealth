<template>
  <div class="course-page-root" ref="pageRootRef">
    <!-- ==================== 视图 A：标准课程详情页（深度对标中国大学MOOC：上首屏「左封面+右报名卡」+ 下分栏「课程介绍海报 / 课程目录 / 课程评价」+ 右侧出品保障与关联推荐） ==================== -->
    <div v-if="activeCourse" class="mooc-course-detail-view animate-fade-in">
      <!-- 1. 顶部面包屑与演示状态切换栏 -->
      <header class="mooc-bread-bar">
        <div class="bread-left">
          <button class="btn-back-catalog" @click="closeCourseClassroom">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>返回课程</span>
          </button>
        </div>

        <div class="bread-right num-tabular"></div>
      </header>

      <!-- 2. 首屏核心信息卡（对标 icourse163 .course-head-container：左 16:9 封面与播放入口 + 右标题/规格/价格/立即购买） -->
      <section class="mooc-hero-section">
        <div class="mooc-hero-card">
          <!-- 左侧：课程高清封面 + 悬浮视频播放/目录预览胶囊 -->
          <div class="mooc-face-img" @click="handleHeroVideoAction">
            <img :src="activeCourse.cover" :alt="activeCourse.title" class="mooc-cover-pic" />
            <div class="mooc-face-overlay"></div>
          </div>

          <!-- 右侧：标题、模块标签、课时规格、价格框与主转化按钮（对标 .c-right） -->
          <div class="mooc-c-right">
            <div class="mooc-title-row">
              <span class="mooc-level-badge">{{ activeCourse.categoryLabel }}</span>
              <h1 class="mooc-course-title">{{ activeCourse.title }}</h1>
            </div>

            <p class="mooc-course-subdesc">
              {{ activeCourse.description }}
            </p>

            <!-- 课程规格与模块说明框（对标 #j-course-term） -->
            <div class="mooc-term-panel num-tabular">
              <div class="term-row">
                <span class="term-label">课程关键词</span>
                <div class="term-modules-wrap">
                  <span
                    v-for="mod in activeCourse.modules"
                    :key="mod"
                    class="term-mod-pill"
                  >
                    {{ mod }}
                  </span>
                </div>
              </div>
              <div class="term-row">
                <span class="term-label">课程课时</span>
                <span class="term-val">
                  共 {{ activeCourse.lessons.length }} 节 · 总时长 {{ activeCourse.totalDuration }} · 购买后永久无限回看
                </span>
              </div>
            </div>

            <!-- 价格与立即参加/购买转化区（对标 .price-join） -->
            <div class="mooc-price-join-bar num-tabular">
              <template v-if="isCourseUnlocked(activeCourse)">
                <div class="unlocked-hero-state">
                  <div class="unlocked-info-row">
                    <span class="unlocked-text-badge">
                      已购买 · 已学 {{ getCompletedCount(activeCourse) }}/{{ activeCourse.lessons.length }} 节
                    </span>
                    <span class="join-num-text">已有 {{ activeCourse.studentsCount }} 人学过</span>
                  </div>

                  <div class="hero-cta-row">
                    <button class="btn-mooc-primary is-green" @click="openVideoPlayerModal(activeLesson || activeCourse.lessons[0])">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4"></polygon>
                      </svg>
                      <span>立即开始学习</span>
                    </button>
                  </div>
                </div>
              </template>

              <template v-else>
                <div class="locked-hero-state">
                  <div class="mooc-price-box">
                    <span class="price-curr">¥</span>
                    <span class="price-main">{{ activeCourse.price }}</span>
                    <span v-if="activeCourse.originPrice" class="price-old">¥{{ activeCourse.originPrice }}</span>
                    <span class="join-num-text">已有 {{ activeCourse.studentsCount }} 人学过</span>
                  </div>

                  <div class="hero-cta-row">
                    <button class="btn-mooc-primary" @click="openPurchaseModal(activeCourse)">
                      立即购买本课程
                    </button>
                    <button class="btn-mooc-outline" @click="switchToCatalogTab">
                      查看课程目录 ({{ activeCourse.lessons.length }}节)
                    </button>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. 下方详情主体双栏区（对标 icourse163 .intro：左侧白底 Tab 大卡 + 右侧白底出品与推荐侧栏） -->
      <section class="mooc-intro-section" ref="introSectionRef">
        <div class="mooc-intro-grid">
          <!-- 左侧主容器（.u-intro-container） -->
          <div class="mooc-main-container">
            <!-- 经典下划线 Tab 导航栏（课程介绍 | 课程目录） -->
            <div class="mooc-tab-header">
              <button
                :class="['mooc-tab-item', { cur: moocDetailTab === 'intro' }]"
                @click="moocDetailTab = 'intro'"
              >
                <span>课程介绍</span>
              </button>

              <button
                :class="['mooc-tab-item', { cur: moocDetailTab === 'catalog' }]"
                @click="moocDetailTab = 'catalog'"
              >
                <span>课程目录</span>
                <span class="tab-count num-tabular">({{ activeCourse.lessons.length }})</span>
              </button>
            </div>

            <!-- ==================== Tab 1：课程介绍（纯正富文本展示，对应后台富文本编辑器内容，无多余嵌套卡片） ==================== -->
            <div v-if="moocDetailTab === 'intro'" class="mooc-richtext-content animate-fade-in">
              <blockquote>
                <p>
                  <strong>课程导读：</strong>{{ activeCourse.description }}本课程共包含 <strong>{{ (activeCourse.modules || []).length }} 大核心知识模块</strong>、<strong>{{ activeCourse.lessons.length }} 节高清系统视频课</strong>（总时长 {{ activeCourse.totalDuration }}），帮助投资者从底层逻辑到实操风控建立完整的决策体系。
                </p>
              </blockquote>

              <h3>一、课程背景与学习目标</h3>
              <p>
                在真实的金融市场与资产配置实践中，许多投资者往往依赖碎片化的资讯或单一指标做决策，缺乏对交易制度、估值逻辑与风险敞口的系统认知。《{{ activeCourse.title }}》专为希望建立标准化投研框架的学员打造，围绕<strong>「{{ (activeCourse.modules || []).join('、') }}」</strong>展开循序渐进的深度拆解。
              </p>
              <p>
                通过本课程的系统学习，您将彻底厘清核心规则与定价机制，掌握可量化、可复用的分析工具，并在实战交易与资产配置中建立起严密的风险防守纪律。
              </p>

              <figure class="richtext-figure">
                <img :src="activeCourse.cover" :alt="activeCourse.title" />
                <figcaption>图：《{{ activeCourse.title }}》课程实操框架与核心模块示意</figcaption>
              </figure>

              <h3>二、核心知识模块大纲</h3>
              <p>本门课程按照从基础认知到实战应用的逻辑递进，涵盖以下核心模块内容：</p>
              <ul>
                <li v-for="modCard in visualModuleCards" :key="modCard.name">
                  <strong>模块 0{{ modCard.index }} · {{ modCard.name }}：</strong>重点讲解 {{ modCard.keywords }}（对应视频课时约 {{ modCard.duration }}）。
                </li>
              </ul>

              <h3>三、适合学习人群</h3>
              <ul>
                <li>希望系统掌握《{{ activeCourse.title }}》底层规则、告别碎片化盲目摸索的投资者；</li>
                <li>缺乏清晰量化评估标准，需要在实操中规避隐性交易成本与风险敞口的进阶学员；</li>
                <li>追求长期稳健复利、注重科学资产配置与组合风险管理的财富学习者。</li>
              </ul>

              <h3>四、购课与学习须知</h3>
              <p>
                1. <strong>单门课程独立付费：</strong>平台所有课程均支持按需单独购买，本课定价 <strong>¥{{ activeCourse.price }}</strong>，无任何捆绑消费。<br />
                2. <strong>永久无限次复看：</strong>课程购买后即与您的个人账号永久绑定，全套 {{ activeCourse.lessons.length }} 节高清视频支持随时回看与多倍速播放。<br />
                3. <strong>如何开始观看：</strong>购课完成后，点击上方「立即开始学习」按钮或切换至顶部<strong>「课程目录」</strong>标签页，即可按小节顺序点播学习。
              </p>
            </div>

            <!-- ==================== Tab 2：课程目录（极简无框分割列表：去冗余序号/标签/绿胶囊，释放正文阅读宽度） ==================== -->
            <div v-else-if="moocDetailTab === 'catalog'" class="mooc-chapter-box animate-fade-in">
              <div class="chapter-lessons-list">
                <div
                  v-for="(ls, idx) in activeCourse.lessons"
                  :key="ls.id"
                  :class="[
                    'chapter-lesson-row',
                    {
                      active: activeLesson?.id === ls.id,
                      completed: isLessonCompleted(activeCourse, ls),
                      locked: !isCourseUnlocked(activeCourse)
                    }
                  ]"
                  @click="handleCatalogLessonClick(ls)"
                >
                  <span class="chapter-ls-num num-tabular">{{ String(idx + 1).padStart(2, '0') }}</span>

                  <div class="chapter-ls-texts">
                    <div class="chapter-ls-title">{{ cleanLessonShortTitle(ls.title) }}</div>
                    <p v-if="ls.summary" class="chapter-ls-desc">
                      <span>{{ ls.summary }}</span>
                    </p>
                  </div>

                  <div class="chapter-row-right num-tabular">
                    <span
                      v-if="isCourseUnlocked(activeCourse) && isLessonCompleted(activeCourse, ls)"
                      class="chapter-done-mark"
                      title="已学完"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      <span>已学</span>
                    </span>

                    <span class="chapter-ls-duration">{{ ls.duration }}</span>

                    <button
                      v-if="isCourseUnlocked(activeCourse)"
                      type="button"
                      class="btn-chapter-circle is-unlocked"
                      :title="isLessonCompleted(activeCourse, ls) ? '重新播放' : '播放本节'"
                      :aria-label="isLessonCompleted(activeCourse, ls) ? '重新播放' : '播放本节'"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4"></polygon>
                      </svg>
                    </button>
                    <button
                      v-else
                      type="button"
                      class="btn-chapter-circle is-locked"
                      title="购课解锁"
                      aria-label="购课解锁"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧辅助栏（对标 icourse163 右侧栏：课程出品保障 + 同系列相关推荐课程，绝不重复放小节列表！） -->
          <aside class="mooc-side-col">
            <!-- 侧栏卡片 1：讲师介绍（对标中国大学MOOC右侧授课老师卡片） -->
            <div class="mooc-side-card">
              <h3 class="mooc-side-title">讲师介绍</h3>
              <div class="instructor-profile-box">
                <img
                  :src="currentCourseInstructor.avatar"
                  :alt="currentCourseInstructor.name"
                  class="instructor-avatar"
                />
                <div class="instructor-meta">
                  <div class="instructor-name-row">
                    <span class="instructor-name">{{ currentCourseInstructor.name }}</span>
                    <span class="instructor-role-pill">{{ currentCourseInstructor.badge }}</span>
                  </div>
                  <div class="instructor-title">{{ currentCourseInstructor.title }}</div>
                </div>
              </div>
              <p class="instructor-bio">
                {{ currentCourseInstructor.bio }}
              </p>
            </div>

            <!-- 侧栏卡片 2：相关推荐课程 -->
            <div class="mooc-side-card">
              <h3 class="mooc-side-title">相关体系课程推荐</h3>
              <div class="related-courses-list">
                <div
                  v-for="rel in relatedCourses"
                  :key="rel.id"
                  class="related-course-item"
                  @click="openCourseClassroom(rel)"
                >
                  <img :src="rel.cover" :alt="rel.title" class="related-thumb" />
                  <div class="related-info">
                    <h4 class="related-title">{{ rel.title }}</h4>
                    <div class="related-meta num-tabular">
                      <span class="related-lessons">{{ rel.lessons.length }} 节视频</span>
                      <span class="related-price">¥{{ rel.price }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <!-- ==================== 极简视频播放弹窗（纯净 16:9 画布 + 单层控制条 + 轻量选集） ==================== -->
      <Teleport to="body">
        <transition name="fade">
          <div
            v-if="playerModalOpen && activeLesson"
            class="player-theater-backdrop"
            @click.self="closePlayerModal"
          >
          <div class="player-theater-dialog">
            <header class="theater-top-bar">
              <div class="theater-top-left">
                <span class="theater-course-name">{{ activeCourse.title }}</span>
                <span class="theater-title-sep" aria-hidden="true">/</span>
                <span class="theater-lesson-name">{{ cleanLessonShortTitle(activeLesson.title) }}</span>
              </div>
              <button
                type="button"
                class="btn-close-theater"
                title="关闭"
                aria-label="关闭播放器"
                @click="closePlayerModal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </header>

            <div class="theater-body-grid">
              <!-- 左侧纯净视频舞台 -->
              <div class="theater-video-col">
                <div ref="theaterStageRef" class="video-stage-box">
                  <div class="player-canvas">
                    <img
                      :src="activeCourse.cover"
                      :alt="activeCourse.title"
                      class="player-backdrop-img"
                      :class="{ 'is-playing': isVideoPlaying }"
                    />

                    <div
                      class="player-center-stage"
                      :class="{ 'is-playing': isVideoPlaying }"
                      @click="toggleVideoPlay"
                    >
                      <button
                        type="button"
                        class="btn-circle-play"
                        :title="isVideoPlaying ? '暂停' : '播放'"
                        :aria-label="isVideoPlaying ? '暂停' : '播放'"
                      >
                        <svg v-if="!isVideoPlaying" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="transform: translateX(1px);">
                          <polygon points="6 4 20 12 6 20 6 4"></polygon>
                        </svg>
                        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="6" y="4" width="4" height="16" rx="1"></rect>
                          <rect x="14" y="4" width="4" height="16" rx="1"></rect>
                        </svg>
                      </button>
                    </div>

                    <div class="player-control-bar">
                      <button
                        type="button"
                        class="ctrl-icon-btn"
                        :title="isVideoPlaying ? '暂停' : '播放'"
                        @click="toggleVideoPlay"
                      >
                        <svg v-if="!isVideoPlaying" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                        <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="6" y="4" width="4" height="16"></rect>
                          <rect x="14" y="4" width="4" height="16"></rect>
                        </svg>
                      </button>

                      <button
                        type="button"
                        class="ctrl-icon-btn"
                        title="下一节"
                        :disabled="!hasNextLesson"
                        @click="playNextLesson"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 4 15 12 5 20 5 4"></polygon>
                          <rect x="17" y="5" width="2.2" height="14" rx="1"></rect>
                        </svg>
                      </button>

                      <span class="ctrl-timecode num-tabular">
                        {{ simulatedTime }} / {{ activeLesson.duration }}
                      </span>

                      <div class="ctrl-timeline" @click="seekProgress($event)">
                        <div class="ctrl-timeline-fill" :style="{ width: videoProgress + '%' }"></div>
                      </div>

                      <div class="ctrl-speed-wrap">
                        <button
                          type="button"
                          class="speed-toggle-btn num-tabular"
                          @click.stop="isSpeedMenuOpen = !isSpeedMenuOpen"
                        >
                          {{ playbackSpeed === 1 ? '倍速' : `${playbackSpeed}x` }}
                        </button>
                        <div v-if="isSpeedMenuOpen" class="speed-menu-pop">
                          <button
                            v-for="sp in [1.0, 1.25, 1.5, 2.0]"
                            :key="sp"
                            type="button"
                            :class="['speed-menu-item num-tabular', { active: playbackSpeed === sp }]"
                            @click="playbackSpeed = sp; isSpeedMenuOpen = false"
                          >
                            {{ sp }}x
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        class="ctrl-icon-btn"
                        :title="isFullscreenActive ? '退出全屏' : '全屏'"
                        @click="togglePlayerFullscreen"
                      >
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
                </div>
              </div>

              <!-- 右侧精简选集栏 -->
              <div class="theater-playlist-col">
                <div class="theater-playlist-title num-tabular">
                  <span>选集</span>
                  <span class="playlist-counter">{{ activeLessonIndex + 1 }} / {{ activeCourse.lessons.length }}</span>
                </div>
                <div class="theater-playlist-scroll">
                  <div
                    v-for="(ls, idx) in activeCourse.lessons"
                    :key="ls.id"
                    :class="[
                      'theater-pl-item',
                      {
                        active: activeLesson?.id === ls.id,
                        completed: isLessonCompleted(activeCourse, ls)
                      }
                    ]"
                    @click="selectLesson(ls)"
                  >
                    <span class="tpl-num num-tabular">{{ String(idx + 1).padStart(2, '0') }}</span>
                    <div class="tpl-main">
                      <div class="tpl-title">{{ cleanLessonShortTitle(ls.title) }}</div>
                    </div>
                    <span class="tpl-dur num-tabular">{{ ls.duration }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </transition>
      </Teleport>
    </div>

    <!-- ==================== 视图 B：系统化课程主画廊 ==================== -->
    <div v-else class="course-catalog-view">
      <!-- 1. 顶部栏：与直播页家族化设计语言对齐 -->
      <header class="course-top-bar">
        <div class="top-bar-left">
          <h1 class="course-page-title">课程</h1>
        </div>

        <div class="top-bar-right">
          <div class="clean-search-wrap topbar-search">
            <svg class="search-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              class="clean-search-input"
              placeholder="搜索课程名称"
            />
            <button v-if="searchQuery" class="btn-clear-q" @click="searchQuery = ''">✕</button>
          </div>
        </div>
      </header>

      <div class="course-content-body">
        <!-- ==================== 1. 首屏精选课程大 Banner（左沉浸式主视觉画布 + 右侧推荐课程切换栏） ==================== -->
        <section
          v-if="currentBannerSlide"
          class="featured-banner-section"
          @mouseenter="pauseBannerAutoPlay"
          @mouseleave="resumeBannerAutoPlay"
        >
          <div class="mooc-poster-banner">
            <!-- 左侧主视觉画布（全画幅背景图渐变融合 + 清晰克制的课程核心信息） -->
            <div class="poster-stage-left" @click="openCourseClassroom(currentBannerSlide.course)">
              <!-- 右侧底层课程高清封面图 + 左侧多层平滑暗色渐变遮罩 -->
              <div class="poster-backdrop-media">
                <img
                  :src="currentBannerSlide.course.cover"
                  :alt="currentBannerSlide.course.title"
                  class="poster-backdrop-img"
                />
                <div class="poster-backdrop-gradient"></div>
              </div>

              <!-- 左侧前景主内容区 -->
              <div class="poster-editorial-content">
                <div class="poster-top-area">
                  <div class="poster-eyebrow-row num-tabular">
                    <span class="poster-featured-tag">
                      <span class="featured-dot"></span>
                      精选推荐
                    </span>
                    <span v-if="isCourseUnlocked(currentBannerSlide.course)" class="poster-purchased-tag num-tabular">
                      已购买 · 已学 {{ getCompletedCount(currentBannerSlide.course) }}/{{ currentBannerSlide.course.lessons.length }} 节
                    </span>
                  </div>

                  <h2 class="poster-main-title">{{ currentBannerSlide.course.title }}</h2>

                  <p class="poster-subtitle">
                    {{ currentBannerSlide.course.description }}
                  </p>

                  <!-- 核心知识模块胶囊 -->
                  <div v-if="currentBannerSlide.course.modules && currentBannerSlide.course.modules.length" class="poster-modules-row">
                    <span
                      v-for="mod in currentBannerSlide.course.modules.slice(0, 5)"
                      :key="mod"
                      class="poster-mod-pill"
                    >
                      {{ mod }}
                    </span>
                  </div>
                </div>

                <!-- 底部行动按钮 -->
                <div class="poster-bottom-bar num-tabular">
                  <button class="btn-poster-primary" @click.stop="openCourseClassroom(currentBannerSlide.course)">
                    <span>{{ isCourseUnlocked(currentBannerSlide.course) ? '继续学习课程' : '立即查看详情' }}</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- 右下角轮播切换指示器 -->
              <div class="poster-dots" @click.stop>
                <button
                  v-for="(slide, idx) in featuredBannerSlides"
                  :key="slide.course.id"
                  :class="['poster-dot', { active: bannerIndex === idx }]"
                  :aria-label="`切换到第 ${idx + 1} 个推荐课程`"
                  @click.stop="goToBannerSlide(idx)"
                ></button>
              </div>
            </div>

            <!-- 右侧：深色推荐课程切换栏（顶部标题栏 + 序号/激活态/课时标签） -->
            <div class="poster-nav-right">
              <div class="poster-nav-box">
                <div class="poster-nav-header num-tabular">
                  <span class="nav-header-title">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.4">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                    <span>精选课程推荐</span>
                  </span>
                  <span class="nav-header-counter">
                    <b class="counter-active">{{ String(bannerIndex + 1).padStart(2, '0') }}</b>
                    <span class="counter-slash">/</span>
                    <span>{{ String(featuredBannerSlides.length).padStart(2, '0') }}</span>
                  </span>
                </div>

                <div class="poster-nav-list">
                  <button
                    v-for="(slide, idx) in featuredBannerSlides"
                    :key="slide.course.id"
                    :class="['poster-nav-item', { active: bannerIndex === idx }]"
                    @mouseenter="goToBannerSlide(idx)"
                    @click="openCourseClassroom(slide.course)"
                  >
                    <span class="nav-item-left">
                      <span class="nav-item-idx num-tabular">
                        <template v-if="bannerIndex === idx">◀</template>
                        <template v-else>{{ String(idx + 1).padStart(2, '0') }}</template>
                      </span>
                      <span class="nav-item-text">{{ slide.navLabel }}</span>
                    </span>
                    <span class="nav-item-meta num-tabular">
                      {{ bannerIndex === idx ? '详情 →' : `${slide.course.lessons.length}节` }}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== 2. 课程体系画廊（一体式分段槽 + 3列视频课程精装卡） ==================== -->
        <section class="course-gallery-section">
          <div class="gallery-toolbar-bar">
            <div class="gallery-toolbar-left">
            <nav class="category-tabs-nav" aria-label="课程分类">
              <button
                type="button"
                :class="['cat-tab-btn', { active: activeCategory === 'all' }]"
                @click="activeCategory = 'all'"
              >
                全部课程
              </button>
              <button
                type="button"
                :class="['cat-tab-btn', { active: activeCategory === 'foundation' }]"
                @click="activeCategory = 'foundation'"
              >
                基础与工具
              </button>
              <button
                type="button"
                :class="['cat-tab-btn', { active: activeCategory === 'market' }]"
                @click="activeCategory = 'market'"
              >
                市场与产业
              </button>
              <button
                type="button"
                :class="['cat-tab-btn', { active: activeCategory === 'strategy' }]"
                @click="activeCategory = 'strategy'"
              >
                组合与风控
              </button>
              <button
                type="button"
                :class="['cat-tab-btn', { active: activeCategory === 'purchased' }]"
                @click="activeCategory = 'purchased'"
              >
                已购课程
              </button>
            </nav>
          </div>
        </div>

          <!-- 3列精装课程卡片网格 -->
          <div v-if="filteredCourses.length > 0" class="course-catalog-grid">
            <article
              v-for="course in filteredCourses"
              :key="course.id"
              class="editorial-course-card"
              @click="openCourseClassroom(course)"
            >
              <!-- 16:9 视频课程封面画框 -->
              <div class="course-thumb-box">
                <img :src="course.cover" :alt="course.title" class="cover-img-fill" />
                <div class="cover-scrim-overlay"></div>

                <!-- 右上角体系分类微签 -->
                <span class="thumb-stage-tag">
                  {{ course.categoryLabel }}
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

              <!-- 卡片内容区：标题 + 微目录 + 底栏 -->
              <div class="course-card-body">
                <div class="course-body-top">
                  <h3 class="course-card-title" :title="course.title">
                    「{{ course.title }}」
                  </h3>

                  <!-- 视频小节微目录预览（前 2 节 + 总节数提示） -->
                  <div class="mini-lessons-box">
                    <div
                      v-for="(ls, lIdx) in course.lessons.slice(0, 2)"
                      :key="ls.id"
                      class="mini-lesson-row"
                      @click.stop="openCourseClassroom(course, ls)"
                    >
                      <span class="mini-ls-num num-tabular">0{{ lIdx + 1 }}</span>
                      <span class="mini-ls-title">{{ cleanLessonShortTitle(ls.title) }}</span>
                      <span class="mini-ls-dur num-tabular">{{ ls.duration }}</span>
                    </div>
                    <div class="mini-lessons-more num-tabular">
                      <span>共 {{ course.lessons.length }} 节</span>
                      <span>查看目录 →</span>
                    </div>
                  </div>
                </div>

                <!-- 卡片底部栏：左价格/学习状态 + 右操作微胶囊 -->
                <div class="course-card-footer num-tabular">
                  <div class="footer-left-price">
                    <template v-if="isCourseUnlocked(course)">
                      <span class="unlocked-text-badge">
                        已购买 · 已学 {{ getCompletedCount(course) }}/{{ course.lessons.length }} 节
                      </span>
                    </template>
                    <template v-else>
                      <span class="learners-count">{{ course.studentsCount }}人已学</span>
                    </template>
                  </div>

                  <div class="footer-right-action">
                    <span v-if="isCourseUnlocked(course)" class="card-action-pill is-free">
                      <span>进入学习</span>
                      <span class="pill-arrow">→</span>
                    </span>
                    <button
                      v-else
                      class="card-action-pill is-buy num-tabular"
                      @click.stop="openPurchaseModal(course)"
                    >
                      <span>¥{{ course.price }} 购买</span>
                      <span class="pill-arrow">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div v-else class="clean-empty-state">
            <p class="empty-text">未找到符合筛选条件的体系课程</p>
            <button class="btn-reset-filter" @click="resetCourseFilters">重置筛选条件</button>
          </div>
        </section>
      </div>
    </div>

    <!-- ==================== 单门课程独立购买收银台弹窗 ==================== -->
    <transition name="fade">
      <div
        v-if="purchasingCourse"
        class="checkout-backdrop"
        @click.self="purchasingCourse = null"
      >
        <div class="checkout-dialog">
          <div class="checkout-top">
            <h3 class="checkout-heading">购买系统化视频课程</h3>
            <button class="btn-close-dialog" @click="purchasingCourse = null">✕</button>
          </div>

          <div class="checkout-content">
            <div class="checkout-summary-box">
              <div class="checkout-item-title">「{{ purchasingCourse.title }}」</div>
              <div class="checkout-item-sub num-tabular">
                <span>{{ purchasingCourse.categoryLabel }}</span>
                <span>·</span>
                <span>共 {{ purchasingCourse.lessons.length }} 节高清视频课</span>
                <span>·</span>
                <span>总时长 {{ purchasingCourse.totalDuration }}</span>
              </div>
              <div v-if="purchasingCourse.modules && purchasingCourse.modules.length" class="checkout-modules-list">
                <span v-for="m in purchasingCourse.modules" :key="m" class="checkout-mod-chip">{{ m }}</span>
              </div>
            </div>

            <div class="checkout-price-row">
              <span class="price-label">课程单独购买价格</span>
              <div class="price-numbers num-tabular">
                <span v-if="purchasingCourse.originPrice" class="orig-strike">
                  ¥{{ purchasingCourse.originPrice }}
                </span>
                <span class="final-amount">¥{{ purchasingCourse.price }}</span>
              </div>
            </div>

            <p class="checkout-rule-tip">
              课程板块内每一门课程均为独立精品体系课，需按后台配置价格单独购买。支付完成后立即解锁本课全部 {{ purchasingCourse.lessons.length }} 个视频小节，账号永久有效、支持无限次复看。
            </p>

            <div class="payment-Channel-row">
              <button
                :class="['channel-option', { selected: payMethod === 'wechat' }]"
                @click="payMethod = 'wechat'"
              >
                <span class="channel-dot"></span>
                <span>微信支付</span>
              </button>
              <button
                :class="['channel-option', { selected: payMethod === 'alipay' }]"
                @click="payMethod = 'alipay'"
              >
                <span class="channel-dot"></span>
                <span>支付宝</span>
              </button>
            </div>
          </div>

          <div class="checkout-actions">
            <button class="btn-dialog-cancel" @click="purchasingCourse = null">取消</button>
            <button class="btn-dialog-confirm num-tabular" @click="confirmPurchaseCourse">
              确认支付 ¥{{ purchasingCourse.price }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { appState, actions } from '@/stores/community';
import type { Course, CourseLesson } from '@/types';
import avatarMark from '@/assets/avatar_mark.png';
import avatarRich from '@/assets/avatar_rich.png';
import avatarJohn from '@/assets/avatar_john.png';
import avatarJerry from '@/assets/avatar_jerry.png';

defineProps<{
  initialTab?: 'column' | 'course' | 'live';
}>();

const pageRootRef = ref<HTMLElement | null>(null);

// 判断课程是否已解锁（按课程购买状态）
const isCourseUnlocked = (course: Course): boolean => {
  return !!course.isPurchased;
};

// 判断小节是否已完成
const isLessonCompleted = (course: Course, lesson: CourseLesson): boolean => {
  return !!lesson.completed;
};

const getCompletedCount = (course: Course): number => {
  return course.lessons.filter(l => isLessonCompleted(course, l)).length;
};

// 已上架课程列表
const publishedCourses = computed(() =>
  appState.courses.filter(c => c.status === 'published')
);

// 首屏「好课早知道」海报级大 Banner 轮播配置（左侧高冲击力海报 + 右侧 7 门推荐课程切换列表）
interface BannerSlideItem {
  course: Course;
  navLabel: string;
  headlineLine1: string;
  headlineLine2: string;
  slogan: string;
  accentColor: string;
  neonColor: string;
  navBgColor: string;
}

const featuredBannerSlides = computed<BannerSlideItem[]>(() => {
  const presets: Array<{
    id: string;
    navLabel: string;
    headlineLine1: string;
    headlineLine2: string;
    slogan: string;
    accentColor: string;
    neonColor: string;
    navBgColor: string;
  }> = [
    {
      id: 'course-ai-industry',
      navLabel: 'AI 产业链深度研究课',
      headlineLine1: '算力、芯片与大模型',
      headlineLine2: '全栈拆解 AI 产业链',
      slogan: '看懂算力基建与商业化落地 · 锁定核心受益标的',
      accentColor: '#10b981',
      neonColor: '#a3e635',
      navBgColor: '#2d3839'
    },
    {
      id: 'course-hk-ipo',
      navLabel: '从0开启港股打新全流程',
      headlineLine1: '招股书、基石与暗盘',
      headlineLine2: '港股打新套利实战指南',
      slogan: '系统掌握新股申购底层规则 · 规避破发陷阱',
      accentColor: '#059669',
      neonColor: '#bef264',
      navBgColor: '#283635'
    },
    {
      id: 'course-us-fundamental',
      navLabel: '美股财报与基本面估值',
      headlineLine1: '穿透三大财务报表',
      headlineLine2: '美股核心资产估值实战',
      slogan: '拆解科技巨头盈利驱动力 · 掌握机构级 DCF 与倍数定价',
      accentColor: '#2563eb',
      neonColor: '#67e8f9',
      navBgColor: '#273142'
    },
    {
      id: 'course-option-advanced',
      navLabel: '期权定价与尾部风险对冲',
      headlineLine1: '玩转 Greeks 与波动率',
      headlineLine2: '期权收租与尾部风控体系',
      slogan: '把期权变成投资组合的安全气囊与现金流增强引擎',
      accentColor: '#7c3aed',
      neonColor: '#d8b4fe',
      navBgColor: '#2f293e'
    },
    {
      id: 'course-macro',
      navLabel: '全球宏观与美联储周期',
      headlineLine1: '通胀、利率与美元流动性',
      headlineLine2: '全球大类资产宏观罗盘',
      slogan: '读懂美联储政策转向信号 · 提前布局跨市场周期拐点',
      accentColor: '#0284c7',
      neonColor: '#7dd3fc',
      navBgColor: '#263440'
    },
    {
      id: 'course-us-technical',
      navLabel: '美股技术面与量价结构',
      headlineLine1: '趋势结构、关键均线与量价',
      headlineLine2: '精准捕捉右侧交易击球区',
      slogan: '告别主观臆测 · 建立可量化、可复现的买卖点交易纪律',
      accentColor: '#0d9488',
      neonColor: '#6ee7b7',
      navBgColor: '#273837'
    },
    {
      id: 'course-portfolio-risk',
      navLabel: '全球资产配置与回撤控制',
      headlineLine1: '相关性矩阵与仓位管理',
      headlineLine2: '构建全天候抗脆弱投资组合',
      slogan: '科学控制极端行情最大回撤 · 实现长期复利稳健增长',
      accentColor: '#4f46e5',
      neonColor: '#a5b4fc',
      navBgColor: '#292c3e'
    }
  ];

  const result: BannerSlideItem[] = [];
  for (const item of presets) {
    const found = publishedCourses.value.find(c => c.id === item.id);
    if (found) {
      result.push({
        course: found,
        navLabel: item.navLabel,
        headlineLine1: item.headlineLine1,
        headlineLine2: item.headlineLine2,
        slogan: item.slogan,
        accentColor: item.accentColor,
        neonColor: item.neonColor,
        navBgColor: item.navBgColor
      });
    }
  }
  return result;
});

const bannerIndex = ref(0);
let bannerTimer: ReturnType<typeof setInterval> | null = null;

const currentBannerSlide = computed<BannerSlideItem | null>(() => {
  const list = featuredBannerSlides.value;
  if (!list.length) return null;
  const safeIdx = bannerIndex.value % list.length;
  return list[safeIdx] || list[0] || null;
});

const nextBannerSlide = () => {
  const total = featuredBannerSlides.value.length;
  if (!total) return;
  bannerIndex.value = (bannerIndex.value + 1) % total;
};

const prevBannerSlide = () => {
  const total = featuredBannerSlides.value.length;
  if (!total) return;
  bannerIndex.value = (bannerIndex.value - 1 + total) % total;
};

const goToBannerSlide = (idx: number) => {
  bannerIndex.value = idx;
};

const startBannerAutoPlay = () => {
  stopBannerAutoPlay();
  bannerTimer = setInterval(() => {
    if (!activeCourse.value && featuredBannerSlides.value.length > 1) {
      nextBannerSlide();
    }
  }, 5000);
};

const stopBannerAutoPlay = () => {
  if (bannerTimer) {
    clearInterval(bannerTimer);
    bannerTimer = null;
  }
};

const pauseBannerAutoPlay = () => {
  stopBannerAutoPlay();
};

const resumeBannerAutoPlay = () => {
  startBannerAutoPlay();
};

onMounted(() => {
  startBannerAutoPlay();
  document.addEventListener('fullscreenchange', syncPlayerFullscreen);
  document.addEventListener('keydown', handlePlayerKeydown);
});

onUnmounted(() => {
  stopBannerAutoPlay();
  document.removeEventListener('fullscreenchange', syncPlayerFullscreen);
  document.removeEventListener('keydown', handlePlayerKeydown);
});

// 筛选与搜索状态
const activeCategory = ref<'all' | 'foundation' | 'market' | 'strategy' | 'purchased'>('all');
const searchQuery = ref('');

const filteredCourses = computed(() => {
  const list = publishedCourses.value.filter(c => {
    if (activeCategory.value === 'foundation' && c.category !== 'foundation') return false;
    if (activeCategory.value === 'market' && c.category !== 'market') return false;
    if (activeCategory.value === 'strategy' && c.category !== 'strategy') return false;
    if (activeCategory.value === 'purchased' && !isCourseUnlocked(c)) return false;

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchDesc = c.description.toLowerCase().includes(q);
      const matchMods = (c.modules || []).some(m => m.toLowerCase().includes(q));
      const matchLessons = c.lessons.some(l => l.title.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchMods && !matchLessons) return false;
    }
    return true;
  });

  return list;
});

const resetCourseFilters = () => {
  activeCategory.value = 'all';
  searchQuery.value = '';
};

const cleanLessonShortTitle = (raw: string) => {
  return raw.replace(/^第\d+[节课]：/, '');
};

// ==================== 内页：课程详情页（对标中国大学MOOC）与独立视频播放弹窗 ====================
const activeCourse = ref<Course | null>(null);

const activeLesson = ref<CourseLesson | null>(null);
const moocDetailTab = ref<'intro' | 'catalog'>('intro');
const introSectionRef = ref<HTMLElement | null>(null);
const playerModalOpen = ref(false);

const isVideoPlaying = ref(true);
const playbackSpeed = ref(1.0);
const isSpeedMenuOpen = ref(false);
const theaterStageRef = ref<HTMLElement | null>(null);
const isFullscreenActive = ref(false);
const videoProgress = ref(28);
const simulatedTime = ref('07:45');

const syncPlayerFullscreen = () => {
  isFullscreenActive.value = !!document.fullscreenElement;
};

const closePlayerModal = () => {
  isSpeedMenuOpen.value = false;
  playerModalOpen.value = false;
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
};

const handlePlayerKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && playerModalOpen.value) {
    closePlayerModal();
  }
};

const togglePlayerFullscreen = () => {
  const el = theaterStageRef.value;
  if (!el) return;
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else if (el.requestFullscreen) {
    el.requestFullscreen();
  }
};

const activeLessonIndex = computed(() => {
  if (!activeCourse.value || !activeLesson.value) return 0;
  const idx = activeCourse.value.lessons.findIndex(l => l.id === activeLesson.value?.id);
  return idx >= 0 ? idx : 0;
});

const hasNextLesson = computed(() => {
  if (!activeCourse.value) return false;
  return activeLessonIndex.value < activeCourse.value.lessons.length - 1;
});

const nextLessonObj = computed<CourseLesson | null>(() => {
  if (!activeCourse.value || !hasNextLesson.value) return null;
  return activeCourse.value.lessons[activeLessonIndex.value + 1] || null;
});

const openCourseClassroom = (course: Course, targetLesson?: CourseLesson) => {
  activeCourse.value = course;
  activeLesson.value = targetLesson || course.lessons[0] || null;
  moocDetailTab.value = 'intro';
  playerModalOpen.value = false;
  isVideoPlaying.value = true;
  videoProgress.value = 28;
  simulatedTime.value = '07:45';
  if (pageRootRef.value) {
    pageRootRef.value.scrollTop = 0;
  }
};

const closeCourseClassroom = () => {
  playerModalOpen.value = false;
  activeCourse.value = null;
  activeLesson.value = null;
};

const switchToCatalogTab = () => {
  moocDetailTab.value = 'catalog';
  if (introSectionRef.value) {
    introSectionRef.value.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

const openVideoPlayerModal = (lesson?: CourseLesson) => {
  if (!activeCourse.value) return;
  if (!isCourseUnlocked(activeCourse.value)) {
    openPurchaseModal(activeCourse.value);
    return;
  }
  activeLesson.value = lesson || activeLesson.value || activeCourse.value.lessons[0] || null;
  isVideoPlaying.value = true;
  playerModalOpen.value = true;
};

const handleHeroVideoAction = () => {
  if (!activeCourse.value) return;
  if (isCourseUnlocked(activeCourse.value)) {
    openVideoPlayerModal(activeLesson.value || activeCourse.value.lessons[0]);
  } else {
    switchToCatalogTab();
  }
};

const handleCatalogLessonClick = (lesson: CourseLesson) => {
  if (!activeCourse.value) return;
  activeLesson.value = lesson;
  if (isCourseUnlocked(activeCourse.value)) {
    openVideoPlayerModal(lesson);
  } else {
    openPurchaseModal(activeCourse.value);
  }
};

const selectLesson = (lesson: CourseLesson) => {
  activeLesson.value = lesson;
  isVideoPlaying.value = true;
  isSpeedMenuOpen.value = false;
  videoProgress.value = 15;
  simulatedTime.value = '04:12';
};

const playNextLesson = () => {
  if (nextLessonObj.value) {
    selectLesson(nextLessonObj.value);
  }
};

const toggleVideoPlay = () => {
  isSpeedMenuOpen.value = false;
  isVideoPlaying.value = !isVideoPlaying.value;
};

const seekProgress = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement;
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const pct = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
  videoProgress.value = pct;
  const totalMins = parseInt(activeLesson.value?.duration.split(':')[0] || '28', 10);
  const mins = Math.floor((pct / 100) * totalMins);
  const secs = Math.floor(((pct / 100) * totalMins * 60) % 60);
  simulatedTime.value = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

// 提取精炼的模块关键词（去除冗余长句，呈现清爽的视觉卡片副标题）
const extractModuleKeywords = (lessonTitle: string, modName: string): string => {
  const cleaned = cleanLessonShortTitle(lessonTitle);
  const bracketMatch = cleaned.match(/（([^）]+)）/);
  if (bracketMatch && bracketMatch[1]) {
    return bracketMatch[1].replace(/[、，]/g, ' · ');
  }
  return cleaned.replace(modName, '').replace(/^[：:·\s]+/, '');
};

// 脑图核心模块可视化卡片数据
const visualModuleCards = computed(() => {
  const course = activeCourse.value;
  if (!course) return [];
  const mods = course.modules || [];
  return mods.map((mName, idx) => {
    const matched = course.lessons.find(l => l.moduleTag === mName) || course.lessons[idx] || course.lessons[0];
    return {
      index: idx + 1,
      name: mName,
      duration: matched ? matched.duration : '25:00',
      keywords: matched ? extractModuleKeywords(matched.title, mName) : mName
    };
  });
});

const jumpToModuleLesson = (moduleName: string) => {
  if (!activeCourse.value) return;
  const target = activeCourse.value.lessons.find(l => l.moduleTag === moduleName) || activeCourse.value.lessons[0];
  if (target) {
    activeLesson.value = target;
  }
  switchToCatalogTab();
};

// 右侧相关体系课程推荐（优先同阶段课程，补足3门）
const relatedCourses = computed(() => {
  const cur = activeCourse.value;
  if (!cur) return [];
  const sameCat = publishedCourses.value.filter(c => c.id !== cur.id && c.category === cur.category);
  const others = publishedCourses.value.filter(c => c.id !== cur.id && c.category !== cur.category);
  return [...sameCat, ...others].slice(0, 3);
});

// 根据课程方向匹配主讲导师（列表卡片与详情页共用）
const getInstructorForCourse = (course: Course | null) => {
  if (!course) {
    return {
      name: 'Mark',
      badge: '星主',
      title: '资深宏观与策略分析师 · 12年二级市场投研经验',
      avatar: avatarMark,
      bio: '曾任头部买方机构海外策略负责人，深耕港美股一级半与二级市场规则，擅长将复杂的金融定价逻辑转化为可落地的实操框架。'
    };
  }
  if (course.id.includes('option') || course.title.includes('期权')) {
    return {
      name: 'Jerry',
      badge: '合伙人',
      title: '资深美股期权交易员 · 10年量化与衍生品实战经验',
      avatar: avatarJerry,
      bio: '长期专注于美股期权定价、希腊字母风险敞口管理与波动率交易策略，擅长用直观盈亏图谱带零基础学员构建稳健衍生品工具箱。'
    };
  }
  if (course.category === 'market') {
    return {
      name: 'Mark',
      badge: '星主',
      title: '资深宏观与策略分析师 · 12年港美股投研经验',
      avatar: avatarMark,
      bio: '曾任海外对冲基金高级策略研究员，专注宏观流动性周期、美股财报建模与硬科技产业链跟踪，授课强调数据归因与预期差推演。'
    };
  }
  if (course.category === 'strategy') {
    return {
      name: 'Rich',
      badge: '嘉宾',
      title: '家族办公室投资总监 · 15年全球多资产配置经验',
      avatar: avatarRich,
      bio: '深耕全天候大类资产组合构建、尾部风险压力测试与跨境家庭财富架构设计，致力于帮助高净值家庭实现跨周期稳健复利。'
    };
  }
  return {
    name: 'John',
    badge: '合伙人',
    title: '资深港美股交易导师 · 11年跨境多资产实战经验',
    avatar: avatarJohn,
    bio: '熟悉港美股交易制度、打新套利机制与常见金融产品底层结构，擅长拆解各类金融工具的真实收益来源与隐性风险边界。'
  };
};

// 右侧讲师介绍卡片数据
const currentCourseInstructor = computed(() => getInstructorForCourse(activeCourse.value));

// ==================== 单门课程独立购买收银台 ====================
const purchasingCourse = ref<Course | null>(null);
const payMethod = ref<'wechat' | 'alipay'>('wechat');

const openPurchaseModal = (course: Course) => {
  purchasingCourse.value = course;
};

const confirmPurchaseCourse = () => {
  if (!purchasingCourse.value) return;
  const target = purchasingCourse.value;
  actions.purchaseCourse(target.id);
  purchasingCourse.value = null;
  activeCourse.value = target;
  activeLesson.value = activeLesson.value || target.lessons[0] || null;
};
</script>

<style scoped>
/* 整体容器：隐藏右侧滚动条占位槽，避免在浅灰详情页右侧露出白色滚动条底槽 */
.course-page-root {
  width: 100%;
  height: 100%;
  background: #ffffff;
  border-radius: 8px;
  overflow-y: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.course-page-root:has(.mooc-course-detail-view) {
  background: #f5f7fa;
}

.course-page-root::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

/* ==================== 1. 顶部栏（清爽通透 + 独立付费规则微胶囊） ==================== */
.course-top-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 15px 36px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid #f1f5f9;
}

.top-bar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.course-page-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.3px;
}

.top-bar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.topbar-search {
  width: 240px;
}

/* ==================== 主体内容容器 ==================== */
.course-content-body {
  padding: 26px 36px 56px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* ==================== 首屏：精选课程大 Banner（左沉浸式主视觉画布 + 右侧推荐课程切换栏） ==================== */
.featured-banner-section {
  width: 100%;
}

.mooc-poster-banner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 306px;
  gap: 16px;
  align-items: stretch;
  min-height: 312px;
}

/* 左侧：全画幅沉浸式主视觉画布（克制、干净、有层次） */
.poster-stage-left {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  background: #0f172a;
  border: 1px solid rgba(15, 23, 42, 0.08);
  display: flex;
  align-items: stretch;
  cursor: pointer;
}

/* 右半侧高清课程封面底层 + 多段平滑暗色渐变融合遮罩 */
.poster-backdrop-media {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.poster-backdrop-img {
  position: absolute;
  top: 0;
  right: 0;
  width: 64%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.poster-stage-left:hover .poster-backdrop-img {
  transform: scale(1.03);
}

.poster-backdrop-gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 12% 18%, rgba(16, 185, 129, 0.15), transparent 48%),
    linear-gradient(
      90deg,
      #0f172a 0%,
      #0f172a 38%,
      rgba(15, 23, 42, 0.92) 54%,
      rgba(15, 23, 42, 0.56) 76%,
      rgba(15, 23, 42, 0.24) 100%
    );
}

/* 左侧前景主内容区 */
.poster-editorial-content {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 560px;
  padding: 28px 34px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
}

.poster-top-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.poster-eyebrow-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.poster-featured-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #34d399;
  font-size: 11.5px;
  font-weight: 700;
}

.featured-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
}

/* 已购买课程在「精选推荐」右侧的进度标签 */
.poster-purchased-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #e2e8f0;
  font-size: 11.5px;
  font-weight: 600;
}

/* 右下角轮播切换指示器（锚定整个海报画布右下角） */
.poster-dots {
  position: absolute;
  right: 18px;
  bottom: 16px;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 6px;
}

.poster-dot {
  width: 7px;
  height: 7px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.38);
  cursor: pointer;
  transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1), background 0.25s ease;
}

.poster-dot:hover {
  background: rgba(255, 255, 255, 0.65);
}

.poster-dot.active {
  width: 20px;
  background: #ffffff;
}

.poster-main-title {
  margin: 0;  font-size: 26px;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.28;
  letter-spacing: -0.3px;
}

.poster-subtitle {
  margin: 0;
  font-size: 13.5px;
  color: #cbd5e1;
  line-height: 1.62;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.poster-modules-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 2px;
}

.poster-mod-pill {
  padding: 3px 10px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
  font-size: 12px;
  font-weight: 500;
  backdrop-filter: blur(4px);
}

/* 底部行动栏 */
.poster-bottom-bar {
  display: flex;
  align-items: center;
  gap: 18px;
  padding-top: 6px;
  flex-wrap: wrap;
}

.btn-poster-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 20px;
  border-radius: 8px;
  border: none;
  background: #10b981;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s ease;
}

.poster-stage-left:hover .btn-poster-primary,
.btn-poster-primary:hover {
  background: #059669;
  transform: translateY(-1px);
}

/* 右侧：深色悬浮推荐课程列表切换栏 */
.poster-nav-right {
  display: flex;
  align-items: stretch;
}

.poster-nav-box {
  width: 100%;
  border-radius: 14px;
  background:
    radial-gradient(circle at 92% 8%, rgba(16, 185, 129, 0.14), transparent 52%),
    linear-gradient(165deg, #172133 0%, #0f172a 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 13px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 顶部标题与进度计数栏 */
.poster-nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px 9px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  flex-shrink: 0;
}

.nav-header-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #e2e8f0;
  letter-spacing: 0.3px;
}

.nav-header-counter {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  font-size: 11.5px;
  color: #64748b;
  font-weight: 600;
}

.counter-active {
  color: #34d399;
  font-weight: 800;
}

.counter-slash {
  opacity: 0.5;
  margin: 0 1px;
}

/* 推荐课程列表容器 */
.poster-nav-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2px;
}

.poster-nav-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: rgba(226, 232, 240, 0.72);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: all 0.18s ease;
}

.poster-nav-item:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.05);
}

.nav-item-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.nav-item-idx {
  width: 18px;
  font-size: 11px;
  font-weight: 700;
  color: rgba(148, 163, 184, 0.52);
  text-align: center;
  flex-shrink: 0;
  transition: color 0.18s ease;
}

.nav-item-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.3;
}

.nav-item-meta {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  color: rgba(148, 163, 184, 0.5);
  transition: all 0.18s ease;
}

/* 激活态：左侧翠绿光条 + 磨砂微光底色 + 右侧胶囊提示 */
.poster-nav-item.active {
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
  background: linear-gradient(
    90deg,
    rgba(16, 185, 129, 0.2) 0%,
    rgba(16, 185, 129, 0.05) 100%
  );
  border-color: rgba(16, 185, 129, 0.32);
}

.poster-nav-item.active::before {
  content: '';
  position: absolute;
  left: -1px;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 16px;
  border-radius: 99px;
  background: #10b981;
}

.poster-nav-item.active .nav-item-idx {
  color: #34d399;
  font-size: 10px;
}

.poster-nav-item.active .nav-item-meta {
  color: #34d399;
  font-weight: 700;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(16, 185, 129, 0.28);
  padding: 1px 7px;
  border-radius: 999px;
}

@media (max-width: 960px) {
  .mooc-poster-banner {
    grid-template-columns: 1fr;
  }
}


/* ==================== 课程画廊工具栏（一体式分段槽 + 筛选搜索） ==================== */
.course-gallery-section {
  padding-top: 4px;
}

.gallery-toolbar-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 22px;
  flex-wrap: wrap;
}

.gallery-toolbar-left {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.category-tabs-nav {
  display: flex;
  align-items: center;
  gap: 22px;
  overflow-x: auto;
  scrollbar-width: none;
}

.category-tabs-nav::-webkit-scrollbar {
  display: none;
}

.cat-tab-btn {
  position: relative;
  padding: 8px 0 11px;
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
  color: #0f172a;
}

.cat-tab-btn.active {
  color: #0f172a;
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
  background: #10b981;
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.cat-tab-btn.active::after {
  transform: scaleX(1);
}

.clean-search-wrap {
  display: flex;
  align-items: center;
  width: 216px;
  height: 36px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 11px;
  background: #f8fafc;
  transition: all 0.15s ease;
}

.clean-search-wrap:hover {
  background: #ffffff;
  border-color: #cbd5e1;
}

.clean-search-wrap:focus-within {
  background: #ffffff;
  border-color: #0f172a;
  box-shadow: none;
}

.search-svg {
  color: #94a3b8;
  margin-right: 7px;
  flex-shrink: 0;
}

.clean-search-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 12.5px;
  color: #0f172a;
  padding: 0;
}

.clean-search-input:focus {
  box-shadow: none;
}

.clean-search-input::placeholder {
  color: #94a3b8;
}

.btn-clear-q {
  background: transparent;
  color: #94a3b8;
  font-size: 11px;
}

/* ==================== 3列精装课程卡片网格 ==================== */
.course-catalog-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  column-gap: 24px;
  row-gap: 28px;
  align-items: stretch;
}

.editorial-course-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 2px 8px -4px rgba(15, 23, 42, 0.06);
  overflow: hidden;
  cursor: pointer;
  transition:
    border-color 0.24s ease,
    box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-course-card:hover {
  border-color: rgba(15, 23, 42, 0.13);
  box-shadow:
    0 14px 28px -12px rgba(15, 23, 42, 0.14),
    0 4px 10px -4px rgba(15, 23, 42, 0.05);
  transform: translateY(-2px);
}

/* 16:9 课程视频封面画框 */
.course-thumb-box {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #0f172a;
  flex-shrink: 0;
}

.cover-scrim-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    180deg,
    rgba(10, 16, 24, 0.22) 0%,
    transparent 34%,
    transparent 68%,
    rgba(10, 16, 24, 0.34) 100%
  );
  pointer-events: none;
}

.cover-img-fill {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-course-card:hover .cover-img-fill {
  transform: scale(1.035);
}

/* 右上角阶段微签（黑曜石磨砂，与整站卡片语汇统一） */
.thumb-stage-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  padding: 3px 8.5px;
  border-radius: 6px;
  background: rgba(12, 18, 26, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px) saturate(130%);
  -webkit-backdrop-filter: blur(10px) saturate(130%);
  color: rgba(248, 250, 252, 0.94);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.015em;
}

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

.editorial-course-card:hover .thumb-play-hover {
  opacity: 1;
}

.play-glass-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 2.5px;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
  transform: scale(0.92);
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-course-card:hover .play-glass-btn {
  transform: scale(1);
}

/* 卡片下半部主体 */
.course-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: space-between;
  padding: 15px 18px 15px;
}

.course-card-title {
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.4;
  margin: 0 0 7px 0;
  letter-spacing: -0.015em;
  text-wrap: pretty;
  transition: color 0.16s ease;
}

.editorial-course-card:hover .course-card-title {
  color: #0d7a5f;
}

/* 标题下方轻量署名行（与标题紧贴成组，去黄色块，暖暗金纯字融入） */
/* 卡片内嵌分节视频微预览 */
.mini-lessons-box {
  background: #f6f8f8;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 9px;
  padding: 8px 11px;
  margin-bottom: 14px;
}

.mini-lesson-row {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4.5px 0;
  font-size: 12px;
  border-bottom: 1px dashed rgba(15, 23, 42, 0.08);
}

.mini-lesson-row:hover .mini-ls-title {
  color: #0d7a5f;
}

.mini-ls-num {
  font-size: 10.5px;
  font-weight: 700;
  color: #0d7a5f;
  flex-shrink: 0;
}

.mini-ls-title {
  flex: 1;
  color: #334155;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.15s ease;
}

.mini-ls-dur {
  font-size: 11px;
  color: #8c99ab;
  flex-shrink: 0;
}

.mini-lessons-more {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 6px;
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
}

/* 卡片底栏：独立定价与购买微胶囊 */
.course-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid rgba(15, 23, 42, 0.06);
}

.footer-left-price {
  display: flex;
  align-items: baseline;
  gap: 3px;
  min-width: 0;
}

.learners-count {
  font-size: 11.5px;
  color: #8c99ab;
  white-space: nowrap;
}

.unlocked-text-badge {
  font-size: 12px;
  font-weight: 600;
  color: #0d7a5f;
}

.card-action-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4.5px 10.5px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  flex-shrink: 0;
}

.card-action-pill .pill-arrow {
  font-size: 11px;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.editorial-course-card:hover .card-action-pill .pill-arrow {
  transform: translateX(2.5px);
}

.card-action-pill.is-free {
  color: #0d7a5f;
  background: rgba(13, 122, 95, 0.08);
  border: 1px solid rgba(13, 122, 95, 0.16);
}

.editorial-course-card:hover .card-action-pill.is-free {
  background: rgba(13, 122, 95, 0.14);
}

.card-action-pill.is-buy {
  color: #ffffff;
  background: var(--brand-green, #10b981);
  border: 1px solid var(--brand-green, #10b981);
  cursor: pointer;
}

.editorial-course-card:hover .card-action-pill.is-buy,
.card-action-pill.is-buy:hover {
  background: linear-gradient(90deg, #ff7a45 0%, #ff5226 100%);
  border-color: transparent;
}

.clean-empty-state {
  padding: 48px 20px;
  text-align: center;
  border: 1px solid #f1f5f9;
  border-radius: 10px;
  color: #94a3b8;
}

.empty-text {
  font-size: 13.5px;
  margin-bottom: 12px;
}

.btn-reset-filter {
  padding: 6px 14px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  font-size: 12.5px;
  border-radius: 6px;
}

/* ==================== 内页：课程详情页（深度对标中国大学MOOC标准详情结构） ==================== */
.mooc-course-detail-view {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: #ffffff;
}

/* 1. 顶部面包屑导航栏 */
.mooc-bread-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 36px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #ebedf0;
}

.bread-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #64748b;
}

.btn-back-catalog {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  padding: 4px 8px;
  margin-left: -8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-back-catalog:hover {
  color: #00a86b;
  background: #f0fdf7;
}

.bread-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 2. 首屏商品头图信息区（对标 icourse163 .course-head-container：左封面 + 右报名卡） */
.mooc-hero-section {
  background: #ffffff;
  padding: 28px 36px 32px;
}

.mooc-hero-card {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: stretch;
  gap: 32px;
}

/* 左侧 16:9 课程封面 + 悬浮视频播放胶囊 */
.mooc-face-img {
  width: 460px;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
  background: #0f172a;
  cursor: pointer;
}

.mooc-cover-pic {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}

.mooc-face-img:hover .mooc-cover-pic {
  transform: scale(1.04);
}

.mooc-face-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(15, 23, 42, 0.12) 0%,
    rgba(15, 23, 42, 0.26) 50%,
    rgba(15, 23, 42, 0.82) 100%
  );
  z-index: 1;
}

/* 右侧课程标题、灰底规格框、价格与报名转化区（对标 .c-right） */
.mooc-c-right {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.mooc-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.mooc-level-badge {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  color: #00a86b;
  background: #e6f9f1;
  border: 1px solid #b8f0d8;
  padding: 3px 10px;
  border-radius: 5px;
  flex-shrink: 0;
}

.mooc-course-title {
  font-size: 23px;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
  line-height: 1.3;
  letter-spacing: -0.3px;
}

.mooc-course-subdesc {
  font-size: 13.5px;
  color: #475569;
  line-height: 1.6;
  margin: 0 0 14px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 灰底课程规格与核心模块框（对标 #j-course-term） */
.mooc-term-panel {
  background: #f8f9fb;
  border: 1px solid #ebedf2;
  border-radius: 8px;
  padding: 13px 16px;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.term-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12.5px;
  line-height: 1.5;
}

.term-label {
  color: #94a3b8;
  font-weight: 600;
  flex-shrink: 0;
}

.term-modules-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.term-mod-pill {
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  background: #ffffff;
  border: 1px solid #dce2ec;
  padding: 2px 9px;
  border-radius: 4px;
}

.term-val {
  color: #475569;
  font-weight: 500;
}

/* 底部价格与立即参加/购买转化栏（对标 .price-join） */
.mooc-price-join-bar {
  margin-top: auto;
}

.locked-hero-state,
.unlocked-hero-state {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.mooc-price-box {
  display: flex;
  align-items: baseline;
  gap: 6px;
  flex-wrap: wrap;
}

.price-curr {
  font-size: 16px;
  font-weight: 800;
  color: #ff5226;
}

.price-main {
  font-size: 30px;
  font-weight: 800;
  color: #ff5226;
  line-height: 1;
  letter-spacing: -0.5px;
  margin-right: 4px;
}

.price-old {
  font-size: 13.5px;
  color: #94a3b8;
  text-decoration: line-through;
  margin-right: 8px;
}

.hero-cta-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.btn-mooc-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 28px;
  border-radius: 22px;
  border: none;
  background: linear-gradient(90deg, #ff7a45 0%, #ff5226 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-mooc-primary:hover {
  transform: translateY(-1px);
}

.btn-mooc-primary.is-green {
  background: linear-gradient(90deg, #00cc7e 0%, #00a86b 100%);
}

.btn-mooc-primary.is-green:hover {
  opacity: 0.94;
}

.btn-mooc-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 20px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #334155;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-mooc-outline:hover {
  border-color: #00a86b;
  color: #00a86b;
  background: #f0fdf7;
}

.join-num-text {
  font-size: 12.5px;
  color: #94a3b8;
  margin-left: 4px;
}

.unlocked-info-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

/* ==================== 3. 下方详情主体双栏区（左 Tab 白卡 + 右机构与关联推荐侧栏） ==================== */
.mooc-intro-section {
  padding: 4px 36px 56px;
}

.mooc-intro-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: flex-start;
  gap: 24px;
}

/* 左侧主白卡（对标 .main-container） */
.mooc-main-container {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #ebedf0;
  padding: 0 32px 36px;
}

/* 经典下划线 Tab 导航栏（课程介绍 | 课程目录 | 课程评价） */
.mooc-tab-header {
  display: flex;
  align-items: center;
  gap: 32px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  margin-bottom: 20px;
}

.mooc-tab-item {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  padding: 18px 2px 14px;
  background: transparent;
  border: none;
  font-size: 15.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: color 0.16s ease;
}

.mooc-tab-item:hover {
  color: #0f172a;
}

.mooc-tab-item.cur {
  color: #0f172a;
  font-weight: 700;
}

.mooc-tab-item.cur::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: #0d7a5f;
  border-radius: 2px 2px 0 0;
}

.tab-count {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 500;
}

.mooc-tab-item.cur .tab-count {
  color: #0d7a5f;
}

/* -------------------- Tab 1：课程介绍（纯正富文本排版，无多余嵌套卡片） -------------------- */
.mooc-richtext-content {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  color: #334155;
  font-size: 14.5px;
  line-height: 1.85;
  word-break: break-word;
}

.mooc-richtext-content blockquote {
  margin: 0 0 24px 0;
  padding: 14px 18px;
  background: #f8fafc;
  border-left: 4px solid #00cc7e;
  border-radius: 0 8px 8px 0;
  color: #475569;
  font-size: 14px;
  line-height: 1.75;
}

.mooc-richtext-content blockquote p {
  margin: 0;
}

.mooc-richtext-content h3 {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  margin: 26px 0 12px 0;
  line-height: 1.4;
}

.mooc-richtext-content p {
  margin: 0 0 14px 0;
  color: #334155;
}

.mooc-richtext-content strong {
  color: #0f172a;
  font-weight: 600;
}

.mooc-richtext-content ul {
  margin: 0 0 18px 0;
  padding-left: 20px;
}

.mooc-richtext-content li {
  margin-bottom: 8px;
  color: #334155;
  line-height: 1.75;
}

.mooc-richtext-content figure,
.mooc-richtext-content .richtext-figure {
  width: 100%;
  max-width: 100%;
  margin: 20px 0 24px 0;
  padding: 0;
  text-align: center;
  box-sizing: border-box;
}

.mooc-richtext-content img,
.mooc-richtext-content :deep(img),
.mooc-richtext-content .richtext-figure img {
  width: 100%;
  max-width: 100%;
  height: 260px;
  object-fit: cover;
  border-radius: 8px;
  display: block;
  box-sizing: border-box;
}

.mooc-richtext-content figcaption,
.mooc-richtext-content .richtext-figure figcaption {
  margin-top: 8px;
  font-size: 12.5px;
  color: #94a3b8;
}

/* -------------------- Tab 2：课程目录（无框细分割列表，突出标题与正文阅读宽度） -------------------- */
.mooc-chapter-box {
  display: flex;
  flex-direction: column;
}

.chapter-lessons-list {
  display: flex;
  flex-direction: column;
}

.chapter-lesson-row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px 14px;
  margin: 0 -14px;
  border-radius: 10px;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.chapter-lesson-row:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 0;
  height: 1px;
  background: rgba(15, 23, 42, 0.06);
  transition: opacity 0.15s ease;
}

.chapter-lesson-row:hover {
  background: #f6f8f8;
}

.chapter-lesson-row:hover::after,
.chapter-lesson-row:has(+ .chapter-lesson-row:hover)::after,
.chapter-lesson-row.active::after,
.chapter-lesson-row:has(+ .chapter-lesson-row.active)::after {
  opacity: 0;
}

.chapter-lesson-row.active {
  background: rgba(13, 122, 95, 0.055);
}

.chapter-lesson-row.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 2.5px;
  border-radius: 99px;
  background: #0d7a5f;
}

.chapter-ls-num {
  width: 24px;
  font-size: 13px;
  font-weight: 600;
  color: #94a3b8;
  line-height: 22px;
  flex-shrink: 0;
  transition: color 0.16s ease;
}

.chapter-lesson-row.active .chapter-ls-num,
.chapter-lesson-row:hover .chapter-ls-num {
  color: #0d7a5f;
}

.chapter-ls-texts {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  flex: 1;
}

.chapter-ls-title {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 22px;
  letter-spacing: -0.012em;
  text-wrap: pretty;
  transition: color 0.16s ease;
}

.chapter-lesson-row.active .chapter-ls-title,
.chapter-lesson-row:hover .chapter-ls-title {
  color: #0d7a5f;
}

.chapter-ls-desc {
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.55;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.chapter-desc-tag {
  color: #475569;
  font-weight: 500;
}

.chapter-desc-sep {
  margin: 0 5px;
  color: rgba(15, 23, 42, 0.22);
}

.chapter-row-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  padding-top: 1px;
}

.chapter-done-mark {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11.5px;
  font-weight: 500;
  color: #0d7a5f;
  white-space: nowrap;
}

.chapter-ls-duration {
  font-size: 12.5px;
  color: #8c99ab;
  min-width: 38px;
  text-align: right;
}

.btn-chapter-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
}

.btn-chapter-circle.is-unlocked {
  background: rgba(15, 23, 42, 0.045);
  border: 1px solid rgba(15, 23, 42, 0.06);
  color: #475569;
  padding-left: 1.5px;
}

.chapter-lesson-row:hover .btn-chapter-circle.is-unlocked,
.chapter-lesson-row.active .btn-chapter-circle.is-unlocked {
  background: #0d7a5f;
  border-color: #0d7a5f;
  color: #ffffff;
}

.btn-chapter-circle.is-locked {
  background: rgba(184, 134, 43, 0.08);
  border: 1px solid rgba(184, 134, 43, 0.22);
  color: #9a6d1f;
}

.chapter-lesson-row:hover .btn-chapter-circle.is-locked {
  background: #131f28;
  border-color: #131f28;
  color: #f3d285;
}

/* ==================== 右侧常驻侧边栏（机构出品 + 相关体系课推荐） ==================== */
.mooc-side-col {
  width: 320px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: sticky;
  top: 64px;
}

.mooc-side-card {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #ebedf0;
  padding: 20px;
}

.mooc-side-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 16px 0;
  padding-left: 10px;
  border-left: 3px solid #00cc7e;
  line-height: 1.2;
}

/* 讲师介绍卡片 */
.instructor-profile-box {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.instructor-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e6f9f1;
  flex-shrink: 0;
}

.instructor-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.instructor-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.instructor-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.instructor-role-pill {
  font-size: 11px;
  font-weight: 600;
  color: #b45309;
  background: #fef3c7;
  padding: 1px 6px;
  border-radius: 4px;
}

.instructor-title {
  font-size: 12px;
  color: #64748b;
  line-height: 1.35;
}

.instructor-bio {
  font-size: 12.5px;
  color: #475569;
  line-height: 1.65;
  margin: 0 0 14px 0;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}

/* 相关课程推荐列表 */
.related-courses-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.related-course-item {
  display: flex;
  gap: 12px;
  cursor: pointer;
  padding: 6px;
  margin: -6px;
  border-radius: 8px;
  transition: background 0.15s ease;
}

.related-course-item:hover {
  background: #f8fafc;
}

.related-thumb {
  width: 104px;
  height: 62px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.related-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.related-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.related-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #94a3b8;
}

.related-price {
  color: #ff5226;
  font-weight: 700;
}

/* ==================== 沉浸式视频播放剧场弹窗 ==================== */
.player-theater-backdrop {
  position: fixed;
  inset: 0;
  z-index: 140;
  background: rgba(15, 23, 42, 0.78);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.player-theater-dialog {
  width: 1080px;
  max-width: 96vw;
  max-height: calc(100vh - 48px);
  background: #0c1219;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 28px 64px -12px rgba(0, 0, 0, 0.6),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.theater-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 48px;
  padding: 0 14px 0 20px;
  background: #111923;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.theater-top-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.theater-course-name {
  font-size: 13px;
  font-weight: 500;
  color: rgba(248, 250, 252, 0.52);
  white-space: nowrap;
  flex-shrink: 0;
}

.theater-title-sep {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.22);
  flex-shrink: 0;
}

.theater-lesson-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-close-theater {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: transparent;
  border: none;
  color: rgba(248, 250, 252, 0.56);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.btn-close-theater:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.theater-body-grid {
  display: flex;
  height: 492px;
}

.theater-video-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #080c12;
}

.video-stage-box {
  flex: 1;
  position: relative;
  overflow: hidden;
  background: #080c12;
}

.player-canvas {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.player-backdrop-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.44;
  transition: opacity 0.3s ease;
}

.player-backdrop-img.is-playing {
  opacity: 0.34;
}

.player-center-stage {
  position: absolute;
  inset: 0;
  bottom: 52px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-circle-play {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.92);
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.4);
  transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

/* 播放中隐藏居中暂停按钮，保持画面纯净；悬停画布时再轻柔浮现 */
.player-center-stage.is-playing .btn-circle-play {
  opacity: 0;
  transform: scale(0.92);
}

.player-center-stage.is-playing:hover .btn-circle-play {
  opacity: 0.92;
  transform: scale(1);
}

.player-control-bar {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 18px 14px;
  background: linear-gradient(180deg, transparent 0%, rgba(8, 12, 18, 0.9) 100%);
  color: #f8fafc;
}

.ctrl-icon-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: transparent;
  border: none;
  color: rgba(248, 250, 252, 0.88);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.ctrl-icon-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.ctrl-icon-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.ctrl-timecode {
  font-size: 12px;
  color: rgba(226, 232, 240, 0.78);
  white-space: nowrap;
}

.ctrl-timeline {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 99px;
  cursor: pointer;
  overflow: hidden;
  transition: height 0.15s ease;
}

.ctrl-timeline:hover {
  height: 6px;
}

.ctrl-timeline-fill {
  height: 100%;
  background: #149675;
  border-radius: 99px;
}

.ctrl-speed-wrap {
  position: relative;
  flex-shrink: 0;
}

.speed-toggle-btn {
  background: transparent;
  border: none;
  color: rgba(226, 232, 240, 0.82);
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.speed-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.speed-menu-pop {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 5px;
  background: rgba(17, 25, 35, 0.96);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  min-width: 62px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
  z-index: 10;
}

.speed-menu-item {
  background: transparent;
  border: none;
  color: rgba(203, 213, 225, 0.8);
  font-size: 12px;
  padding: 4.5px 10px;
  border-radius: 5px;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
}

.speed-menu-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.speed-menu-item.active {
  color: #34d399;
  font-weight: 600;
}

.theater-playlist-col {
  width: 288px;
  background: #111923;
  border-left: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.theater-playlist-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 16px;
  font-size: 13px;
  font-weight: 600;
  color: rgba(248, 250, 252, 0.9);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.playlist-counter {
  font-size: 12px;
  font-weight: 500;
  color: rgba(148, 163, 184, 0.72);
}

.theater-playlist-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  scrollbar-width: none;
}

.theater-playlist-scroll::-webkit-scrollbar {
  width: 3px;
}

.theater-playlist-scroll::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 99px;
}

.theater-playlist-col:hover .theater-playlist-scroll::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.14);
}

.theater-pl-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 10px 10px 12px;
  border-radius: 8px;
  color: rgba(226, 232, 240, 0.78);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.theater-pl-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #f8fafc;
}

.theater-pl-item.active {
  background: rgba(20, 150, 117, 0.14);
  color: #ffffff;
}

.theater-pl-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 2.5px;
  border-radius: 99px;
  background: #149675;
}

.tpl-num {
  font-size: 11.5px;
  font-weight: 600;
  color: rgba(148, 163, 184, 0.65);
  line-height: 19px;
  flex-shrink: 0;
}

.theater-pl-item.active .tpl-num {
  color: #34d399;
}

.tpl-main {
  flex: 1;
  min-width: 0;
}

.tpl-title {
  font-size: 12.5px;
  font-weight: 500;
  line-height: 19px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.theater-pl-item.active .tpl-title {
  font-weight: 600;
}

.tpl-dur {
  font-size: 11px;
  color: rgba(148, 163, 184, 0.56);
  line-height: 19px;
  flex-shrink: 0;
}

.theater-pl-item.active .tpl-dur {
  color: rgba(110, 231, 183, 0.78);
}

/* ==================== 单门课程购买收银台弹窗 ==================== */
.checkout-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 150;
  padding: 20px;
}

.checkout-dialog {
  width: 440px;
  max-width: 94vw;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 20px 36px -8px rgba(15, 23, 42, 0.22);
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
  padding: 13px 15px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.checkout-item-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.4;
  margin-bottom: 5px;
}

.checkout-item-sub {
  display: flex;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
  margin-bottom: 8px;
}

.checkout-modules-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.checkout-mod-chip {
  font-size: 11px;
  color: #475569;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 1.5px 7px;
  border-radius: 4px;
}

.checkout-price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.price-label {
  font-size: 13px;
  color: #475569;
  font-weight: 500;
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
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
}

.checkout-rule-tip {
  font-size: 12px;
  color: #64748b;
  line-height: 1.55;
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
  border-radius: 7px;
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
  border-radius: 7px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #475569;
  font-size: 13px;
}

.btn-dialog-confirm {
  padding: 8px 18px;
  border-radius: 7px;
  background: #0f172a;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
}

.btn-dialog-confirm:hover {
  background: #059669;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
