import { reactive, computed } from 'vue';
import {
  learningCoursesMock,
  learningLiveMeetingsMock,
  liveCategoriesMock
} from '@/common/learningMock.js';
import { appState, isVipOrAbove } from '@/store/community.js';

const STORAGE_KEY = 'wc_learning_state_v1';

const clone = (obj) => JSON.parse(JSON.stringify(obj));

const loadPersisted = () => {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY);
    if (!raw) return null;
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch (e) {
    return null;
  }
};

const persisted = loadPersisted() || {};

export const learningState = reactive({
  liveCategories: [...liveCategoriesMock],
  liveSpotlight: clone(learningLiveMeetingsMock.spotlight),
  livePortrait: clone(learningLiveMeetingsMock.portraitLive),
  liveUpcomingList: clone(learningLiveMeetingsMock.upcomingList),
  liveReplayList: clone(learningLiveMeetingsMock.replayList),
  courses: clone(learningCoursesMock),

  // 用户状态（跨学院主页与二级详情页实时同步）
  reservedLiveIds: Array.isArray(persisted.reservedLiveIds)
    ? persisted.reservedLiveIds
    : ['tm-1'],
  purchasedReplayIds: Array.isArray(persisted.purchasedReplayIds)
    ? persisted.purchasedReplayIds
    : learningLiveMeetingsMock.replayList.filter(r => r.isPurchased).map(r => r.id),
  purchasedCourseIds: Array.isArray(persisted.purchasedCourseIds)
    ? persisted.purchasedCourseIds
    : learningCoursesMock.filter(c => c.isPurchased).map(c => c.id),
  completedLessonsMap: persisted.completedLessonsMap || {
    'course-hk-ipo': ['hk-1', 'hk-2'],
    'course-option-beginner': ['optb-1']
  },
  lastLessonMap: persisted.lastLessonMap || {
    'course-hk-ipo': 'hk-3',
    'course-option-beginner': 'optb-2'
  },
  favoriteCourseIds: Array.isArray(persisted.favoriteCourseIds)
    ? persisted.favoriteCourseIds
    : ['course-hk-ipo'],
  likedLiveIds: Array.isArray(persisted.likedLiveIds)
    ? persisted.likedLiveIds
    : [],
  liveLikeBoostMap: persisted.liveLikeBoostMap || {},
  customLiveCommentsMap: persisted.customLiveCommentsMap || {},
  courseNotesMap: persisted.courseNotesMap || {
    'course-hk-ipo': [
      {
        id: 'note-1',
        lessonId: 'hk-1',
        lessonIndex: '01',
        timestamp: '12:40',
        content: '绿鞋机制本质上是保荐人稳价安全垫，重点关注超额配售权比例与基石锁定期。',
        createdAt: '昨天 21:15'
      }
    ]
  }
});

const persistLearningState = () => {
  try {
    uni.setStorageSync(
      STORAGE_KEY,
      JSON.stringify({
        reservedLiveIds: learningState.reservedLiveIds,
        purchasedReplayIds: learningState.purchasedReplayIds,
        purchasedCourseIds: learningState.purchasedCourseIds,
        completedLessonsMap: learningState.completedLessonsMap,
        lastLessonMap: learningState.lastLessonMap,
        favoriteCourseIds: learningState.favoriteCourseIds,
        likedLiveIds: learningState.likedLiveIds,
        liveLikeBoostMap: learningState.liveLikeBoostMap,
        customLiveCommentsMap: learningState.customLiveCommentsMap,
        courseNotesMap: learningState.courseNotesMap
      })
    );
  } catch (e) {}
};

// ---------------- 课程查询与计算 ----------------
export const findCourseById = (id) => {
  return learningState.courses.find(c => c.id === id) || learningState.courses[0] || null;
};

export const isCourseUnlocked = (course) => {
  if (!course) return false;
  return Boolean(course.isPurchased || learningState.purchasedCourseIds.includes(course.id));
};

export const getCourseCompletedIds = (courseId) => {
  return learningState.completedLessonsMap[courseId] || [];
};

export const getCourseCompletedCount = (course) => {
  if (!course) return 0;
  const list = learningState.completedLessonsMap[course.id];
  if (Array.isArray(list)) return list.length;
  return course.completedLessons || 0;
};

export const getCourseProgressPct = (course) => {
  if (!course || !course.lessonsCount) return 0;
  return Math.min(100, Math.round((getCourseCompletedCount(course) / course.lessonsCount) * 100));
};

export const isLessonCompleted = (courseId, lessonId) => {
  return getCourseCompletedIds(courseId).includes(lessonId);
};

export const isCourseFavorited = (courseId) => {
  return learningState.favoriteCourseIds.includes(courseId);
};

export const cleanLessonTitle = (title = '') => {
  return String(title).replace(/^第\d+节[：:]\s*/, '');
};

// ---------------- 直播/回放查询与计算 ----------------
export const getAllLiveItems = () => {
  return [
    ...(learningState.liveSpotlight ? [learningState.liveSpotlight] : []),
    ...(learningState.livePortrait ? [learningState.livePortrait] : []),
    ...learningState.liveUpcomingList,
    ...learningState.liveReplayList
  ];
};

export const findLiveById = (id) => {
  return getAllLiveItems().find(item => item.id === id) || learningState.liveSpotlight || learningState.liveReplayList[0] || null;
};

export const isWithin7Days = (rep) => {
  return Boolean(rep && typeof rep.daysSinceShelf === 'number' && rep.daysSinceShelf <= 7);
};

export const isReplayPurchased = (rep) => {
  return Boolean(rep && (rep.isPurchased || learningState.purchasedReplayIds.includes(rep.id)));
};

export const canWatchReplay = (rep) => {
  if (!rep) return false;
  if (isReplayPurchased(rep)) return true;
  return isWithin7Days(rep) && isVipOrAbove.value;
};

export const canWatchLiveItem = (item) => {
  if (!item) return false;
  if (item.status === 'live') return isVipOrAbove.value;
  if (item.status === 'finished') return canWatchReplay(item);
  return false;
};

export const isLiveReserved = (id) => {
  return learningState.reservedLiveIds.includes(id);
};

export const isLiveLiked = (id) => {
  return learningState.likedLiveIds.includes(id);
};

export const formatShortDuration = (dur = '') => {
  const str = String(dur);
  const hMatch = str.match(/(\d+)\s*小时/);
  const mMatch = str.match(/(\d+)\s*分/);
  if (hMatch) {
    const h = hMatch[1];
    const m = mMatch ? mMatch[1].padStart(2, '0') : '00';
    return `${h}:${m}:00`;
  }
  if (mMatch) {
    return `${mMatch[1]}:00`;
  }
  return str;
};

export const unlockedCoursesList = computed(() =>
  learningState.courses.filter(c => isCourseUnlocked(c))
);

export const unlockedReplaysList = computed(() =>
  learningState.liveReplayList.filter(r => canWatchReplay(r))
);

export const unlockedTotalCount = computed(() =>
  unlockedCoursesList.value.length + unlockedReplaysList.value.length
);

// ---------------- 写操作 Actions ----------------
export const learningActions = {
  toggleLiveReserve(item) {
    if (!item) return false;
    const idx = learningState.reservedLiveIds.indexOf(item.id);
    if (idx > -1) {
      learningState.reservedLiveIds.splice(idx, 1);
      persistLearningState();
      uni.showToast({ title: '已取消开播提醒', icon: 'none' });
      return false;
    } else {
      learningState.reservedLiveIds.push(item.id);
      persistLearningState();
      uni.showToast({ title: '已预约，开播前提醒', icon: 'none' });
      return true;
    }
  },

  purchaseCourse(course) {
    if (!course) return false;
    if (!learningState.purchasedCourseIds.includes(course.id)) {
      learningState.purchasedCourseIds.push(course.id);
      persistLearningState();
    }
    uni.showToast({ title: '已解锁全部课时', icon: 'success' });
    return true;
  },

  purchaseReplay(rep) {
    if (!rep) return false;
    if (!learningState.purchasedReplayIds.includes(rep.id)) {
      learningState.purchasedReplayIds.push(rep.id);
      persistLearningState();
    }
    uni.showToast({ title: '已解锁永久回看', icon: 'success' });
    return true;
  },

  markLessonPlayed(courseId, lessonId) {
    if (!courseId || !lessonId) return;
    learningState.lastLessonMap[courseId] = lessonId;
    if (!Array.isArray(learningState.completedLessonsMap[courseId])) {
      learningState.completedLessonsMap[courseId] = [];
    }
    if (!learningState.completedLessonsMap[courseId].includes(lessonId)) {
      learningState.completedLessonsMap[courseId].push(lessonId);
    }
    persistLearningState();
  },

  toggleFavoriteCourse(courseId) {
    const idx = learningState.favoriteCourseIds.indexOf(courseId);
    if (idx > -1) {
      learningState.favoriteCourseIds.splice(idx, 1);
      persistLearningState();
      uni.showToast({ title: '已取消收藏', icon: 'none' });
      return false;
    } else {
      learningState.favoriteCourseIds.push(courseId);
      persistLearningState();
      uni.showToast({ title: '已收藏课程', icon: 'none' });
      return true;
    }
  },

  toggleLiveLike(liveId) {
    const idx = learningState.likedLiveIds.indexOf(liveId);
    if (idx > -1) {
      learningState.likedLiveIds.splice(idx, 1);
      persistLearningState();
      return false;
    } else {
      learningState.likedLiveIds.push(liveId);
      persistLearningState();
      return true;
    }
  },

  burstLiveLike(liveId) {
    if (!liveId) return 0;
    const alreadyLiked = learningState.likedLiveIds.includes(liveId);
    if (!alreadyLiked) {
      learningState.likedLiveIds.push(liveId);
    }
    const current = learningState.liveLikeBoostMap[liveId] || (alreadyLiked ? 1 : 0);
    const next = current + 1;
    learningState.liveLikeBoostMap[liveId] = next;
    persistLearningState();
    return next;
  },

  addLiveComment(liveId, content, isQuestion = false) {
    const text = String(content || '').trim();
    if (!text) return null;
    if (!Array.isArray(learningState.customLiveCommentsMap[liveId])) {
      learningState.customLiveCommentsMap[liveId] = [];
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const item = {
      id: 'lc-u-' + Date.now(),
      author: (appState.user && appState.user.name) || '星友',
      avatar: (appState.user && appState.user.avatar) || '/static/avatar_user_hd.jpg',
      role: (appState.user && appState.user.role) || 'vip',
      isSelf: true,
      time: `${hh}:${mm}`,
      isQuestion,
      content: text
    };
    learningState.customLiveCommentsMap[liveId].push(item);
    persistLearningState();
    return item;
  },

  addCourseNote(courseId, lesson, timestamp, content) {
    const text = String(content || '').trim();
    if (!text || !courseId) return null;
    if (!Array.isArray(learningState.courseNotesMap[courseId])) {
      learningState.courseNotesMap[courseId] = [];
    }
    const note = {
      id: 'note-' + Date.now(),
      lessonId: lesson ? lesson.id : '',
      lessonIndex: lesson ? lesson.index : '01',
      timestamp: timestamp || '00:00',
      content: text,
      createdAt: '刚刚'
    };
    learningState.courseNotesMap[courseId].unshift(note);
    persistLearningState();
    uni.showToast({ title: '笔记已保存', icon: 'none' });
    return note;
  }
};
