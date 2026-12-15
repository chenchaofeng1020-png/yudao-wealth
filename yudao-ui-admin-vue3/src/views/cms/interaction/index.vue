<template>
  <div class="live-manage-layout animate-fade-in">
    <!-- 列表视图（点「详情」进入二级页面后隐藏） -->
    <template v-if="!detailView && !formView">
    <!-- Top Header Bar: Clean title on left, action buttons on right -->
    <header class="cms-header-bar">
      <h1 class="header-title">直播管理</h1>

      <div class="header-actions">
        <button class="btn-sync-wemeet is-ghost" @click="openCategoryModal">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
          </svg>
          <span>分类设置</span>
        </button>

        <button class="btn-sync-wemeet" @click="openCreateDrawer">
          <span>＋ 新建直播</span>
        </button>

        <button
          class="btn-icon-subtle"
          @click="openLiveSettings"
          title="系统对接配置（仅技术/超管：云直播域名、鉴权 KEY、回调）"
          aria-label="云直播系统配置"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </button>
      </div>
    </header>

    <!-- Main Content Container: Pure White Background -->
    <main class="live-main-container">
      <!-- 2. Controls & Filters Toolbar -->
      <div class="filters-toolbar-row">
        <div class="filter-dropdown-group">
          <div
            v-for="f in filterConfigs"
            :key="f.key"
            class="filter-dropdown"
            @click.stop
          >
            <button
              type="button"
              :class="['filter-trigger', { 'is-open': openFilterKey === f.key, 'has-value': !!f.model.value }]"
              @click="toggleFilterMenu(f.key)"
            >
              <span class="filter-trigger-label">{{ f.currentLabel }}</span>
              <svg
                :class="['filter-chevron', { 'is-rotated': openFilterKey === f.key }]"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <transition name="filter-pop">
              <div v-if="openFilterKey === f.key" class="filter-menu">
                <button
                  v-for="opt in f.options"
                  :key="opt.value || '__all__'"
                  type="button"
                  :class="['filter-option', { active: f.model.value === opt.value }]"
                  @click="selectFilterOption(f, opt.value)"
                >
                  <span>{{ opt.label }}</span>
                  <svg
                    v-if="f.model.value === opt.value"
                    class="filter-check"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.4"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </button>
              </div>
            </transition>
          </div>

          <!-- Search Input -->
          <div class="search-input-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索直播标题或主讲人..."
              class="search-text-input"
            />
            <span v-if="searchKeyword" class="clear-search-btn" @click="searchKeyword = ''">✕</span>
          </div>
        </div>

        <button class="btn-more-filters" @click="resetFilters">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
          </svg>
          <span>重置筛选</span>
        </button>
      </div>

      <!-- 3. 精简 10 列直播场次列表 -->
      <div class="table-card-wrapper">
        <table class="meeting-records-table is-clean-table">
          <thead>
            <tr>
              <th class="col-live-info">直播信息</th>
              <th style="min-width: 92px;">分类</th>
              <th style="min-width: 108px;">主讲人</th>
              <th style="min-width: 140px;">开播时间</th>
              <th style="min-width: 100px;">直播状态</th>
              <th style="min-width: 96px;">回放状态</th>
              <th style="min-width: 88px;">录播售价</th>
              <th style="min-width: 92px;">预约人数</th>
              <th style="min-width: 108px;">实际观看人数</th>
              <th class="col-actions" style="min-width: 120px;">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="meeting in paginatedMeetings" :key="meeting.id" class="table-data-row">
              <!-- 直播信息（16:9 缩略封面 + 固定宽标题截断） -->
              <td class="col-live-info">
                <div
                  class="live-info-cell"
                  @click="openDetailPage(meeting)"
                  @mouseenter="showTitleTooltip($event, meeting.title)"
                  @mouseleave="hideTitleTooltip"
                >
                  <img
                    :src="meeting.cover || DEFAULT_LIVE_COVER"
                    class="live-row-thumb"
                    alt="封面"
                  />
                  <div class="live-row-meta">
                    <div class="topic-title-text">{{ meeting.title }}</div>
                  </div>
                </div>
              </td>

              <!-- 分类 -->
              <td>
                <span v-if="meeting.columnTag" class="category-cell-text">{{ meeting.columnTag }}</span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 主讲人 -->
              <td>
                <div class="creator-cell">
                  <img
                    v-if="meeting.creatorAvatar || getMemberAvatar(meeting.creator)"
                    :src="meeting.creatorAvatar || getMemberAvatar(meeting.creator)"
                    :alt="meeting.creator"
                    class="creator-avatar"
                  />
                  <span v-else class="creator-avatar creator-avatar-fallback" :style="{ background: getChipColor(meeting.creator) }">{{ (meeting.creator || '?').slice(0, 1) }}</span>
                  <span class="creator-name">{{ meeting.creator }}</span>
                </div>
              </td>

              <!-- 开播时间 -->
              <td>
                <span class="time-cell-text">{{ meeting.scheduledStartTime }}</span>
              </td>

              <!-- 直播状态 -->
              <td>
                <div class="status-indicator-cell">
                  <span :class="['status-dot', 'dot-' + meeting.status]"></span>
                  <span :class="['status-text', 'text-' + meeting.status]">
                    {{ getStatusLabel(meeting.status) }}
                  </span>
                </div>
              </td>

              <!-- 回放状态 -->
              <td>
                <span v-if="meeting.status === 'finished' && meeting.recordStatus === 'processing'" class="shelf-state-tag shelf-processing">
                  录制中
                </span>
                <span v-else-if="getShelfState(meeting)" :class="['shelf-state-tag', 'shelf-' + getShelfState(meeting)]">
                  {{ getShelfLabel(meeting) }}
                </span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 售价 -->
              <td>
                <span v-if="meeting.autoSaveRecord !== false && meeting.replayPrice != null && meeting.replayPrice > 0" class="price-cell-text num-highlight">
                  ¥{{ meeting.replayPrice }}
                </span>
                <span v-else-if="meeting.autoSaveRecord !== false && meeting.replayPrice === 0" class="price-cell-text">
                  免费
                </span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 预约人数 -->
              <td>
                <span class="num-cell-text num-highlight">{{ meeting.reservedCount || 0 }}</span>
              </td>

              <!-- 实际观看人数 -->
              <td>
                <span class="num-cell-text num-highlight">{{ meeting.watchCount || 0 }}</span>
              </td>

              <!-- 统一操作列：详情 + 更多（其余操作收敛到「更多」菜单） -->
              <td class="col-actions" :class="{ 'menu-open': openMoreMenuId === meeting.id }">
                <div class="action-links-row">
                  <button class="op-link-btn detail-btn" @click="openDetailPage(meeting)">详情</button>

                  <div class="more-wrap">
                    <button class="op-link-btn more-btn" @click.stop="toggleMoreMenu(meeting.id)">
                      <span>更多</span>
                      <svg class="more-caret" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                        <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </button>
                    <div v-if="openMoreMenuId === meeting.id" class="more-menu">
                      <!-- 待开播 -->
                      <template v-if="meeting.status === 'upcoming'">
                        <button class="more-menu-item is-primary" @click="openBroadcastPage(meeting)">去开播</button>
                        <button class="more-menu-item" @click="openConsolePage(meeting)">中控台</button>
                        <button class="more-menu-item" @click="openEditDrawer(meeting)">编辑信息</button>
                        <button class="more-menu-item" @click="openShareModal(meeting)">分享</button>
                        <div class="more-menu-divider"></div>
                        <button class="more-menu-item" @click="menuAction('cancelLive', meeting)">取消直播</button>
                        <button class="more-menu-item is-danger" @click="menuAction('deleteLive', meeting)">删除场次</button>
                      </template>
                      <!-- 直播中 / 中断 -->
                      <template v-else-if="meeting.status === 'live' || meeting.status === 'interrupted'">
                        <button class="more-menu-item is-primary" @click="openConsolePage(meeting)">中控台</button>
                        <button class="more-menu-item" @click="openBroadcastPage(meeting)">网页开播</button>
                        <button class="more-menu-item" @click="openEditDrawer(meeting)">编辑信息</button>
                        <button class="more-menu-item" @click="openShareModal(meeting)">分享</button>
                        <div class="more-menu-divider"></div>
                        <button class="more-menu-item" @click="menuAction('disablePush', meeting)">
                          {{ meeting.pushDisabled ? '恢复推流' : '禁用推流' }}
                        </button>
                        <button class="more-menu-item is-danger" @click="menuAction('endLive', meeting)">结束直播</button>
                      </template>
                      <!-- 已结束 -->
                      <template v-else-if="meeting.status === 'finished'">
                        <button
                          v-if="getShelfState(meeting) === 'pending'"
                          class="more-menu-item is-primary"
                          @click="menuAction('shelfReplay', meeting)"
                        >
                          上架回放
                        </button>
                        <button
                          v-else-if="getShelfState(meeting) === 'on'"
                          class="more-menu-item"
                          @click="menuAction('unshelfReplay', meeting)"
                        >
                          下架回放
                        </button>
                        <button
                          v-else
                          class="more-menu-item is-primary"
                          @click="menuAction('reshelfReplay', meeting)"
                        >
                          重新上架
                        </button>
                        <button class="more-menu-item" @click="openShareModal(meeting)">分享</button>
                        <button class="more-menu-item" @click="openEditDrawer(meeting)">编辑信息</button>
                        <template v-if="getShelfState(meeting) === 'pending'">
                          <div class="more-menu-divider"></div>
                          <button class="more-menu-item is-danger" @click="menuAction('deleteLive', meeting)">删除场次</button>
                        </template>
                      </template>
                      <!-- 已取消 -->
                      <template v-else>
                        <button class="more-menu-item is-danger" @click="menuAction('deleteLive', meeting)">删除场次</button>
                      </template>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Empty Filter Results -->
        <div v-if="filteredMeetings.length === 0" class="empty-table-state">
          <p class="empty-msg">暂无匹配的直播场次</p>
          <button class="btn-clear-filters" @click="resetFilters">清空过滤条件</button>
        </div>

        <!-- Table Pagination Bar -->
        <div class="table-pagination-bar" v-if="filteredMeetings.length > 0">
          <div class="pagination-left-info">
            <span class="total-text">共 <strong class="num-highlight">{{ totalCount }}</strong> 条</span>
            <div class="page-size-selector">
              <select v-model.number="pageSize" class="page-size-select">
                <option :value="10">10 条/页</option>
                <option :value="20">20 条/页</option>
                <option :value="50">50 条/页</option>
                <option :value="100">100 条/页</option>
              </select>
              <span class="select-arrow-mini">▾</span>
            </div>
          </div>

          <div class="pagination-right-controls" v-if="totalPages > 1">
            <button 
              class="page-nav-btn prev-btn" 
              :disabled="currentPage <= 1"
              @click="prevPage"
            >
              上一页
            </button>

            <div class="page-number-chips">
              <button 
                v-for="(p, idx) in visiblePages" 
                :key="idx"
                :class="['page-chip-btn', { active: p === currentPage, ellipsis: p === '...' }]"
                :disabled="p === '...'"
                @click="typeof p === 'number' && goToPage(p)"
              >
                {{ p }}
              </button>
            </div>

            <button 
              class="page-nav-btn next-btn" 
              :disabled="currentPage >= totalPages"
              @click="nextPage"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </main>
    </template>

    <!-- 直播详情二级页面：场次概要卡 + 3大纯业务 Tab（开播与推流 / 回放设置 / 数据复盘） -->
    <template v-if="detailView && !formView && activeDetailMeeting">
    <header class="cms-header-bar detail-topbar">
      <div class="detail-crumb">
        <button class="crumb-back-btn" @click="backToList">← 直播管理</button>
        <span class="crumb-sep">/</span>
        <h1 class="detail-crumb-title" :title="activeDetailMeeting.title">{{ activeDetailMeeting.title }}</h1>
        <span :class="['detail-state-dot', 'is-' + activeDetailMeeting.status]"></span>
        <span class="detail-state-txt">{{ getStatusLabel(activeDetailMeeting.status) }}</span>
      </div>
      <div class="header-actions">
        <button
          v-if="activeDetailMeeting.status === 'live' || activeDetailMeeting.status === 'interrupted'"
          class="dt-btn dt-btn-danger"
          @click="endDetailLive"
        >
          结束直播
        </button>
        <button class="dt-btn" @click="openEditDrawer(activeDetailMeeting)">编辑信息</button>
        <button
          v-if="activeDetailMeeting.status === 'upcoming' || activeDetailMeeting.status === 'live' || activeDetailMeeting.status === 'interrupted'"
          class="dt-btn"
          @click="openConsolePage(activeDetailMeeting)"
        >
          中控台
        </button>
        <button
          v-if="activeDetailMeeting.status === 'upcoming' || activeDetailMeeting.status === 'live' || activeDetailMeeting.status === 'interrupted'"
          class="dt-btn dt-btn-primary"
          @click="openBroadcastPage(activeDetailMeeting)"
        >
          {{ activeDetailMeeting.status === 'live' ? '回到开播台' : '去开播' }}
        </button>
      </div>
    </header>

    <main class="live-main-container is-detail-canvas">
      <!-- 场次概览卡（收起态精简核心信息 + 展开态两栏对齐展示完整建场配置） -->
      <section class="detail-summary-card">
        <div class="detail-summary-strip">
          <img :src="activeDetailMeeting.cover || DEFAULT_LIVE_COVER" class="detail-thumb" alt="直播封面" />
          <div class="detail-strip-main">
            <div class="detail-strip-title">{{ activeDetailMeeting.title }}</div>
            <div class="detail-kv-row">
              <div class="kv-cell">
                <span class="kv-k">主讲人</span>
                <span class="kv-v">{{ activeDetailMeeting.creator }}</span>
              </div>
              <div class="kv-cell">
                <span class="kv-k">分类</span>
                <span class="kv-v">{{ activeDetailMeeting.columnTag || '未分类' }}</span>
              </div>
              <div class="kv-cell">
                <span class="kv-k">预计开播</span>
                <span class="kv-v num-tabular">{{ activeDetailMeeting.scheduledStartTime }}</span>
              </div>
              <div class="kv-cell">
                <span class="kv-k">小助理</span>
                <span class="kv-v">{{ (activeDetailMeeting.assistants || []).slice(0, 1).join('、') || '未指派' }}</span>
              </div>
            </div>
          </div>
          <div class="detail-strip-side">
            <button
              type="button"
              :class="['dt-btn dt-btn-toggle', { 'is-open': detailInfoExpanded }]"
              @click="detailInfoExpanded = !detailInfoExpanded"
            >
              <span>{{ detailInfoExpanded ? '收起' : '完整信息' }}</span>
              <svg
                :class="['toggle-chevron', { 'is-rotated': detailInfoExpanded }]"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <button class="dt-btn" @click="openShareModal(activeDetailMeeting)">分享推广</button>
          </div>
        </div>

        <!-- 展开态：完整建场明细 + 通栏富文本直播简介 -->
        <div v-if="detailInfoExpanded" class="detail-full-info">
          <div class="full-info-grid">
            <div class="fi-cell">
              <span class="fi-label">观看权限</span>
              <div class="fi-val-wrap">
                <span class="fi-strong">
                  {{ activeDetailMeeting.accessScope === 'all_users' ? '全部星友' : '仅付费会员' }}
                </span>
                <span class="fi-note">
                  {{ activeDetailMeeting.accessScope === 'all_users' ? '含未付费注册用户' : '含星主、合伙人、嘉宾' }}
                </span>
              </div>
            </div>

            <div v-if="activeDetailMeeting.accessScope !== 'all_users'" class="fi-cell">
              <span class="fi-label">额外白名单</span>
              <div class="fi-val-wrap">
                <template v-if="activeDetailMeeting.whitelist?.length">
                  <span v-for="w in activeDetailMeeting.whitelist" :key="w" class="fi-chip">{{ w }}</span>
                </template>
                <span v-else class="fi-empty">未添加</span>
              </div>
            </div>

            <div class="fi-cell">
              <span class="fi-label">特邀嘉宾</span>
              <div class="fi-val-wrap">
                <template v-if="activeDetailMeeting.guests?.length">
                  <span v-for="(g, gIdx) in activeDetailMeeting.guests" :key="gIdx" class="fi-guest-pill">
                    <strong>{{ g.name }}</strong>
                    <span v-if="g.title" class="fi-guest-title">· {{ g.title }}</span>
                  </span>
                </template>
                <span v-else class="fi-empty">无</span>
              </div>
            </div>

            <div class="fi-cell">
              <span class="fi-label">互动开关</span>
              <div class="fi-val-wrap">
                <span class="fi-val">讨论区 · 连击点赞 · 播前预约（默认开启）</span>
              </div>
            </div>
          </div>

          <div class="full-info-summary">
            <div class="fi-summary-head">直播简介</div>
            <div v-if="renderedDetailSummaryHtml" class="fi-summary-doc" v-html="renderedDetailSummaryHtml"></div>
            <div v-else class="fi-summary-empty">暂未填写直播简介</div>
          </div>
        </div>
      </section>

      <!-- 下划线导航 Tab -->
      <nav class="detail-workbench-tabs">
        <button :class="['wb-tab-btn', { active: workspaceTab === 'launch' }]" @click="workspaceTab = 'launch'">
          <span v-if="activeDetailMeeting.status === 'live'" class="wb-live-dot"></span>
          开播与推流
        </button>
        <button :class="['wb-tab-btn', { active: workspaceTab === 'replay' }]" @click="workspaceTab = 'replay'">
          回放设置
        </button>
        <button :class="['wb-tab-btn', { active: workspaceTab === 'analytics' }]" @click="workspaceTab = 'analytics'">
          数据复盘
        </button>
      </nav>

      <div class="detail-workbench-body">
      <!-- ==================== TAB 1：开播与推流 ==================== -->
      <div v-if="workspaceTab === 'launch'" class="dt-panel-stack">
        <section class="dt-card">
          <div class="dt-card-head">
            <span class="dt-card-title">工作台与观众入口</span>
          </div>
          <div class="dt-action-list">
            <div class="dt-action-row">
              <div class="dt-action-meta">
                <div class="dt-action-name">主播网页开播台</div>
                <div class="dt-action-sub">16:9 横屏 · 网页上传课件或共享屏幕，叠加摄像头同框推流</div>
              </div>
              <button
                class="dt-btn dt-btn-primary"
                :disabled="activeDetailMeeting.status === 'finished' || activeDetailMeeting.status === 'cancelled'"
                @click="openBroadcastPage(activeDetailMeeting)"
              >
                {{ activeDetailMeeting.status === 'live' ? '回到开播台' : '进入开播台' }}
              </button>
            </div>

            <div class="dt-action-row">
              <div class="dt-action-meta">
                <div class="dt-action-name">小助理中控台</div>
                <div class="dt-action-sub">静音监看画面 · 观众管理、精选提问推送、删评与禁言控制</div>
              </div>
              <button class="dt-btn" @click="openConsolePage(activeDetailMeeting)">打开中控台</button>
            </div>

            <div class="dt-action-row">
              <div class="dt-action-meta">
                <div class="dt-action-name">观众观看入口</div>
                <div class="dt-action-sub num-tabular">{{ buildShareUrl(activeDetailMeeting) }}</div>
              </div>
              <div class="dt-action-btns">
                <button class="dt-btn" @click="copyShareLink(activeDetailMeeting)">复制链接</button>
                <button class="dt-btn" @click="openShareModal(activeDetailMeeting)">二维码海报</button>
              </div>
            </div>
          </div>
        </section>

        <!-- 折叠区：OBS 第三方推流参数 -->
        <section class="dt-card">
          <div class="dt-card-head is-clickable" @click="showObsAdvanced = !showObsAdvanced">
            <span class="dt-card-title">OBS 推流参数</span>
            <span class="dt-collapse-link">{{ showObsAdvanced ? '收起' : '展开配置' }}</span>
          </div>

          <div v-if="showObsAdvanced" class="dt-card-body">
            <div class="stream-block">
              <div class="stream-row">
                <span class="stream-key">推流状态</span>
                <span :class="['stream-status', 'is-' + getPushStatus(activeDetailMeeting).key]">
                  <span :class="['status-dot', getPushStatus(activeDetailMeeting).dot]"></span>
                  {{ getPushStatus(activeDetailMeeting).label }}
                </span>
              </div>
              <div class="stream-row">
                <span class="stream-key">推流地址</span>
                <span class="stream-val">{{ activeDetailMeeting.pushUrl || '—' }}</span>
                <button class="dt-btn dt-btn-sm" @click="copyText(activeDetailMeeting.pushUrl || '')">复制</button>
              </div>
              <div class="stream-row">
                <span class="stream-key">推流密钥</span>
                <span class="stream-val">{{ pushKeyRevealed ? (activeDetailMeeting.pushKey || '—') : '••••••••••••••••' }}</span>
                <button class="dt-btn dt-btn-sm" @click="pushKeyRevealed = !pushKeyRevealed">{{ pushKeyRevealed ? '隐藏' : '显示' }}</button>
                <button class="dt-btn dt-btn-sm" @click="resetPushKey">重置</button>
              </div>
              <div class="stream-row">
                <span class="stream-key">场景模板</span>
                <span class="stream-note">1280×720 横屏 PPT 与画中画预设</span>
                <button class="dt-btn dt-btn-sm" @click="downloadObsPreset(activeDetailMeeting)">下载 JSON</button>
              </div>
            </div>

            <div class="callback-timeline" v-if="(activeDetailMeeting.callbackEvents || []).length" style="margin-top: 12px;">
              <div v-for="(ev, idx) in activeDetailMeeting.callbackEvents" :key="idx" class="timeline-row">
                <span class="timeline-time">{{ ev.time }}</span>
                <span class="timeline-tag">[{{ ev.tag }}]</span>
                <span class="timeline-text">{{ ev.text }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- ==================== TAB 3：数据复盘 ==================== -->
      <div v-else-if="workspaceTab === 'analytics'" class="dt-panel-stack">
        <!-- 1. 极简 6 列核心指标带 -->
        <section class="dt-card">
          <div class="dt-card-head">
            <span class="dt-card-title">场次核心指标</span>
            <button class="dt-btn dt-btn-sm" @click="exportDetailTabCsv">导出 CSV</button>
          </div>
          <div class="dt-metric-strip">
            <div class="dt-metric-cell">
              <span class="dt-m-label">预约人数</span>
              <strong class="dt-m-val num-tabular">{{ activeDetailMeeting.reservedCount || 0 }}</strong>
              <span class="dt-m-sub">提醒触达 100%</span>
            </div>
            <div class="dt-metric-cell">
              <span class="dt-m-label">累计观看</span>
              <strong class="dt-m-val num-tabular">{{ activeDetailMeeting.watchCount || 0 }}</strong>
              <span class="dt-m-sub">到场率 {{ getAttendanceRateLabel(activeDetailMeeting) }}</span>
            </div>
            <div class="dt-metric-cell">
              <span class="dt-m-label">深度停留 ≥15分</span>
              <strong class="dt-m-val num-tabular">{{ activeDetailMeeting.stay15mCount || 0 }}</strong>
              <span class="dt-m-sub">均长 {{ activeDetailMeeting.avgWatchMinutes || 0 }} 分</span>
            </div>
            <div class="dt-metric-cell">
              <span class="dt-m-label">互动人数</span>
              <strong class="dt-m-val num-tabular">{{ activeDetailMeeting.interactionsCount || 0 }}</strong>
              <span class="dt-m-sub">{{ activeDetailMeeting.likesCount || 0 }} 赞</span>
            </div>
            <div class="dt-metric-cell">
              <span class="dt-m-label">回放观看</span>
              <strong class="dt-m-val num-tabular">{{ activeDetailMeeting.replayWatchCount || 0 }}</strong>
              <span class="dt-m-sub">含限免复看</span>
            </div>
            <div class="dt-metric-cell">
              <span class="dt-m-label">单场付费</span>
              <strong class="dt-m-val num-tabular">{{ activeDetailMeeting.orderCount || 0 }} 单</strong>
              <span class="dt-m-sub num-tabular">¥{{ formatRevenue(activeDetailMeeting.replayRevenue) }}</span>
            </div>
          </div>
        </section>

        <!-- 2. 在线人数趋势图 -->
        <section class="dt-card">
          <div class="dt-card-head">
            <span class="dt-card-title">同时在线人数趋势</span>
            <span class="dt-head-note num-tabular" v-if="peakCurveCoord">
              峰值 {{ peakCurveCoord.count }} 人（{{ peakCurveCoord.time }}）
            </span>
          </div>
          <div class="dt-card-body">
            <svg viewBox="0 0 1000 182" class="dt-curve-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="cmsSlateCurveArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#111827" stop-opacity="0.08" />
                  <stop offset="100%" stop-color="#111827" stop-opacity="0.0" />
                </linearGradient>
              </defs>
              <line x1="52" y1="36" x2="978" y2="36" stroke="#f1f5f9" stroke-width="1" />
              <line x1="52" y1="82" x2="978" y2="82" stroke="#f1f5f9" stroke-width="1" />
              <line x1="52" y1="128" x2="978" y2="128" stroke="#f1f5f9" stroke-width="1" />
              <line x1="52" y1="176" x2="978" y2="176" stroke="#e5e7eb" stroke-width="1" />
              <path :d="onlineCurveAreaPath" fill="url(#cmsSlateCurveArea)" />
              <polyline :points="onlineCurvePolyline" fill="none" stroke="#111827" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              <circle
                v-if="peakCurveCoord"
                :cx="peakCurveCoord.x"
                :cy="peakCurveCoord.y"
                r="4"
                fill="#111827"
                stroke="#ffffff"
                stroke-width="2"
              />
            </svg>
            <div class="dt-curve-axis num-tabular">
              <span v-for="(pt, pIdx) in onlineCurveCoords" :key="pIdx">{{ pt.time }}</span>
            </div>
          </div>
        </section>

        <!-- 3. 明细台账 -->
        <section class="dt-card">
          <div class="record-tabs-header dt-record-head">
            <div class="record-tabs" style="margin-bottom: 0; border-bottom: none;">
              <button :class="['record-tab', { active: detailTab === 'viewReserve' }]" @click="detailTab = 'viewReserve'">
                观看/预约明细
              </button>
              <button :class="['record-tab', { active: detailTab === 'purchase' }]" @click="detailTab = 'purchase'">
                录播购买记录
              </button>
            </div>
            <button class="dt-btn dt-btn-sm" @click="exportDetailTabCsv">导出</button>
          </div>

          <div class="dt-table-wrap">
            <!-- 购买记录 -->
            <template v-if="detailTab === 'purchase'">
              <table v-if="purchaseTotal > 0" class="purchase-table">
                <thead>
                  <tr><th>用户</th><th>手机号</th><th>订单号</th><th>实付金额</th><th>支付时间</th><th>订单状态</th><th>操作</th></tr>
                </thead>
                <tbody>
                  <tr v-for="order in paginatedPurchaseOrders" :key="order.id">
                    <td>
                      <div class="creator-cell">
                        <span class="creator-avatar creator-avatar-fallback is-neutral">{{ order.user.slice(0, 1) }}</span>
                        <span>{{ order.user }}</span>
                      </div>
                    </td>
                    <td class="purchase-mono">{{ order.phone || '—' }}</td>
                    <td class="purchase-mono">{{ order.id }}</td>
                    <td class="num-highlight">¥{{ order.amount }}</td>
                    <td class="purchase-mono">{{ formatFullYearTime(order.paidAt) }}</td>
                    <td>
                      <span :class="['pay-tag', order.status === 'paid' ? 'pay-ok' : 'pay-refund']">
                        {{ order.status === 'paid' ? '已支付' : '已退款' }}
                      </span>
                    </td>
                    <td>
                      <div style="display: flex; gap: 8px;">
                        <button class="op-link-btn" @click="openOrderDetail(order.id)">订单</button>
                        <button class="op-link-btn" @click="openMemberDetail(order.user)">会员</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="empty-msg" style="text-align: center; margin: 18px 0;">本场暂无购买订单</p>
              <div class="table-pagination-bar purchase-pagination" v-if="purchaseTotal > 0">
                <div class="pagination-left-info">
                  <span class="total-text">共 <strong class="num-highlight">{{ purchaseTotal }}</strong> 条</span>
                  <div class="page-size-selector">
                    <select v-model.number="purchasePageSize" class="page-size-select">
                      <option :value="10">10 条/页</option>
                      <option :value="20">20 条/页</option>
                      <option :value="50">50 条/页</option>
                    </select>
                    <span class="select-arrow-mini">▾</span>
                  </div>
                </div>
                <div class="pagination-right-controls">
                  <button class="page-nav-btn prev-btn" :disabled="purchasePage <= 1" @click="purchasePage--">上一页</button>
                  <div class="page-number-chips">
                    <button
                      v-for="(p, idx) in purchaseVisiblePages"
                      :key="idx"
                      :class="['page-chip-btn', { active: p === purchasePage, ellipsis: p === '...' }]"
                      :disabled="p === '...'"
                      @click="typeof p === 'number' && (purchasePage = p)"
                    >{{ p }}</button>
                  </div>
                  <button class="page-nav-btn next-btn" :disabled="purchasePage >= purchaseTotalPages" @click="purchasePage++">下一页</button>
                </div>
              </div>
            </template>

            <!-- 观看/预约明细 -->
            <template v-else>
              <table v-if="audienceTotal > 0" class="purchase-table">
                <thead>
                  <tr><th>用户</th><th>手机号</th><th>身份</th><th>预约时间</th><th>观看方式</th><th>终端</th><th>观看时长</th><th>点赞次数</th><th>评论条数</th><th>最近观看</th><th>操作</th></tr>
                </thead>
                <tbody>
                  <tr v-for="row in paginatedAudienceRows" :key="row.key">
                    <td>
                      <div class="creator-cell">
                        <span class="creator-avatar creator-avatar-fallback is-neutral">{{ row.user.slice(0, 1) }}</span>
                        <span>{{ row.user }}</span>
                      </div>
                    </td>
                    <td class="purchase-mono">{{ row.phone || '—' }}</td>
                    <td>{{ row.role }}</td>
                    <td class="purchase-mono">{{ row.isReserved ? formatFullYearTime(row.reservedAt) : '—' }}</td>
                    <td>
                      <span v-if="row.source" class="dt-source-tag">
                        {{ row.source === 'both' ? '直播+回放' : row.source === 'live' ? '直播' : '回放' }}
                      </span>
                      <span v-else class="dt-source-tag is-muted">未入场</span>
                    </td>
                    <td>{{ row.terminal || '—' }}</td>
                    <td class="num-highlight">{{ row.watchDuration || '—' }}</td>
                    <td class="num-highlight">{{ row.source ? row.likesCount : '—' }}</td>
                    <td>
                      <button
                        v-if="row.commentsCount > 0"
                        type="button"
                        class="comment-count-link num-highlight"
                        @click="openAudienceCommentsDrawer(row)"
                      >
                        {{ row.commentsCount }} 条
                      </button>
                      <span v-else class="cell-empty-text">{{ row.source ? '0' : '—' }}</span>
                    </td>
                    <td class="purchase-mono">{{ row.lastWatchAt ? formatFullYearTime(row.lastWatchAt) : '—' }}</td>
                    <td>
                      <button class="op-link-btn" @click="openMemberDetail(row.user)">会员</button>
                    </td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="empty-msg" style="text-align: center; margin: 18px 0;">暂无预约与观看记录</p>
              <div class="table-pagination-bar purchase-pagination" v-if="audienceTotal > 0">
                <div class="pagination-left-info">
                  <span class="total-text">共 <strong class="num-highlight">{{ audienceTotal }}</strong> 条</span>
                  <div class="page-size-selector">
                    <select v-model.number="audiencePageSize" class="page-size-select">
                      <option :value="10">10 条/页</option>
                      <option :value="20">20 条/页</option>
                      <option :value="50">50 条/页</option>
                    </select>
                    <span class="select-arrow-mini">▾</span>
                  </div>
                </div>
                <div class="pagination-right-controls">
                  <button class="page-nav-btn prev-btn" :disabled="audiencePage <= 1" @click="audiencePage--">上一页</button>
                  <div class="page-number-chips">
                    <button
                      v-for="(p, idx) in audienceVisiblePages"
                      :key="idx"
                      :class="['page-chip-btn', { active: p === audiencePage, ellipsis: p === '...' }]"
                      :disabled="p === '...'"
                      @click="typeof p === 'number' && (audiencePage = p)"
                    >{{ p }}</button>
                  </div>
                  <button class="page-nav-btn next-btn" :disabled="audiencePage >= audienceTotalPages" @click="audiencePage++">下一页</button>
                </div>
              </div>
            </template>
          </div>
        </section>
      </div>

      <!-- ==================== TAB 2：回放设置 ==================== -->
      <div v-else-if="workspaceTab === 'replay'" class="dt-panel-stack">
        <!-- 卡 1：直观回放视频预览 + 极简配置 -->
        <section class="dt-card">
          <div class="dt-card-head">
            <span class="dt-card-title">回放视频与设置</span>
          </div>

          <div class="dt-card-body replay-simple-grid">
            <!-- 左：16:9 片源状态与视频预览 -->
            <div class="replay-visual-col">
              <div
                v-if="activeDetailMeeting.recordStatus === 'ready'"
                class="replay-player-box"
                @click="openPreviewModal(activeDetailMeeting)"
              >
                <img :src="activeDetailMeeting.cover || DEFAULT_LIVE_COVER" class="replay-player-bg" alt="回放视频" />
                <div class="replay-player-scrim"></div>
                <span class="replay-player-chip num-tabular">
                  {{ activeDetailMeeting.recordDuration || '回放成片' }} · {{ activeDetailMeeting.recordSize || '1080P' }}
                </span>
                <button type="button" class="replay-play-circle" title="点击预览回放">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 3 20 12 6 21 6 3" />
                  </svg>
                </button>
                <div class="replay-player-bar">
                  <span class="replay-bar-track"><i></i></span>
                  <span>点击预览播放</span>
                </div>
              </div>

              <div v-else class="replay-empty-box">
                <div class="replay-empty-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="5" width="15" height="14" rx="2.5" />
                    <polygon points="22 8 17 11.5 17 12.5 22 16 22 8" />
                  </svg>
                </div>
                <div class="replay-empty-title">{{ replaySourceGuide.title }}</div>
                <div class="replay-empty-sub">{{ replaySourceGuide.desc }}</div>
              </div>

              <div class="replay-source-bar">
                <span class="replay-source-meta">
                  <span :class="['replay-source-dot', replaySourceGuide.dotClass]"></span>
                  <span>{{ replaySourceGuide.barLabel }}</span>
                </span>
                <button
                  v-if="activeDetailMeeting.autoSaveRecord !== false"
                  class="dt-btn dt-btn-sm"
                  @click="actions.fixReplayRecordSource(activeDetailMeeting.id)"
                >
                  刷新片源
                </button>
              </div>
            </div>

            <!-- 右：发布控制 + 权益定价 -->
            <div class="replay-form-col">
              <!-- 上架状态与主动作 -->
              <div :class="['replay-shelf-row', { 'is-on': getShelfState(activeDetailMeeting) === 'on' }]">
                <div class="replay-shelf-info">
                  <div class="replay-shelf-headline">
                    <span class="replay-shelf-title">{{ replayShelfSummary.title }}</span>
                    <span v-if="getShelfState(activeDetailMeeting)" :class="['shelf-state-tag', 'shelf-' + getShelfState(activeDetailMeeting)]">
                      {{ getShelfLabel(activeDetailMeeting) }}
                    </span>
                  </div>
                  <div class="replay-shelf-sub">{{ replayShelfSummary.sub }}</div>
                </div>

                <div class="replay-shelf-act">
                  <button
                    v-if="getShelfState(activeDetailMeeting) === 'on'"
                    class="dt-btn dt-btn-sm dt-btn-danger"
                    @click="handleUnshelf(activeDetailMeeting)"
                  >
                    下架回放
                  </button>
                  <button
                    v-else-if="activeDetailMeeting.status === 'finished' && activeDetailMeeting.recordStatus === 'ready'"
                    class="dt-btn dt-btn-sm dt-btn-primary"
                    @click="getShelfState(activeDetailMeeting) === 'off' ? confirmReshelf(activeDetailMeeting) : handleDetailShelf(activeDetailMeeting)"
                  >
                    {{ getShelfState(activeDetailMeeting) === 'off' ? '重新上架' : '上架回放' }}
                  </button>
                  <button v-else class="dt-btn dt-btn-sm" disabled>
                    暂不可上架
                  </button>
                </div>
              </div>

              <!-- 权益与定价表单 -->
              <div class="replay-config-card">
                <div class="replay-field-row">
                  <span class="replay-field-label">会员限免</span>
                  <div class="replay-field-ctrl free-days-row">
                    <div class="quick-days-seg">
                      <button
                        v-for="d in [0, 7, 15, 30]"
                        :key="d"
                        type="button"
                        :class="['seg-day-btn', { active: replayEditForm.replayFreeDays === d }]"
                        @click="replayEditForm.replayFreeDays = d"
                      >
                        {{ d === 0 ? '不限免' : `${d}天` }}
                      </button>
                    </div>
                    <span class="price-input-wrap">
                      <input
                        v-model.number="replayEditForm.replayFreeDays"
                        type="number"
                        min="0"
                        max="365"
                        class="form-input price-input is-day-input no-spinner"
                      />
                      <span class="day-suffix">天</span>
                    </span>
                  </div>
                </div>

                <div class="replay-field-row">
                  <span class="replay-field-label">回放价格</span>
                  <div class="replay-field-ctrl price-edit-row">
                    <span class="price-input-wrap">
                      <span class="price-prefix">¥</span>
                      <input
                        v-model.number="replayEditForm.replayPrice"
                        type="number"
                        min="0"
                        class="form-input price-input no-spinner"
                        placeholder="0 为免费"
                      />
                    </span>
                    <span class="price-mid">划线原价</span>
                    <span class="price-input-wrap">
                      <span class="price-prefix">¥</span>
                      <input
                        v-model.number="replayEditForm.originPrice"
                        type="number"
                        min="0"
                        class="form-input price-input no-spinner"
                        placeholder="选填"
                      />
                    </span>
                  </div>
                </div>

                <div class="replay-rule-banner">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <span>{{ replayRulePreviewText }}</span>
                </div>

                <div class="replay-save-bar">
                  <button class="dt-btn dt-btn-primary" @click="saveReplayConfig">保存回放设置</button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      </div>
    </main>
    </template>

    <!-- 新建/编辑直播二级页面（轻量 1 屏建场：基本信息 / 特邀嘉宾 / 小助理与白名单 / 直播简介） -->
    <template v-if="formView">
    <header class="cms-header-bar">
      <h1 class="header-title">{{ drawerMode === 'edit' ? '编辑直播' : '新建直播' }}</h1>
      <div class="header-actions">
        <button class="btn-sync-wemeet is-ghost" @click="closeFormPage">← 返回列表</button>
      </div>
    </header>

    <main class="live-main-container create-workbench-shell">
      <div class="create-form-workbench">
        <div class="create-form-col">
          <!-- 基本信息 -->
          <div class="form-section detail-section">
            <div class="form-section-title">基本信息</div>
            <div class="form-row">
              <span class="form-label">直播标题<span class="req">*</span></span>
              <div class="form-ctrl">
                <div class="input-with-counter">
                  <input v-model="createForm.title" type="text" class="form-input" placeholder="请输入直播标题（建议 14 字内，最多 50 字）" maxlength="50" />
                  <span class="char-counter">{{ createForm.title.length }}/50</span>
                </div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">直播分类<span class="req">*</span></span>
              <div class="form-ctrl">
                <SearchableSelect
                  v-model="createForm.category"
                  :options="categorySelectOptions"
                  placeholder="请选择分类"
                  search-placeholder="搜索直播分类..."
                />
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">主讲人<span class="req">*</span></span>
              <div class="form-ctrl">
                <SearchableSelect
                  v-model="createForm.creator"
                  :options="memberSelectOptions"
                  placeholder="请从星球成员中选择"
                  search-placeholder="搜索成员姓名或头衔..."
                />
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">预计开播<span class="req">*</span></span>
              <div class="form-ctrl">
                <el-date-picker
                  v-model="createForm.scheduledTime"
                  type="datetime"
                  format="YYYY-MM-DD HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                  placeholder="请选择开播日期与时间（精确到分）"
                  :clearable="false"
                  class="live-datetime-picker"
                />
                <div class="quick-time-chips">
                  <button type="button" class="qtime-chip" @click="quickFillSchedule('tonight')">今晚 20:00</button>
                  <button type="button" class="qtime-chip" @click="quickFillSchedule('tomorrow')">明晚 20:00</button>
                  <button type="button" class="qtime-chip" @click="quickFillSchedule('weekend')">本周六 14:00</button>
                </div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">直播封面</span>
              <div class="form-ctrl">
                <label class="upload-box" :class="{ 'has-cover': createForm.cover }">
                  <img v-if="createForm.cover" :src="createForm.cover" class="upload-preview-img" alt="封面预览" />
                  <template v-else>
                    <span class="up-icon">＋</span>
                    <span class="up-title">上传横屏封面</span>
                    <span class="up-sub">16:9 · 1280×720</span>
                  </template>
                  <input type="file" accept="image/*" class="cover-file-input" @change="handleCreateCoverChange" />
                </label>
              </div>
            </div>
          </div>

          <!-- 特邀嘉宾（纯展示信息记录，线下与主播同框直播） -->
          <div class="form-section detail-section">
            <div class="form-section-title">特邀嘉宾（后台记录）</div>
            <div class="form-row">
              <span class="form-label">嘉宾信息</span>
              <div class="form-ctrl">
                <div v-for="(g, gIdx) in createForm.guests" :key="gIdx" class="guest-edit-row">
                  <input v-model="g.name" type="text" class="form-input" style="max-width: 160px;" placeholder="嘉宾姓名" maxlength="20" />
                  <input v-model="g.title" type="text" class="form-input" placeholder="头衔或身份简介（如：半导体首席分析师）" maxlength="40" />
                  <button type="button" class="mini-btn is-neutral" @click="createForm.guests.splice(gIdx, 1)">移除</button>
                </div>
                <button type="button" class="chip-add" @click="createForm.guests.push({ name: '', title: '' })">＋ 添加嘉宾</button>
              </div>
            </div>
          </div>

          <!-- 观看权限与互动 -->
          <div class="form-section detail-section">
            <div class="form-section-title">观看权限与互动</div>
            <div class="form-row">
              <span class="form-label">观看权限</span>
              <div class="form-ctrl">
                <div class="scope-seg-group">
                  <button
                    v-for="opt in ACCESS_SCOPE_OPTIONS"
                    :key="opt.key"
                    type="button"
                    :class="['scope-seg-btn', { active: createForm.accessScope === opt.key }]"
                    @click="createForm.accessScope = opt.key"
                  >
                    {{ opt.label }}
                  </button>
                </div>
                <div class="form-hint">{{ getAccessScopeHint(createForm.accessScope) }}</div>
              </div>
            </div>

            <div v-if="createForm.accessScope === 'paid_members'" class="form-row">
              <span class="form-label">额外白名单</span>
              <div class="form-ctrl">
                <div class="member-chips">
                  <span v-for="(name, idx) in createForm.whitelist" :key="name + idx" class="member-chip">
                    <img v-if="getMemberAvatar(name)" :src="getMemberAvatar(name)" class="av" :alt="name" />
                    <span v-else class="av av-fallback" :style="{ background: getChipColor(name) }">{{ name.slice(0, 1) }}</span>
                    {{ name }}
                    <span class="rm" title="移出白名单" @click="createForm.whitelist.splice(idx, 1)">✕</span>
                  </span>
                  <button type="button" class="chip-add" @click="openMemberPickerFor('create-whitelist')">＋ 添加成员</button>
                </div>
              </div>
            </div>

            <div class="form-row">
              <span class="form-label">本场小助理</span>
              <div class="form-ctrl">
                <div class="member-chips">
                  <span v-for="(name, idx) in createForm.assistants.slice(0, 1)" :key="name + idx" class="member-chip">
                    <img v-if="getMemberAvatar(name)" :src="getMemberAvatar(name)" class="av" :alt="name" />
                    <span v-else class="av av-fallback" :style="{ background: getChipColor(name) }">{{ name.slice(0, 1) }}</span>
                    {{ name }}
                    <span class="rm" title="移除小助理" @click="createForm.assistants = []">✕</span>
                  </span>
                  <button type="button" class="chip-add" @click="openMemberPickerFor('create-assistant')">
                    {{ createForm.assistants.length ? '更换小助理' : '＋ 指派小助理' }}
                  </button>
                </div>
              </div>
            </div>

            <div class="form-row">
              <span class="form-label">互动开关</span>
              <div class="form-ctrl locked-switches-row">
                <label class="locked-check-label"><input :checked="true" type="checkbox" disabled /> 开启讨论区</label>
                <label class="locked-check-label"><input :checked="true" type="checkbox" disabled /> 开启连击点赞</label>
                <label class="locked-check-label"><input :checked="true" type="checkbox" disabled /> 开启播前预约</label>
              </div>
            </div>
          </div>

          <!-- 直播简介（富文本，放在表单最后） -->
          <div class="form-section detail-section">
            <div class="form-section-title">直播简介</div>
            <div class="form-group">
              <div class="rich-toolbar">
                <button type="button" title="撤销" @mousedown.prevent="execRichCmd('undo')">↺</button>
                <button type="button" title="重做" @mousedown.prevent="execRichCmd('redo')">↻</button>
                <span class="rich-divider"></span>
                <button type="button" title="加粗" @mousedown.prevent="execRichCmd('bold')"><strong>B</strong></button>
                <button type="button" title="斜体" @mousedown.prevent="execRichCmd('italic')"><em>I</em></button>
                <button type="button" title="下划线" @mousedown.prevent="execRichCmd('underline')"><u>U</u></button>
                <button type="button" title="删除线" @mousedown.prevent="execRichCmd('strikeThrough')"><s>S</s></button>
                <span class="rich-divider"></span>
                <button type="button" title="章节标题" @mousedown.prevent="execRichCmd('formatBlock', 'h2')">H2</button>
                <button type="button" title="小节标题" @mousedown.prevent="execRichCmd('formatBlock', 'h3')">H3</button>
                <button type="button" title="正文段落" @mousedown.prevent="execRichCmd('formatBlock', 'p')">正文</button>
                <span class="rich-divider"></span>
                <button type="button" title="无序列表" @mousedown.prevent="execRichCmd('insertUnorderedList')">• 列表</button>
                <button type="button" title="有序列表" @mousedown.prevent="execRichCmd('insertOrderedList')">1. 列表</button>
                <button type="button" title="引用" @mousedown.prevent="execRichCmd('formatBlock', 'blockquote')">引用</button>
                <span class="rich-divider"></span>
                <button type="button" title="插入链接" @mousedown.prevent="insertEditorLink">链接</button>
                <button type="button" title="插入图片" @mousedown.prevent="handleSummaryImageButton">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
                  </svg>
                </button>
                <span class="rich-divider"></span>
                <button type="button" title="清除格式" @mousedown.prevent="execRichCmd('removeFormat')">清除格式</button>
              </div>

              <input
                ref="summaryImageInputRef"
                type="file"
                accept="image/*"
                multiple
                style="display: none"
                @change="handleSummaryImageFilesChange"
              />

              <div
                ref="summaryEditorRef"
                class="rich-editor"
                contenteditable="true"
                data-placeholder="输入直播简介，展示在预告与直播详情页..."
                @input="onSummaryInput"
                @paste="handleSummaryPaste"
              ></div>
            </div>
          </div>

          <!-- 页脚操作 -->
          <div class="form-page-footer">
            <button class="btn-submit" @click="saveCreate">保存</button>
            <button class="btn-cancel" @click="closeFormPage">取消</button>
          </div>
        </div>

        <!-- 右侧粘性固定：C 端直播详情实时预览（对齐星球移动端待开播态） -->
        <aside class="create-preview-col">
          <div class="phone-preview-shell is-live-preview">
            <!-- 1. 顶部固定 16:9 预告舞台：封面 + 悬浮返回/分享 + 开播倒计时 -->
            <div class="pv-stage">
              <img :src="createForm.cover || DEFAULT_LIVE_COVER" class="pv-stage-img" alt="预览画面" />
              <div class="pv-stage-scrim"></div>

              <div class="pv-stage-top">
                <span class="pv-circle-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </span>
                <span class="pv-stage-gap"></span>
                <span class="pv-circle-btn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                </span>
              </div>

              <div class="pv-countdown">
                <span class="pv-cd-kicker">距直播开播</span>
                <div class="pv-cd-row num-tabular">
                  <span class="pv-cd-box"><b>{{ previewCountdown.days }}</b><i>天</i></span>
                  <span class="pv-cd-sep">:</span>
                  <span class="pv-cd-box"><b>{{ previewCountdown.hours }}</b><i>时</i></span>
                  <span class="pv-cd-sep">:</span>
                  <span class="pv-cd-box"><b>{{ previewCountdown.mins }}</b><i>分</i></span>
                  <span class="pv-cd-sep">:</span>
                  <span class="pv-cd-box"><b>{{ previewCountdown.secs }}</b><i>秒</i></span>
                </div>
                <span class="pv-cd-sub num-tabular">{{ createForm.scheduledTime || '开播时间待确定' }} · {{ previewReservedCount }}人已预约</span>
              </div>
            </div>

            <!-- 2. 下方独立滚动内容区（与星球移动端待开播态一致：无 Tab 栏，8px 浅灰分隔 + 直播简介富文本） -->
            <div class="pv-scroll-area">
              <!-- 讲师与标题紧凑信息条 -->
              <div class="pv-meta">
                <div class="pv-meta-top">
                  <div class="pv-host">
                    <img
                      v-if="getMemberAvatar(createForm.creator)"
                      :src="getMemberAvatar(createForm.creator)"
                      class="pv-host-av"
                      alt="主讲"
                    />
                    <span v-else class="pv-host-av is-fb">{{ (createForm.creator || '主').slice(0, 1) }}</span>
                    <div class="pv-host-texts">
                      <span class="pv-host-name">{{ createForm.creator || '未选择主讲人' }}</span>
                      <span class="pv-host-title">{{ previewCreatorTitle }}</span>
                    </div>
                  </div>
                  <span class="pv-cat-chip">{{ createForm.category || '未选分类' }}</span>
                </div>
                <div class="pv-headline">{{ createForm.title || '请输入直播标题' }}</div>
              </div>

              <!-- 统一区块背景间距 -->
              <div class="pv-section-gap"></div>

              <!-- 直播简介单区块（富文本实时渲染） -->
              <div class="pv-intro-panel">
                <div class="pv-intro-title">直播简介</div>
                <div v-if="renderedSummaryPreviewHtml" class="pv-intro-doc" v-html="renderedSummaryPreviewHtml"></div>
                <div v-else class="pv-intro-empty">主讲人暂未填写本场直播简介</div>
              </div>
            </div>

            <!-- 3. 底部常驻拇指操作栏（待开播态：分享 + 预约开播提醒） -->
            <div class="pv-bottom-bar">
              <span class="pv-bar-share">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>分享</span>
              </span>
              <span class="pv-bar-cta" :class="{ 'is-off': !createForm.reserveEnabled }">预约开播提醒</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
    </template>

    <!-- 直播标题超出截断悬浮提示 -->
    <Teleport to="body">
      <div
        v-if="titleTooltip.visible"
        class="live-title-tooltip"
        :style="{ left: `${titleTooltip.x}px`, top: `${titleTooltip.y}px` }"
      >
        {{ titleTooltip.text }}
      </div>
    </Teleport>

    <!-- 观众本场评论详情抽屉 -->
    <Teleport to="body">
      <transition name="drawer-slide">
        <div v-if="showAudienceCommentsDrawer && commentDrawerTarget" class="cms-drawer-backdrop" @click.self="showAudienceCommentsDrawer = false">
          <div class="cms-drawer-panel" style="width: min(500px, 94vw);">
            <div class="cms-drawer-header">
              <h3 class="drawer-h3">{{ commentDrawerTarget.user }} 的本场评论（{{ audienceDrawerComments.length }} 条）</h3>
              <button class="modal-close-btn" @click="showAudienceCommentsDrawer = false">✕</button>
            </div>

            <div class="drawer-body">
              <div class="cmt-drawer-user-bar">
                <span class="creator-avatar creator-avatar-fallback is-neutral">{{ commentDrawerTarget.user.slice(0, 1) }}</span>
                <div class="cmt-drawer-user-meta">
                  <div class="cmt-drawer-user-name">
                    <span>{{ commentDrawerTarget.user }}</span>
                    <span class="cmt-drawer-role-tag">{{ commentDrawerTarget.role }}</span>
                  </div>
                  <div class="cmt-drawer-user-sub num-tabular">
                    {{ commentDrawerTarget.phone || '—' }} · 最近观看 {{ commentDrawerTarget.lastWatchAt ? formatFullYearTime(commentDrawerTarget.lastWatchAt) : '—' }}
                  </div>
                </div>
              </div>

              <div v-if="audienceDrawerComments.length" class="cmt-drawer-list">
                <div v-for="cmt in audienceDrawerComments" :key="cmt.id" :class="['cmt-drawer-item', { 'is-deleted': cmt.deleted }]">
                  <div class="cmt-drawer-item-head">
                    <span class="cmt-drawer-time num-tabular">{{ formatCommentTime(cmt.time) }}</span>
                    <span v-if="cmt.deleted" class="cmt-drawer-flag is-del">已删除</span>
                    <span v-else-if="cmt.blockedSensitive" class="cmt-drawer-flag is-warn">敏感词拦截</span>
                  </div>
                  <div class="cmt-drawer-content">{{ cmt.content }}</div>
                </div>
              </div>
              <p v-else class="empty-msg" style="text-align: center; padding: 36px 0;">该用户本场暂无评论记录</p>
            </div>

            <div class="drawer-footer">
              <button class="btn-cancel" @click="showAudienceCommentsDrawer = false">关闭</button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

    <!-- Modal 3: 分类设置（保存后生效，后台筛选与 C 端共用） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showCategoryModal" class="modal-backdrop" @click.self="showCategoryModal = false">
        <div class="modal-dialog-box modal-md animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">分类设置</h3>
            </div>
            <button class="modal-close-btn" @click="showCategoryModal = false">✕</button>
          </div>

          <div class="modal-body-scroll">
            <p class="form-label-sub" style="margin: 0 0 12px;">维护直播分类列表，保存后后台筛选与 C 端直播页的分类选项同步更新。</p>

            <div class="category-add-row">
              <input
                v-model="newCategoryName"
                type="text"
                class="form-input"
                placeholder="输入新分类名称，回车或点击按钮添加"
                maxlength="10"
                @keyup.enter="addCategoryRow"
              />
              <button class="category-add-btn is-inline" @click="addCategoryRow">＋ 添加分类</button>
            </div>

            <div class="category-edit-list">
              <div v-for="(name, idx) in categoryDraft" :key="idx" class="category-edit-row">
                <input
                  v-model="categoryDraft[idx]"
                  type="text"
                  class="form-input"
                  placeholder="输入分类名称"
                  maxlength="10"
                />
                <button class="category-remove-btn" title="被场次引用的分类不可删除" @click="removeCategoryRow(idx)">✕</button>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="showCategoryModal = false">取消</button>
            <button class="btn-submit" @click="saveCategories">保存</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 预览回放（16:9 假播放器画面 + 标题 + 录制信息） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showPreviewModal && previewTargetMeeting" class="modal-backdrop" @click.self="closePreviewModal">
        <div class="modal-dialog-box modal-xl animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">预览回放</h3>
            </div>
            <button class="modal-close-btn" @click="closePreviewModal">✕</button>
          </div>

          <div class="modal-body-scroll">
            <div class="replay-player" :class="{ 'is-playing': replayPlaying }">
              <img v-if="previewTargetMeeting.cover" :src="previewTargetMeeting.cover" class="replay-poster" alt="回放封面" />
              <button class="replay-play-btn" :title="replayPlaying ? '暂停' : '播放'" @click="replayPlaying = !replayPlaying">
                <svg v-if="!replayPlaying" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 21 12 6 21"/></svg>
                <svg v-else width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>
              </button>
              <div class="replay-progress"><span class="replay-progress-bar" :class="{ running: replayPlaying }"></span></div>
              <span v-if="replayPlaying" class="replay-playing-tag">模拟播放中</span>
            </div>
            <div class="replay-meta">
              <div class="replay-title">{{ previewTargetMeeting.title }}</div>
              <div class="replay-info-row">
                时长 {{ previewTargetMeeting.recordDuration || '—' }} · 1080P · {{ previewTargetMeeting.recordSize || '—' }} · 文件 rec_{{ previewTargetMeeting.meetingCode }}
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-submit" @click="closePreviewModal">关闭</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 查看直播（直播中=直播画面；待开播=预告画面） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showLiveViewModal && liveViewTargetMeeting" class="modal-backdrop" @click.self="showLiveViewModal = false">
        <div class="modal-dialog-box modal-xl animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">查看直播 · {{ liveViewTargetMeeting.title }}</h3>
            </div>
            <button class="modal-close-btn" @click="showLiveViewModal = false">✕</button>
          </div>

          <div class="modal-body-scroll">
            <div v-if="liveViewTargetMeeting.status === 'live'" class="live-screen">
              <img v-if="liveViewTargetMeeting.cover" :src="liveViewTargetMeeting.cover" class="live-screen-poster" alt="直播画面" />
              <div class="live-screen-top">
                <span class="live-badge"><span class="live-badge-dot"></span>LIVE</span>
                <span class="live-viewer-chip">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                  {{ liveViewTargetMeeting.watchCount || 0 }} 人在线
                </span>
              </div>
              <div class="live-screen-bottom">
                <img v-if="liveViewTargetMeeting.creatorAvatar" :src="liveViewTargetMeeting.creatorAvatar" class="live-host-avatar" :alt="liveViewTargetMeeting.creator" />
                <div class="live-host-info">
                  <div class="live-host-name">{{ liveViewTargetMeeting.creator }}</div>
                  <div class="live-host-topic">{{ liveViewTargetMeeting.title }}</div>
                </div>
                <span v-if="liveViewTargetMeeting.pushDisabled" class="live-push-disabled-tag">推流已禁用</span>
              </div>
            </div>

            <div v-else class="live-screen is-preview">
              <img v-if="liveViewTargetMeeting.cover" :src="liveViewTargetMeeting.cover" class="live-screen-poster" alt="预告封面" />
              <div class="live-preview-overlay">
                <span class="live-preview-tag">预告</span>
                <div class="live-preview-title">{{ liveViewTargetMeeting.title }}</div>
                <div class="live-preview-time">预计开播：{{ liveViewTargetMeeting.scheduledStartTime }}</div>
                <div class="live-preview-note">直播尚未开始，开播后观众可进入直播间观看</div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-submit" @click="showLiveViewModal = false">关闭</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 选择白名单成员（新建/设置抽屉共用） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showMemberPicker" class="modal-backdrop" @click.self="showMemberPicker = false">
        <div class="modal-dialog-box modal-md animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">{{ memberPickerTitle }}</h3>
            </div>
            <button class="modal-close-btn" @click="showMemberPicker = false">✕</button>
          </div>

          <div class="modal-body-scroll">
            <div class="search-input-box member-search-box">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input v-model="memberPickerKeyword" type="text" placeholder="搜索成员昵称..." class="search-text-input" />
            </div>

            <div class="member-picker-list">
              <div
                v-for="mb in memberPickerCandidates"
                :key="mb.name"
                :class="['member-picker-row', { checked: memberPickerSelected.includes(mb.name) }]"
                @click="toggleMemberPicked(mb.name)"
              >
                <span :class="['picker-check', { 'is-single': memberPickerTarget === 'create-assistant' }]">
                  {{ memberPickerSelected.includes(mb.name) ? '✓' : '' }}
                </span>
                <img v-if="mb.avatar" :src="mb.avatar" class="member-picker-avatar" :alt="mb.name" />
                <span v-else class="member-picker-avatar av-fallback" :style="{ background: getChipColor(mb.name) }">{{ mb.name.slice(0, 1) }}</span>
                <span class="member-picker-name">{{ mb.name }}</span>
                <span class="member-picker-role">{{ mb.roleTitle || '星球成员' }}</span>
              </div>
              <p v-if="memberPickerCandidates.length === 0" class="empty-msg" style="text-align: center; margin: 8px 0;">未找到匹配的成员</p>
            </div>
            <div class="form-hint">
              {{ memberPickerTarget === 'create-assistant' ? '每场直播仅可指派 1 位小助理' : '已在白名单中的成员会自动勾选，重复添加将被忽略' }}
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="showMemberPicker = false">取消</button>
            <button class="btn-submit" @click="confirmMemberPicker">
              {{ memberPickerTarget === 'create-assistant' ? '确定' : `添加${memberPickerSelected.length ? `（${memberPickerSelected.length}）` : ''}` }}
            </button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 直播设置（推流鉴权 KEY / 事件回调地址 / 推流画质档位，页头入口，全局配置） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showLiveSettingsModal" class="modal-backdrop" @click.self="showLiveSettingsModal = false">
        <div class="modal-dialog-box modal-lg animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">直播设置</h3>
            </div>
            <button class="modal-close-btn" @click="showLiveSettingsModal = false">✕</button>
          </div>

          <div class="modal-body-scroll">
            <div class="replay-alert-banner is-warn" style="margin-bottom: 14px;">
              <span>域名 CNAME / HTTPS / 回调地址体检已就绪；云账号 SecretKey 由服务端托管，前端仅展示脱敏末 4 位。</span>
              <button class="mini-btn" @click="actions.showToast('连通性体检通过：推/拉流域名 HTTPS 与回调接口均正常')">连通性自检</button>
            </div>
            <!-- 密钥维护 -->
            <div class="form-section">
              <div class="form-section-title">密钥维护</div>
              <div class="stream-block">
                <div v-for="k in LIVE_KEY_DEFS" :key="k.field" class="stream-row">
                  <span class="stream-key stream-key-wide">{{ k.label }}</span>
                  <span class="stream-val">{{ liveKeyVisible[k.field] ? liveSettingsDraft[k.field] : maskLiveKey(liveSettingsDraft[k.field]) }}</span>
                  <button class="mini-btn" @click="toggleLiveKeyVisible(k.field)">{{ liveKeyVisible[k.field] ? '隐藏' : '显示' }}</button>
                  <button class="mini-btn warn" @click="resetLiveKey(k.field, k.label, k.prefix)">重置</button>
                </div>
              </div>
              <div class="form-hint">密钥用于推流 / 播放 / 回调链路的签名校验，重置后需同步更新推流软件与回调方配置</div>
            </div>

            <!-- 回调配置 -->
            <div class="form-section">
              <div class="form-section-title">回调配置</div>
              <div class="form-row">
                <span class="form-label">事件回调地址</span>
                <div class="form-ctrl">
                  <input v-model="liveSettingsDraft.callbackUrl" type="text" class="form-input" placeholder="https://" />
                  <div class="form-hint">腾讯云将推流、断流、录制完成事件回调至此地址，按回调鉴权 KEY 校验签名后驱动场次状态流转</div>
                </div>
              </div>
            </div>

            <!-- 推流画质配置 -->
            <div class="form-section">
              <div class="form-section-title">推流画质配置</div>
              <div class="quality-tiers">
                <button
                  v-for="t in QUALITY_TIERS"
                  :key="t.key"
                  :class="['quality-tier', { active: liveSettingsDraft.quality === t.key }]"
                  @click="liveSettingsDraft.quality = t.key"
                >
                  <span class="tier-name">{{ t.name }}</span>
                  <span class="tier-spec">{{ t.spec }}</span>
                </button>
              </div>
              <div class="form-hint audio-hint">音频统一 AAC 48kHz · 128kbps</div>
            </div>
          </div>

            <div class="modal-footer">
            <button class="btn-cancel" @click="showLiveSettingsModal = false">取消</button>
            <button class="btn-submit" @click="saveLiveSettings">保存</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 新建直播成功引导（参考小鹅通） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showCreateSuccessModal && createdMeeting" class="modal-backdrop" @click.self="showCreateSuccessModal = false">
        <div class="modal-dialog-box modal-md animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">直播创建成功</h3>
            </div>
            <button class="modal-close-btn" @click="showCreateSuccessModal = false">✕</button>
          </div>
          <div class="modal-body-scroll">
            <div class="success-guide-hero">
              <div class="success-check-circle">✓</div>
              <div class="success-guide-title">{{ createdMeeting.title }}</div>
              <div class="success-guide-meta">
                主讲：{{ createdMeeting.creator }}
                <template v-if="createdMeeting.guests?.length"> · 嘉宾：{{ createdMeeting.guests.map(g => g.name).join('、') }}</template>
                · {{ createdMeeting.scheduledStartTime }}
              </div>
            </div>
            <div class="success-guide-actions">
              <button class="guide-action-card is-primary" @click="showCreateSuccessModal = false; openBroadcastPage(createdMeeting)">
                <div class="guide-card-title">进入网页开播台</div>
                <div class="guide-card-sub">调试摄像头与共享 PPT，免装软件直接开播</div>
              </button>
              <button class="guide-action-card" @click="showCreateSuccessModal = false; openShareModal(createdMeeting)">
                <div class="guide-card-title">分享预约链接与二维码</div>
                <div class="guide-card-sub">发微信群预热，引导会员提前预约</div>
              </button>
              <button class="guide-action-card" @click="showCreateSuccessModal = false; openDetailPage(createdMeeting, 'launch')">
                <div class="guide-card-title">进入单场管理详情</div>
                <div class="guide-card-sub">配置白名单、小助理或查看 OBS 备选参数</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 分享与预热推广（链接 + 预告卡片二维码） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showShareModal && shareTargetMeeting" class="modal-backdrop" @click.self="showShareModal = false">
        <div class="modal-dialog-box modal-md animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">分享与推广</h3>
            </div>
            <button class="modal-close-btn" @click="showShareModal = false">✕</button>
          </div>
          <div class="modal-body-scroll">
            <div class="share-poster-card">
              <img :src="shareTargetMeeting.cover || DEFAULT_LIVE_COVER" class="share-poster-cover" alt="封面" />
              <div class="share-poster-body">
                <div class="share-poster-info">
                  <span class="share-poster-tag">{{ getStatusLabel(shareTargetMeeting.status) }}</span>
                  <div class="share-poster-title">{{ shareTargetMeeting.title }}</div>
                  <div class="share-poster-meta">
                    主讲：{{ shareTargetMeeting.creator }}
                  </div>
                  <div class="share-poster-time">{{ shareTargetMeeting.scheduledStartTime }}</div>
                </div>
                <div class="share-qr-box" aria-label="扫码观看二维码">
                  <svg viewBox="0 0 88 88" width="76" height="76">
                    <rect width="88" height="88" fill="#ffffff"/>
                    <rect x="6" y="6" width="22" height="22" fill="none" stroke="#0f172a" stroke-width="4"/>
                    <rect x="13" y="13" width="8" height="8" fill="#0f172a"/>
                    <rect x="60" y="6" width="22" height="22" fill="none" stroke="#0f172a" stroke-width="4"/>
                    <rect x="67" y="13" width="8" height="8" fill="#0f172a"/>
                    <rect x="6" y="60" width="22" height="22" fill="none" stroke="#0f172a" stroke-width="4"/>
                    <rect x="13" y="67" width="8" height="8" fill="#0f172a"/>
                    <rect x="36" y="10" width="6" height="6" fill="#0f172a"/>
                    <rect x="46" y="10" width="6" height="12" fill="#0f172a"/>
                    <rect x="36" y="22" width="10" height="6" fill="#0f172a"/>
                    <rect x="10" y="36" width="12" height="6" fill="#0f172a"/>
                    <rect x="28" y="36" width="14" height="14" fill="#059669" rx="2"/>
                    <rect x="48" y="36" width="8" height="8" fill="#0f172a"/>
                    <rect x="64" y="36" width="14" height="6" fill="#0f172a"/>
                    <rect x="38" y="56" width="10" height="10" fill="#0f172a"/>
                    <rect x="54" y="52" width="8" height="16" fill="#0f172a"/>
                    <rect x="68" y="54" width="10" height="10" fill="#0f172a"/>
                    <rect x="38" y="72" width="18" height="6" fill="#0f172a"/>
                    <rect x="64" y="70" width="14" height="8" fill="#0f172a"/>
                  </svg>
                  <span class="share-qr-cap">扫码进入直播</span>
                </div>
              </div>
            </div>

            <div class="share-link-block">
              <span class="share-link-val">{{ buildShareUrl(shareTargetMeeting) }}</span>
              <button class="mini-btn-primary" @click="copyShareLink(shareTargetMeeting)">复制链接</button>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" @click="copyShareText(shareTargetMeeting)">复制发群文案</button>
            <button class="btn-submit" @click="actions.showToast('预告海报图片已保存至本地')">下载海报</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { appState, actions } from '../store';
import { buildLiveStreamMock, genStreamCode } from '../data';
import type { TencentMeetingRecord, LiveSettings, LiveGuestInfo, LiveAccessScope } from '../types';
import SearchableSelect, { type SearchSelectOption } from './SearchableSelect.vue';
import '../client.css';

defineOptions({ name: 'CmsLive' })

// Filter states
const filterCreator = ref('');
const filterStatus = ref('');
const filterShelf = ref('');
const filterColumn = ref('');
const searchKeyword = ref('');

const getAttendanceRateLabel = (m: TencentMeetingRecord) => {
  const res = m.reservedCount || 0;
  if (!res || m.status === 'upcoming' || m.status === 'cancelled') return '—';
  const ratio = Math.min(96.8, ((m.watchCount || 0) / Math.max(1, res)) * 100);
  return ratio.toFixed(1) + '%';
};

// Filtered Tencent Meetings
const filteredMeetings = computed(() => {
  return appState.tencentMeetings.filter(m => {
    if (filterCreator.value && m.creator !== filterCreator.value) {
      return false;
    }
    if (filterStatus.value && m.status !== filterStatus.value) {
      return false;
    }
    if (filterShelf.value) {
      if (getShelfState(m) !== filterShelf.value) return false;
    }
    if (filterColumn.value && m.columnTag !== filterColumn.value) {
      return false;
    }
    if (searchKeyword.value.trim()) {
      const q = searchKeyword.value.trim().toLowerCase();
      const matchTitle = m.title.toLowerCase().includes(q);
      const matchCreator = m.creator.toLowerCase().includes(q);
      const matchGuest = (m.guests || []).some(g => g.name.toLowerCase().includes(q));
      if (!matchTitle && !matchCreator && !matchGuest) {
        return false;
      }
    }
    return true;
  });
});

// Pagination states
const currentPage = ref(1);
const pageSize = ref(20); // 默认每页 20 条

// Reset to page 1 whenever filters or page size change
watch([filterCreator, filterStatus, filterShelf, filterColumn, searchKeyword, pageSize], () => {
  currentPage.value = 1;
});

const totalCount = computed(() => filteredMeetings.value.length);
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value) || 1);

const paginatedMeetings = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredMeetings.value.slice(start, start + pageSize.value);
});

const goToPage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
};

// Visible page numbers array with ellipsis
const visiblePages = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', total];
  }
  if (current >= total - 3) {
    return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, '...', current - 1, current, current + 1, '...', total];
});

const getStatusLabel = (status: TencentMeetingRecord['status']) => {
  if (status === 'upcoming') return '待开播';
  if (status === 'live') return '直播中';
  if (status === 'interrupted') return '信号中断';
  if (status === 'cancelled') return '已取消';
  return '已结束';
};

const copyText = (text: string) => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text);
  }
  actions.showToast(`已复制：${text}`);
};

const resetFilters = () => {
  filterCreator.value = '';
  filterStatus.value = '';
  filterShelf.value = '';
  filterColumn.value = '';
  searchKeyword.value = '';
};

// 创建人筛选选项：从同步数据自动带出
const creatorOptions = computed(() =>
  Array.from(new Set(appState.tencentMeetings.map(m => m.creator).filter(Boolean)))
);

// 列表顶部自定义下拉筛选
type FilterDropdownKey = 'creator' | 'status' | 'shelf' | 'column';
const openFilterKey = ref<FilterDropdownKey | null>(null);

const LIVE_STATUS_FILTER_OPTIONS = [
  { label: '全部直播状态', value: '' },
  { label: '待开播', value: 'upcoming' },
  { label: '直播中', value: 'live' },
  { label: '信号中断', value: 'interrupted' },
  { label: '已结束', value: 'finished' },
  { label: '已取消', value: 'cancelled' }
];

const SHELF_FILTER_OPTIONS = [
  { label: '全部回放状态', value: '' },
  { label: '已上架', value: 'on' },
  { label: '待上架', value: 'pending' },
  { label: '已下架', value: 'off' }
];

const filterConfigs = computed(() => {
  const creatorList = [{ label: '全部主讲人', value: '' }, ...creatorOptions.value.map(c => ({ label: c, value: c }))];
  const categoryList = [{ label: '全部分类', value: '' }, ...appState.liveCategories.map(cat => ({ label: cat, value: cat }))];
  return [
    {
      key: 'creator' as const,
      model: filterCreator,
      options: creatorList,
      currentLabel: filterCreator.value || '全部主讲人'
    },
    {
      key: 'status' as const,
      model: filterStatus,
      options: LIVE_STATUS_FILTER_OPTIONS,
      currentLabel: LIVE_STATUS_FILTER_OPTIONS.find(o => o.value === filterStatus.value)?.label || '全部直播状态'
    },
    {
      key: 'shelf' as const,
      model: filterShelf,
      options: SHELF_FILTER_OPTIONS,
      currentLabel: SHELF_FILTER_OPTIONS.find(o => o.value === filterShelf.value)?.label || '全部回放状态'
    },
    {
      key: 'column' as const,
      model: filterColumn,
      options: categoryList,
      currentLabel: filterColumn.value || '全部分类'
    }
  ];
});

const toggleFilterMenu = (key: FilterDropdownKey) => {
  openMoreMenuId.value = null;
  openFilterKey.value = openFilterKey.value === key ? null : key;
};

const selectFilterOption = (cfg: { model: { value: string } }, val: string) => {
  cfg.model.value = val;
  openFilterKey.value = null;
};

// 上架状态判定：已上架 / 已下架 / 待上架（已结束且录制已同步但未上架）
const getShelfState = (m: TencentMeetingRecord): 'on' | 'off' | 'pending' | null => {
  if (m.status !== 'finished') return null;
  if (m.isOnShelf === true) return 'on';
  if (m.isOnShelf === false) return 'off';
  return 'pending';
};

const getShelfLabel = (m: TencentMeetingRecord) => {
  const state = getShelfState(m);
  if (state === 'on') return '已上架';
  if (state === 'off') return '已下架';
  if (state === 'pending') return '待上架';
  return '—';
};

// 免费期截止时间 = 首次上架时间 + 限免天数
const getFreeUntilLabel = (m: TencentMeetingRecord) => {
  if (!m.shelfTime) return '—';
  const days = m.replayFreeDays ?? 7;
  if (days <= 0) return '不限免';
  const start = new Date(m.shelfTime.replace(' ', 'T'));
  if (isNaN(start.getTime())) return '—';
  start.setDate(start.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())} ${pad(start.getHours())}:${pad(start.getMinutes())}`;
};

// 在详情页「回放与纪要」Tab 直接提交当前配置并上架回放
const handleDetailShelf = (m: TencentMeetingRecord) => {
  const { replayFreeDays, replayPrice, originPrice } = replayEditForm.value;
  if (
    typeof replayPrice === 'number' &&
    replayPrice > 0 &&
    typeof originPrice === 'number' &&
    originPrice > 0 &&
    originPrice <= replayPrice
  ) {
    actions.showToast('划线原价需大于回放价格');
    return;
  }
  actions.shelfMeetingReplay(m.id, {
    replayFreeDays,
    replayPrice,
    originPrice
  });
};

// 重新上架：仅已下架场次，沿用原价格与免费期起点，确认后直接已上架
const confirmReshelf = (m: TencentMeetingRecord) => {
  if (confirm(`确认重新上架《${m.title}》吗？\n沿用原单购价（¥${m.replayPrice ?? '—'}），免费期沿用原上架时间（${m.shelfTime || '—'}），不重新计时。`)) {
    actions.shelfMeetingReplay(m.id);
  }
};

// 下架：免二次确认，C 端立即隐藏
const handleUnshelf = (m: TencentMeetingRecord) => {
  actions.unshelfMeetingReplay(m.id);
};

// ===== 直播详情页（3 大纯业务 Tab：开播与推流 / 回放设置 / 数据复盘） =====
const detailView = ref(false);
const detailInfoExpanded = ref(false);
const activeDetailMeeting = ref<TencentMeetingRecord | null>(null);
const workspaceTab = ref<'launch' | 'replay' | 'analytics'>('launch');
const detailTab = ref<'purchase' | 'viewReserve'>('purchase');
const showObsAdvanced = ref(false);

// 中控台与工作台共享状态
const noticeDraft = ref('');
const commentFilter = ref<'all' | 'featured' | 'blocked'>('all');
const adminReplyRole = ref<'host' | 'assistant'>('assistant');
const adminReplyDraft = ref('');

const router = useRouter();

const openBroadcastPage = (m: TencentMeetingRecord) => {
  router.push({ name: 'CmsLiveBroadcast', params: { id: m.id } });
};

const openConsolePage = (m: TencentMeetingRecord) => {
  router.push({ name: 'CmsLiveConsole', params: { id: m.id } });
};

// ===== 分享推广弹窗 & 新建成功引导弹窗 =====
const showShareModal = ref(false);
const shareTargetMeeting = ref<TencentMeetingRecord | null>(null);
const showCreateSuccessModal = ref(false);
const createdMeeting = ref<TencentMeetingRecord | null>(null);

const buildShareUrl = (m: TencentMeetingRecord) =>
  `https://wealthplanet.cn/live/${m.id}`;

const openShareModal = (m: TencentMeetingRecord) => {
  shareTargetMeeting.value = m;
  showShareModal.value = true;
};

const copyShareLink = (m: TencentMeetingRecord) => {
  copyText(buildShareUrl(m));
};

const copyShareText = (m: TencentMeetingRecord) => {
  const text = `【财富星球闭门直播】${m.title}\n主讲：${m.creator}\n时间：${m.scheduledStartTime}\n观看入口：${buildShareUrl(m)}`;
  copyText(text);
};

const filteredLiveComments = computed(() => {
  const list = activeDetailMeeting.value?.liveComments || [];
  if (commentFilter.value === 'featured') return list.filter(c => c.featured);
  if (commentFilter.value === 'blocked') return list.filter(c => c.blockedSensitive);
  return list;
});

const publishNoticeAction = () => {
  if (!activeDetailMeeting.value) return;
  actions.publishLiveNotice(activeDetailMeeting.value.id, noticeDraft.value);
};

const clearNoticeAction = () => {
  noticeDraft.value = '';
  if (!activeDetailMeeting.value) return;
  actions.publishLiveNotice(activeDetailMeeting.value.id, '');
};

const submitAdminReply = () => {
  if (!activeDetailMeeting.value || !adminReplyDraft.value.trim()) return;
  actions.sendAdminLiveComment(activeDetailMeeting.value.id, adminReplyRole.value, adminReplyDraft.value);
  adminReplyDraft.value = '';
};

const endDetailLive = () => {
  const m = activeDetailMeeting.value;
  if (!m) return;
  if (confirm(`确认结束直播《${m.title}》吗？\n结束后将断开推流并生成云端录制，回放进入待上架流程。`)) {
    actions.endLiveSession(m.id);
  }
};

// 播后在线人数曲线图坐标计算
const onlineCurveCoords = computed(() => {
  const pts = activeDetailMeeting.value?.onlineCurve || [];
  if (!pts.length) return [];
  const maxVal = Math.max(10, ...pts.map(p => p.count));
  const minX = 52;
  const maxX = 978;
  const stepX = pts.length > 1 ? (maxX - minX) / (pts.length - 1) : 0;
  return pts.map((p, idx) => {
    const x = Math.round(minX + idx * stepX);
    const y = Math.round(172 - (p.count / maxVal) * 136);
    return { ...p, x, y };
  });
});

const onlineCurvePolyline = computed(() =>
  onlineCurveCoords.value.map(p => `${p.x},${p.y}`).join(' ')
);

const onlineCurveAreaPath = computed(() => {
  const coords = onlineCurveCoords.value;
  if (!coords.length) return '';
  const linePart = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const last = coords[coords.length - 1];
  const first = coords[0];
  return `${linePart} L${last.x},176 L${first.x},176 Z`;
});

const peakCurveCoord = computed(() => {
  const coords = onlineCurveCoords.value;
  if (!coords.length) return null;
  return coords.reduce((best, cur) => (cur.count > best.count ? cur : best), coords[0]);
});

// 通用 CSV 导出与预约通知
const downloadCsv = (filename: string, rows: string[][]) => {
  const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  actions.showToast(`已导出 ${filename}`);
};

const exportDetailTabCsv = () => {
  const m = activeDetailMeeting.value;
  if (!m) return;
  if (detailTab.value === 'purchase') {
    const header = ['用户', '手机号', '订单号', '金额', '支付时间', '状态'];
    const rows = (m.purchaseOrders || []).map(o => [o.user, o.phone || '—', o.id, String(o.amount), formatFullYearTime(o.paidAt), o.status === 'paid' ? '已支付' : '已退款']);
    downloadCsv(`${m.streamCode || m.id}_购买订单.csv`, [header, ...rows]);
  } else {
    // 观看/预约明细：与页面表格一致，预约与观看按用户合并为一张表
    const header = ['用户', '手机号', '会员身份', '预约时间', '观看情况', '观看终端', '累计观看时长', '点赞次数', '评论条数', '最近观看时间'];
    const rows = mergedAudienceRows.value.map(r => [
      r.user,
      r.phone || '—',
      r.role,
      r.isReserved ? formatFullYearTime(r.reservedAt) : '未预约',
      r.source === 'both' ? '直播+回放' : r.source === 'live' ? '直播' : r.source === 'replay' ? '回放' : '预约未入场',
      r.terminal || '—',
      r.watchDuration || '—',
      r.source ? String(r.likesCount) : '—',
      r.source ? String(r.commentsCount) : '—',
      r.lastWatchAt ? formatFullYearTime(r.lastWatchAt) : '—'
    ]);
    downloadCsv(`${m.streamCode || m.id}_观看预约明细.csv`, [header, ...rows]);
  }
};

const replayEditForm = ref({
  replayFreeDays: 7,
  replayPrice: undefined as number | undefined,
  originPrice: undefined as number | undefined
});

const replaySourceGuide = computed(() => {
  const m = activeDetailMeeting.value;
  if (!m) return { title: '暂无回放视频', desc: '', barLabel: '片源待同步', dotClass: 'is-idle' };
  if (m.recordStatus === 'ready') {
    return {
      title: '回放已就绪',
      desc: '',
      barLabel: `云点播已就绪${m.recordDuration ? ` · ${m.recordDuration}` : ''}`,
      dotClass: 'is-ready'
    };
  }
  if (m.status === 'upcoming') {
    return {
      title: '直播尚未开始',
      desc: '下播后将由腾讯云自动录制并转存云点播',
      barLabel: '片源状态：待直播开始',
      dotClass: 'is-idle'
    };
  }
  if (m.status === 'live' || m.status === 'interrupted') {
    return {
      title: '直播进行中',
      desc: '下播停流后自动生成云端回放文件',
      barLabel: '片源状态：等待下播录制',
      dotClass: 'is-live'
    };
  }
  if (m.status === 'cancelled') {
    return {
      title: '场次已取消',
      desc: '已取消的直播不会产生录制回放',
      barLabel: '片源状态：无录制',
      dotClass: 'is-idle'
    };
  }
  if (m.recordStatus === 'processing') {
    return {
      title: '云端录制处理中',
      desc: '腾讯云正在转码生成回放成片，稍后可刷新片源',
      barLabel: '片源状态：转码处理中',
      dotClass: 'is-processing'
    };
  }
  if (m.autoSaveRecord === false) {
    return {
      title: '未开启自动录制',
      desc: '本场未开启下播后自动保存云端录播',
      barLabel: '片源状态：未启用录制',
      dotClass: 'is-idle'
    };
  }
  return {
    title: '暂无回放视频',
    desc: '暂未获取到云端录制文件，可点击右侧刷新片源重试',
    barLabel: '片源状态：待同步',
    dotClass: 'is-idle'
  };
});

const replayShelfSummary = computed(() => {
  const m = activeDetailMeeting.value;
  if (!m) return { title: '待上架', sub: '' };
  const state = getShelfState(m);
  if (state === 'on') {
    return {
      title: '回放已上架展示',
      sub: `首次上架 ${m.shelfTime || '—'} · 会员限免至 ${getFreeUntilLabel(m)}`
    };
  }
  if (state === 'off') {
    return {
      title: '回放已下架隐藏',
      sub: `首次上架 ${m.shelfTime || '—'} · 会员限免至 ${getFreeUntilLabel(m)}`
    };
  }
  if (m.status !== 'finished') {
    return {
      title: '直播尚未结束，暂不可上架',
      sub: '可预先设定免费天数与售价，待直播结束并同步片源后上架'
    };
  }
  if (m.recordStatus !== 'ready') {
    return {
      title: '等待片源就绪后可上架',
      sub: '确认云点播录制文件生成后，点击右侧即可正式上架'
    };
  }
  return {
    title: '片源已就绪，待上架',
    sub: '确认下方限免与定价规则后，点击「上架回放」即可向星友展示'
  };
});

const replayRulePreviewText = computed(() => {
  const days = Math.max(0, Number(replayEditForm.value.replayFreeDays) || 0);
  const priceRaw = replayEditForm.value.replayPrice;
  const hasPrice = priceRaw !== undefined && priceRaw !== null && String(priceRaw) !== '';
  const price = hasPrice ? Math.max(0, Number(priceRaw) || 0) : 49;

  if (hasPrice && price === 0) {
    return '生效规则：全员（含未付费星友）均可免费观看本场回放。';
  }
  const priceNote = hasPrice ? `¥${price}` : '¥49（未填写时按默认价）';
  if (days > 0) {
    return `生效规则：首次上架起 ${days} 天内会员免费观看，超期或非会员需按 ${priceNote} 单场购买。`;
  }
  return `生效规则：不设会员免费期，全部用户均需按 ${priceNote} 单场购买。`;
});

const saveReplayConfig = () => {
  if (!activeDetailMeeting.value) return;
  const { replayFreeDays, replayPrice, originPrice } = replayEditForm.value;
  if (
    typeof replayPrice === 'number' &&
    replayPrice > 0 &&
    typeof originPrice === 'number' &&
    originPrice > 0 &&
    originPrice <= replayPrice
  ) {
    actions.showToast('划线原价需大于回放价格');
    return;
  }
  actions.updateMeetingReplayConfig(activeDetailMeeting.value.id, {
    replayFreeDays,
    replayPrice,
    originPrice
  });
};

const downloadObsPreset = (m: TencentMeetingRecord) => {
  const preset = {
    sceneName: '财富星球_横屏16比9_PPT与右下角人像',
    resolution: '1280x720',
    fps: 25,
    videoBitrateKbps: 1500,
    audio: 'AAC 48kHz 128kbps',
    pushServer: 'rtmp://push.wealthplanet.cn/live/',
    streamKey: (m.pushUrl || '').split('/live/')[1] || m.streamCode
  };
  const blob = new Blob([JSON.stringify(preset, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'obs-landscape-16x9.json';
  a.click();
  URL.revokeObjectURL(url);
  actions.showToast('已下载 16:9 OBS 场景模板');
};

// Markdown 预览渲染（对齐 PC Web / 移动 H5 renderMarkdown）
const escapeMdHtml = (s: string) =>
  String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inlineMd = (s: string) =>
  escapeMdHtml(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

const markdownToRichHtml = (raw: string) => {
  const src = (raw || '').trim();
  if (!src) return '';
  if (src.startsWith('<')) return src;
  const lines = src.split(/\r?\n/);
  const out: string[] = [];
  let inOl = false;
  let inTable = false;
  const closeOl = () => { if (inOl) { out.push('</ol>'); inOl = false; } };
  const closeTable = () => { if (inTable) { out.push('</tbody></table>'); inTable = false; } };
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t) { closeOl(); closeTable(); continue; }
    if (t.startsWith('>')) {
      closeOl(); closeTable();
      out.push(`<blockquote>${inlineMd(t.replace(/^>\s*/, ''))}</blockquote>`);
      continue;
    }
    const hm = t.match(/^(#{1,4})\s+(.*)$/);
    if (hm) {
      closeOl(); closeTable();
      out.push(`<h3>${inlineMd(hm[2])}</h3>`);
      continue;
    }
    const om = t.match(/^\d+\.\s+(.*)$/);
    if (om) {
      closeTable();
      if (!inOl) { out.push('<ol>'); inOl = true; }
      out.push(`<li>${inlineMd(om[1])}</li>`);
      continue;
    }
    closeOl();
    if (t.startsWith('|') && t.endsWith('|')) {
      if (/^\|[\s:-]+\|$/.test(t)) continue;
      const cells = t.slice(1, -1).split('|').map(c => inlineMd(c.trim()));
      const isHead = i + 1 < lines.length && /^\|[\s:-]+\|$/.test(lines[i + 1].trim());
      if (isHead) {
        closeTable();
        out.push(`<table><thead><tr>${cells.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>`);
        inTable = true;
      } else {
        if (!inTable) { out.push('<table><tbody>'); inTable = true; }
        out.push(`<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`);
      }
      continue;
    }
    closeTable();
    out.push(`<p>${inlineMd(t)}</p>`);
  }
  closeOl(); closeTable();
  return out.join('');
};

const renderRichHtmlSafe = (src?: string) => {
  const raw = (src || '').trim();
  if (!raw || raw === '——') return '';
  const hasImg = /<img\b/i.test(raw);
  const plainText = raw.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim();
  if (!plainText && !hasImg) return '';
  return markdownToRichHtml(raw)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '');
};

const renderedDetailSummaryHtml = computed(() =>
  renderRichHtmlSafe(activeDetailMeeting.value?.summary)
);

const backToList = () => {
  detailView.value = false;
  activeDetailMeeting.value = null;
};

// 推流密钥显示/隐藏（每次打开详情页重置为隐藏）
const pushKeyRevealed = ref(false);

// ===== 详情页明细表格分页（通用切片） =====
const paginateSlice = <T,>(list: T[], page: number, size: number) => {
  const start = (page - 1) * size;
  return list.slice(start, start + size);
};

const purchasePage = ref(1);
const purchasePageSize = ref(20);

const purchaseTotal = computed(() => (activeDetailMeeting.value?.purchaseOrders || []).length);
const purchaseTotalPages = computed(() => Math.ceil(purchaseTotal.value / purchasePageSize.value) || 1);
const purchaseVisiblePages = computed(() => pageRange(purchaseTotalPages.value, purchasePage.value));

const paginatedPurchaseOrders = computed(() =>
  paginateSlice(activeDetailMeeting.value?.purchaseOrders || [], purchasePage.value, purchasePageSize.value)
);

// ===== 观看/预约明细：按用户合并预约与观看数据（一人一行） =====
type MergedAudienceRow = {
  key: string;
  user: string;
  phone: string;
  role: string;
  isReserved: boolean;
  reservedAt: string;
  source: 'live' | 'replay' | 'both' | null;
  terminal: string;
  watchDuration: string;
  likesCount: number;
  commentsCount: number;
  lastWatchAt: string;
};

const formatFullYearTime = (raw?: string) => {
  const s = String(raw || '').trim();
  if (!s || s === '—') return '—';
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
  const m = activeDetailMeeting.value;
  const baseDate = String((m?.actualStartTime && m.actualStartTime !== '——' ? m.actualStartTime : m?.scheduledStartTime) || '2026-12-15 20:00');
  const year = /^\d{4}/.test(baseDate) ? baseDate.slice(0, 4) : '2026';
  const ymd = /^\d{4}-\d{2}-\d{2}/.test(baseDate) ? baseDate.slice(0, 10) : `${year}-12-15`;
  if (s.startsWith('今天 ')) return `${ymd} ${s.slice(3)}`;
  if (/^\d{2}-\d{2}/.test(s)) return `${year}-${s}`;
  return s;
};

const formatCommentTime = (t?: string) => {
  const s = String(t || '').trim();
  if (!s) return '—';
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
  const m = activeDetailMeeting.value;
  const baseDate = String((m?.actualStartTime && m.actualStartTime !== '——' ? m.actualStartTime : m?.scheduledStartTime) || '2026-12-15 20:00');
  const ymd = /^\d{4}-\d{2}-\d{2}/.test(baseDate) ? baseDate.slice(0, 10) : '2026-12-15';
  if (/^\d{2}:\d{2}/.test(s)) return `${ymd} ${s}`;
  return s;
};

const mergedAudienceRows = computed<MergedAudienceRow[]>(() => {
  const m = activeDetailMeeting.value;
  if (!m) return [];
  const viewByUser = new Map((m.viewRecords || []).map(v => [v.user, v]));
  const commentCountByUser = new Map<string, number>();
  (m.liveComments || []).forEach(c => {
    commentCountByUser.set(c.user, (commentCountByUser.get(c.user) || 0) + 1);
  });
  const rows: MergedAudienceRow[] = [];
  const reservedUsers = new Set<string>();

  (m.reservations || []).forEach((res, idx) => {
    reservedUsers.add(res.user);
    const view = viewByUser.get(res.user);
    const cmtCnt = commentCountByUser.get(res.user) || 0;
    const likesCnt = view ? (view.likesCount ?? ((idx % 4) + 1)) : 0;
    rows.push({
      key: res.id,
      user: res.user,
      phone: view?.phone || res.phone || '',
      role: res.memberRole,
      isReserved: true,
      reservedAt: res.reservedAt,
      source: view?.source || null,
      terminal: view?.terminal || '',
      watchDuration: view?.watchDuration || '',
      likesCount: likesCnt,
      commentsCount: view ? cmtCnt : 0,
      lastWatchAt: view?.lastWatchAt || ''
    });
  });

  (m.viewRecords || []).forEach((view, idx) => {
    if (reservedUsers.has(view.user)) return;
    const cmtCnt = commentCountByUser.get(view.user) ?? view.commentsCount ?? 0;
    const likesCnt = view.likesCount ?? ((idx % 5) + 1);
    rows.push({
      key: view.id,
      user: view.user,
      phone: view.phone || '',
      role: view.userRole || '年度会员',
      isReserved: false,
      reservedAt: '',
      source: view.source,
      terminal: view.terminal || '',
      watchDuration: view.watchDuration,
      likesCount: likesCnt,
      commentsCount: cmtCnt,
      lastWatchAt: view.lastWatchAt
    });
  });

  return rows;
});

const showAudienceCommentsDrawer = ref(false);
const commentDrawerTarget = ref<MergedAudienceRow | null>(null);

const audienceDrawerComments = computed(() => {
  const m = activeDetailMeeting.value;
  const target = commentDrawerTarget.value;
  if (!m || !target) return [];
  return (m.liveComments || []).filter(c => c.user === target.user);
});

const openAudienceCommentsDrawer = (row: MergedAudienceRow) => {
  commentDrawerTarget.value = row;
  showAudienceCommentsDrawer.value = true;
};

const audiencePage = ref(1);
const audiencePageSize = ref(20);

const audienceTotal = computed(() => mergedAudienceRows.value.length);
const audienceTotalPages = computed(() => Math.ceil(audienceTotal.value / audiencePageSize.value) || 1);
const audienceVisiblePages = computed(() => pageRange(audienceTotalPages.value, audiencePage.value));
const paginatedAudienceRows = computed(() =>
  paginateSlice(mergedAudienceRows.value, audiencePage.value, audiencePageSize.value)
);

watch(detailTab, (tab) => {
  if (tab === 'purchase') purchasePage.value = 1;
  else audiencePage.value = 1;
});
watch(purchasePageSize, () => { purchasePage.value = 1; });
watch(audiencePageSize, () => { audiencePage.value = 1; });

// 分页页码区间：≤7 页全展示，否则首尾页 + 省略号
const pageRange = (total: number, current: number): (number | '...')[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', total];
  }
  if (current >= total - 3) {
    return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, '...', current - 1, current, current + 1, '...', total];
};

// ===== 封面对象 URL 生命周期：关闭抽屉时回收，保存后所有权转移给场次数据 =====
const revokeObjectUrl = (url?: string) => {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
};

// 主讲人候选：星球成员名录
const memberOptions = computed(() => appState.members.map(mb => ({ name: mb.name, avatar: mb.avatar, roleTitle: mb.roleTitle })));

const categorySelectOptions = computed<SearchSelectOption[]>(() =>
  appState.liveCategories.map(cat => ({ label: cat, value: cat }))
);

const memberSelectOptions = computed<SearchSelectOption[]>(() =>
  appState.members.map(mb => ({
    label: mb.name,
    value: mb.name,
    avatar: mb.avatar,
    sub: mb.roleTitle || '星球成员',
    showAvatar: true
  }))
);

// ===== 分类设置弹窗 =====
const showCategoryModal = ref(false);
// 编辑期间的本地副本，保存后才生效
const categoryDraft = ref<string[]>([]);
const newCategoryName = ref('');
// 打开弹窗时记录各分类被场次引用的数量，被引用的分类不可删除
const usedCategoryCounts = ref<Record<string, number>>({});


const openCategoryModal = () => {
  categoryDraft.value = [...appState.liveCategories];
  newCategoryName.value = '';
  const counts: Record<string, number> = {};
  appState.tencentMeetings.forEach(m => {
    if (m.columnTag) {
      counts[m.columnTag] = (counts[m.columnTag] || 0) + 1;
    }
  });
  usedCategoryCounts.value = counts;
  showCategoryModal.value = true;
};

const addCategoryRow = () => {
  const name = newCategoryName.value.trim();
  if (!name) {
    actions.showToast('请输入分类名称');
    return;
  }
  if (categoryDraft.value.some(item => item.trim() === name)) {
    actions.showToast(`分类「${name}」已存在`);
    return;
  }
  categoryDraft.value.push(name);
  newCategoryName.value = '';
};

const removeCategoryRow = (idx: number) => {
  const name = (categoryDraft.value[idx] || '').trim();
  const usedCount = usedCategoryCounts.value[name] || 0;
  if (usedCount > 0) {
    actions.showToast(`「${name}」已被 ${usedCount} 场直播使用，不可删除`);
    return;
  }
  if (!confirm(`确认删除分类「${name}」吗？`)) return;
  categoryDraft.value.splice(idx, 1);
};

const saveCategories = () => {
  actions.applyLiveCategories(categoryDraft.value);
  // 当前筛选分类被删除时重置筛选
  if (filterColumn.value && !appState.liveCategories.includes(filterColumn.value)) {
    filterColumn.value = '';
  }
  showCategoryModal.value = false;
};

// ===== 直播信息标题超出截断时悬浮展示全文 =====
const titleTooltip = ref({ visible: false, text: '', x: 0, y: 0 });

const showTitleTooltip = (e: MouseEvent, text: string) => {
  const cell = e.currentTarget as HTMLElement | null;
  const titleEl = cell?.querySelector('.topic-title-text') as HTMLElement | null;
  if (!titleEl || titleEl.scrollWidth <= titleEl.clientWidth) return;
  const rect = titleEl.getBoundingClientRect();
  titleTooltip.value = {
    visible: true,
    text,
    x: Math.max(12, Math.min(rect.left, window.innerWidth - 360)),
    y: rect.top - 8
  };
};

const hideTitleTooltip = () => {
  titleTooltip.value.visible = false;
};

// ===== 操作列「更多」下拉菜单 =====
const openMoreMenuId = ref<string | null>(null);

const toggleMoreMenu = (id: string) => {
  openMoreMenuId.value = openMoreMenuId.value === id ? null : id;
};

const closeMoreMenu = () => {
  openMoreMenuId.value = null;
};

// 点击菜单外部时收起下拉
const onDocClick = () => {
  closeMoreMenu();
  openFilterKey.value = null;
};

onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick);
});

type MoreMenuAction =
  | 'cancelLive' | 'deleteLive'                             // 待开播
  | 'endLive' | 'disablePush'                               // 直播中
  | 'shelfReplay' | 'unshelfReplay' | 'reshelfReplay';      // 已结束

const menuAction = (type: MoreMenuAction, m: TencentMeetingRecord) => {
  closeMoreMenu();
  switch (type) {
    case 'cancelLive':
      // 取消直播：仅待开播场次，二次确认后置为「已取消」
      if (confirm(`确认取消直播《${m.title}》吗？\n取消后直播状态变为「已取消」，推流地址失效，不可恢复开播。`)) {
        actions.cancelLiveSession(m.id);
      }
      break;
    case 'endLive':
      // 结束直播：仅直播中场次，确认后写入 mock 录制信息、回放进入待上架
      if (confirm(`确认结束直播《${m.title}》吗？\n结束后直播状态变为「已结束」，系统自动生成录制文件，回放进入「待上架」。`)) {
        actions.endLiveSession(m.id);
      }
      break;
    case 'disablePush':
      // 禁用/恢复推流：菜单项文字随推流状态切换
      actions.togglePushStream(m.id);
      break;
    case 'shelfReplay':
      // 直接打开详情页的「回放与纪要」Tab 进行回放定价与上架
      openDetailPage(m, 'replay');
      break;
    case 'reshelfReplay':
      confirmReshelf(m);
      break;
    case 'unshelfReplay':
      handleUnshelf(m);
      break;
    case 'deleteLive':
      handleDelete(m);
      break;
  }
};

// ===== 弹窗通用状态 =====
// 预览回放弹窗
const showPreviewModal = ref(false);
const previewTargetMeeting = ref<TencentMeetingRecord | null>(null);
const replayPlaying = ref(false);

const openPreviewModal = (m: TencentMeetingRecord) => {
  previewTargetMeeting.value = m;
  replayPlaying.value = false;
  showPreviewModal.value = true;
};

const closePreviewModal = () => {
  showPreviewModal.value = false;
  previewTargetMeeting.value = null;
};

// 查看直播弹窗（直播中=直播画面 / 待开播=预告画面）
const showLiveViewModal = ref(false);
const liveViewTargetMeeting = ref<TencentMeetingRecord | null>(null);

const openLiveViewModal = (m: TencentMeetingRecord) => {
  if (m.status !== 'live' && m.status !== 'upcoming') {
    actions.showToast('仅直播中或待开播场次可查看直播画面');
    return;
  }
  liveViewTargetMeeting.value = m;
  showLiveViewModal.value = true;
};

// 成员选择弹窗（支持：新建/编辑的白名单 & 小助理）
type MemberPickerMode = 'create-whitelist' | 'create-assistant';
const showMemberPicker = ref(false);
const memberPickerKeyword = ref('');
const memberPickerSelected = ref<string[]>([]);
const memberPickerTarget = ref<MemberPickerMode>('create-whitelist');

const memberPickerTitle = computed(() =>
  memberPickerTarget.value.includes('assistant') ? '指派本场小助理' : '添加单场白名单成员'
);

const openMemberPickerFor = (mode: MemberPickerMode) => {
  memberPickerTarget.value = mode;
  memberPickerKeyword.value = '';
  if (mode === 'create-whitelist') memberPickerSelected.value = [...createForm.value.whitelist];
  else if (mode === 'create-assistant') memberPickerSelected.value = createForm.value.assistants.slice(0, 1);
  showMemberPicker.value = true;
};

// 成员选择候选：全部星球成员，支持昵称或头衔检索
const memberPickerCandidates = computed(() => {
  const list = memberOptions.value;
  const q = memberPickerKeyword.value.trim().toLowerCase();
  if (!q) return list;
  return list.filter(mb => mb.name.toLowerCase().includes(q) || (mb.roleTitle || '').toLowerCase().includes(q));
});

const toggleMemberPicked = (name: string) => {
  if (memberPickerTarget.value === 'create-assistant') {
    memberPickerSelected.value = memberPickerSelected.value[0] === name ? [] : [name];
    return;
  }
  const idx = memberPickerSelected.value.indexOf(name);
  if (idx === -1) {
    memberPickerSelected.value.push(name);
  } else {
    memberPickerSelected.value.splice(idx, 1);
  }
};

const confirmMemberPicker = () => {
  const mode = memberPickerTarget.value;
  if (mode === 'create-assistant') {
    createForm.value.assistants = memberPickerSelected.value.slice(0, 1);
    actions.showToast(
      createForm.value.assistants.length
        ? `已指派小助理：${createForm.value.assistants[0]}`
        : '已取消本场小助理指派'
    );
    showMemberPicker.value = false;
    return;
  }
  const targetList = createForm.value.whitelist;
  const added = memberPickerSelected.value.filter(name => !targetList.includes(name));
  targetList.push(...added);
  actions.showToast(added.length ? `已添加 ${added.length} 位白名单成员` : '所选成员均已在白名单中');
  showMemberPicker.value = false;
};

const openDetailPage = (m: TencentMeetingRecord, defaultWb?: 'launch' | 'replay' | 'analytics') => {
  activeDetailMeeting.value = m;
  pushKeyRevealed.value = false;
  showObsAdvanced.value = false;
  noticeDraft.value = m.pinnedNotice || '';
  commentFilter.value = 'all';
  adminReplyDraft.value = '';
  replayEditForm.value = {
    replayFreeDays: m.replayFreeDays ?? 7,
    replayPrice: m.replayPrice,
    originPrice: m.originPrice
  };
  workspaceTab.value = defaultWb || (m.status === 'finished' ? 'replay' : 'launch');
  detailInfoExpanded.value = false;
  detailTab.value = 'purchase';
  purchasePage.value = 1;
  audiencePage.value = 1;
  detailView.value = true;
};

// ===== 编辑抽屉：复用新建直播表单字段，回填当前场次 =====
const drawerMode = ref<'create' | 'edit'>('create');
const editTargetId = ref<string>('');

const openEditDrawer = (m: TencentMeetingRecord) => {
  drawerMode.value = 'edit';
  editTargetId.value = m.id;
  createForm.value = {
    title: m.title || '',
    category: m.columnTag || '',
    creator: m.creator || '',
    scheduledTime: m.scheduledStartTime || '',
    cover: m.cover || '',
    summary: m.summary && m.summary !== '——' ? m.summary : '',
    guests: (m.guests || []).map(g => ({ name: g.name, title: g.title || '' })),
    assistants: (m.assistants || []).slice(0, 1),
    accessScope: (m.accessScope || 'paid_members') as LiveAccessScope,
    whitelist: [...(m.whitelist || [])],
    chatEnabled: true,
    likeEnabled: true,
    reserveEnabled: true
  };
  formView.value = true;
  syncSummaryEditor();
};

// ===== 富文本编辑器（直播简介） =====
const summaryEditorRef = ref<HTMLDivElement | null>(null);
const summaryImageInputRef = ref<HTMLInputElement | null>(null);

const execRichCmd = (cmd: string, arg?: string) => {
  document.execCommand(cmd, false, arg);
};

const insertHtmlAtCursor = (html: string) => {
  document.execCommand('insertHTML', false, html);
};

const editorImageToHtml = (file: File): Promise<string> => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(`<img src="${reader.result}" style="max-width:100%;border-radius:6px;">`);
  reader.readAsDataURL(file);
});

const handleEditorImageFiles = async (files: FileList) => {
  for (const file of Array.from(files)) {
    if (!file.type.startsWith('image/')) continue;
    insertHtmlAtCursor(await editorImageToHtml(file));
  }
};

const handleSummaryImageFilesChange = async (e: Event) => {
  const input = e.target as HTMLInputElement;
  if (input.files?.length) await handleEditorImageFiles(input.files);
  input.value = '';
};

const handleSummaryImageButton = () => summaryImageInputRef.value?.click();

const insertEditorLink = () => {
  const url = window.prompt('请输入链接地址', 'https://');
  if (url) execRichCmd('createLink', url);
};

const pasteEditorImages = (e: ClipboardEvent) => {
  const items = e.clipboardData?.items;
  if (!items) return;
  const images = Array.from(items).filter(i => i.type.startsWith('image/'));
  if (!images.length) return;
  e.preventDefault();
  images.forEach(i => {
    const file = i.getAsFile();
    if (file) editorImageToHtml(file).then(html => insertHtmlAtCursor(html));
  });
};

const handleSummaryPaste = (e: ClipboardEvent) => pasteEditorImages(e);

const syncSummaryEditor = () => {
  nextTick(() => {
    if (summaryEditorRef.value) {
      summaryEditorRef.value.innerHTML = createForm.value.summary || '';
    }
  });
};

const onSummaryInput = () => {
  if (summaryEditorRef.value) {
    createForm.value.summary = summaryEditorRef.value.innerHTML;
  }
};

// ===== 设置抽屉：推流信息 =====
// 推流状态跟随直播状态与推流开关：待开播→未推流 / 直播中→推流中或已禁用 / 信号中断 / 已结束 / 已取消
const getPushStatus = (m: TencentMeetingRecord) => {
  if (m.status === 'live') {
    return m.pushDisabled
      ? { key: 'disabled', dot: 'dot-disabled', label: '已禁用' }
      : { key: 'live', dot: 'dot-live', label: '推流中' };
  }
  if (m.status === 'interrupted') return { key: 'disabled', dot: 'dot-interrupted', label: '信号中断（3分钟等待恢复）' };
  if (m.status === 'finished') return { key: 'finished', dot: 'dot-finished', label: '已结束' };
  if (m.status === 'cancelled') return { key: 'cancelled', dot: 'dot-cancelled', label: '已取消' };
  return { key: 'idle', dot: 'dot-upcoming', label: '未推流' };
};

// 生成 16 位十六进制 mock 推流密钥（重置按钮使用）
const genPushKey = () =>
  Array.from({ length: 16 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

const resetPushKey = () => {
  const m = activeDetailMeeting.value;
  if (!m) return;
  if (!confirm('确认重置推流密钥吗？\n重置后原密钥立即失效，需同步更新推流软件（OBS 等）的配置。')) {
    return;
  }
  m.pushKey = genPushKey();
  pushKeyRevealed.value = true;
  actions.showToast(`已重置推流密钥：${m.pushKey}，请同步更新推流软件配置`);
};

// 播放地址预览：打开预览回放弹窗（假播放器画面）
const previewPlayUrl = () => {
  if (activeDetailMeeting.value) {
    openPreviewModal(activeDetailMeeting.value);
  }
};

// ===== 新建/编辑抽屉：观看白名单 =====
// 打开成员选择弹窗（白名单维护在抽屉表单内完成，保存时写回场次）
const addWhitelistMember = () => {
  memberPickerTarget.value = 'create';
  memberPickerKeyword.value = '';
  memberPickerSelected.value = [...createForm.value.whitelist];
  showMemberPicker.value = true;
};

// 白名单成员头像：优先取星球成员头像，否则用首字色块
const getMemberAvatar = (name: string) =>
  memberOptions.value.find(mb => mb.name === name)?.avatar || '';

const CHIP_COLORS = ['#10b981', '#6366f1', '#f59e0b', '#64748b', '#2563eb', '#ec4899'];
const getChipColor = (name: string) => {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return CHIP_COLORS[h % CHIP_COLORS.length];
};

// 跳转后台会员管理-会员详情：优先匹配星球成员的会员编号，匹配不到时用昵称派生的稳定演示编号
const stableDemoId = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return String(100000 + (h % 900000));
};
const openMemberDetail = (name: string) => {
  const member = appState.members.find(mb => mb.name === name);
  const memberId = member ? member.id.replace(/\D/g, '') : '';
  const id = memberId || stableDemoId(name);
  router.push({ name: 'MemberUserDetail', params: { id } });
};

// 跳转后台商城-订单详情（演示订单号无真实订单 ID，按订单号派生稳定演示编号）
const openOrderDetail = (orderId: string) => {
  router.push({ name: 'TradeOrderDetail', params: { id: stableDemoId(orderId) } });
};

// ===== 设置抽屉：购买记录 =====
// 「查看全部 N 笔订单」：打开购买记录弹窗
const formatRevenue = (v?: number) => (v || 0).toLocaleString('zh-CN');

// ===== 新建直播抽屉（原型屏 C） =====
const DEFAULT_LIVE_COVER = 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=80';

// 新建/编辑直播二级页面
const formView = ref(false);

const quickFillSchedule = (preset: 'tonight' | 'tomorrow' | 'weekend') => {
  const d = new Date();
  if (preset === 'tomorrow') d.setDate(d.getDate() + 1);
  else if (preset === 'weekend') {
    const day = d.getDay();
    const diff = (6 - day + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hhmm = preset === 'weekend' ? '14:00' : '20:00';
  createForm.value.scheduledTime = `${yyyy}-${mm}-${dd} ${hhmm}`;
};

const renderedSummaryPreviewHtml = computed(() =>
  renderRichHtmlSafe(createForm.value.summary)
);

const closeFormPage = () => {
  formView.value = false;
  releaseCreateCover();
};
const ACCESS_SCOPE_OPTIONS: { key: LiveAccessScope; label: string; desc: string }[] = [
  { key: 'all_users', label: '全部星友', desc: '全部星友（包含未付费注册用户）均可直接进入观看' },
  { key: 'paid_members', label: '仅付费会员', desc: '仅付费会员、星主、合伙人及特邀嘉宾可看；未付费用户可通过额外白名单单场放行' }
];

const getAccessScopeHint = (scope: LiveAccessScope) =>
  ACCESS_SCOPE_OPTIONS.find(o => o.key === scope)?.desc || ACCESS_SCOPE_OPTIONS[1].desc;

const createForm = ref({
  title: '',
  category: '',
  creator: '',
  scheduledTime: '',
  cover: '',
  summary: '',
  guests: [] as LiveGuestInfo[],
  assistants: [] as string[],
  accessScope: 'paid_members' as LiveAccessScope,
  whitelist: [] as string[],
  chatEnabled: true,
  likeEnabled: true,
  reserveEnabled: true
});

// ===== 直播详情预览：开播倒计时 / 主讲人头衔 / 已预约人数 / 其他待播场次 =====
const previewNow = ref(Date.now());
let previewClock: number | undefined;
onMounted(() => {
  previewClock = window.setInterval(() => {
    previewNow.value = Date.now();
  }, 1000);
});
onBeforeUnmount(() => {
  if (previewClock) window.clearInterval(previewClock);
});

const previewCountdown = computed(() => {
  const raw = createForm.value.scheduledTime.trim().replace(/-/g, '/');
  const scheduled = raw ? new Date(raw.length <= 16 ? `${raw}:00` : raw).getTime() : 0;
  const diff = scheduled && !Number.isNaN(scheduled) ? Math.max(0, scheduled - previewNow.value) : 0;
  const total = Math.floor(diff / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    days: pad(Math.floor(total / 86400)),
    hours: pad(Math.floor((total % 86400) / 3600)),
    mins: pad(Math.floor((total % 3600) / 60)),
    secs: pad(total % 60)
  };
});

const previewCreatorTitle = computed(() =>
  memberOptions.value.find(mb => mb.name === createForm.value.creator)?.roleTitle || '主讲人'
);

const previewReservedCount = computed(() =>
  appState.tencentMeetings.find(m => m.id === editTargetId.value)?.reservedCount || 0
);

// 新建抽屉封面
let createCoverObjectUrl = '';
const releaseCreateCover = () => {
  revokeObjectUrl(createCoverObjectUrl);
  createCoverObjectUrl = '';
};

watch(formView, (open) => {
  if (!open) releaseCreateCover();
});

const openCreateDrawer = () => {
  releaseCreateCover();
  drawerMode.value = 'create';
  editTargetId.value = '';
  createForm.value = {
    title: '',
    category: '',
    creator: '',
    scheduledTime: '',
    cover: '',
    summary: '',
    guests: [],
    assistants: ['小助理-安安'],
    accessScope: 'paid_members',
    whitelist: [],
    chatEnabled: true,
    likeEnabled: true,
    reserveEnabled: true
  };
  formView.value = true;
  syncSummaryEditor();
};

const handleCreateCoverChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    releaseCreateCover();
    createCoverObjectUrl = URL.createObjectURL(file);
    createForm.value.cover = createCoverObjectUrl;
  }
  input.value = '';
};

const saveCreate = () => {
  const f = createForm.value;
  if (!f.title.trim()) {
    actions.showToast('请填写直播标题');
    return;
  }
  if (!f.category) {
    actions.showToast('请选择直播分类');
    return;
  }
  if (!f.creator) {
    actions.showToast('请选择主讲人');
    return;
  }
  if (!f.scheduledTime.trim()) {
    actions.showToast('请填写预计开播时间');
    return;
  }
  const cleanGuests = f.guests
    .filter(g => g.name.trim())
    .map(g => ({ name: g.name.trim(), title: (g.title || '').trim() }));

  // 编辑模式：写回当前场次
  if (drawerMode.value === 'edit' && editTargetId.value) {
    const picked = memberOptions.value.find(mb => mb.name === f.creator);
    actions.updateMeetingReplayConfig(editTargetId.value, {
      columnTag: f.category,
      creator: f.creator,
      creatorAvatar: picked?.avatar || '',
      cover: f.cover,
      summary: f.summary.trim()
    });
    const target = appState.tencentMeetings.find(m => m.id === editTargetId.value);
    if (target) {
      if (f.title.trim()) target.title = f.title.trim();
      if (f.scheduledTime.trim()) target.scheduledStartTime = f.scheduledTime.trim();
      target.orientation = 'landscape';
      target.guests = cleanGuests;
      target.assistants = f.assistants.slice(0, 1);
      target.accessScope = f.accessScope;
      target.chatEnabled = true;
      target.likeEnabled = true;
      target.reserveEnabled = true;
      target.whitelist = f.accessScope === 'all_users' ? [] : [...f.whitelist];
    }
    createCoverObjectUrl = '';
    closeFormPage();
    return;
  }
  // 新建横屏 16:9 场次，保存后弹出小鹅通式创建成功引导
  const picked = memberOptions.value.find(mb => mb.name === f.creator);
  const newRecord: TencentMeetingRecord = {
    id: 'tm-' + Date.now(),
    meetingCode: String(Math.floor(100000000 + Math.random() * 900000000)),
    title: f.title.trim(),
    columnTag: f.category,
    summary: f.summary.trim(),
    creator: f.creator,
    creatorAvatar: picked?.avatar || '',
    guests: cleanGuests,
    assistants: f.assistants.slice(0, 1),
    accessScope: f.accessScope,
    allMuted: false,
    broadcastLayout: 'pip',
    status: 'upcoming',
    orientation: 'landscape',
    autoSaveRecord: true,
    replayFreeDays: 7,
    recordStatus: 'none',
    scheduledStartTime: f.scheduledTime.trim(),
    cover: f.cover || DEFAULT_LIVE_COVER,
    whitelist: f.accessScope === 'all_users' ? [] : [...f.whitelist],
    chatEnabled: true,
    likeEnabled: true,
    reserveEnabled: true,
    watchCount: 0,
    peakOnline: 0,
    reservedCount: 0,
    orderCount: 0,
    replayRevenue: 0,
    liveComments: [
      { id: `cmt-init-${Date.now()}`, user: f.assistants[0] || '小助理-安安', role: 'assistant', content: '直播间已就绪，欢迎各位星友提前关注~', time: '刚刚' }
    ],
    joinUrl: ''
  };
  Object.assign(newRecord, buildLiveStreamMock(genStreamCode(newRecord.id)));
  appState.tencentMeetings.unshift(newRecord);
  createCoverObjectUrl = '';
  closeFormPage();
  currentPage.value = 1;
  createdMeeting.value = newRecord;
  showCreateSuccessModal.value = true;
};

const handleDelete = (m: TencentMeetingRecord) => {
  if (confirm(`确定要删除直播场次《${m.title}》吗？`)) {
    actions.deleteTencentMeeting(m.id);
  }
};

// ===== 页头「直播设置」弹窗（推流鉴权 KEY / 事件回调地址 / 推流画质档位，全局配置） =====
type QualityKey = LiveSettings['quality'];

const QUALITY_TIERS: { key: QualityKey; name: string; spec: string }[] = [
  { key: 'fluent', name: '流畅', spec: '540P / 800kbps / 15fps' },
  { key: 'sd', name: '标清', spec: '720P / 1500kbps / 25fps' },
  { key: 'hd', name: '高清', spec: '1080P / 3000kbps / 30fps' },
];

const LIVE_KEY_DEFS: { field: 'pushKeyPrimary' | 'pushKeyBackup' | 'playKey' | 'callbackKey'; label: string; prefix: string }[] = [
  { field: 'pushKeyPrimary', label: '推流鉴权主 KEY', prefix: 'tx-push-primary' },
  { field: 'pushKeyBackup', label: '推流鉴权备 KEY', prefix: 'tx-push-backup' },
  { field: 'playKey', label: '播放鉴权 KEY', prefix: 'tx-play' },
  { field: 'callbackKey', label: '回调鉴权 KEY', prefix: 'tx-callback' },
];

const showLiveSettingsModal = ref(false);
// 编辑期间的本地副本，保存后才写入全局直播设置
const liveSettingsDraft = ref<LiveSettings>({ ...appState.liveSettings });
// 每行 KEY 的显示/隐藏状态（打开弹窗时重置为脱敏）
const liveKeyVisible = ref<Record<'pushKeyPrimary' | 'pushKeyBackup' | 'playKey' | 'callbackKey', boolean>>({
  pushKeyPrimary: false,
  pushKeyBackup: false,
  playKey: false,
  callbackKey: false
});

const openLiveSettings = () => {
  liveSettingsDraft.value = { ...appState.liveSettings };
  liveKeyVisible.value = { pushKeyPrimary: false, pushKeyBackup: false, playKey: false, callbackKey: false };
  showLiveSettingsModal.value = true;
};

const toggleLiveKeyVisible = (field: 'pushKeyPrimary' | 'pushKeyBackup' | 'playKey' | 'callbackKey') => {
  liveKeyVisible.value[field] = !liveKeyVisible.value[field];
};

// 脱敏展示：保留前缀与密钥前 4 位，其余以 **** 代替（如 tx-push-primary-9f3a****）
const maskLiveKey = (key: string) => {
  const idx = key.lastIndexOf('-');
  if (idx === -1) return '****';
  return `${key.slice(0, idx + 1)}${key.slice(idx + 1, idx + 5)}****`;
};

const genHexKey = (len: number) =>
  Array.from({ length: len }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

const genLiveKey = (prefix: string) => `${prefix}-${genHexKey(16)}`;

const resetLiveKey = (field: 'pushKeyPrimary' | 'pushKeyBackup' | 'playKey' | 'callbackKey', label: string, prefix: string) => {
  if (!confirm(`确认重置「${label}」吗？\n重置后原 KEY 立即失效，已下发的推流/播放/回调配置需同步更新。`)) {
    return;
  }
  const next = genLiveKey(prefix);
  liveSettingsDraft.value[field] = next;
  liveKeyVisible.value[field] = true;
  actions.showToast(`已重置${label}：${next}`);
};

const saveLiveSettings = () => {
  if (!liveSettingsDraft.value.callbackUrl.trim()) {
    actions.showToast('请填写事件回调地址');
    return;
  }
  actions.applyLiveSettings({ ...liveSettingsDraft.value });
  showLiveSettingsModal.value = false;
};
</script>

<style scoped>
.live-manage-layout {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: #ffffff;
  font-size: 14px;
}

/* Top Header Bar: Clean & Minimalist */
.cms-header-bar {
  height: 56px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  flex-shrink: 0;
  z-index: 10;
}

.header-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
  letter-spacing: -0.2px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-sync-wemeet {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #2563eb;
  color: #ffffff;
  border: 1px solid #2563eb;
  padding: 7px 15px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 1px 2px rgba(37, 99, 235, 0.1);
}

.btn-sync-wemeet:hover {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

.btn-sync-wemeet:active {
  transform: translateY(1px);
}

/* Main Container: Pure White Canvas */
.live-main-container {
  flex: 1;
  background: #ffffff;
  padding: 24px 28px 64px 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Filters Toolbar */
.filters-toolbar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-dropdown-group {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-dropdown {
  position: relative;
}

.filter-trigger {
  height: 34px;
  padding: 0 10px 0 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  font-size: 13.5px;
  font-weight: 500;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.filter-trigger:hover {
  border-color: #cbd5e1;
  color: #0f172a;
}

.filter-trigger.is-open {
  border-color: #94a3b8;
  color: #0f172a;
  box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.05);
}

.filter-trigger.has-value {
  color: #0f172a;
  font-weight: 600;
  background: #f8fafc;
  border-color: #cbd5e1;
}

.filter-chevron {
  color: #94a3b8;
  flex-shrink: 0;
  transition: transform 0.16s ease, color 0.16s ease;
}

.filter-trigger.is-open .filter-chevron {
  transform: rotate(180deg);
  color: #475569;
}

.filter-menu {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  min-width: 148px;
  max-height: 260px;
  overflow-y: auto;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  box-shadow: 0 12px 28px -8px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.04);
  padding: 5px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.filter-option {
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #334155;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  white-space: nowrap;
  text-align: left;
  transition: background 0.12s ease, color 0.12s ease;
}

.filter-option:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.filter-option.active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
}

.filter-check {
  flex-shrink: 0;
  color: #2563eb;
}

.filter-pop-enter-active,
.filter-pop-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}

.filter-pop-enter-from,
.filter-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.search-input-box {
  height: 34px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  padding: 0 12px;
  width: 240px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.search-input-box:focus-within {
  border-color: #94a3b8;
  box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.05);
}

.search-text-input {
  border: none;
  background: transparent;
  font-size: 14px;
  color: #0f172a;
  outline: none;
  width: 100%;
}

.clear-search-btn {
  font-size: 12px;
  color: #94a3b8;
  cursor: pointer;
}

.btn-more-filters {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  font-size: 14px;
  color: #64748b;
  cursor: pointer;
  padding: 6px 10px;
  white-space: nowrap;
}

.btn-more-filters:hover {
  color: #0f172a;
}

/* 3. Table Wrapper */
.table-card-wrapper {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow-x: auto;
  width: 100%;
}

.meeting-records-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 1100px;
}

.meeting-records-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 14px;
  font-weight: 600;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}

.meeting-records-table td {
  padding: 14px 16px;
  font-size: 14px;
  color: #1e293b;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
  white-space: nowrap;
}

.table-data-row:hover td {
  background: #fcfcfd;
}

/* 操作列固定右侧：横向滚动时始终可见 */
.meeting-records-table th.col-actions,
.meeting-records-table td.col-actions {
  position: sticky;
  right: 0;
  z-index: 1;
  text-align: left;
}

/* 展开更多菜单时提升层级，避免被下方行的固定列遮挡 */
.meeting-records-table td.col-actions.menu-open {
  z-index: 30;
}

.meeting-records-table th.col-actions {
  background: #f8fafc;
}

.meeting-records-table td.col-actions {
  background: #ffffff;
  box-shadow: -6px 0 8px -6px rgba(15, 23, 42, 0.18);
}

.table-data-row:hover td.col-actions {
  background: #fcfcfd;
}

/* Column 1: 流名称 */
.meeting-code-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.code-digits {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
}

.btn-copy-code {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 2px;
}

.meeting-code-cell:hover .btn-copy-code {
  color: #2563eb;
}

/* Column 2: 直播标题 */
.meeting-topic-cell {
  display: flex;
  align-items: center;
  white-space: nowrap;
  max-width: 520px;
}

.topic-title-text {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Column 4: 主讲人 */
.creator-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.creator-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #e2e8f0;
}
.creator-name {
  font-size: 14px;
  color: #334155;
  font-weight: 500;
  white-space: nowrap;
}

/* Column 5: 直播状态 */
.status-indicator-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-dot.dot-upcoming {
  background: #f59e0b;
}

.status-dot.dot-live {
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
  animation: pulse-dot 1.5s infinite;
}

.status-dot.dot-finished {
  background: #94a3b8;
}

@keyframes pulse-dot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.3); opacity: 0.7; }
}

.status-text {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.status-text.text-upcoming {
  color: #d97706;
}

.status-text.text-live {
  color: #059669;
}

.status-text.text-finished {
  color: #64748b;
}

/* Column 6 & 7: 时间 */
.time-cell-text {
  font-size: 14px;
  color: #64748b;
  font-family: ui-monospace, monospace;
  white-space: nowrap;
}

/* Column 8: 操作链接（统一为「详情」+「更多」） */
.action-links-row {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  white-space: nowrap;
}

.op-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: transparent;
  border: none;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
  padding: 4px 2px;
  line-height: 1;
  white-space: nowrap;
  transition: color 0.15s ease;
}

.op-link-btn.detail-btn {
  color: #059669;
  font-weight: 600;
}
.op-link-btn.detail-btn:hover {
  color: #047857;
  text-decoration: underline;
}

.op-link-btn.more-btn {
  color: #475569;
}
.op-link-btn.more-btn:hover {
  color: #0f172a;
}

.more-caret {
  width: 12px;
  height: 12px;
  opacity: 0.72;
}

/* 更多下拉菜单 */
.more-wrap {
  position: relative;
  display: inline-flex;
}

.more-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 30;
  min-width: 112px;
  padding: 5px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.more-menu-divider {
  height: 1px;
  margin: 4px 4px;
  background: #f1f5f9;
}

.more-menu-item {
  border: none;
  background: none;
  text-align: left;
  padding: 7px 10px;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
  border-radius: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.12s ease, color 0.12s ease;
}

.more-menu-item:hover {
  background: #f8fafc;
  color: #0f172a;
}

.more-menu-item.is-primary {
  color: #059669;
  font-weight: 600;
}

.more-menu-item.is-primary:hover {
  background: #ecfdf5;
  color: #047857;
}

.more-menu-item.is-danger {
  color: #dc2626;
}

.more-menu-item.is-danger:hover {
  background: #fef2f2;
  color: #b91c1c;
}

.op-link-btn.settle-btn {
  color: #059669;
}
.op-link-btn.settle-btn:hover {
  text-decoration: underline;
}

.op-link-btn.danger-btn {
  color: #ef4444;
}
.op-link-btn.danger-btn:hover {
  text-decoration: underline;
}

.op-link-btn.offline-btn {
  color: #ea580c;
}
.op-link-btn.offline-btn:hover {
  text-decoration: underline;
}

/* 上架状态标签 */
.shelf-state-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.shelf-state-tag.shelf-on {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}
.shelf-state-tag.shelf-off {
  background: #fff7ed;
  color: #ea580c;
  border: 1px solid #fed7aa;
}
.shelf-state-tag.shelf-pending {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.cell-empty-text {
  color: #cbd5e1;
  font-size: 13px;
}

.price-cell-text,
.num-cell-text {
  font-size: 13px;
  color: #0f172a;
}

/* 设置抽屉/新建抽屉：封面上传框 */
.cover-file-input {
  display: none;
}

.form-textarea {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  color: #0f172a;
  resize: vertical;
  font-family: inherit;
  box-sizing: border-box;
}
.form-textarea:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.form-label-sub {
  font-size: 12px;
  color: #94a3b8;
  margin: 4px 0 8px;
}

/* Empty State in Table */
.empty-table-state {
  padding: 40px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.empty-msg {
  color: #94a3b8;
  font-size: 13px;
  margin: 0;
}

.btn-clear-filters {
  font-size: 12px;
  color: #2563eb;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
}

/* Table Pagination Bar */
.table-pagination-bar {
  padding: 12px 20px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  font-size: 14px;
  color: #64748b;
  gap: 16px;
  flex-wrap: wrap;
}

.pagination-left-info {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 14px;
}

.total-text {
  color: #64748b;
  font-size: 14px;
}

.num-highlight {
  color: #0f172a;
  font-weight: 600;
}

.page-size-selector {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.page-size-select {
  -webkit-appearance: none;
  appearance: none;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 5px 28px 5px 10px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s;
}

.page-size-select:hover, .page-size-select:focus {
  border-color: #cbd5e1;
}

.select-arrow-mini {
  position: absolute;
  right: 9px;
  font-size: 10px;
  color: #94a3b8;
  pointer-events: none;
}

.pagination-right-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-nav-btn {
  font-size: 14px;
  padding: 5px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #334155;
  cursor: pointer;
  transition: all 0.15s ease;
}

.page-nav-btn:hover:not(:disabled) {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}

.page-nav-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  background: #f8fafc;
}

.page-number-chips {
  display: flex;
  align-items: center;
  gap: 4px;
}

.page-chip-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #334155;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.page-chip-btn:hover:not(.active):not(.ellipsis) {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}

.page-chip-btn.active {
  background: #2563eb;
  color: #ffffff;
  border-color: #2563eb;
  font-weight: 600;
}

.page-chip-btn.ellipsis {
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: default;
}

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-dialog-box {
  background: #ffffff;
  border-radius: 10px;
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
}

.modal-dialog-box.modal-xl {
  max-width: 720px;
}

.modal-body-scroll {
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.modal-close-btn {
  background: transparent;
  border: none;
  font-size: 16px;
  color: #94a3b8;
  cursor: pointer;
}

.modal-close-btn:hover {
  color: #0f172a;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.form-label.required::after {
  content: ' *';
  color: #ef4444;
}

.form-input, .form-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 13px;
  color: #0f172a;
  outline: none;
  background: #ffffff;
  transition: border-color 0.15s ease;
}

.form-input:focus, .form-select:focus {
  border-color: #2563eb;
}

.modal-footer {
  padding: 14px 20px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.btn-cancel {
  padding: 8px 16px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
}
.btn-cancel:hover {
  background: #f8fafc;
}

.btn-submit {
  padding: 8px 18px;
  background: #2563eb;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  cursor: pointer;
}
.btn-submit:hover {
  background: #1d4ed8;
}

/* Modal animation */
.modal-fade-enter-active, .modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.modal-fade-enter-from, .modal-fade-leave-to {
  opacity: 0;
}

/* ===== 分类设置入口（次级按钮样式） ===== */
.btn-sync-wemeet.is-ghost {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #475569;
}
.btn-sync-wemeet.is-ghost:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}

/* ===== 分类设置弹窗 ===== */
.category-edit-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.category-edit-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-remove-btn {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.category-remove-btn:hover {
  background: #fef2f2;
  color: #dc2626;
}

.category-add-btn {
  width: 100%;
  padding: 8px 0;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  background: transparent;
  color: #2563eb;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}
.category-add-btn:hover {
  border-color: #2563eb;
  background: #eff6ff;
}

/* ===== 录播设置抽屉（右侧滑入，与长文详情抽屉同模式） ===== */
.cms-drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 2100;
}

.cms-drawer-panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(680px, 94vw);
  background: #ffffff;
  display: flex;
  flex-direction: column;
  box-shadow: -8px 0 32px rgba(15, 23, 42, 0.18);
}

.cms-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 20px;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.drawer-h3 {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 20px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 20px;
  border-top: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.drawer-slide-enter-active, .drawer-slide-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-slide-enter-active .cms-drawer-panel, .drawer-slide-leave-active .cms-drawer-panel {
  transition: transform 0.28s ease;
}
.drawer-slide-enter-from, .drawer-slide-leave-to {
  opacity: 0;
}
.drawer-slide-enter-from .cms-drawer-panel, .drawer-slide-leave-to .cms-drawer-panel {
  transform: translateX(100%);
}

/* ===== AI 会议纪要富文本编辑器 ===== */
.rich-toolbar {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  border: 1px solid #e2e8f0;
  border-bottom: none;
  border-radius: 8px 8px 0 0;
  background: #f8fafc;
  flex-wrap: wrap;
}
.rich-toolbar button {
  border: none;
  background: transparent;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 12.5px;
  color: #334155;
  cursor: pointer;
  min-width: 26px;
}
.rich-toolbar button:hover {
  background: #e2e8f0;
}
.rich-divider {
  width: 1px;
  height: 14px;
  background: #e2e8f0;
  margin: 0 4px;
}

.rich-editor {
  min-height: 440px;
  max-height: 640px;
  overflow-y: auto;
  padding: 12px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 0 0 8px 8px;
  font-size: 13.5px;
  line-height: 1.7;
  color: #1e293b;
  outline: none;
  background: #ffffff;
}
.rich-editor:focus {
  border-color: #93c5fd;
}
.rich-editor:empty::before {
  content: attr(data-placeholder);
  color: #94a3b8;
  pointer-events: none;
}
.rich-editor img {
  max-width: 100%;
  border-radius: 4px;
}

.product-select {
  cursor: pointer;
}

/* ===== 原型屏 B/C：分组表单 + 推流信息块 + 数据网格 + 白名单 + 购买记录 ===== */
/* 分组标题：蓝色竖条 + 加粗标题 */
.form-section {
  margin-bottom: 22px;
}
.form-section-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.form-section-title::before {
  content: '';
  width: 3px;
  height: 13px;
  border-radius: 2px;
  background: #2563eb;
}

/* 左右布局表单行：88px 右对齐标签 + 自适应控件 */
.form-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 14px;
}
.form-row .form-label {
  width: 88px;
  flex-shrink: 0;
  font-size: 13.5px;
  font-weight: 400;
  color: #64748b;
  padding-top: 8px;
  text-align: right;
}
.form-row .form-label .req {
  color: #ef4444;
  margin-left: 2px;
}
.form-ctrl {
  flex: 1;
  min-width: 0;
}
.form-hint {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 5px;
  line-height: 1.5;
}

/* 推流信息块：灰底卡片 + 行式布局 */
.stream-block {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 14px;
}
.stream-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 0;
  font-size: 13.5px;
}
.stream-key {
  width: 74px;
  flex-shrink: 0;
  color: #64748b;
}
.stream-val {
  flex: 1;
  min-width: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.stream-val.is-muted {
  color: #94a3b8;
  font-family: inherit;
}
.stream-note {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.5;
}
.mini-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 0 12px;
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 500;
  color: #334155;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  border-radius: 6px;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}
.mini-btn:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
}
.mini-btn.warn {
  color: #b45309;
  border-color: #fde68a;
}
.mini-btn.warn:hover {
  border-color: #f59e0b;
  background: #fffbeb;
}
.stream-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
}
.stream-status.is-idle {
  color: #64748b;
}
.stream-status.is-live {
  color: #059669;
}
.stream-status.is-finished {
  color: #64748b;
}

/* 五格数据网格 */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin-top: 14px;
}
.stat-cell {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px 8px;
  text-align: center;
}
.stat-num {
  font-size: 17px;
  font-weight: 800;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.stat-label {
  font-size: 11.5px;
  color: #64748b;
  margin-top: 3px;
}

/* 16:9 封面上传框 */
.upload-box {
  width: 220px;
  aspect-ratio: 16 / 9;
  padding: 12px 14px;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  text-align: center;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.35;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.upload-box:hover {
  border-color: #2563eb;
  color: #2563eb;
}
.upload-box .up-icon {
  font-size: 18px;
  line-height: 1;
  margin-bottom: 2px;
}
.upload-box .up-title {
  font-size: 12.5px;
  font-weight: 500;
}
.upload-box .up-sub {
  font-size: 11px;
  opacity: 0.85;
  font-variant-numeric: tabular-nums;
}
.upload-box.has-cover {
  border-style: solid;
}
.upload-preview-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 观看白名单成员 chips */
.member-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.member-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 4px 10px 4px 4px;
  font-size: 12.5px;
  font-weight: 600;
  color: #1e293b;
}
.member-chip .av {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #e2e8f0;
}
.member-chip .av-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
}
.member-chip .rm {
  color: #94a3b8;
  font-size: 11px;
  cursor: pointer;
}
.member-chip .rm:hover {
  color: #dc2626;
}
.chip-add {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px dashed #cbd5e1;
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 12.5px;
  color: #64748b;
  background: #ffffff;
  cursor: pointer;
}
.chip-add:hover {
  border-color: #2563eb;
  color: #2563eb;
}

/* 本场购买记录迷你表格 */
.purchase-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.purchase-table th {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 8px 12px;
  text-align: left;
  font-weight: 600;
  color: #64748b;
  font-size: 12.5px;
  white-space: nowrap;
}
.purchase-table td {
  border-bottom: 1px solid #f1f5f9;
  padding: 9px 12px;
  color: #1e293b;
  white-space: nowrap;
}
.purchase-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  color: #475569;
}
.pay-tag {
  display: inline-flex;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
}
.pay-ok {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}
.pay-refund {
  background: #fff7ed;
  color: #ea580c;
  border: 1px solid #fed7aa;
}

/* ===== 直播详情二级页面 ===== */
.detail-section {
  margin-bottom: 0;
}
.detail-section .stat-grid {
  margin-top: 0;
}
.stat-tip-icon {
  color: #94a3b8;
  cursor: help;
}
.stat-tip-icon:hover {
  color: #2563eb;
}
.mini-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 14px;
  border: none;
  background: #2563eb;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  border-radius: 6px;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background 0.15s ease;
}
.mini-btn-primary:hover {
  background: #1d4ed8;
}
.mini-btn-outline-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 14px;
  border: 1px solid #fecaca;
  background: #ffffff;
  color: #dc2626;
  font-size: 12.5px;
  font-weight: 600;
  border-radius: 6px;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.mini-btn-outline-danger:hover {
  border-color: #fca5a5;
  background: #fef2f2;
}
.section-title-side {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
}

.live-main-container.is-detail-canvas {
  background: #f5f6f8;
  gap: 16px;
}

.detail-topbar {
  border-bottom-color: #e5e7eb;
}

.detail-crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.crumb-back-btn {
  background: none;
  border: none;
  padding: 4px 6px;
  border-radius: 6px;
  color: #6b7280;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
}
.crumb-back-btn:hover {
  background: #f3f4f6;
  color: #111827;
}

.crumb-sep {
  color: #d1d5db;
  font-size: 13px;
}

.detail-crumb-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: #111827;
  max-width: 440px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-state-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #9ca3af;
  flex-shrink: 0;
  margin-left: 4px;
}
.detail-state-dot.is-live { background: #10b981; }
.detail-state-dot.is-upcoming { background: #6b7280; }
.detail-state-dot.is-interrupted { background: #f59e0b; }

.detail-state-txt {
  font-size: 12px;
  color: #6b7280;
  flex-shrink: 0;
}

.dt-btn {
  height: 30px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #374151;
  font-size: 12.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  white-space: nowrap;
}
.dt-btn:hover:not(:disabled) {
  background: #f9fafb;
  color: #111827;
  border-color: #d1d5db;
}
.dt-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.dt-btn-sm {
  height: 26px;
  padding: 0 10px;
  font-size: 12px;
}
.dt-btn-primary {
  background: #111827;
  border-color: #111827;
  color: #ffffff;
}
.dt-btn-primary:hover:not(:disabled) {
  background: #1f2937;
  border-color: #1f2937;
  color: #ffffff;
}
.dt-btn-danger {
  color: #b91c1c;
  border-color: #fecaca;
}
.dt-btn-danger:hover:not(:disabled) {
  background: #fef2f2;
  color: #991b1b;
}

.detail-summary-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
}

.detail-summary-strip {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 14px 18px;
}

.detail-thumb {
  width: 120px;
  aspect-ratio: 16 / 9;
  border-radius: 7px;
  object-fit: cover;
  border: 1px solid #e5e7eb;
  background: #f3f4f6;
  flex-shrink: 0;
}

.detail-strip-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-strip-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-kv-row {
  display: flex;
  align-items: center;
  gap: 28px;
  flex-wrap: wrap;
}

.kv-cell {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

.kv-k {
  font-size: 12px;
  color: #64748b;
  flex-shrink: 0;
}

.kv-v {
  font-size: 13px;
  font-weight: 500;
  color: #0f172a;
  white-space: nowrap;
}

.detail-strip-side {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.dt-btn-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.dt-btn-toggle.is-open {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}

.toggle-chevron {
  color: #64748b;
  transition: transform 0.16s ease;
}

.toggle-chevron.is-rotated {
  transform: rotate(180deg);
}

.detail-full-info {
  border-top: 1px solid #f1f5f9;
  background: #fafbfc;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.full-info-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px 20px;
}

.fi-cell {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.fi-label {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.fi-val-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  min-height: 22px;
}

.fi-strong {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.fi-note {
  font-size: 12px;
  color: #64748b;
}

.fi-val {
  font-size: 13px;
  color: #334155;
  line-height: 1.5;
}

.fi-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  font-size: 12px;
  color: #334155;
}

.fi-guest-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  font-size: 12.5px;
  color: #0f172a;
}

.fi-guest-title {
  color: #64748b;
}

.fi-empty {
  font-size: 12.5px;
  color: #94a3b8;
}

.full-info-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 14px;
  border-top: 1px solid #eef2f6;
}

.fi-summary-head {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.fi-summary-empty {
  font-size: 13px;
  color: #94a3b8;
}

.fi-summary-doc {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 14px 18px;
  max-width: 820px;
  font-size: 13.5px;
  line-height: 1.75;
  color: #334155;
  word-break: break-word;
}

.fi-summary-doc :deep(h1),
.fi-summary-doc :deep(h2),
.fi-summary-doc :deep(h3),
.fi-summary-doc :deep(h4) {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
  margin: 12px 0 6px;
}
.fi-summary-doc :deep(h2:first-child),
.fi-summary-doc :deep(h3:first-child) {
  margin-top: 0;
}
.fi-summary-doc :deep(p) {
  margin: 0 0 8px;
}
.fi-summary-doc :deep(p:last-child) {
  margin-bottom: 0;
}
.fi-summary-doc :deep(strong) {
  color: #0f172a;
  font-weight: 600;
}
.fi-summary-doc :deep(ol),
.fi-summary-doc :deep(ul) {
  margin: 0 0 8px;
  padding-left: 18px;
}
.fi-summary-doc :deep(li) {
  margin-bottom: 4px;
}
.fi-summary-doc :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 8px 0;
  display: block;
}
.fi-summary-doc :deep(blockquote) {
  margin: 10px 0 0;
  padding: 9px 12px;
  border-left: 3px solid #10b981;
  background: #f0fdf4;
  color: #065f46;
  font-size: 13px;
  border-radius: 0 6px 6px 0;
}
.fi-summary-doc :deep(code) {
  background: #f1f5f9;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 12.5px;
}
.fi-summary-doc :deep(a) {
  color: #0284c7;
}

.detail-workbench-tabs {
  display: flex;
  align-items: center;
  gap: 24px;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 2px;
}

.wb-tab-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 2px;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  font-size: 13.5px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  white-space: nowrap;
}
.wb-tab-btn:hover {
  color: #111827;
}
.wb-tab-btn.active {
  color: #111827;
  font-weight: 600;
  border-bottom-color: #111827;
}

.wb-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
}

.dt-panel-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dt-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
}

.dt-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid #f3f4f6;
}
.dt-card-head.is-clickable {
  cursor: pointer;
  user-select: none;
}

.dt-card-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #111827;
}

.dt-head-note {
  font-size: 12px;
  color: #6b7280;
}

.dt-collapse-link {
  font-size: 12px;
  color: #4b5563;
}

.dt-card-body {
  padding: 16px 18px;
}

.dt-action-list {
  display: flex;
  flex-direction: column;
}

.dt-action-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  border-bottom: 1px solid #f3f4f6;
}
.dt-action-row:last-child {
  border-bottom: none;
}

.dt-action-meta {
  min-width: 0;
}

.dt-action-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #111827;
}

.dt-action-sub {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

.dt-action-btns {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.dt-access-rows {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dt-field-row {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.dt-field-label {
  width: 84px;
  flex-shrink: 0;
  padding-top: 5px;
  font-size: 13px;
  color: #6b7280;
}

.member-chip.is-clean {
  background: #f4f5f7;
  border: 1px solid #e5e7eb;
  color: #111827;
}

.av-neutral {
  background: #e5e7eb;
  color: #374151;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
}

.dt-switch-list {
  display: flex;
  flex-direction: column;
}

.dt-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
}
.dt-switch-row:last-child {
  border-bottom: none;
}

.dt-sw-title {
  font-size: 13px;
  font-weight: 500;
  color: #111827;
}
.dt-sw-title.is-warn {
  color: #b91c1c;
}

.dt-sw-sub {
  font-size: 12px;
  color: #6b7280;
  margin-top: 1px;
}

.dt-metric-strip {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
}

.dt-metric-cell {
  padding: 16px 18px;
  border-right: 1px solid #f3f4f6;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dt-metric-cell:last-child {
  border-right: none;
}

.dt-m-label {
  font-size: 12px;
  color: #6b7280;
}

.dt-m-val {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  line-height: 1.2;
}

.dt-m-sub {
  font-size: 11.5px;
  color: #6b7280;
}

.dt-curve-svg {
  width: 100%;
  height: 160px;
  display: block;
}

.dt-curve-axis {
  display: flex;
  justify-content: space-between;
  padding: 6px 4px 0;
  font-size: 11.5px;
  color: #6b7280;
}

.dt-record-head {
  padding: 0 18px;
  margin-bottom: 0;
}

.dt-table-wrap {
  padding: 12px 18px 16px;
}

.creator-avatar-fallback.is-neutral {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.dt-source-tag {
  font-size: 11.5px;
  padding: 1px 7px;
  border-radius: 4px;
  background: #f3f4f6;
  color: #374151;
}
.dt-source-tag.is-muted {
  color: #9ca3af;
}

.dt-sub-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: #111827;
  margin: 16px 0 10px;
}

.dt-inline-note {
  font-size: 12.5px;
  color: #4b5563;
  background: #f9fafb;
  border: 1px solid #f3f4f6;
  border-radius: 7px;
  padding: 9px 12px;
  margin-bottom: 14px;
}

.form-group.is-rich-box {
  gap: 0;
}

.minutes-rich-grid .form-group.is-rich-box {
  height: 640px;
}

.rich-editor.is-minutes-rich {
  flex: 1;
  min-height: 0;
  max-height: none;
}

.replay-simple-grid {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.replay-visual-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.replay-player-box {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  background: #111827;
  cursor: pointer;
}

.replay-player-bg {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.85;
}

.replay-player-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(17, 24, 39, 0.35), transparent 45%, rgba(17, 24, 39, 0.72));
}

.replay-player-chip {
  position: absolute;
  top: 10px;
  left: 10px;
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(17, 24, 39, 0.72);
  color: #f9fafb;
}

.replay-play-circle {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(17, 24, 39, 0.72);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}
.replay-player-box:hover .replay-play-circle {
  transform: translate(-50%, -50%) scale(1.06);
  background: #111827;
}

.replay-player-bar {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 9px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: #e5e7eb;
}

.replay-bar-track {
  flex: 1;
  height: 3px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.25);
  overflow: hidden;
}
.replay-bar-track i {
  display: block;
  width: 28%;
  height: 100%;
  background: #ffffff;
}

.replay-empty-box {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  background: linear-gradient(145deg, #f8fafc 0%, #f1f5f9 100%);
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 18px;
  text-align: center;
  box-sizing: border-box;
}

.replay-empty-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}

.replay-empty-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}

.replay-empty-sub {
  font-size: 12px;
  color: #64748b;
  line-height: 1.5;
  max-width: 260px;
}

.replay-source-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 2px 2px 0;
}

.replay-source-meta {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: #64748b;
}

.replay-source-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #cbd5e1;
  flex-shrink: 0;
}
.replay-source-dot.is-ready { background: #10b981; }
.replay-source-dot.is-live { background: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16); }
.replay-source-dot.is-processing { background: #2563eb; }

.replay-form-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.replay-shelf-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 13px 16px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}
.replay-shelf-row.is-on {
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.replay-shelf-info {
  min-width: 0;
  flex: 1;
}

.replay-shelf-headline {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.replay-shelf-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.replay-shelf-sub {
  font-size: 12px;
  color: #64748b;
  margin-top: 3px;
  line-height: 1.45;
}

.replay-shelf-act {
  flex-shrink: 0;
}

.replay-config-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
}

.replay-field-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.replay-field-label {
  width: 68px;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.replay-field-ctrl {
  flex: 1;
  min-width: 0;
}

.quick-days-seg {
  display: inline-flex;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 8px;
  gap: 2px;
}

.seg-day-btn {
  height: 28px;
  padding: 0 11px;
  border: none;
  border-radius: 6px;
  background: transparent;
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.14s ease;
}
.seg-day-btn:hover {
  color: #0f172a;
}
.seg-day-btn.active {
  background: #ffffff;
  color: #0f172a;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.no-spinner {
  appearance: textfield;
  -moz-appearance: textfield;
}
.no-spinner::-webkit-inner-spin-button,
.no-spinner::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.replay-rule-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 8px;
  background: #f8fafc;
  color: #475569;
  font-size: 12.5px;
  line-height: 1.5;
}
.replay-rule-banner svg {
  flex-shrink: 0;
  color: #64748b;
}

.replay-save-bar {
  display: flex;
  justify-content: flex-start;
  padding-left: 82px;
  margin-top: 2px;
}

.minutes-rich-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  align-items: start;
}

.minutes-preview-col {
  position: sticky;
  top: 20px;
}

.phone-preview-shell.is-minutes-preview {
  height: 640px;
  min-height: 640px;
  max-height: 640px;
}

.phone-rich-minutes {
  font-size: 12px;
  line-height: 1.65;
  color: #334155;

  :deep(h2),
  :deep(h3) {
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
    margin: 10px 0 4px;
  }
  :deep(p) {
    margin: 0 0 6px;
  }
  :deep(ol),
  :deep(ul) {
    padding-left: 18px;
    margin: 4px 0 8px;
  }
  :deep(blockquote) {
    margin: 8px 0;
    padding: 6px 10px;
    border-left: 3px solid #9ca3af;
    background: #f3f4f6;
    color: #374151;
    border-radius: 0 4px 4px 0;
  }
  :deep(img) {
    max-width: 100%;
    border-radius: 6px;
    margin: 6px 0;
  }
  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
  }
  :deep(th),
  :deep(td) {
    border: 1px solid #e2e8f0;
    padding: 4px 6px;
    font-size: 11px;
  }
  :deep(th) {
    background: #f8fafc;
  }
}

.num-tabular {
  font-variant-numeric: tabular-nums;
}

/* 记录 tab（购买记录 / 观看记录） */
.record-tabs {
  display: flex;
  align-items: center;
  gap: 22px;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 14px;
}
.record-tab {
  border: none;
  background: none;
  padding: 9px 2px;
  font-size: 13.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.15s ease, border-color 0.15s ease;
}
.record-tab:hover {
  color: #0f172a;
}
.record-tab.active {
  color: #111827;
  border-bottom-color: #111827;
  font-weight: 600;
}

/* 详情页购买记录分页：贴在表格下方，去掉通栏上边框 */
.purchase-pagination {
  padding: 12px 0 0;
  border-top: none;
}

/* 观看方式标签：直播（蓝）/ 回放（灰） */
/* 主讲人文字头像兜底：无头像图时显示姓氏首字 */
.creator-avatar-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}
.view-source-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

/* 新建/编辑直播二级页面页脚操作 */
.form-page-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding: 4px 0 16px;
}
.form-page-footer .btn-cancel,
.form-page-footer .btn-submit {
  min-width: 88px;
}

/* 观看/预约明细合并板块的小标题 */
.merged-subtitle {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  margin: 4px 0 10px;
}
.merged-subtitle::before {
  content: '';
  width: 3px;
  height: 12px;
  background: #2563eb;
  border-radius: 2px;
}
.view-source-tag.is-live {
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
}
.view-source-tag.is-replay {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}
.link-more {
  color: #2563eb;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-left: auto;
}
.link-more:hover {
  text-decoration: underline;
}
.purchase-more-row {
  margin-top: 10px;
  text-align: right;
}

/* 单购价/划线原价：¥ 前缀输入 */
.price-edit-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.price-input-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.price-prefix {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  line-height: 1;
  color: #94a3b8;
  font-size: 13px;
  pointer-events: none;
}
.price-input {
  width: 120px;
  padding-left: 24px;
}
.price-mid {
  font-size: 13px;
  color: #64748b;
}
.price-hint {
  margin: -6px 0 14px 102px;
}

/* 抽屉 footer 左侧的橙色「下架回放」按钮 */
.btn-warn {
  background: #ffffff;
  border: 1px solid #fed7aa;
  border-radius: 6px;
  padding: 8px 18px;
  font-size: 13px;
  font-weight: 600;
  color: #ea580c;
  cursor: pointer;
  margin-right: auto;
}
.btn-warn:hover {
  background: #fff7ed;
}

/* 表格「分类」列 */
.category-cell-text {
  font-size: 13.5px;
  color: #475569;
}

/* ===== 已取消场次（灰色）与推流禁用（橙色）状态 ===== */
.status-dot.dot-cancelled {
  background: #cbd5e1;
}
.status-text.text-cancelled {
  color: #94a3b8;
}
.status-dot.dot-disabled {
  background: #f97316;
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.22);
}
.stream-status.is-disabled {
  color: #ea580c;
}
.stream-status.is-cancelled {
  color: #94a3b8;
}

/* 直播中：在线数据仅两格 */
.stat-grid.stat-grid-two {
  grid-template-columns: repeat(2, 1fr);
}

/* ===== 分类设置：添加行 + 使用中标记 ===== */
.category-add-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}
.category-add-row .form-input {
  flex: 1;
}
.category-add-btn.is-inline {
  width: auto;
  padding: 8px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  white-space: nowrap;
}
.category-add-btn.is-inline:hover {
  border-color: #2563eb;
}

/* ===== 购买记录弹窗：已退款行灰显 ===== */
.purchase-table tr.row-refunded td {
  color: #94a3b8;
  background: #fafafa;
}
.purchase-table tr.row-refunded td.num-highlight {
  color: #94a3b8;
  font-weight: 400;
}
.purchase-total-text {
  font-size: 13px;
  color: #64748b;
  margin-right: auto;
}

/* ===== 预览回放：16:9 假播放器 ===== */
.replay-player {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  overflow: hidden;
  background: #0b1220;
  display: flex;
  align-items: center;
  justify-content: center;
}
.replay-poster {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.55;
  transition: opacity 0.2s ease;
}
.replay-player.is-playing .replay-poster {
  opacity: 0.85;
}
.replay-play-btn {
  position: relative;
  z-index: 2;
  width: 64px;
  height: 64px;
  border: none;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.55);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: transform 0.15s ease, background 0.15s ease;
}
.replay-play-btn:hover {
  transform: scale(1.06);
  background: rgba(37, 99, 235, 0.75);
}
.replay-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.22);
  z-index: 2;
}
.replay-progress-bar {
  display: block;
  width: 0;
  height: 100%;
  background: #2563eb;
}
.replay-progress-bar.running {
  width: 100%;
  transition: width 24s linear;
}
.replay-playing-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.6);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
}
.replay-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.replay-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.5;
}
.replay-info-row {
  font-size: 13px;
  color: #64748b;
}

/* ===== 查看直播：假直播画面（直播中）/ 预告画面（待开播） ===== */
.live-screen {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  overflow: hidden;
  background: radial-gradient(120% 120% at 20% 0%, #1e293b 0%, #0b1220 55%, #05070d 100%);
}
.live-screen-poster {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.4;
}
.live-screen-top {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 2;
}
.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: #dc2626;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 1px;
}
.live-badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ffffff;
  animation: pulse-dot 1.5s infinite;
}
.live-viewer-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.6);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
}
.live-screen-bottom {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 2;
}
.live-host-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.7);
}
.live-host-info {
  flex: 1;
  min-width: 0;
  color: #ffffff;
}
.live-host-name {
  font-size: 13.5px;
  font-weight: 700;
}
.live-host-topic {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.82);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.live-push-disabled-tag {
  flex-shrink: 0;
  padding: 4px 12px;
  border-radius: 999px;
  background: #ea580c;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}
.live-screen.is-preview .live-screen-poster {
  opacity: 0.28;
}
.live-preview-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  padding: 0 32px;
  color: #ffffff;
}
.live-preview-tag {
  padding: 3px 14px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.85);
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 2px;
}
.live-preview-title {
  font-size: 17px;
  font-weight: 700;
  line-height: 1.5;
}
.live-preview-time {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
}
.live-preview-note {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

/* ===== 白名单成员选择弹窗 ===== */
.member-search-box {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 12px;
}
.member-picker-list {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  max-height: 320px;
  overflow-y: auto;
}
.member-picker-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: background 0.12s ease;
}
.member-picker-row:last-child {
  border-bottom: none;
}
.member-picker-row:hover {
  background: #f8fafc;
}
.member-picker-row.checked {
  background: #eff6ff;
}
.picker-check {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border: 1.5px solid #cbd5e1;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  background: #ffffff;
}
.picker-check.is-single {
  border-radius: 50%;
}
.member-picker-row.checked .picker-check {
  background: #2563eb;
  border-color: #2563eb;
}
.member-picker-avatar {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #e2e8f0;
}
.member-picker-avatar.av-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}
.member-picker-name {
  flex-shrink: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}
.member-picker-role {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
}

/* ===== 弹窗尺寸扩展 ===== */
.modal-dialog-box.modal-lg {
  max-width: 640px;
}
.modal-dialog-box.modal-xxl {
  max-width: 960px;
}

/* ===== 直播设置弹窗 ===== */
.stream-key-wide {
  width: 110px;
}
.quality-tiers {
  display: flex;
  gap: 10px;
}
.quality-tier {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.quality-tier:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}
.quality-tier.active {
  border-color: #2563eb;
  background: #eff6ff;
}
.quality-tier .tier-name {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}
.quality-tier.active .tier-name {
  color: #2563eb;
}
.quality-tier .tier-spec {
  font-size: 12px;
  color: #64748b;
}
.audio-hint {
  margin-top: 10px;
}

/* ===== 操作列「开播」入口 ===== */
.op-link-btn.studio-entry-btn {
  color: #16a34a;
}
.op-link-btn.studio-entry-btn:hover {
  text-decoration: underline;
}

/* ===== 开播台 ===== */
.studio-layout {
  display: flex;
  gap: 16px;
  align-items: stretch;
}
.studio-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.studio-screen {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  overflow: hidden;
  background: radial-gradient(120% 120% at 20% 0%, #1e293b 0%, #0b1220 55%, #05070d 100%);
}
.studio-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.studio-screen-fallback {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: rgba(255, 255, 255, 0.55);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1px;
}
.studio-screen-top {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 2;
}
.studio-ready-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(100, 116, 139, 0.85);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 700;
}
.studio-ended-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(71, 85, 105, 0.85);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 700;
}
.studio-elapsed {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.6);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.studio-push-tag {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  padding: 4px 12px;
  border-radius: 999px;
  background: #ea580c;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}
.studio-toggle-btn {
  margin-top: 10px;
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #ffffff;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.studio-toggle-btn:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}
.studio-side {
  width: 232px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}
.studio-side-title {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
}
.studio-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.studio-field-label {
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
}
.studio-select-wrap {
  width: 100%;
}
.studio-select {
  width: 100%;
  padding: 7px 26px 7px 10px;
  font-size: 12.5px;
}
.quality-tiers-compact {
  gap: 6px;
}
.quality-tiers-compact .quality-tier {
  padding: 8px 4px;
}
.quality-tiers-compact .tier-name {
  font-size: 12.5px;
}
.quality-tiers-compact .tier-spec {
  font-size: 10.5px;
  white-space: nowrap;
}
.vol-meter {
  display: flex;
  align-items: flex-end;
  gap: 5px;
  height: 24px;
  padding: 0 2px;
}
.vol-cell {
  width: 15px;
  height: 6px;
  border-radius: 2px;
  background: #cbd5e1;
}
.vol-meter.active .vol-cell {
  background: #10b981;
  animation: vol-jump 0.9s ease-in-out infinite;
}
@keyframes vol-jump {
  0%, 100% { height: 6px; }
  50% { height: 24px; }
}
.studio-primary-btn {
  margin-top: auto;
  width: 100%;
  padding: 11px 0;
  border: none;
  border-radius: 8px;
  font-size: 14.5px;
  font-weight: 700;
  color: #ffffff;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}
.studio-primary-btn:active {
  transform: translateY(1px);
}
.studio-primary-btn.is-start {
  background: #16a34a;
}
.studio-primary-btn.is-start:hover {
  background: #15803d;
}
.studio-primary-btn.is-stop {
  background: #dc2626;
}
.studio-primary-btn.is-stop:hover {
  background: #b91c1c;
}

/* 回调事件时间线 */
.callback-timeline {
  margin-top: 16px;
  padding: 12px 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.timeline-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #64748b;
  letter-spacing: 0.5px;
}
.timeline-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 12.5px;
  color: #64748b;
}
.timeline-time {
  flex-shrink: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #94a3b8;
}
.timeline-tag {
  flex-shrink: 0;
  font-weight: 600;
  color: #2563eb;
}
.timeline-text {
  color: #64748b;
}
.timeline-empty {
  font-size: 12.5px;
  color: #94a3b8;
}

@media (max-width: 860px) {
  .studio-layout {
    flex-direction: column;
  }
  .studio-side {
    width: 100%;
  }
}

/* ==================== 升级模块：汇总看板 / 竖屏角标 / 中控台 / 回放设置 ==================== */
.btn-sync-wemeet.is-ghost.is-active-pill {
  background: #eff6ff;
  border-color: #2563eb;
  color: #2563eb;
  font-weight: 600;
}

.global-board-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0;
}

.board-title-group {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.board-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.board-sub {
  font-size: 12.5px;
  color: #64748b;
}

.mode-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;

  &.is-landscape {
    background: #f1f5f9;
    color: #475569;
  }

  &.is-portrait {
    background: #ecfdf5;
    color: #059669;
    border: 1px solid #a7f3d0;
  }
}

.dot-interrupted {
  background: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.25);
}

.text-interrupted {
  color: #d97706;
  font-weight: 600;
}

.shelf-state-tag.shelf-processing {
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
}

.detail-course-cover.is-portrait {
  width: 68px;
  height: 102px;
  object-fit: cover;
}

.mini-btn-danger {
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid #dc2626;
  background: #dc2626;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.mini-btn.danger {
  border-color: #fecaca;
  color: #dc2626;
}

.detail-workbench-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-workbench-body .detail-section {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 18px 20px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.02);
}

/* 现场控场 */
.ops-workbench-grid {
  display: grid;
  grid-template-columns: 356px 1fr;
  gap: 16px;
  align-items: stretch;
}

.ops-left-card,
.ops-comment-card {
  display: flex;
  flex-direction: column;
}

.ops-card-divider {
  height: 1px;
  background: #f1f5f9;
  margin: 18px 0 16px;
}

.ops-monitor-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  background: #0f172a;
  margin-bottom: 12px;

  &.is-portrait {
    width: 168px;
    aspect-ratio: 9 / 15;
    margin: 0 auto 12px;
  }
}

.ops-monitor-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.82;
}

.ops-monitor-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.48) 0%, transparent 45%, rgba(15, 23, 42, 0.72) 100%);
}

.ops-monitor-top {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
}

.ops-state-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 99px;
  font-size: 11.5px;
  font-weight: 600;
  color: #ffffff;
  background: rgba(15, 23, 42, 0.76);

  &.is-live {
    background: rgba(16, 185, 129, 0.9);
  }
  &.is-interrupted {
    background: rgba(217, 119, 6, 0.92);
  }
}

.ops-monitor-bottom {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.92);
}

.ops-btn-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  &.is-end {
    justify-content: flex-end;
  }
}

.segmented-filter {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 7px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
}

.seg-filter-btn {
  padding: 3px 10px;
  border-radius: 5px;
  border: none;
  background: transparent;
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;

  &.active {
    background: #ffffff;
    color: #0f172a;
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
  }
}

.ops-comments-list {
  flex: 1;
  min-height: 240px;
  max-height: 368px;
  overflow-y: auto;
  border: 1px solid #f1f5f9;
  border-radius: 8px;
  background: #ffffff;
  margin-bottom: 12px;
}

.ops-comment-item {
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: background 0.15s ease;

  &:last-child {
    border-bottom: none;
  }

  &.is-featured {
    box-shadow: inset 3px 0 0 #f59e0b;
    background: #fffdf7;
  }
  &.is-host {
    box-shadow: inset 3px 0 0 #10b981;
    background: #fafdfb;
  }
  &.is-deleted {
    opacity: 0.48;
    background: #f8fafc;
  }
}

.ops-cmt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ops-cmt-user {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  color: #0f172a;
  flex-wrap: wrap;
}

.cmt-role-tag {
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;

  &.is-host {
    background: #ecfdf5;
    color: #059669;
  }
  &.is-assistant {
    background: #eff6ff;
    color: #2563eb;
  }
}

.cmt-time {
  color: #94a3b8;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.cmt-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;

  &.is-gold {
    background: #fef3c7;
    color: #b45309;
  }
  &.is-red {
    background: #fee2e2;
    color: #dc2626;
  }
  &.is-gray {
    background: #f1f5f9;
    color: #64748b;
  }
}

.ops-cmt-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.cmt-action-link {
  padding: 0;
  border: none;
  background: transparent;
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    color: #2563eb;
  }
  &.is-danger:hover {
    color: #dc2626;
  }
}

.ops-cmt-body {
  font-size: 13.5px;
  color: #334155;
  line-height: 1.55;
}

.ops-reply-bar {
  display: flex;
  gap: 8px;
  align-items: center;
}

.ops-role-select {
  width: 104px;
  flex-shrink: 0;
  height: 36px;
  padding: 0 24px 0 10px;
}

.ops-send-btn {
  height: 36px;
  padding: 0 16px;
}

.ops-muted-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.muted-footer-label {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}

.muted-chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.muted-user-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  font-size: 12px;
  color: #334155;
}

.unmute-btn {
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
  padding: 0;
  cursor: pointer;
}

/* 播后数据汇总统计 */
.analytics-panel-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.funnel-six-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 10px;
}

.funnel-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px 14px;

  &.is-revenue {
    background: #ecfdf5;
    border-color: #a7f3d0;
  }
}

.funnel-kicker {
  font-size: 12px;
  color: #64748b;
}

.funnel-val {
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
  margin: 4px 0 2px;
}

.funnel-sub {
  font-size: 11.5px;
  color: #2563eb;
  font-weight: 600;

  &.is-green {
    color: #059669;
  }
}

.analytics-charts-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.online-curve-svg {
  width: 100%;
  height: auto;
  display: block;
}

.record-tabs-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 12px;
}

.reserve-actions-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

/* 回放补救与 Markdown 预览 */
.replay-alert-banner {
  padding: 11px 14px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;

  &.is-danger {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #991b1b;
  }
  &.is-warn {
    background: #fffbeb;
    border: 1px solid #fde68a;
    color: #92400e;
  }
}

.replay-two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chapter-edit-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.free-window-callout {
  padding: 10px 12px;
  border-radius: 8px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
  font-size: 12.5px;
  line-height: 1.6;
  margin-bottom: 12px;

  &.is-pending {
    background: #f8fafc;
    border-color: #e2e8f0;
    color: #64748b;
  }
}

.md-dual-pane {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.md-source-area {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  line-height: 1.65;
}

.md-preview-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px 16px;
  background: #f8fafc;
  font-size: 13.5px;
  line-height: 1.7;
  color: #1e293b;
  overflow-x: auto;

  :deep(h3) {
    font-size: 14.5px;
    font-weight: 700;
    color: #0f172a;
    margin: 12px 0 6px;
  }
  :deep(h3:first-child) {
    margin-top: 0;
  }
  :deep(ol) {
    padding-left: 20px;
    margin: 6px 0 10px;
  }
  :deep(li) {
    margin-bottom: 4px;
  }
  :deep(blockquote) {
    margin: 10px 0 0;
    padding: 8px 12px;
    border-left: 3px solid #9ca3af;
    background: #f3f4f6;
    color: #374151;
    font-size: 12.5px;
    border-radius: 0 6px 6px 0;
  }
  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0;
    background: #ffffff;
  }
  :deep(th),
  :deep(td) {
    border: 1px solid #e2e8f0;
    padding: 6px 8px;
    font-size: 12px;
    text-align: left;
  }
  :deep(th) {
    background: #f1f5f9;
    font-weight: 600;
  }
}

/* 新建抽屉：横竖屏方向选择 */
.orientation-choice-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.orientation-card {
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 12px;
  background: #ffffff;
  text-align: left;
  cursor: pointer;

  &.active {
    border-color: #2563eb;
    background: #eff6ff;
  }
}

.ori-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.ori-sub {
  font-size: 11.5px;
  color: #64748b;
  margin-top: 3px;
}

/* ==================== 精简列表、详情开播卡、分享与双模式独立全屏工作台 ==================== */
.btn-icon-subtle {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-icon-subtle:hover {
  color: #0f172a;
  border-color: #cbd5e1;
  background: #f8fafc;
}

.meeting-records-table.is-clean-table {
  min-width: 960px;
}

.col-live-info {
  width: 300px;
  min-width: 300px;
  max-width: 300px;
}

.live-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 268px;
  max-width: 268px;
  min-width: 0;
  cursor: pointer;
}

.live-row-thumb {
  width: 72px;
  height: 41px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
  background: #0f172a;
  border: 1px solid #e2e8f0;
}

.live-row-meta {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.live-title-tooltip {
  position: fixed;
  transform: translateY(-100%);
  max-width: 360px;
  padding: 7px 11px;
  border-radius: 7px;
  background: #0f172a;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
  white-space: normal;
  word-break: break-word;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.22);
  pointer-events: none;
  z-index: 9999;
}

.category-cell-text {
  display: inline-block;
  font-size: 13px;
  color: #475569;
  white-space: nowrap;
}

.op-link-btn.is-primary-green {
  color: #059669;
  font-weight: 600;
}

.mini-btn-emerald {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: #059669;
  color: #ffffff;
  border: 1px solid #059669;
  border-radius: 6px;
  padding: 6px 13px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.mini-btn-emerald:hover { background: #047857; }
.mini-btn-emerald:disabled { opacity: 0.45; cursor: not-allowed; }

.launch-entry-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.launch-entry-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.launch-entry-card.is-host-card {
  border-color: #a7f3d0;
  background: linear-gradient(180deg, #f0fdf4 0%, #ffffff 55%);
}

.launch-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.launch-card-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
}

.launch-card-badge.is-green {
  background: #d1fae5;
  color: #065f46;
}

.launch-card-spec {
  font-size: 11.5px;
  color: #94a3b8;
}

.launch-card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.launch-card-desc {
  margin: 0;
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.6;
  flex: 1;
}

.launch-card-foot {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.obs-collapse-head {
  cursor: pointer;
  user-select: none;
  margin-bottom: 0 !important;
}

.obs-collapse-toggle {
  font-size: 12.5px;
  font-weight: 500;
  color: #2563eb;
}

.access-rules-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.access-rule-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px 14px;
}

.access-rule-label {
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
}

.access-rule-val {
  font-size: 12.5px;
  color: #475569;
  line-height: 1.5;
}

.access-switches-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.switch-check-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  color: #1e293b;
  cursor: pointer;
}

.switch-check-item.is-warn {
  color: #dc2626;
  font-weight: 600;
}

.guest-edit-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

/* 新建成功引导弹窗 */
.success-guide-hero {
  text-align: center;
  padding: 8px 0 18px;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 16px;
}

.success-check-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
  font-size: 18px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.success-guide-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.success-guide-meta {
  font-size: 12.5px;
  color: #64748b;
  margin-top: 5px;
}

.success-guide-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.guide-action-card {
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.15s ease;
}

.guide-action-card:hover {
  border-color: #2563eb;
  background: #f8fafc;
}

.guide-action-card.is-primary {
  border-color: #10b981;
  background: #ecfdf5;
}

.guide-card-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.guide-card-sub {
  font-size: 12px;
  color: #64748b;
  margin-top: 3px;
}

/* 分享推广弹窗 */
.share-poster-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  background: #ffffff;
}

.share-poster-cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  display: block;
}

.share-poster-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
}

.share-poster-info {
  min-width: 0;
  flex: 1;
}

.share-poster-tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: #059669;
  background: #ecfdf5;
  padding: 2px 7px;
  border-radius: 4px;
  margin-bottom: 6px;
}

.share-poster-title {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.45;
}

.share-poster-meta,
.share-poster-time {
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
}

.share-qr-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.share-qr-cap {
  font-size: 10.5px;
  color: #64748b;
}

.share-link-block {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.share-link-val {
  flex: 1;
  min-width: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 新建/编辑直播：双栏与右侧实时预览卡片 */
.create-form-workbench {
  display: grid;
  grid-template-columns: minmax(0, 680px) 320px;
  gap: 36px;
  align-items: start;
}

.create-form-col {
  min-width: 0;
  max-width: 680px;
}

.create-form-col .form-ctrl {
  max-width: 460px;
}

.create-form-col .form-group {
  max-width: 560px;
  gap: 0;
}

.create-form-col .form-page-footer {
  justify-content: flex-start;
  padding: 8px 0 20px;
}

.input-with-counter {
  position: relative;
  display: flex;
  align-items: center;
  max-width: 460px;
}

.input-with-counter .form-input {
  padding-right: 54px;
}

.char-counter {
  position: absolute;
  right: 10px;
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.quick-time-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

:deep(.live-datetime-picker.el-date-editor) {
  width: 100%;
  height: 38px;
}

:deep(.live-datetime-picker .el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 0 0 1px #e2e8f0 inset;
  padding: 0 12px;
}

:deep(.live-datetime-picker .el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #cbd5e1 inset;
}

:deep(.live-datetime-picker .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #2563eb inset;
}

.locked-switches-row {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding-top: 8px;
  font-size: 13px;
}

.locked-check-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #475569;
  cursor: not-allowed;
  user-select: none;
}

.locked-check-label input:disabled {
  cursor: not-allowed;
  opacity: 0.75;
}

.qtime-chip {
  height: 24px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 11.5px;
  cursor: pointer;
}
.qtime-chip:hover {
  border-color: #10b981;
  color: #059669;
  background: #ecfdf5;
}

.qtime-chip.active {
  border-color: #111827;
  color: #111827;
  background: #f3f4f6;
  font-weight: 600;
}

.dt-field-col {
  flex: 1;
  min-width: 0;
}

.scope-seg-group {
  display: inline-flex;
  background: #f3f4f6;
  border-radius: 7px;
  padding: 3px;
  gap: 2px;
}

.scope-seg-btn {
  height: 28px;
  padding: 0 12px;
  border-radius: 5px;
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}
.scope-seg-btn.active {
  background: #ffffff;
  color: #111827;
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(17, 24, 39, 0.08);
}

.level-check-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.level-pill-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #4b5563;
  font-size: 12px;
  cursor: pointer;
}
.level-pill-check.checked {
  border-color: #111827;
  background: #f9fafb;
  color: #111827;
  font-weight: 600;
}

.inline-switch-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #1e293b;
  cursor: pointer;
}

.free-days-row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.is-day-input {
  width: 78px !important;
  padding-left: 10px !important;
  padding-right: 28px !important;
  appearance: textfield;
  -moz-appearance: textfield;
}
.is-day-input::-webkit-inner-spin-button,
.is-day-input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.day-suffix {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  line-height: 1;
  font-size: 12.5px;
  color: #64748b;
  pointer-events: none;
}

.quick-days-chips {
  display: inline-flex;
  gap: 6px;
  flex-wrap: wrap;
}

.phone-replay-meta {
  margin-top: 8px;
  font-size: 11px;
  color: #475569;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 5px 8px;
}

.create-preview-col {
  position: sticky;
  top: 20px;
  display: flex;
  justify-content: flex-start;
}

.phone-preview-shell {
  width: 320px;
  min-height: 680px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 4px 18px rgba(15, 23, 42, 0.05);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.phone-nav-bar {
  height: 38px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.phone-nav-title {
  font-weight: 600;
  color: #0f172a;
}

.phone-player-16x9 {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #0f172a;
  overflow: hidden;
}

.phone-player-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.phone-player-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.25), transparent 45%, rgba(15, 23, 42, 0.78));
}

.phone-player-spec {
  position: absolute;
  top: 8px;
  left: 10px;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
}

.phone-player-bottom {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.phone-player-time {
  font-size: 10.5px;
  color: #f8fafc;
  font-variant-numeric: tabular-nums;
}

.phone-tabs {
  display: flex;
  gap: 18px;
  padding: 0 14px;
  border-bottom: 1px solid #f1f5f9;
}

.phone-tab {
  height: 36px;
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  padding: 0 2px;
}
.phone-tab.active {
  color: #0f172a;
  border-bottom-color: #10b981;
}

.phone-body {
  flex: 1;
  padding: 12px 14px;
  overflow-y: auto;
}

.phone-live-title {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.45;
  margin-bottom: 10px;
}

.phone-intro-divider {
  height: 1px;
  background: #f1f5f9;
  margin: 10px 0;
}

.phone-intro-text p {
  margin: 0 0 6px;
  font-size: 12px;
  line-height: 1.55;
  color: #475569;
}

.phone-chat-off {
  padding: 40px 0;
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
}

/* ===== C 端直播详情预览（对齐星球移动端待开播态） ===== */
.phone-preview-shell.is-live-preview {
  height: 680px;
  min-height: 680px;
  max-height: 680px;
  background: #ffffff;
}

.pv-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #07152b;
  overflow: hidden;
  flex-shrink: 0;
}

.pv-stage-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.72;
  display: block;
}

.pv-stage-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(7, 21, 43, 0.56) 0%, rgba(7, 21, 43, 0.78) 100%);
}

.pv-stage-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 8;
  height: 46px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.pv-stage-gap {
  flex: 1;
}

.pv-circle-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(7, 21, 43, 0.46);
  backdrop-filter: blur(8px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pv-countdown {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding-top: 18px;
}

.pv-cd-kicker {
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.76);
  letter-spacing: 0.6px;
}

.pv-cd-row {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pv-cd-box {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
  padding: 4px 7px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.14);
  border: 0.5px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(8px);
}

.pv-cd-box b {
  font-size: 16px;
  font-weight: 800;
  color: #ffffff;
}

.pv-cd-box i {
  font-size: 9.5px;
  font-style: normal;
  color: rgba(255, 255, 255, 0.75);
}

.pv-cd-sep {
  font-size: 13px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.55);
}

.pv-cd-sub {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.84);
}

.pv-scroll-area {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background: #ffffff;
  scrollbar-width: none;
  -ms-overflow-style: none;
  display: flex;
  flex-direction: column;
}

.pv-scroll-area::-webkit-scrollbar {
  display: none;
}

.pv-meta {
  flex-shrink: 0;
  padding: 12px 16px 14px 16px;
  background: #ffffff;
}

.pv-meta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.pv-host {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  flex: 1;
}

.pv-host-av {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;
  flex-shrink: 0;
}

.pv-host-av.is-fb {
  background: #059669;
}

.pv-host-texts {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.pv-host-name {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.pv-host-title {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pv-cat-chip {
  padding: 4px 9px;
  border-radius: 99px;
  background: #f4f6f5;
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  flex-shrink: 0;
}

.pv-headline {
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.38;
  letter-spacing: -0.2px;
}

.pv-section-gap {
  height: 8px;
  background: #f5f6f8;
  flex-shrink: 0;
}

.pv-intro-panel {
  flex: 1;
  padding: 16px 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: #ffffff;
}

.pv-intro-title {
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
}

.pv-intro-empty {
  padding: 28px 0;
  text-align: center;
  font-size: 12.5px;
  color: #94a3b8;
}

.pv-intro-doc {
  font-size: 13px;
  color: #1e293b;
  line-height: 1.75;
  word-break: break-word;
}

.pv-intro-doc :deep(p) {
  margin: 0 0 10px;
  color: #334155;
}

.pv-intro-doc :deep(p:last-child) {
  margin-bottom: 0;
}

.pv-intro-doc :deep(ol),
.pv-intro-doc :deep(ul) {
  margin: 0 0 12px;
  padding-left: 18px;
}

.pv-intro-doc :deep(li) {
  margin-bottom: 8px;
  color: #334155;
}

.pv-intro-doc :deep(strong) {
  color: #0f172a;
  font-weight: 600;
}

.pv-intro-doc :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 8px 0;
  display: block;
}

.pv-intro-doc :deep(h1),
.pv-intro-doc :deep(h2),
.pv-intro-doc :deep(h3),
.pv-intro-doc :deep(h4) {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  margin: 14px 0 8px;
}

.pv-intro-doc :deep(h2:first-child),
.pv-intro-doc :deep(h3:first-child) {
  margin-top: 2px;
}

.pv-intro-doc :deep(blockquote) {
  margin: 12px 0;
  padding: 9px 12px;
  border-left: 3px solid #10b981;
  background: #f0fdf4;
  color: #065f46;
  font-size: 12.5px;
  line-height: 1.65;
  border-radius: 0 6px 6px 0;
}

.pv-intro-doc :deep(code) {
  background: #f1f5f9;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 12px;
}

.pv-intro-doc :deep(a) {
  color: rgb(2, 132, 199);
}

.pv-bottom-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 14px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(18px);
  border-top: 0.5px solid rgba(15, 23, 42, 0.08);
}

.pv-bar-share {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 44px;
  flex-shrink: 0;
}

.pv-bar-share span {
  font-size: 10.5px;
  font-weight: 500;
  color: #64748b;
}

.pv-bar-cta {
  flex: 1;
  height: 42px;
  border-radius: 99px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 4px 14px -3px rgba(16, 185, 129, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
}

.pv-bar-cta.is-off {
  background: #f1f5f9;
  box-shadow: none;
  color: #64748b;
}

.comment-count-link {
  border: none;
  background: #eff6ff;
  color: #2563eb;
  font-size: 12.5px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.14s ease, color 0.14s ease;
}
.comment-count-link:hover {
  background: #dbeafe;
  color: #1d4ed8;
}

.cmt-drawer-user-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  margin-bottom: 14px;
}

.cmt-drawer-user-meta {
  min-width: 0;
  flex: 1;
}

.cmt-drawer-user-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.cmt-drawer-role-tag {
  font-size: 11px;
  font-weight: 500;
  color: #475569;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 1px 7px;
  border-radius: 999px;
}

.cmt-drawer-user-sub {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.cmt-drawer-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cmt-drawer-item {
  padding: 12px 14px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.cmt-drawer-item.is-deleted {
  background: #fafafa;
  opacity: 0.72;
}

.cmt-drawer-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.cmt-drawer-time {
  font-size: 12px;
  color: #64748b;
}

.cmt-drawer-flag {
  font-size: 11px;
  font-weight: 500;
  padding: 1px 7px;
  border-radius: 4px;
}
.cmt-drawer-flag.is-del {
  background: #f1f5f9;
  color: #64748b;
}
.cmt-drawer-flag.is-warn {
  background: #fef2f2;
  color: #b91c1c;
}

.cmt-drawer-content {
  font-size: 13.5px;
  color: #0f172a;
  line-height: 1.6;
  word-break: break-word;
}

@media (max-width: 1200px) {
  .dt-metric-strip {
    grid-template-columns: repeat(3, 1fr);
  }
  .full-info-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .ops-workbench-grid,
  .analytics-charts-row,
  .replay-simple-grid,
  .minutes-rich-grid,
  .replay-two-col,
  .md-dual-pane,
  .create-form-workbench {
    grid-template-columns: 1fr;
  }
  .create-preview-col {
    display: none;
  }
}
</style>
