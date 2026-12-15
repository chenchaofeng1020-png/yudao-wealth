<template>
  <div class="course-manage-layout animate-fade-in">
    <!-- ==================== 列表视图（二级页面：课程详情显示时隐藏） ==================== -->
    <template v-if="!detailView">
    <!-- Top Header Bar: Clean title on left, action buttons on right -->
    <header class="cms-header-bar">
      <h1 class="header-title">课程管理</h1>

      <div class="header-actions">
        <button class="btn-sync-wemeet is-ghost" @click="openCategoryModal" title="维护课程分类，保存后 C 端同步生效">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line>
          </svg>
          <span>分类设置</span>
        </button>

        <button class="btn-sync-wemeet" @click="openCreateDrawer" title="创建新课程，保存后以草稿状态创建，上架后 C 端可见">
          <span>＋ 新建课程</span>
        </button>
      </div>
    </header>

    <!-- Main Content Container: Pure White Background -->
    <main class="course-main-container">

      <!-- Controls & Filters Toolbar -->
      <div class="filters-toolbar-row">
        <div class="filter-dropdown-group">
          <!-- Filter 1: 讲师（从课程数据自动带出） -->
          <div class="select-wrapper">
            <select v-model="filterInstructor" class="filter-select">
              <option value="">全部讲师</option>
              <option v-for="name in instructorOptions" :key="name" :value="name">{{ name }}</option>
            </select>
            <span class="select-arrow">▾</span>
          </div>

          <!-- Filter 2: 课程状态 -->
          <div class="select-wrapper">
            <select v-model="filterStatus" class="filter-select">
              <option value="">选择课程状态</option>
              <option value="draft">草稿</option>
              <option value="published">已上架</option>
              <option value="archived">已下架</option>
            </select>
            <span class="select-arrow">▾</span>
          </div>

          <!-- Filter 3: 课程分类 -->
          <div class="select-wrapper">
            <select v-model="filterCategory" class="filter-select">
              <option value="">选择分类</option>
              <option v-for="cat in appState.courseCategories" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
            <span class="select-arrow">▾</span>
          </div>

          <!-- Search Input -->
          <div class="search-input-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索课程名称 / 讲师..."
              class="search-text-input"
            />
            <span v-if="searchKeyword" class="clear-search-btn" @click="searchKeyword = ''">✕</span>
          </div>
        </div>

        <button class="btn-more-filters" @click="resetFilters">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
          </svg>
          <span>重置筛选</span>
        </button>
      </div>

      <!-- Course Records Table -->
      <div class="table-card-wrapper">
        <table class="course-records-table">
          <thead>
            <tr>
              <th style="min-width: 300px;">课程名称</th>
              <th style="min-width: 90px;">分类</th>
              <th style="min-width: 110px;">讲师</th>
              <th style="min-width: 66px;">节数</th>
              <th style="min-width: 96px;">总时长</th>
              <th style="min-width: 80px;">单购价</th>
              <th style="min-width: 92px;">精选推荐</th>
              <th style="min-width: 80px;">已购人数</th>
              <th style="min-width: 92px;">课程状态</th>
              <th style="min-width: 150px;">首次上架时间</th>
              <th class="col-actions">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="course in paginatedCourses" :key="course.id" class="table-data-row">
              <!-- 课程名称 -->
              <td>
                <div class="course-topic-cell">
                  <img v-if="course.cover" :src="course.cover" :alt="course.title" class="course-cover-thumb" />
                  <div class="course-title-wrap">
                    <span class="topic-title-text" :title="course.title">{{ course.title }}</span>
                  </div>
                </div>
              </td>

              <!-- 分类 -->
              <td>
                <span v-if="course.category" class="category-cell-text">{{ course.category }}</span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 讲师 -->
              <td>
                <div class="creator-cell">
                  <img v-if="course.instructorAvatar" :src="course.instructorAvatar" :alt="course.instructor" class="creator-avatar" />
                  <span class="creator-name">{{ course.instructor }}</span>
                </div>
              </td>

              <!-- 节数 -->
              <td>
                <span class="num-cell-text num-highlight">{{ course.lessons.length }}</span>
              </td>

              <!-- 总时长 -->
              <td>
                <span class="time-cell-text">{{ course.totalDuration || '—' }}</span>
              </td>

              <!-- 单购价 -->
              <td>
                <span v-if="course.status !== 'draft' && course.price" class="price-cell-text num-highlight">¥{{ course.price }}</span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 精选推荐 -->
              <td>
                <span v-if="course.isFeatured" class="featured-state-tag">精选推荐</span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 已购人数 -->
              <td>
                <span v-if="course.status !== 'draft'" class="num-cell-text num-highlight">{{ course.studentsCount || 0 }}</span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 课程状态 -->
              <td>
                <div class="status-indicator-cell">
                  <span :class="['status-dot', 'dot-' + course.status]"></span>
                  <span :class="['status-text', 'text-' + course.status]">
                    {{ getStatusLabel(course.status) }}
                  </span>
                </div>
              </td>

              <!-- 首次上架时间 -->
              <td>
                <span v-if="course.shelfTime" class="time-cell-text">{{ course.shelfTime }}</span>
                <span v-else class="cell-empty-text">—</span>
              </td>

              <!-- 操作：设置 + 更多（更多内按课程状态收纳） -->
              <td class="col-actions" :class="{ 'menu-open': openMoreMenuId === course.id }">
                <div class="action-links-row">
                  <button class="op-link-btn replay-btn" @click="openDetailDrawer(course)" title="查看统计数据、管理课程目录与视频上传">
                    详情
                  </button>
                  <button class="op-link-btn replay-btn" @click="openEditDrawer(course)" title="编辑课程信息、定价，与新建课程表单一致">
                    编辑
                  </button>
                  <div class="more-wrap">
                    <button class="op-link-btn more-btn" @click.stop="toggleMoreMenu(course.id)">
                      更多
                    </button>
                    <div v-if="openMoreMenuId === course.id" class="more-menu">
                      <!-- 草稿 -->
                      <template v-if="course.status === 'draft'">
                        <button class="more-menu-item" @click="menuAction('shelfCourse', course)">上架课程</button>
                        <button class="more-menu-item" @click="menuAction('previewCourse', course)">预览课程</button>
                        <button class="more-menu-item is-danger" @click="menuAction('deleteCourse', course)">删除课程</button>
                      </template>
                      <!-- 已上架 -->
                      <template v-else-if="course.status === 'published'">
                        <button class="more-menu-item" @click="menuAction('previewCourse', course)">预览课程</button>
                        <button class="more-menu-item" @click="menuAction('toggleFeatured', course)">
                          {{ course.isFeatured ? '取消精选推荐' : '设为精选推荐' }}
                        </button>
                        <button class="more-menu-item" @click="menuAction('purchaseRecords', course)">查看购买记录</button>
                        <button class="more-menu-item" @click="menuAction('unshelfCourse', course)">下架课程</button>
                      </template>
                      <!-- 已下架 -->
                      <template v-else>
                        <button class="more-menu-item" @click="menuAction('reshelfCourse', course)">重新上架</button>
                        <button class="more-menu-item" @click="menuAction('previewCourse', course)">预览课程</button>
                        <button class="more-menu-item" @click="menuAction('purchaseRecords', course)">查看购买记录</button>
                        <button class="more-menu-item is-danger" @click="menuAction('deleteCourse', course)">删除课程</button>
                      </template>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Empty Filter Results -->
        <div v-if="filteredCourses.length === 0" class="empty-table-state">
          <p class="empty-msg">暂无匹配的课程</p>
          <button class="btn-clear-filters" @click="resetFilters">清空过滤条件</button>
        </div>

        <!-- Table Pagination Bar -->
        <div class="table-pagination-bar" v-if="filteredCourses.length > 0">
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

    <!-- ==================== 课程详情（二级页面：数据统计 + 课程目录管理/视频上传） ==================== -->
    <template v-if="detailView && activeDetailCourse">
    <header class="cms-header-bar">
      <div class="header-actions">
        <button class="btn-sync-wemeet is-ghost" @click="backToList" title="返回课程列表">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>返回列表</span>
        </button>
      </div>
    </header>

    <main class="course-main-container">
      <!-- 课程概要卡：封面 + 标题 + 状态 + 关键信息 -->
      <div class="detail-course-card">
        <img :src="activeDetailCourse.cover" :alt="activeDetailCourse.title" class="detail-course-cover" />
        <div class="detail-course-info">
          <div class="detail-course-title-row">
            <span class="detail-course-title">{{ activeDetailCourse.title }}</span>
            <span :class="['status-dot', 'dot-' + activeDetailCourse.status]"></span>
            <span :class="['status-text', 'text-' + activeDetailCourse.status]">{{ getStatusLabel(activeDetailCourse.status) }}</span>
          </div>
          <div class="detail-course-meta">
            {{ activeDetailCourse.category || '未分类' }} · {{ activeDetailCourse.instructor }} · {{ activeDetailCourse.lessons.length }} 节<template v-if="activeDetailCourse.totalDuration && activeDetailCourse.totalDuration !== '—'"> · 总时长 {{ activeDetailCourse.totalDuration }}</template><template v-if="activeDetailCourse.status !== 'draft'"> · 单购价 ¥{{ activeDetailCourse.price }}</template><template v-if="activeDetailCourse.shelfTime"> · 首次上架 {{ activeDetailCourse.shelfTime }}</template>
          </div>
          <div v-if="(activeDetailCourse.modules || []).length" class="preview-keywords">
            <span v-for="kw in activeDetailCourse.modules" :key="kw" class="preview-keyword">{{ kw }}</span>
          </div>
        </div>
        <div class="detail-course-actions">
          <button class="btn-sync-wemeet is-ghost" @click="openEditDrawer(activeDetailCourse)" title="编辑课程信息、定价，与新建课程表单一致">编辑</button>
        </div>
      </div>

      <!-- 数据统计（草稿未上架不展示） -->
      <div class="form-section detail-section" v-if="activeDetailCourse.status !== 'draft'">
        <div class="form-section-title">数据统计</div>
        <div class="stat-grid">
          <div class="stat-cell">
            <div class="stat-num">{{ activeDetailCourse.studentsCount || 0 }}</div>
            <div class="stat-label">已购人数</div>
          </div>
          <div class="stat-cell">
            <div class="stat-num">{{ activeDetailCourse.orderCount || 0 }}</div>
            <div class="stat-label">订单数</div>
          </div>
          <div class="stat-cell">
            <div class="stat-num">¥{{ formatRevenue(activeDetailCourse.revenue) }}</div>
            <div class="stat-label">课程收入</div>
          </div>
          <div class="stat-cell">
            <div class="stat-num">{{ activeDetailCourse.completionRate ?? 0 }}%</div>
            <div class="stat-label">
              完课率
              <svg class="stat-tip-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><title>完课率 = 全体学员平均完课小节数 ÷ 课程总节数</title><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
          </div>
          <div class="stat-cell">
            <div class="stat-num">{{ activeDetailCourse.avgCompletedLessons ?? 0 }}<span class="stat-unit">节</span></div>
            <div class="stat-label">
              人均已学
              <svg class="stat-tip-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><title>学员平均学完的小节数</title><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
          </div>
        </div>
      </div>

      <!-- 课程目录：C 端目录小节展示 标题/模块标签/简介/时长/试看，此处按需配置 -->
      <div class="form-section detail-section">
        <div class="form-section-title">
          课程目录
          <span class="section-title-side">
            <button class="mini-btn" @click="openLessonModal()">＋ 添加小节</button>
          </span>
        </div>
        <table v-if="(activeDetailCourse.lessons || []).length" class="lesson-table">
          <thead>
            <tr><th style="width: 56px;">序号</th><th>小节标题</th><th style="width: 72px;">时长</th><th style="width: 84px;">视频</th><th style="width: 84px;">免费试看</th><th style="width: 108px;">操作</th></tr>
          </thead>
          <tbody>
            <tr v-for="(lesson, idx) in activeDetailCourse.lessons" :key="lesson.id">
              <td class="lesson-index">{{ String(idx + 1).padStart(2, '0') }}</td>
              <td class="lesson-title-cell" :title="lesson.summary ? `${lesson.title}（${lesson.summary}）` : lesson.title">
                {{ lesson.title }}
                <span v-if="lesson.summary" class="lesson-summary-text">{{ lesson.summary }}</span>
              </td>
              <td class="lesson-duration">{{ lesson.duration }}</td>
              <td>
                <span v-if="lesson.videoName" class="video-state-tag" :title="lesson.videoName">已上传</span>
                <span v-else class="video-state-tag is-none">未上传</span>
              </td>
              <td>
                <button :class="['trial-toggle', { on: lesson.isFreeTrial }]" @click="actions.toggleLessonTrial(activeDetailCourse.id, lesson.id)">
                  <span class="trial-dot"></span>
                </button>
              </td>
              <td>
                <div class="lesson-op-row">
                  <button class="lesson-op-btn" @click="openLessonModal(lesson)">编辑</button>
                  <button class="lesson-op-btn is-danger" @click="handleDeleteLesson(lesson)">删除</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else class="empty-msg" style="text-align: center; margin: 8px 0;">暂无小节，点击「＋ 添加小节」创建课程目录</p>
      </div>

      <!-- 购买记录 / 学习记录（tab 切换，草稿不展示） -->
      <div class="form-section detail-section" v-if="activeDetailCourse.status !== 'draft'">
        <div class="record-tabs">
          <button :class="['record-tab', { active: detailTab === 'purchase' }]" @click="detailTab = 'purchase'">购买记录</button>
          <button :class="['record-tab', { active: detailTab === 'study' }]" @click="detailTab = 'study'">学习记录</button>
        </div>

        <!-- 购买记录 -->
        <template v-if="detailTab === 'purchase'">
          <table v-if="purchaseTotal > 0" class="purchase-table">
            <thead>
              <tr><th>用户</th><th>订单号</th><th>实付金额</th><th>支付时间</th><th>订单状态</th></tr>
            </thead>
            <tbody>
              <tr v-for="order in paginatedPurchaseOrders" :key="order.id">
                <td>{{ order.user }}</td>
                <td class="purchase-mono">{{ order.id }}</td>
                <td class="num-highlight">¥{{ order.amount }}</td>
                <td class="purchase-mono">{{ order.paidAt }}</td>
                <td><span :class="['pay-tag', order.status === 'paid' ? 'pay-ok' : 'pay-refund']">{{ order.status === 'paid' ? '已支付' : '已退款' }}</span></td>
              </tr>
            </tbody>
          </table>
          <p v-else class="empty-msg" style="text-align: center; margin: 8px 0;">暂无购买订单</p>
          <div class="table-pagination-bar purchase-pagination" v-if="purchaseTotal > 0">
            <div class="pagination-left-info">
              <span class="total-text">共 <strong class="num-highlight">{{ purchaseTotal }}</strong> 条</span>
            </div>
            <div class="pagination-right-controls" v-if="purchaseTotalPages > 1">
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

        <!-- 学习记录（按学员汇总） -->
        <template v-else>
          <table v-if="(activeDetailCourse.studyRecords || []).length" class="purchase-table">
            <thead>
              <tr><th>用户</th><th>已学节数</th><th style="min-width: 160px;">学习进度</th><th>最近学习时间</th><th>学习状态</th></tr>
            </thead>
            <tbody>
              <tr v-for="rec in activeDetailCourse.studyRecords" :key="rec.id">
                <td>{{ rec.user }}</td>
                <td class="num-highlight">{{ rec.completedCount }}<span class="study-total"> / {{ activeDetailCourse.lessons.length }} 节</span></td>
                <td>
                  <span class="study-progress"><span class="study-progress-fill" :style="{ width: studyPercent(rec) + '%' }"></span></span>
                  <span class="study-percent num-highlight">{{ studyPercent(rec) }}%</span>
                </td>
                <td class="purchase-mono">{{ rec.lastStudyAt }}</td>
                <td><span :class="['study-tag', rec.completedCount >= activeDetailCourse.lessons.length ? 'is-done' : 'is-doing']">{{ rec.completedCount >= activeDetailCourse.lessons.length ? '已完成' : '学习中' }}</span></td>
              </tr>
            </tbody>
          </table>
          <p v-else class="empty-msg" style="text-align: center; margin: 8px 0;">暂无学习记录</p>
        </template>
      </div>
    </main>
    </template>

    <!-- Drawer: 新建 / 编辑课程（表单一致，编辑时回填当前课程） -->
    <Teleport to="body">
    <transition name="drawer-slide">
      <div v-if="showCourseDrawer" class="cms-drawer-backdrop" @click.self="showCourseDrawer = false">
        <div class="cms-drawer-panel">
          <div class="cms-drawer-header">
            <div class="modal-title-wrap">
              <h3 class="drawer-h3">{{ drawerMode === 'edit' ? '编辑课程' : '新建课程' }}</h3>
            </div>
            <button class="modal-close-btn" @click="showCourseDrawer = false">✕</button>
          </div>

          <div class="drawer-body">
            <div class="form-row">
              <span class="form-label">课程标题<span class="req">*</span></span>
              <div class="form-ctrl">
                <input v-model="courseForm.title" type="text" class="form-input" placeholder="请输入课程标题" maxlength="50" />
                <div class="form-hint">最多 50 字</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">课程分类<span class="req">*</span></span>
              <div class="form-ctrl">
                <select v-model="courseForm.category" class="form-input product-select">
                  <option value="">请选择分类</option>
                  <option v-for="cat in appState.courseCategories" :key="cat" :value="cat">{{ cat }}</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">讲师<span class="req">*</span></span>
              <div class="form-ctrl">
                <select v-model="courseForm.instructor" class="form-input product-select">
                  <option value="">请从星球成员中选择</option>
                  <option v-for="mb in memberOptions" :key="mb.name" :value="mb.name">{{ mb.name }}</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">课程封面</span>
              <div class="form-ctrl">
                <label class="upload-box" :class="{ 'has-cover': courseForm.cover }">
                  <img v-if="courseForm.cover" :src="courseForm.cover" class="upload-preview-img" alt="封面预览" />
                  <template v-else>
                    <span class="up-icon">＋</span>
                    <span>上传封面 · 建议 16:9</span>
                  </template>
                  <input type="file" accept="image/*" class="cover-file-input" @change="handleCoverChange" />
                </label>
                <div class="form-hint">未上传时使用系统默认封面</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">课程简介</span>
              <div class="form-ctrl">
                <textarea v-model="courseForm.description" class="form-textarea" rows="3" maxlength="500" placeholder="展示在课程列表与详情页"></textarea>
                <div class="form-hint">最多 500 字</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">课程关键词</span>
              <div class="form-ctrl">
                <div class="member-chips">
                  <span v-for="(kw, idx) in courseForm.modules" :key="kw + idx" class="member-chip">
                    {{ kw }}
                    <span class="rm" title="移除关键词" @click="courseForm.modules.splice(idx, 1)">✕</span>
                  </span>
                  <input
                    v-model="keywordInput"
                    class="chip-input"
                    type="text"
                    placeholder="输入关键词，回车添加"
                    maxlength="10"
                    @keyup.enter="addKeyword"
                  />
                </div>
                <div class="form-hint">展示在 C 端课程详情页规格区，最多 6 个</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">单购价<span class="req">*</span></span>
              <div class="form-ctrl price-edit-row">
                <span class="price-input-wrap">
                  <span class="price-prefix">¥</span>
                  <input v-model.number="courseForm.price" type="number" min="0" class="form-input price-input" placeholder="0.00" />
                </span>
                <span class="price-mid">划线原价</span>
                <span class="price-input-wrap">
                  <span class="price-prefix">¥</span>
                  <input v-model.number="courseForm.originPrice" type="number" min="0" class="form-input price-input" placeholder="0.00" />
                </span>
              </div>
            </div>
            <div class="form-hint price-hint">划线原价需大于单购价，仅用于 C 端价格展示</div>
          </div>

          <div class="drawer-footer">
            <button class="btn-cancel" @click="showCourseDrawer = false">取消</button>
            <button class="btn-submit" @click="saveCourseForm">保存</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 分类设置（保存后生效，后台筛选与 C 端共用） -->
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
            <p class="form-label-sub" style="margin: 0 0 12px;">维护课程分类列表，保存后后台筛选与 C 端课程页的分类选项同步更新。</p>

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
                <button class="category-remove-btn" title="被课程引用的分类不可删除" @click="removeCategoryRow(idx)">✕</button>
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

    <!-- Modal: 添加 / 编辑小节 -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showLessonModal && activeDetailCourse" class="modal-backdrop" @click.self="closeLessonModal">
        <div class="modal-dialog-box modal-md animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">{{ editingLessonId ? '编辑小节' : '添加小节' }}</h3>
            </div>
            <button class="modal-close-btn" @click="closeLessonModal">✕</button>
          </div>

          <div class="modal-body-scroll">
            <div class="form-row">
              <span class="form-label">小节标题<span class="req">*</span></span>
              <div class="form-ctrl">
                <input v-model="lessonForm.title" type="text" class="form-input" placeholder="如：第03课：红利与价值风格基金的定投曲线" maxlength="50" />
                <div class="form-hint">最多 50 字</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">视频文件<span class="req">*</span></span>
              <div class="form-ctrl">
                <label class="upload-file-row" :class="{ 'has-file': lessonForm.videoName }">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
                  <span class="upload-file-name">{{ lessonForm.videoName || '点击选择视频文件' }}</span>
                  <span v-if="lessonForm.videoName" class="upload-file-clear" title="移除视频" @click.prevent="lessonForm.videoName = ''">✕</span>
                  <input type="file" accept=".mp4" class="cover-file-input" @change="handleLessonVideoChange" />
                </label>
                <div class="form-hint">仅支持 MP4 格式</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">视频时长<span class="req">*</span></span>
              <div class="form-ctrl">
                <input v-model="lessonForm.duration" type="text" class="form-input" placeholder="如 24:30" maxlength="10" />
                <div class="form-hint">格式 分:秒，展示在 C 端课程目录</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">免费试看</span>
              <div class="form-ctrl">
                <button :class="['trial-toggle', { on: lessonForm.isFreeTrial }]" @click="lessonForm.isFreeTrial = !lessonForm.isFreeTrial">
                  <span class="trial-dot"></span>
                </button>
                <div class="form-hint">开启后未购买用户可在 C 端直接观看本节</div>
              </div>
            </div>
            <div class="form-row">
              <span class="form-label">小节简介</span>
              <div class="form-ctrl">
                <textarea v-model="lessonForm.summary" class="form-textarea" rows="2" maxlength="200" placeholder="选填，展示在 C 端课程目录小节下方"></textarea>
                <div class="form-hint">最多 200 字</div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="closeLessonModal">取消</button>
            <button class="btn-submit" @click="saveLessonForm">{{ editingLessonId ? '保存' : '添加' }}</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

    <!-- Modal: 预览课程（封面假播放器 + 基本信息 + 目录） -->
    <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="showPreviewModal && previewTargetCourse" class="modal-backdrop" @click.self="closePreviewModal">
        <div class="modal-dialog-box modal-xl animate-slide-up">
          <div class="modal-header">
            <div class="modal-title-wrap">
              <h3 class="modal-title">预览课程</h3>
            </div>
            <button class="modal-close-btn" @click="closePreviewModal">✕</button>
          </div>

          <div class="modal-body-scroll">
            <div class="replay-player" :class="{ 'is-playing': previewPlaying }">
              <img v-if="previewTargetCourse.cover" :src="previewTargetCourse.cover" class="replay-poster" alt="课程封面" />
              <button class="replay-play-btn" :title="previewPlaying ? '暂停' : '播放'" @click="previewPlaying = !previewPlaying">
                <svg v-if="!previewPlaying" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 21 12 6 21"></polygon></svg>
                <svg v-else width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"></rect><rect x="14" y="4" width="5" height="16" rx="1"></rect></svg>
              </button>
              <div class="replay-progress"><span class="replay-progress-bar" :class="{ running: previewPlaying }"></span></div>
              <span v-if="previewPlaying" class="replay-playing-tag">模拟播放中</span>
            </div>
            <div class="replay-meta">
              <div class="replay-title">{{ previewTargetCourse.title }}</div>
              <div class="replay-info-row">
                {{ previewTargetCourse.instructor }}<template v-if="previewTargetCourse.category"> · {{ previewTargetCourse.category }}</template> · {{ previewTargetCourse.lessons.length }} 节<template v-if="previewTargetCourse.totalDuration && previewTargetCourse.totalDuration !== '—'"> · 总时长 {{ previewTargetCourse.totalDuration }}</template>
              </div>
              <div v-if="(previewTargetCourse.modules || []).length" class="preview-keywords">
                <span v-for="kw in previewTargetCourse.modules" :key="kw" class="preview-keyword">{{ kw }}</span>
              </div>
              <div class="preview-price-row">
                <template v-if="previewTargetCourse.status === 'draft'">
                  <span class="preview-price-note">草稿状态，尚未上架</span>
                </template>
                <template v-else>
                  <span class="preview-price-main">¥{{ previewTargetCourse.price }}</span>
                  <span v-if="previewTargetCourse.originPrice" class="preview-price-old">¥{{ previewTargetCourse.originPrice }}</span>
                  <span class="preview-price-note">购买后永久无限回看</span>
                </template>
              </div>
            </div>
            <table v-if="(previewTargetCourse.lessons || []).length" class="lesson-table is-preview">
              <thead>
                <tr><th style="width: 56px;">序号</th><th>小节标题</th><th style="width: 76px;">时长</th><th style="width: 84px;">免费试看</th></tr>
              </thead>
              <tbody>
                <tr v-for="(lesson, idx) in previewTargetCourse.lessons" :key="lesson.id">
                  <td class="lesson-index">{{ String(idx + 1).padStart(2, '0') }}</td>
                  <td class="lesson-title-cell" :title="lesson.title">{{ lesson.title }}</td>
                  <td class="lesson-duration">{{ lesson.duration }}</td>
                  <td>
                    <span v-if="lesson.isFreeTrial" class="shelf-state-tag shelf-on">试看</span>
                    <span v-else class="cell-empty-text">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="modal-footer">
            <button class="btn-submit" @click="closePreviewModal">关闭</button>
          </div>
        </div>
      </div>
    </transition>
    </Teleport>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { appState, actions } from '../store';
import type { Course, CourseLesson, LivePurchaseOrderRecord } from '../types';
import '../client.css';

defineOptions({ name: 'CmsCourse' })

// Filter states
const filterInstructor = ref('');
const filterStatus = ref('');
const filterCategory = ref('');
const searchKeyword = ref('');

// Filtered courses
const filteredCourses = computed(() => {
  return appState.courses.filter(c => {
    if (filterInstructor.value && c.instructor !== filterInstructor.value) {
      return false;
    }
    if (filterStatus.value && c.status !== filterStatus.value) {
      return false;
    }
    if (filterCategory.value && c.category !== filterCategory.value) {
      return false;
    }
    if (searchKeyword.value.trim()) {
      const q = searchKeyword.value.trim().toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchInstructor = c.instructor.toLowerCase().includes(q);
      if (!matchTitle && !matchInstructor) {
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
watch([filterInstructor, filterStatus, filterCategory, searchKeyword, pageSize], () => {
  currentPage.value = 1;
});

const totalCount = computed(() => filteredCourses.value.length);
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value) || 1);

const paginatedCourses = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredCourses.value.slice(start, start + pageSize.value);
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

const getStatusLabel = (status: Course['status']) => {
  if (status === 'draft') return '草稿';
  if (status === 'archived') return '已下架';
  return '已上架';
};

const resetFilters = () => {
  filterInstructor.value = '';
  filterStatus.value = '';
  filterCategory.value = '';
  searchKeyword.value = '';
};

// 讲师筛选选项：从课程数据自动带出
const instructorOptions = computed(() =>
  Array.from(new Set(appState.courses.map(c => c.instructor).filter(Boolean)))
);

// 讲师候选：星球成员名录
const memberOptions = computed(() => appState.members.map(mb => ({ name: mb.name, avatar: mb.avatar, roleTitle: mb.roleTitle })));

// ===== 封面对象 URL 生命周期：关闭抽屉时回收，保存后所有权转移给课程数据 =====
const revokeObjectUrl = (url?: string) => {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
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
const onDocClick = () => closeMoreMenu();

onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocClick));

type MoreMenuAction =
  | 'shelfCourse' | 'unshelfCourse' | 'reshelfCourse'
  | 'previewCourse' | 'toggleFeatured' | 'purchaseRecords' | 'deleteCourse';

const menuAction = (type: MoreMenuAction, c: Course) => {
  closeMoreMenu();
  switch (type) {
    case 'shelfCourse':
      // 上架课程：仅草稿，确认后上架，C 端立即可见
      if (confirm(`确认上架课程《${c.title}》吗？\n上架后课程在 C 端课程页立即可见，可购买。`)) {
        actions.setCourseStatus(c.id, 'published');
      }
      break;
    case 'unshelfCourse':
      // 下架：免二次确认，C 端立即隐藏
      actions.setCourseStatus(c.id, 'archived');
      break;
    case 'reshelfCourse':
      // 重新上架：沿用原价格与首次上架时间
      if (confirm(`确认重新上架《${c.title}》吗？\n沿用原单购价（¥${c.price ?? '—'}），C 端恢复可见。`)) {
        actions.setCourseStatus(c.id, 'published');
      }
      break;
    case 'previewCourse':
      openPreviewModal(c);
      break;
    case 'toggleFeatured':
      actions.toggleCourseFeatured(c.id);
      break;
    case 'purchaseRecords':
      // 打开课程详情页并定位到购买记录 tab
      activeDetailCourse.value = c;
      detailTab.value = 'purchase';
      purchasePage.value = 1;
      detailView.value = true;
      break;
    case 'deleteCourse':
      handleDelete(c);
      break;
  }
};

// ===== 课程详情：二级页面（统计数据 + 课程目录管理） =====
const detailView = ref(false);
const activeDetailCourse = ref<Course | null>(null);

const openDetailDrawer = (c: Course) => {
  activeDetailCourse.value = c;
  detailTab.value = 'purchase';
  purchasePage.value = 1;
  detailView.value = true;
};

const detailTab = ref<'purchase' | 'study'>('purchase');

// ===== 详情页购买记录分页（默认每页 20 条） =====
const purchasePage = ref(1);
const purchasePageSize = 20;

const purchaseOrders = computed<LivePurchaseOrderRecord[]>(() => activeDetailCourse.value?.purchaseOrders || []);
const purchaseTotal = computed(() => purchaseOrders.value.length);
const purchaseTotalPages = computed(() => Math.ceil(purchaseTotal.value / purchasePageSize) || 1);

const purchaseVisiblePages = computed(() => pageRange(purchaseTotalPages.value, purchasePage.value));

const paginatedPurchaseOrders = computed(() => {
  const start = (purchasePage.value - 1) * purchasePageSize;
  return purchaseOrders.value.slice(start, start + purchasePageSize) as LivePurchaseOrderRecord[];
});

watch(detailTab, (tab) => {
  if (tab === 'purchase') purchasePage.value = 1;
});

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

const backToList = () => {
  detailView.value = false;
  activeDetailCourse.value = null;
};

// ===== 新建 / 编辑课程抽屉（表单一致，编辑时回填当前课程） =====
const showCourseDrawer = ref(false);
const drawerMode = ref<'create' | 'edit'>('create');
const editTargetId = ref<string | null>(null);
const courseForm = ref({
  title: '',
  category: '',
  instructor: '',
  cover: '',
  description: '',
  modules: [] as string[],
  price: undefined as number | undefined,
  originPrice: undefined as number | undefined
});

// 关键词输入（新建/编辑抽屉共用一个回车输入框状态）
const keywordInput = ref('');

const addKeyword = () => {
  const kw = keywordInput.value.trim();
  if (!kw) return;
  const list = courseForm.value.modules;
  if (list.length >= 6) {
    actions.showToast('课程关键词最多 6 个');
    return;
  }
  if (list.some(item => item === kw)) {
    actions.showToast(`关键词「${kw}」已存在`);
    return;
  }
  list.push(kw);
  keywordInput.value = '';
};

// 封面对象 URL 生命周期：抽屉关闭时回收，保存后所有权转移给课程数据
let coverObjectUrl = '';

watch(showCourseDrawer, (open) => {
  if (!open) {
    revokeObjectUrl(coverObjectUrl);
    coverObjectUrl = '';
  }
});

const openCreateDrawer = () => {
  drawerMode.value = 'create';
  editTargetId.value = null;
  courseForm.value = {
    title: '',
    category: '',
    instructor: '',
    cover: '',
    description: '',
    modules: [],
    price: undefined,
    originPrice: undefined
  };
  keywordInput.value = '';
  showCourseDrawer.value = true;
};

const openEditDrawer = (c: Course) => {
  drawerMode.value = 'edit';
  editTargetId.value = c.id;
  courseForm.value = {
    title: c.title || '',
    category: c.category || '',
    instructor: c.instructor || '',
    cover: c.cover || '',
    description: c.description || '',
    modules: [...(c.modules || [])],
    price: c.price,
    originPrice: c.originPrice
  };
  keywordInput.value = '';
  showCourseDrawer.value = true;
};

const handleCoverChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    revokeObjectUrl(coverObjectUrl);
    coverObjectUrl = URL.createObjectURL(file);
    courseForm.value.cover = coverObjectUrl;
  }
  input.value = '';
};

const saveCourseForm = () => {
  const f = courseForm.value;
  if (!f.title.trim()) {
    actions.showToast('请填写课程标题');
    return;
  }
  if (!f.category) {
    actions.showToast('请选择课程分类');
    return;
  }
  if (!f.instructor) {
    actions.showToast('请选择讲师');
    return;
  }
  if (typeof f.price !== 'number' || f.price < 0) {
    actions.showToast('请填写单购价');
    return;
  }
  if (typeof f.originPrice === 'number' && f.originPrice <= f.price) {
    actions.showToast('划线原价需大于单购价');
    return;
  }
  const patch = {
    title: f.title.trim(),
    category: f.category,
    instructor: f.instructor,
    description: f.description.trim(),
    modules: [...f.modules],
    price: f.price,
    originPrice: f.originPrice,
    ...(f.cover ? { cover: f.cover } : {})
  };
  if (drawerMode.value === 'edit' && editTargetId.value) {
    actions.updateCourse(editTargetId.value, patch);
  } else {
    actions.createCourse(patch);
    currentPage.value = 1;
  }
  // 封面对象 URL 所有权转移给课程数据，抽屉关闭时不再回收
  coverObjectUrl = '';
  showCourseDrawer.value = false;
};

// ===== 课程目录：添加 / 编辑小节 =====
const showLessonModal = ref(false);
const editingLessonId = ref<string | null>(null);
const lessonForm = ref({
  title: '',
  videoName: '',
  duration: '',
  isFreeTrial: false,
  summary: ''
});

const openLessonModal = (lesson?: CourseLesson) => {
  editingLessonId.value = lesson?.id || null;
  lessonForm.value = {
    title: lesson?.title || '',
    videoName: lesson?.videoName || '',
    duration: lesson?.duration || '',
    isFreeTrial: lesson?.isFreeTrial || false,
    summary: lesson?.summary || ''
  };
  showLessonModal.value = true;
};

const handleLessonVideoChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    lessonForm.value.videoName = file.name;
  }
  input.value = '';
};

const closeLessonModal = () => {
  showLessonModal.value = false;
  editingLessonId.value = null;
};

const saveLessonForm = () => {
  const target = activeDetailCourse.value;
  if (!target) return;
  const f = lessonForm.value;
  if (!f.title.trim()) {
    actions.showToast('请填写小节标题');
    return;
  }
  if (!f.videoName) {
    actions.showToast('请上传视频文件');
    return;
  }
  if (!f.duration.trim()) {
    actions.showToast('请填写视频时长');
    return;
  }
  if (editingLessonId.value) {
    actions.updateCourseLesson(target.id, editingLessonId.value, {
      title: f.title.trim(),
      duration: f.duration.trim(),
      isFreeTrial: f.isFreeTrial,
      summary: f.summary.trim(),
      videoName: f.videoName
    });
  } else {
    actions.addCourseLesson(target.id, {
      title: f.title.trim(),
      duration: f.duration.trim(),
      isFreeTrial: f.isFreeTrial,
      summary: f.summary.trim(),
      videoName: f.videoName
    });
  }
  closeLessonModal();
};

const handleDeleteLesson = (lesson: CourseLesson) => {
  const target = activeDetailCourse.value;
  if (!target) return;
  if (confirm(`确定要删除小节《${lesson.title}》吗？`)) {
    actions.deleteCourseLesson(target.id, lesson.id);
  }
};

// ===== 预览课程弹窗 =====
const showPreviewModal = ref(false);
const previewTargetCourse = ref<Course | null>(null);
const previewPlaying = ref(false);

const openPreviewModal = (c: Course) => {
  previewTargetCourse.value = c;
  previewPlaying.value = false;
  showPreviewModal.value = true;
};

const closePreviewModal = () => {
  showPreviewModal.value = false;
  previewTargetCourse.value = null;
};

// ===== 分类设置弹窗 =====
const showCategoryModal = ref(false);
// 编辑期间的本地副本，保存后才生效
const categoryDraft = ref<string[]>([]);
const newCategoryName = ref('');
// 打开弹窗时记录各分类被课程引用的数量，被引用的分类不可删除
const usedCategoryCounts = ref<Record<string, number>>({});


const openCategoryModal = () => {
  categoryDraft.value = [...appState.courseCategories];
  newCategoryName.value = '';
  const counts: Record<string, number> = {};
  appState.courses.forEach(c => {
    if (c.category) {
      counts[c.category] = (counts[c.category] || 0) + 1;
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
    actions.showToast(`「${name}」已被 ${usedCount} 门课程使用，不可删除`);
    return;
  }
  if (!confirm(`确认删除分类「${name}」吗？`)) return;
  categoryDraft.value.splice(idx, 1);
};

const saveCategories = () => {
  actions.applyCourseCategories(categoryDraft.value);
  // 当前筛选分类被删除时重置筛选
  if (filterCategory.value && !appState.courseCategories.includes(filterCategory.value)) {
    filterCategory.value = '';
  }
  showCategoryModal.value = false;
};

const handleDelete = (c: Course) => {
  if (confirm(`确定要删除课程《${c.title}》吗？\n删除后课程及其目录不可恢复。`)) {
    actions.deleteCourse(c.id);
  }
};

const formatRevenue = (v?: number) => (v || 0).toLocaleString('zh-CN');

// 学习进度百分比：已学节数 ÷ 课程总节数
const studyPercent = (rec: CourseStudyRecord) => {
  const total = activeDetailCourse.value?.lessons.length || 0;
  if (!total) return 0;
  return Math.min(100, Math.round((rec.completedCount / total) * 100));
};
</script>

<style scoped>
.course-manage-layout {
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
.course-main-container {
  flex: 1;
  background: #ffffff;
  padding: 24px 28px 64px 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* ===== 课程详情二级页面 ===== */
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
  color: #2563eb;
  border-bottom-color: #2563eb;
  font-weight: 600;
}

.detail-course-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 18px 20px;
}
.detail-course-cover {
  flex-shrink: 0;
  width: 168px;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
}
.detail-course-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.detail-course-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.detail-course-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.45;
}
.detail-course-meta {
  font-size: 13px;
  color: #64748b;
  line-height: 1.6;
}
.detail-course-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}
.detail-section {
  margin-bottom: 0;
}
.detail-section .stat-grid {
  margin-top: 0;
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
  gap: 12px;
  flex-wrap: wrap;
}

.select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.filter-select {
  appearance: none;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 7px 30px 7px 12px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
  outline: none;
  white-space: nowrap;
}

.filter-select:hover, .filter-select:focus {
  border-color: #cbd5e1;
}

.select-arrow {
  position: absolute;
  right: 10px;
  font-size: 10px;
  color: #94a3b8;
  pointer-events: none;
}

.search-input-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 6px 12px;
  width: 250px;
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

/* Table Wrapper */
.table-card-wrapper {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow-x: auto;
  width: 100%;
}

.course-records-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 1250px;
}

.course-records-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 14px;
  font-weight: 600;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}

.course-records-table td {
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
.course-records-table th.col-actions,
.course-records-table td.col-actions {
  position: sticky;
  right: 0;
  z-index: 1;
  text-align: left;
}

/* 展开更多菜单时提升层级，避免被下方行的固定列遮挡 */
.course-records-table td.col-actions.menu-open {
  z-index: 30;
}

.course-records-table th.col-actions {
  background: #f8fafc;
}

.course-records-table td.col-actions {
  background: #ffffff;
  box-shadow: -6px 0 8px -6px rgba(15, 23, 42, 0.18);
}

.table-data-row:hover td.col-actions {
  background: #fcfcfd;
}

/* Column: 课程名称（封面缩略图 + 标题 + 难度） */
.course-topic-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
  max-width: 520px;
}

.course-cover-thumb {
  flex-shrink: 0;
  width: 56px;
  height: 36px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
}

.course-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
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

/* Column: 分类 */
.category-cell-text {
  font-size: 13.5px;
  color: #475569;
}

/* Column: 讲师 */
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

/* Column: 课程状态 */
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

.status-dot.dot-draft {
  background: #f59e0b;
}

.status-dot.dot-published {
  background: #10b981;
}

.status-dot.dot-archived {
  background: #94a3b8;
}

.status-text {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.status-text.text-draft {
  color: #d97706;
}

.status-text.text-published {
  color: #059669;
}

.status-text.text-archived {
  color: #64748b;
}

/* Column: 时间 */
.time-cell-text {
  font-size: 14px;
  color: #64748b;
  font-family: ui-monospace, monospace;
  white-space: nowrap;
}

/* Column: 操作链接 */
.action-links-row {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  white-space: nowrap;
}

.op-link-btn {
  background: transparent;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  padding: 2px 4px;
  white-space: nowrap;
}

.op-link-btn.replay-btn {
  color: #2563eb;
}
.op-link-btn.replay-btn:hover {
  text-decoration: underline;
}

.op-link-btn.more-btn {
  color: #475569;
}
.op-link-btn.more-btn:hover {
  text-decoration: underline;
}

/* 更多下拉菜单 */
.more-wrap {
  position: relative;
  display: inline-flex;
}

.more-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  z-index: 30;
  min-width: 120px;
  padding: 4px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
}

.more-menu-item {
  border: none;
  background: none;
  text-align: left;
  padding: 7px 10px;
  font-size: 13px;
  color: #334155;
  border-radius: 6px;
  cursor: pointer;
  white-space: nowrap;
}

.more-menu-item:hover {
  background: #f1f5f9;
}

.more-menu-item.is-danger {
  color: #dc2626;
}

.more-menu-item.is-danger:hover {
  background: #fef2f2;
}

/* 精选推荐标签 */
.featured-state-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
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

.cell-empty-text {
  color: #cbd5e1;
  font-size: 13px;
}

.price-cell-text,
.num-cell-text {
  font-size: 13px;
  color: #0f172a;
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

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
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

/* ===== 课程设置抽屉（右侧滑入，与直播场次设置抽屉同模式） ===== */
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

.product-select {
  cursor: pointer;
}

/* ===== 分组表单 + 关键词 chips + 数据网格 + 购买记录 ===== */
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
.section-title-side {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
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

/* 信息块：灰底卡片 + 行式布局 */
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
.stream-note {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.5;
}
.mini-btn {
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: #2563eb;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  border-radius: 6px;
  padding: 3px 10px;
  white-space: nowrap;
  cursor: pointer;
}
.mini-btn:hover {
  border-color: #2563eb;
}

/* 四格数据网格 */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin-top: 14px;
}
.stat-grid.stat-grid-four {
  grid-template-columns: repeat(4, 1fr);
}
.stat-grid.stat-grid-six {
  grid-template-columns: repeat(6, 1fr);
}
.stat-unit {
  font-size: 12px;
  font-weight: 400;
  color: #64748b;
  margin-left: 1px;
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
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.stat-tip-icon {
  color: #94a3b8;
  cursor: help;
}
.stat-tip-icon:hover {
  color: #2563eb;
}

/* 16:9 封面上传框 */
.cover-file-input {
  display: none;
}
.upload-box {
  width: 180px;
  aspect-ratio: 16 / 9;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #94a3b8;
  font-size: 12px;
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

/* 课程关键词 / 成员 chips */
.member-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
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
.member-chip .rm {
  color: #94a3b8;
  font-size: 11px;
  cursor: pointer;
}
.member-chip .rm:hover {
  color: #dc2626;
}
.chip-input {
  border: 1px dashed #cbd5e1;
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 12.5px;
  color: #0f172a;
  background: #ffffff;
  outline: none;
  width: 160px;
}
.chip-input:focus {
  border-color: #2563eb;
  border-style: solid;
}

/* 本课购买记录迷你表格 */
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

/* 详情页购买记录分页：贴在表格下方，去掉通栏上边框 */
.purchase-pagination {
  padding: 12px 0 0;
  border-top: none;
}

/* ===== 学习记录 ===== */
.study-total {
  color: #94a3b8;
  font-weight: 400;
  font-size: 12.5px;
}
.study-progress {
  display: inline-block;
  vertical-align: middle;
  width: 120px;
  height: 6px;
  border-radius: 999px;
  background: #f1f5f9;
  overflow: hidden;
}
.study-progress-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #10b981;
}
.study-percent {
  font-size: 12.5px;
  margin-left: 8px;
}
.study-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.study-tag.is-done {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}
.study-tag.is-doing {
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
}

/* 单购价/划线原价：¥ 前缀输入 */
.price-edit-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.price-input-wrap {
  position: relative;
}
.price-prefix {
  position: absolute;
  left: 10px;
  top: 8px;
  color: #94a3b8;
  font-size: 13px;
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

/* 抽屉 footer 左侧的橙色「下架课程」按钮 */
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

/* ===== 课程目录小节表格 ===== */
.lesson-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}
.lesson-table th {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 8px 12px;
  text-align: left;
  font-weight: 600;
  color: #64748b;
  font-size: 12.5px;
  white-space: nowrap;
}
.lesson-table td {
  border-bottom: 1px solid #f1f5f9;
  padding: 9px 12px;
  color: #1e293b;
  vertical-align: middle;
}
.lesson-table tr:last-child td {
  border-bottom: none;
}
.lesson-index {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #94a3b8;
  font-size: 12.5px;
}
.lesson-title-cell {
  min-width: 0;
  max-width: 320px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lesson-duration {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #64748b;
  font-size: 12.5px;
}
.lesson-summary-text {
  display: block;
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: #94a3b8;
  margin-top: 1px;
}
.video-state-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
}
.video-state-tag.is-none {
  background: #f8fafc;
  color: #94a3b8;
  border: 1px solid #e2e8f0;
  font-weight: 400;
}

/* 小节弹窗：视频文件选择行 */
.upload-file-row {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  color: #64748b;
  font-size: 13px;
  padding: 9px 12px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.upload-file-row:hover {
  border-color: #2563eb;
  color: #2563eb;
}
.upload-file-row.has-file {
  border-style: solid;
  color: #1e293b;
}
.upload-file-row .upload-file-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.upload-file-row .upload-file-clear {
  flex-shrink: 0;
  color: #94a3b8;
  font-size: 12px;
}
.upload-file-row .upload-file-clear:hover {
  color: #dc2626;
}
.lesson-op-row {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.lesson-op-btn {
  border: none;
  background: transparent;
  padding: 0;
  font-size: 13px;
  font-weight: 600;
  color: #2563eb;
  cursor: pointer;
}
.lesson-op-btn:hover {
  text-decoration: underline;
}
.lesson-op-btn.is-danger {
  color: #dc2626;
}

/* 免费试看开关 */
.trial-toggle {
  display: inline-flex;
  align-items: center;
  width: 34px;
  height: 18px;
  border-radius: 999px;
  border: none;
  background: #cbd5e1;
  cursor: pointer;
  padding: 0 3px;
  transition: background 0.15s ease;
  vertical-align: middle;
}
.trial-toggle .trial-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.15s ease;
}
.trial-toggle.on {
  background: #10b981;
}
.trial-toggle.on .trial-dot {
  transform: translateX(16px);
}

/* ===== 预览课程：16:9 假播放器 ===== */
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
.preview-keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}
.preview-keyword {
  padding: 2px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  font-size: 12px;
  color: #475569;
}
.preview-price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 2px;
}
.preview-price-main {
  font-size: 17px;
  font-weight: 800;
  color: #ea580c;
}
.preview-price-old {
  font-size: 13px;
  color: #94a3b8;
  text-decoration: line-through;
}
.preview-price-note {
  font-size: 12px;
  color: #94a3b8;
}

/* ===== 弹窗尺寸扩展 ===== */
.modal-dialog-box.modal-md {
  max-width: 520px;
}

/* 分类设置：添加行 + 使用中标记 */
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
</style>
