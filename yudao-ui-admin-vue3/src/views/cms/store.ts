import { reactive, computed } from 'vue';
import { User, Post, Column, Course, CourseLesson, LiveSession, MemberRecord, UserRole, TencentMeetingRecord, LiveSettings } from './types';
import { currentUserMock, demoVipUserMock, demoGuestUserMock, initialPostsMock, columnsMock, coursesMock, liveSessionsMock, membersMock, tencentMeetingsMock, liveCategoriesMock, courseCategoriesMock, mallProductsMock, liveSettingsMock } from './data';

export type AppView = 'feed' | 'column' | 'course' | 'live' | 'user' | 'admin_column' | 'admin_live' | 'admin_course' | 'admin_members' | 'admin_content';

export type FeedFilterType = 'latest' | 'trade_track' | 'market_news' | 'wealth_news' | 'topic_research' | 'essence' | 'all' | 'founder' | 'qa' | 'vip';

export type AppFlowState = 'landing' | 'paywall' | 'community';

// 全局响应式状态
export const appState = reactive({
  // 顶层流程状态：'landing' (介绍页) | 'paywall' (开通会员页) | 'community' (主星球)
  appFlowState: 'community' as AppFlowState,
  isAuthModalOpen: false,
  authModalMode: 'register' as 'login' | 'register',
  isLoggedIn: false,
  isVipMember: false,

  currentView: 'feed' as AppView,
  feedFilter: 'latest' as FeedFilterType,
  
  // 视角切换：'founder' (星主管理员视角) | 'vip' (普通会员视角) | 'guest' (注册未开通会员视角)
  currentPerspective: 'founder' as 'founder' | 'vip' | 'guest',
  
  // 当前登录用户
  user: { ...currentUserMock } as User,
  
  // 星球内容数据
  posts: [...initialPostsMock] as Post[],
  columns: [...columnsMock] as Column[],
  courses: [...coursesMock] as Course[],
  liveSessions: [...liveSessionsMock] as LiveSession[],
  members: [...membersMock] as MemberRecord[],
  tencentMeetings: [...tencentMeetingsMock] as TencentMeetingRecord[],
  // 课程分类（后台「分类设置」维护，后台筛选与 C 端课程页共用）
  courseCategories: [...courseCategoriesMock] as string[],
  // 直播分类（后台「分类设置」维护，后台筛选与 C 端直播页共用）
  liveCategories: [...liveCategoriesMock] as string[],
  // 直播设置（页头「直播设置」弹窗维护：鉴权 KEY / 事件回调地址 / 推流画质档位）
  liveSettings: { ...liveSettingsMock } as LiveSettings,
  
  // 弹窗状态
  isPublishModalOpen: false,
  isVipJoinModalOpen: false,
  isMembersModalOpen: false,
  isPostDetailModalOpen: false,
  detailPostId: null as string | null,
  readingChapter: null as { columnTitle: string; chapterTitle: string; summary: string } | null,
  activeVideoLesson: null as { courseTitle: string; lessonTitle: string } | null,
  toastMessage: '' as string,
  isLogoutModalOpen: false,
});

// 计算属性：当前用户是否具备管理权限（星主或合伙人）
export const isManager = computed(() => {
  return appState.user.role === 'founder' || appState.user.role === 'partner';
});

// 筛选后的帖子流
export const filteredPosts = computed(() => {
  if (appState.feedFilter === 'essence') {
    return appState.posts.filter(p => p.isPinned || p.likes > 200 || p.tags.includes('机构观点'));
  }
  if (appState.feedFilter === 'trade_track') {
    return appState.posts.filter(p => (p.stocks && p.stocks.length > 0) || p.tags.some(t => t.includes('策略') || t.includes('交易')));
  }
  if (appState.feedFilter === 'market_news') {
    return appState.posts.filter(p => p.tags.some(t => t.includes('市场') || t.includes('资讯') || t.includes('机构')));
  }
  if (appState.feedFilter === 'wealth_news') {
    return appState.posts.filter(p => p.tags.some(t => t.includes('红利') || t.includes('资产') || t.includes('理财')));
  }
  if (appState.feedFilter === 'topic_research') {
    return appState.posts.filter(p => p.tags.some(t => t.includes('研报') || t.includes('宏观') || t.includes('策略')));
  }
  if (appState.feedFilter === 'founder') {
    return appState.posts.filter(p => p.author.role === 'founder');
  }
  if (appState.feedFilter === 'vip') {
    return appState.posts.filter(p => p.isVipOnly);
  }
  if (appState.feedFilter === 'qa') {
    return appState.posts.filter(p => p.tags.includes('干货教学') || p.tags.includes('财报分析'));
  }
  return appState.posts;
});

// Actions
export const actions = {
  // 切换演示角色（方便体验星主管理与会员浏览体验）
  switchPerspective(role: 'founder' | 'vip' | 'guest') {
    appState.currentPerspective = role;
    if (role === 'founder') {
      Object.assign(appState.user, currentUserMock);
      actions.showToast('已切换至：星主/管理员视角（具备后台与发布特权）');
    } else if (role === 'vip') {
      Object.assign(appState.user, demoVipUserMock);
      if (appState.currentView.startsWith('admin_')) {
        appState.currentView = 'feed';
      }
      actions.showToast('已切换至：年度VIP会员视角');
    } else {
      Object.assign(appState.user, demoGuestUserMock);
      if (appState.currentView.startsWith('admin_')) {
        appState.currentView = 'feed';
      }
      actions.showToast('已切换至：注册用户视角（未开通会员，评论/提问/发布等操作将受限）');
    }
  },

  // 注册未开通会员用户触发受限操作时：提示 + 弹出开通会员弹窗
  requireVip(hint?: string) {
    if (hint) {
      actions.showToast(hint);
    }
    appState.isVipJoinModalOpen = true;
  },

  setCurrentView(view: AppView) {
    appState.currentView = view;
  },

  setFeedFilter(filter: FeedFilterType) {
    appState.feedFilter = filter;
  },

  showToast(msg: string) {
    appState.toastMessage = msg;
    setTimeout(() => {
      if (appState.toastMessage === msg) {
        appState.toastMessage = '';
      }
    }, 2800);
  },

  // 认证与会员开通流程管理
  openAuth(mode: 'login' | 'register' = 'register') {
    appState.authModalMode = mode;
    appState.isAuthModalOpen = true;
  },

  closeAuth() {
    appState.isAuthModalOpen = false;
  },

  submitAuth(phone: string = '13800008888', nickname?: string) {
    appState.isAuthModalOpen = false;
    appState.isLoggedIn = true;
    appState.user = {
      id: 'u-registered-' + Date.now().toString().slice(-4),
      name: nickname?.trim() || ('新晋星友_' + (phone.length >= 4 ? phone.slice(-4) : '8888')),
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      role: 'guest',
      roleTitle: '已注册 (未开通VIP)',
      bio: '新加入「财不外露」星球，正在开启资产配置进阶之旅。',
      joinedAt: new Date().toISOString().split('T')[0],
      vipExpireAt: '未开通',
      followingCount: 0,
      followersCount: 0,
      points: 50,
    };
    // 注册成功后直接进入星球
    appState.appFlowState = 'community';
    appState.currentView = 'feed';
    actions.showToast('🎉 注册成功！欢迎加入「财不外露」私享星球');
  },

  completePayment(tier: 'annual' | 'lifetime' = 'annual') {
    appState.isVipMember = true;
    appState.user.role = 'vip';
    appState.user.roleTitle = tier === 'lifetime' ? '终身创始合伙人' : '年度白金VIP会员';
    appState.user.vipExpireAt = tier === 'lifetime' ? '终身有效' : '2027-09-18';
    appState.currentPerspective = 'vip';
    appState.appFlowState = 'community';
    appState.currentView = 'feed';
    actions.showToast('💎 恭喜成功开通！已为您解锁「财不外露」全部私享特权');
  },

  resetFlow() {
    appState.appFlowState = 'landing';
    appState.isLoggedIn = false;
    appState.isVipMember = false;
    appState.currentPerspective = 'vip';
    appState.isLogoutModalOpen = false;
    Object.assign(appState.user, demoVipUserMock);
    actions.showToast('已安全退出登录，返回「财不外露」官方介绍页');
  },

  openLogoutModal() {
    appState.isLogoutModalOpen = true;
  },

  closeLogoutModal() {
    appState.isLogoutModalOpen = false;
  },

  confirmLogout() {
    actions.resetFlow();
  },

  skipToCommunity() {
    appState.isLoggedIn = true;
    appState.isVipMember = true;
    appState.appFlowState = 'community';
    actions.showToast('已直接进入「财不外露」私享星球');
  },

  // 动态发布
  publishPost(payload: { title: string; content: string; tags: string[]; stocks?: string[]; isVipOnly: boolean }) {
    const newPost: Post = {
      id: 'post-' + Date.now(),
      author: {
        id: appState.user.id,
        name: appState.user.name,
        avatar: appState.user.avatar,
        role: appState.user.role,
        roleTitle: appState.user.roleTitle,
        badge: appState.user.role === 'founder' ? '星主动态' : 'VIP动态',
      },
      isPinned: false,
      isVipOnly: payload.isVipOnly,
      title: payload.title || undefined,
      content: payload.content,
      tags: payload.tags.length ? payload.tags : ['理财思考'],
      stocks: payload.stocks?.map(s => ({
        code: s,
        name: s.includes('00700') ? '腾讯控股' : s.includes('600900') ? '长江电力' : '重点跟踪标的',
        price: '实时跟踪中',
        change: '+0.00%',
        isUp: true
      })),
      likes: 1,
      isLiked: true,
      commentsCount: 0,
      sharesCount: 0,
      createdAt: '刚刚',
      comments: [],
    };
    appState.posts.unshift(newPost);
    appState.isPublishModalOpen = false;
    actions.showToast('主题动态发布成功！已同步至星球信息流');
  },

  // 删除动态
  deletePost(postId: string) {
    const idx = appState.posts.findIndex(p => p.id === postId);
    if (idx !== -1) {
      appState.posts.splice(idx, 1);
      actions.showToast('动态已删除');
    }
  },

  // 点赞动态
  toggleLikePost(postId: string) {
    const post = appState.posts.find(p => p.id === postId);
    if (post) {
      if (!post.likers) {
        post.likers = [];
      }
      if (post.isLiked) {
        post.likes -= 1;
        post.isLiked = false;
        post.likers = post.likers.filter(u => u !== appState.user.name);
        if (post.likersCount) post.likersCount -= 1;
      } else {
        post.likes += 1;
        post.isLiked = true;
        if (!post.likers.includes(appState.user.name)) {
          post.likers.unshift(appState.user.name);
        }
        if (post.likersCount !== undefined) {
          post.likersCount += 1;
        } else {
          post.likersCount = post.likes;
        }
      }
    }
  },

  // 添加评论
  addComment(postId: string, text: string) {
    const post = appState.posts.find(p => p.id === postId);
    if (post && text.trim()) {
      post.comments.push({
        id: 'c-' + Date.now(),
        author: {
          name: appState.user.name,
          avatar: appState.user.avatar,
          role: appState.user.role,
        },
        content: text.trim(),
        createdAt: '刚刚',
        likes: 0,
      });
      post.commentsCount += 1;
      actions.showToast('评论已发送');
    }
  },

  // 阅读专栏
  openChapter(columnTitle: string, chapterTitle: string, summary: string) {
    appState.readingChapter = { columnTitle, chapterTitle, summary };
  },

  closeChapter() {
    appState.readingChapter = null;
  },

  // 播放课程课时
  playLesson(courseTitle: string, lessonTitle: string) {
    appState.activeVideoLesson = { courseTitle, lessonTitle };
  },

  closeLesson() {
    appState.activeVideoLesson = null;
  },

  // 会员加入/续费
  joinVip() {
    appState.user.role = 'vip';
    appState.user.roleTitle = '年度白金VIP会员';
    appState.user.vipExpireAt = '2027-09-18';
    appState.isVipMember = true;
    if (appState.currentPerspective === 'guest') {
      appState.currentPerspective = 'vip';
    }
    appState.isVipJoinModalOpen = false;
    actions.showToast('恭喜！已成功开通「财不外露」年度私享会员，全站特权已解锁');
  },

  // 管理后台：更新成员角色
  updateMemberRole(memberId: string, newRole: UserRole) {
    const m = appState.members.find(x => x.id === memberId);
    if (m) {
      m.role = newRole;
      actions.showToast(`已将 ${m.name} 的角色调整为：${newRole === 'partner' ? '合伙人' : newRole === 'vip' ? '会员' : newRole === 'guest' ? '嘉宾' : newRole === 'member' ? '普通成员' : '星主'}`);
    }
  },

  // 管理后台：禁言/解禁成员
  toggleMuteMember(memberId: string) {
    const m = appState.members.find(x => x.id === memberId);
    if (m) {
      m.status = m.status === 'muted' ? 'active' : 'muted';
      actions.showToast(`已${m.status === 'muted' ? '禁言' : '解除禁言'}成员：${m.name}`);
    }
  },

  // 管理后台：移除成员
  removeMember(memberId: string) {
    const idx = appState.members.findIndex(x => x.id === memberId);
    if (idx !== -1) {
      const name = appState.members[idx].name;
      appState.members.splice(idx, 1);
      actions.showToast(`已将成员 ${name} 移出星球`);
    }
  },

  // 管理后台：更新成员基础信息
  updateMember(memberId: string, patch: Partial<MemberRecord>) {
    const m = appState.members.find(x => x.id === memberId);
    if (m) Object.assign(m, patch);
  },

  // 管理后台：新增专栏
  createColumn(col: Partial<Column>) {
    const newCol: Column = {
      id: 'col-' + Date.now(),
      title: col.title || '《新理财研究手记》',
      subtitle: col.subtitle || '深度推演大类资产配置',
      cover: col.cover || 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&auto=format&fit=crop&q=80',
      author: appState.user.name,
      authorTitle: appState.user.roleTitle,
      price: col.price || 199,
      originPrice: (col.price || 199) * 2,
      subscriberCount: 1,
      chapterCount: 1,
      tags: ['实战专栏'],
      status: 'published',
      // 排序号越大越靠前：新专栏取当前最大值 +1，保证排在目录最前
      sortNo: Math.max(0, ...appState.columns.map(c => c.sortNo ?? 0)) + 1,
      chapters: [
        {
          id: 'ch-new-1',
          title: '发刊词：把握确定性',
          wordCount: 3200,
          status: 'published',
          updatedAt: '今天',
          readCount: 1,
          readerCount: 1,
          likesCount: 0,
          summary: '新专栏发刊词内容'
        }
      ]
    };
    appState.columns.unshift(newCol);
    actions.showToast('专栏创建成功！已在学习中心上架');
  },

  // 管理后台：下架专栏
  toggleColumnStatus(colId: string) {
    const col = appState.columns.find(c => c.id === colId);
    if (col) {
      col.status = col.status === 'published' ? 'archived' : 'published';
      actions.showToast(`专栏《${col.title}》已${col.status === 'published' ? '上架' : '下架'}`);
    }
  },

  // 管理后台：删除专栏
  deleteColumn(colId: string) {
    const idx = appState.columns.findIndex(c => c.id === colId);
    if (idx !== -1) {
      appState.columns.splice(idx, 1);
      actions.showToast('专栏已删除');
    }
  },

  // 管理后台：创建/排期新直播
  createLiveSession(live: Partial<LiveSession>) {
    const newLive: LiveSession = {
      id: 'live-' + Date.now(),
      title: live.title || '【私享直播】主题研讨与答疑',
      host: live.host || appState.user.name,
      hostAvatar: live.hostAvatar || appState.user.avatar,
      hostTitle: live.hostTitle || appState.user.roleTitle,
      scheduledTime: live.scheduledTime || '即将开播',
      status: live.status || 'upcoming',
      viewersCount: live.viewersCount || 0,
      description: live.description || '星球专属直播，聚焦大类资产与行业最新动态',
      cover: live.cover || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=80',
      streamUrl: live.streamUrl || 'rtmp://live.wealth-circle.internal/stream/' + Date.now().toString().slice(-6),
      replayDuration: live.replayDuration
    };
    appState.liveSessions.unshift(newLive);
    actions.showToast('直播排期已创建成功！');
  },

  // 管理后台：更新直播状态
  updateLiveStatus(id: string, status: 'live' | 'upcoming' | 'replay') {
    const item = appState.liveSessions.find(l => l.id === id);
    if (item) {
      item.status = status;
      const statusLabels = { live: '正在直播', upcoming: '预告中', replay: '已转为回放' };
      actions.showToast(`直播状态已更新为：${statusLabels[status]}`);
    }
  },

  // 管理后台：删除直播
  deleteLiveSession(id: string) {
    const idx = appState.liveSessions.findIndex(l => l.id === id);
    if (idx !== -1) {
      appState.liveSessions.splice(idx, 1);
      actions.showToast('直播记录已删除');
    }
  },

  // 管理后台：新建课程（保存后以「草稿」状态创建，完善目录后可上架）
  createCourse(course: Partial<Course>) {
    const picked = appState.members.find(mb => mb.name === course.instructor);
    const newCourse: Course = {
      id: 'course-' + Date.now(),
      title: course.title || '未命名课程',
      description: course.description || '',
      cover: course.cover || 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=500&auto=format&fit=crop&q=80',
      instructor: course.instructor || appState.user.name,
      instructorTitle: course.instructorTitle || picked?.roleTitle || appState.user.roleTitle,
      instructorAvatar: picked?.avatar || '',
      category: course.category || '',
      modules: course.modules || [],
      totalDuration: course.totalDuration || '—',
      lessonsCount: course.lessons ? course.lessons.length : 0,
      completedLessons: 0,
      price: course.price || 0,
      originPrice: course.originPrice,
      studentsCount: 0,
      status: 'draft',
      isFeatured: false,
      orderCount: 0,
      revenue: 0,
      lessons: course.lessons || []
    };
    appState.courses.unshift(newCourse);
    actions.showToast('课程已创建为草稿，完善目录后可上架');
  },

  // 管理后台：更新课程基础信息（设置抽屉保存）
  updateCourse(courseId: string, patch: Partial<Course>) {
    const c = appState.courses.find(item => item.id === courseId);
    if (!c) return;
    if (patch.instructor && patch.instructor !== c.instructor) {
      const picked = appState.members.find(mb => mb.name === patch.instructor);
      if (picked) {
        c.instructorTitle = picked.roleTitle || c.instructorTitle;
        c.instructorAvatar = picked.avatar || '';
      }
    }
    Object.assign(c, patch);
    if (c.lessons) c.lessonsCount = c.lessons.length;
    actions.showToast('课程信息已保存');
  },

  // 管理后台：课程状态流转（草稿/已上架/已下架），首次上架记录上架时间
  setCourseStatus(courseId: string, status: Course['status']) {
    const c = appState.courses.find(item => item.id === courseId);
    if (!c) return;
    c.status = status;
    if (status === 'published' && !c.shelfTime) {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      c.shelfTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    }
    actions.showToast(`课程《${c.title}》${status === 'published' ? '已上架，C 端立即可见' : status === 'archived' ? '已下架，C 端已隐藏' : '已转为草稿'}`);
  },

  // 管理后台：切换精选推荐（C 端课程页首屏轮播位）
  toggleCourseFeatured(courseId: string) {
    const c = appState.courses.find(item => item.id === courseId);
    if (!c) return;
    c.isFeatured = !c.isFeatured;
    actions.showToast(c.isFeatured ? `《${c.title}》已设为精选推荐，将在 C 端首屏轮播展示` : `《${c.title}》已取消精选推荐`);
  },

  // 管理后台：删除课程
  deleteCourse(courseId: string) {
    const idx = appState.courses.findIndex(c => c.id === courseId);
    if (idx !== -1) {
      appState.courses.splice(idx, 1);
      actions.showToast('课程已删除');
    }
  },

  // 管理后台：给课程添加课时
  addCourseLesson(courseId: string, lesson: Partial<CourseLesson>) {
    const c = appState.courses.find(item => item.id === courseId);
    if (c) {
      const nextNum = c.lessons.length + 1;
      const pad = nextNum < 10 ? '0' + nextNum : String(nextNum);
      const newLesson: CourseLesson = {
        id: 'ls-' + Date.now(),
        title: lesson.title || `第${pad}课：未命名课时`,
        duration: lesson.duration || '25:00',
        isFreeTrial: !!lesson.isFreeTrial,
        completed: false,
        summary: lesson.summary || '',
        videoName: lesson.videoName || ''
      };
      c.lessons.push(newLesson);
      c.lessonsCount = c.lessons.length;
      actions.showToast('小节已添加');
    }
  },

  // 管理后台：更新课时（标题/时长/试看/简介）
  updateCourseLesson(courseId: string, lessonId: string, patch: Partial<CourseLesson>) {
    const c = appState.courses.find(item => item.id === courseId);
    const l = c?.lessons.find(item => item.id === lessonId);
    if (l) {
      Object.assign(l, patch);
      actions.showToast('小节信息已保存');
    }
  },

  // 管理后台：切换小节免费试看
  toggleLessonTrial(courseId: string, lessonId: string) {
    const c = appState.courses.find(item => item.id === courseId);
    const l = c?.lessons.find(item => item.id === lessonId);
    if (l) {
      l.isFreeTrial = !l.isFreeTrial;
      actions.showToast(l.isFreeTrial ? '该小节已设为免费试看' : '该小节已取消免费试看');
    }
  },

  // 管理后台：删除课时
  deleteCourseLesson(courseId: string, lessonId: string) {
    const c = appState.courses.find(item => item.id === courseId);
    if (c) {
      const idx = c.lessons.findIndex(l => l.id === lessonId);
      if (idx !== -1) {
        c.lessons.splice(idx, 1);
        c.lessonsCount = c.lessons.length;
        actions.showToast('小节已删除');
      }
    }
  },

  // ===== 课程分类设置 =====
  // 保存分类列表（整体替换，去空去重）
  applyCourseCategories(list: string[]) {
    const cleaned = Array.from(new Set(list.map(s => s.trim()).filter(Boolean)));
    if (cleaned.length === 0) {
      actions.showToast('请至少保留一个分类');
      return;
    }
    appState.courseCategories = cleaned;
    actions.showToast('分类设置已保存');
  },

  // 星球成员弹窗
  openMembersModal() {
    appState.isMembersModalOpen = true;
  },
  closeMembersModal() {
    appState.isMembersModalOpen = false;
  },

  // 主题详情弹窗
  openPostDetail(postId: string) {
    appState.detailPostId = postId;
    appState.isPostDetailModalOpen = true;
  },
  closePostDetail() {
    appState.isPostDetailModalOpen = false;
    appState.detailPostId = null;
  },

  // 删除腾讯会议记录
  deleteTencentMeeting(id: string) {
    const idx = appState.tencentMeetings.findIndex(m => m.id === id);
    if (idx !== -1) {
      const title = appState.tencentMeetings[idx].title;
      appState.tencentMeetings.splice(idx, 1);
      actions.showToast(`已删除会议记录：${title.slice(0, 16)}...`);
    }
  },

  // 重置演示会议数据
  resetTencentMeetings() {
    appState.tencentMeetings = [...tencentMeetingsMock];
    actions.showToast('腾讯会议排期与录制数据已重置');
  },

  // 录播上架
  shelfMeetingReplay(meetingId: string, config?: {
    replayFreeDays?: number;
    replayPrice?: number;
    originPrice?: number;
    cover?: string;
    summary?: string;
  }) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;

    const isFirstShelf = meeting.isOnShelf !== true; // 首次上架才起算免费期，重新上架沿用原绑定
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const shelfTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    meeting.isOnShelf = true;
    if (typeof config?.replayFreeDays === 'number') {
      meeting.replayFreeDays = Math.max(0, Math.round(config.replayFreeDays));
    }
    if (typeof config?.replayPrice === 'number') meeting.replayPrice = config.replayPrice;
    if (!meeting.replayPrice) meeting.replayPrice = 49; // 未配置价格时给默认单购价，可在设置中修改
    if (config?.originPrice !== undefined) meeting.originPrice = config.originPrice;
    if (config?.cover) meeting.cover = config.cover;
    if (config?.summary !== undefined) meeting.summary = config.summary;
    if (isFirstShelf) {
      meeting.shelfTime = shelfTime;
      meeting.daysSinceShelf = 0;
    }

    const freeDays = meeting.replayFreeDays ?? 7;
    actions.showToast(isFirstShelf
      ? `✅ 录播已上架，单购价 ¥${meeting.replayPrice}${freeDays > 0 ? `，会员限免 ${freeDays} 天自即日起算` : '（不限免）'}`
      : `✅ 录播已重新上架，免费期沿用原上架时间（${meeting.shelfTime}）`);
  },

  // 录播下架：C 端回放画廊不再展示，历史配置保留
  unshelfMeetingReplay(meetingId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (meeting) {
      meeting.isOnShelf = false;
      actions.showToast(`已下架录播：《${meeting.title.slice(0, 16)}...》`);
    }
  },

  // 保存录播的编辑内容（分类 / 主讲人 / 封面 / 简介 / AI 纪要 / 定价 / 关联商城商品）
  updateMeetingReplayConfig(meetingId: string, patch: {
    columnTag?: string;
    creator?: string;
    creatorAvatar?: string;
    replayPrice?: number;
    originPrice?: number;
    replayFreeDays?: number;
    summary?: string;
    cover?: string;
    minutesMarkdown?: string;
    productId?: string;
  }) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;
    if (patch.columnTag !== undefined) meeting.columnTag = patch.columnTag;
    if (patch.creator !== undefined) meeting.creator = patch.creator;
    if (patch.creatorAvatar !== undefined) meeting.creatorAvatar = patch.creatorAvatar || undefined;
    if (typeof patch.replayPrice === 'number') meeting.replayPrice = patch.replayPrice;
    if (patch.originPrice !== undefined) meeting.originPrice = patch.originPrice;
    if (typeof patch.replayFreeDays === 'number') meeting.replayFreeDays = Math.max(0, Math.round(patch.replayFreeDays));
    if (patch.summary !== undefined) meeting.summary = patch.summary;
    if (patch.cover) meeting.cover = patch.cover;
    if (patch.minutesMarkdown !== undefined) meeting.minutesMarkdown = patch.minutesMarkdown;
    if (patch.productId !== undefined) meeting.productId = patch.productId;
    actions.showToast('已保存修改，C 端将同步更新');
  },

  // ===== 直播场次状态流转（取消 / 结束 / 推流开关） =====
  // 取消直播：仅待开播场次，状态置为「已取消」
  cancelLiveSession(meetingId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting || meeting.status !== 'upcoming') return;
    meeting.status = 'cancelled';
    const shortTitle = meeting.title.length > 18 ? meeting.title.slice(0, 18) + '...' : meeting.title;
    actions.showToast(`已取消直播：《${shortTitle}》`);
  },

  // 开始直播：待开播场次在网页开播台点击开播后进入「直播中」
  startLiveSession(meetingId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;
    if (meeting.status === 'upcoming' || meeting.status === 'interrupted') {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      meeting.status = 'live';
      meeting.pushDisabled = false;
      if (!meeting.actualStartTime || meeting.actualStartTime === '——') {
        meeting.actualStartTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      }
      if (!meeting.watchCount) meeting.watchCount = 68;
      if (!meeting.callbackEvents) meeting.callbackEvents = [];
      meeting.callbackEvents.push({
        time: `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
        tag: '推流回调',
        text: '网页开播台推流成功 · 状态→直播中'
      });
      actions.showToast('已开始直播，观众端现可实时观看');
    }
  },

  // 结束直播：直播中或信号中断场次；结束后自动生成 mock 录制信息，回放进入「待上架」
  endLiveSession(meetingId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting || (meeting.status !== 'live' && meeting.status !== 'interrupted')) return;
    meeting.status = 'finished';
    meeting.actualStartTime = meeting.actualStartTime && meeting.actualStartTime !== '——'
      ? meeting.actualStartTime
      : meeting.scheduledStartTime;
    if (meeting.autoSaveRecord === false) {
      meeting.recordStatus = 'none';
      meeting.watchCount = meeting.watchCount || 200 + Math.floor(Math.random() * 600);
      meeting.peakOnline = Math.round(meeting.watchCount * 1.04);
      meeting.pushDisabled = false;
      actions.showToast('直播已结束（未开启自动保存录播）');
      return;
    }
    const minutes = 60 + Math.floor(Math.random() * 70); // 60~129 分钟
    meeting.recordStatus = 'ready';
    meeting.recordDuration = `${Math.floor(minutes / 60)}小时${String(minutes % 60).padStart(2, '0')}分钟`;
    meeting.recordSize = `${(1.0 + Math.random()).toFixed(2)} GB`;
    meeting.recordUrl = `https://cdn.wealth-circle.com/live/rec_${meeting.meetingCode || meeting.id}.mp4`;
    meeting.watchCount = meeting.watchCount || 200 + Math.floor(Math.random() * 600);
    meeting.peakOnline = Math.round(meeting.watchCount * 1.04);
    meeting.pushDisabled = false;
    actions.showToast('直播已结束，录制文件已生成，回放进入「待上架」');
  },

  // 禁用/恢复推流：仅直播中/中断场次
  togglePushStream(meetingId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;
    meeting.pushDisabled = !meeting.pushDisabled;
    if (meeting.pushDisabled && meeting.status === 'live') {
      meeting.status = 'interrupted';
    } else if (!meeting.pushDisabled && meeting.status === 'interrupted') {
      meeting.status = 'live';
    }
    actions.showToast(meeting.pushDisabled ? '已禁用本场推流，推流端已断开（状态→信号中断）' : '已恢复本场推流，状态→直播中');
  },

  // 重新查询云端录制 或 手动上传 MP4 替换成片（保留原订单与首次上架免费期）
  fixReplayRecordSource(meetingId: string, payload?: { duration?: string; size?: string; mode?: 'sync' | 'upload' }) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;
    meeting.recordStatus = 'ready';
    meeting.recordDuration = payload?.duration || meeting.recordDuration || '1小时28分钟';
    meeting.recordSize = payload?.size || meeting.recordSize || '1.16 GB';
    meeting.recordUrl = `https://cdn.wealth-circle.com/live/rec_${meeting.meetingCode || meeting.id}_v2.mp4`;
    actions.showToast(payload?.mode === 'upload'
      ? 'MP4 视频已上传转码并关联回放，原订单与限免期保持不变'
      : '已从云点播同步最新录制文件，可前往上架定价');
  },

  // 直播中控台：发布置顶公告
  publishLiveNotice(meetingId: string, notice: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;
    meeting.pinnedNotice = notice.trim();
    actions.showToast(meeting.pinnedNotice ? '置顶公告已同步推送至全部在线观众' : '已清空直播间置顶公告');
  },

  // 直播中控台：精选 / 删除讨论 / 禁言 / 代发回复
  toggleCommentFeatured(meetingId: string, commentId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    const cmt = meeting?.liveComments?.find(c => c.id === commentId);
    if (!cmt) return;
    cmt.featured = !cmt.featured;
    actions.showToast(cmt.featured ? '已标为精选提问' : '已取消精选');
  },

  deleteLiveComment(meetingId: string, commentId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    const cmt = meeting?.liveComments?.find(c => c.id === commentId);
    if (!cmt) return;
    cmt.deleted = true;
    actions.showToast('已删除该条评论，三端同步移除');
  },

  sendAdminLiveComment(meetingId: string, role: 'host' | 'assistant', content: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    const text = content.trim();
    if (!meeting || !text) return;
    if (!meeting.liveComments) meeting.liveComments = [];
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const assistantName = meeting.assistants?.[0] || '小助理-安安';
    meeting.liveComments.push({
      id: `cmt-adm-${Date.now()}`,
      user: role === 'host' ? meeting.creator : assistantName,
      role,
      content: text,
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}`
    });
    actions.showToast(role === 'host' ? '已以主讲身份发送' : '已以小助理身份发送');
  },

  toggleAllMuted(meetingId: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;
    meeting.allMuted = !meeting.allMuted;
    actions.showToast(meeting.allMuted ? '已开启全体禁言（主讲与小助理仍可发言）' : '已关闭全体禁言');
  },

  toggleMuteLiveUser(meetingId: string, userName: string) {
    const meeting = appState.tencentMeetings.find(m => m.id === meetingId);
    if (!meeting) return;
    if (!meeting.mutedUsers) meeting.mutedUsers = [];
    const idx = meeting.mutedUsers.indexOf(userName);
    if (idx === -1) {
      meeting.mutedUsers.push(userName);
      actions.showToast(`已将「${userName}」本场禁言（不影响星球发帖）`);
    } else {
      meeting.mutedUsers.splice(idx, 1);
      actions.showToast(`已解除「${userName}」禁言`);
    }
  },

  // ===== 直播分类设置 =====
  // 保存分类列表（整体替换，去空去重）
  applyLiveCategories(list: string[]) {
    const cleaned = Array.from(new Set(list.map(s => s.trim()).filter(Boolean)));
    if (cleaned.length === 0) {
      actions.showToast('请至少保留一个分类');
      return;
    }
    appState.liveCategories = cleaned;
    actions.showToast('分类设置已保存');
  },

  // ===== 直播设置（鉴权 KEY / 事件回调地址 / 画质档位） =====
  // 整体保存直播设置；开播台画质档位默认取此处配置
  applyLiveSettings(patch: LiveSettings) {
    appState.liveSettings = { ...patch };
    actions.showToast('直播设置已保存，鉴权 KEY 与画质配置已生效');
  }
};
