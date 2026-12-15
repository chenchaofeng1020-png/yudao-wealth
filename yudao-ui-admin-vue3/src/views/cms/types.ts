export type UserRole = 'founder' | 'vip' | 'partner' | 'member' | 'guest';

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: UserRole;
  roleTitle: string;
  bio: string;
  joinedAt: string;
  vipExpireAt?: string;
  followingCount: number;
  followersCount: number;
  points: number;
}

export interface StockMention {
  code: string;
  name: string;
  price: string;
  change: string; // e.g. "+3.45%" or "-1.20%"
  isUp: boolean;
}

export interface Comment {
  id: string;
  author: {
    name: string;
    avatar: string;
    role: UserRole;
  };
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
}

export interface FeaturedComment {
  id: string;
  author: {
    name: string;
    role: UserRole;
    avatar?: string;
  };
  content: string;
  createdAt: string;
  likes?: number;
  isLiked?: boolean;
}

export interface Post {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    role: UserRole;
    roleTitle: string;
    badge?: string;
  };
  isPinned?: boolean;
  isVipOnly?: boolean;
  title?: string;
  content: string;
  tags: string[];
  stocks?: StockMention[];
  images?: string[];
  likes: number;
  isLiked?: boolean;
  commentsCount: number;
  sharesCount: number;
  createdAt: string;
  comments: Comment[];
  likers?: string[];
  likersCount?: number;
  featuredComment?: FeaturedComment;
  featuredComments?: FeaturedComment[];
}

export interface ColumnChapter {
  id: string;
  title: string;
  duration?: string;
  wordCount: number;
  isFreeTrial?: boolean;
  updatedAt: string;
  readCount: number;
  readerCount?: number;
  summary?: string;
  isPinned?: boolean;
  author?: string;
  tags?: string[];
  createdAt?: string;
  // 长文状态流转：草稿 / 已上架 / 已下架（未填写时默认已上架）
  status?: 'draft' | 'published' | 'archived';
  // 展示排序：数字越小越靠前，未设置按 0 处理
  sortNo?: number;
  content?: string;
  likesCount?: number;
  comments?: Comment[];
}

export interface Column {
  id: string;
  title: string;
  subtitle: string;
  cover: string;
  author: string;
  authorTitle: string;
  price: number;
  originPrice: number;
  subscriberCount: number;
  chapterCount: number;
  tags: string[];
  chapters: ColumnChapter[];
  status: 'published' | 'archived';
  // 展示排序：数字越小越靠前（专栏目录拖动排序）
  sortNo?: number;
  isCompleted?: boolean;
  leaders?: string[];
}

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  isFreeTrial: boolean;
  completed?: boolean;
  summary?: string;
  videoName?: string; // 已上传的视频文件名（演示原型仅记录文件名，不真实上传）
}

// 课程学习记录（按学员汇总：已学节数、最近学习时间，进度按课程节数折算）
export interface CourseStudyRecord {
  id: string;
  user: string;
  completedCount: number; // 已学小节数
  lastStudyAt: string; // 最近学习时间
}

// 课程状态流转：草稿 → 已上架 → 已下架（重新上架沿用原配置）
export interface Course {
  id: string;
  title: string;
  description: string;
  cover: string;
  instructor: string;
  instructorTitle: string;
  instructorAvatar?: string;
  category?: string; // 课程分类（后台「分类设置」维护，后台筛选与 C 端课程页共用）
  modules?: string[]; // 课程关键词（C 端详情页规格区展示）
  totalDuration: string;
  lessonsCount: number;
  completedLessons: number;
  price: number;
  originPrice?: number; // 划线原价，仅用于 C 端价格展示
  studentsCount: number;
  lessons: CourseLesson[];
  status: 'published' | 'draft' | 'archived';
  isFeatured?: boolean; // 精选推荐：C 端课程页首屏轮播位
  shelfTime?: string; // 首次上架时间
  orderCount?: number; // 订单数
  revenue?: number; // 课程收入（元）
  completionRate?: number; // 完课率：全体学员平均完课百分比
  avgCompletedLessons?: number; // 人均已学节数
  purchaseOrders?: LivePurchaseOrderRecord[]; // 本课购买记录（最近 5 笔）
  studyRecords?: CourseStudyRecord[]; // 学习记录（按学员汇总）
}

export interface LiveSession {
  id: string;
  title: string;
  host: string;
  hostAvatar: string;
  hostTitle: string;
  scheduledTime: string;
  status: 'live' | 'upcoming' | 'replay';
  viewersCount: number;
  description: string;
  cover: string;
  streamUrl?: string;
  replayDuration?: string;
}

// 直播观看记录（按用户汇总：观看方式、观看时长、最近观看时间）
export interface LiveViewRecord {
  id: string;
  user: string;
  phone?: string; // 用户手机号（明文展示）
  userRole?: string;
  source: 'live' | 'replay' | 'both'; // 直播间观看 / 回放观看 / 两者均看
  terminal?: '移动 H5' | 'PC Web' | 'iOS App';
  watchDuration: string; // 累计观看时长 e.g. "1小时05分钟"
  likesCount?: number; // 点赞次数
  commentsCount?: number; // 评论条数
  interactionsCount?: number; // 互动次数（评/赞）
  lastWatchAt: string; // 最近观看时间 e.g. "2026-12-06 20:15"
}

export interface LiveReservationRecord {
  id: string;
  user: string;
  phone?: string; // 用户手机号（明文展示）
  memberRole: string;
  reservedAt: string;
  remindSent: boolean;
  attendance: 'watched_live' | 'watched_replay' | 'absent';
}

export interface LiveAdminCommentRecord {
  id: string;
  user: string;
  role: 'member' | 'host' | 'assistant' | 'founder';
  content: string;
  time: string;
  featured?: boolean;
  deleted?: boolean;
  blockedSensitive?: boolean;
}

export interface LiveReplayChapter {
  timeLabel: string;
  title: string;
}

export interface LiveOnlinePoint {
  time: string;
  count: number;
  note?: string;
}

export interface LiveGuestInfo {
  name: string;
  title?: string;
}

export type LiveAccessScope = 'all_users' | 'paid_members';

export interface TencentMeetingRecord {
  id: string;
  meetingCode: string; // e.g. "215 342 596"
  title: string;
  columnTag?: string; // 直播分类：市场行情 / 板块机会 / 重点个股 / 配置思考
  columnId?: string;
  summary?: string; // AI 会议总结
  minutesMarkdown?: string; // Markdown 纪要文档（后台可编辑，C 端富文本展示）
  creator: string; // e.g. "志诚", "若琪"
  creatorAvatar?: string;
  guests?: LiveGuestInfo[]; // 特邀嘉宾（纯展示信息记录，线下与主播同框直播）
  assistants?: string[]; // 本场小助理（中控台控场与讨论区专属标签）
  accessScope?: LiveAccessScope; // 直播观看权限：全部星友（含未付费）/ 仅付费会员（含星主、合伙人、嘉宾）
  allMuted?: boolean; // 全体禁言开关
  broadcastLayout?: 'pip' | 'split' | 'camera'; // 16:9 横屏合成版式
  status: 'upcoming' | 'live' | 'interrupted' | 'finished' | 'cancelled'; // 待开始, 进行中, 信号中断, 已结束, 已取消
  orientation?: 'landscape' | 'portrait'; // 横屏 16:9 / 竖屏 9:16
  scheduledStartTime: string; // e.g. "2027-03-05 09:00"
  actualStartTime?: string; // e.g. "2026-09-17 21:01" or "——"
  autoSaveRecord?: boolean; // 下播后是否自动保存云端录播
  recordStatus?: 'none' | 'processing' | 'ready'; // 录制处理状态
  recordDuration?: string; // e.g. "1小时35分钟"
  recordUrl?: string; // 录播回放地址
  recordSize?: string; // e.g. "1.2 GB"
  joinUrl?: string; // 腾讯会议入会链接
  // 录播上架与定价（上架后 N 天内会员免费，超期需单场购买）
  isOnShelf?: boolean; // true=已上架 false=已下架 未设置=待上架
  shelfTime?: string; // 上架时间（限免期起算点）
  daysSinceShelf?: number; // 距上架天数
  replayFreeDays?: number; // 录播会员免费观看天数（0=不限免，默认7天）
  replayPrice?: number; // 单场购买价（元），同时为绑定的商城商品价格
  originPrice?: number; // 划线原价（元）
  purchasedCount?: number; // 已解锁人数（绑定商城商品销量）
  productId?: string; // 关联的商城商品 ID；未设置=按单购价自动创建虚拟商品
  isPurchased?: boolean; // C 端当前用户是否已单场解锁（由商城订单状态决定）
  participantsCount?: number; // 参会人次（腾讯会议同步）
  cover?: string; // 封面图
  // 直播推流与回放运营（直播管理后台）
  streamCode?: string; // 流名称 e.g. "live-a7xk92mf"
  pushUrl?: string; // 推流地址
  pushKey?: string; // 推流密钥
  pushDisabled?: boolean; // 直播中推流是否被后台禁用（true=已禁用）
  playUrl?: string; // 播放地址
  watchCount?: number; // 观看人数
  peakOnline?: number; // 峰值在线
  reservedCount?: number; // 预约人数
  stay15mCount?: number; // 停留 >= 15 分钟人数
  avgWatchMinutes?: number; // 人均观看时长（分钟）
  interactionsCount?: number; // 互动人数
  likesCount?: number; // 累计点赞
  replayWatchCount?: number; // 回放累计观看
  orderCount?: number; // 订单数
  replayRevenue?: number; // 回放收入（元）
  chatEnabled?: boolean;
  likeEnabled?: boolean;
  reserveEnabled?: boolean;
  pinnedNotice?: string;
  mutedUsers?: string[];
  whitelist?: string[]; // 观看白名单成员昵称
  terminalStats?: { h5: number; pc: number; ios: number };
  onlineCurve?: LiveOnlinePoint[];
  reservations?: LiveReservationRecord[];
  liveComments?: LiveAdminCommentRecord[];
  replayChapters?: LiveReplayChapter[];
  purchaseOrders?: LivePurchaseOrderRecord[]; // 本场购买记录（分页明细）
  viewRecords?: LiveViewRecord[]; // 观看记录（按用户汇总，已结束场次）
  callbackEvents?: LiveCallbackEvent[]; // 回调事件时间线（推流/断流/录制事件）
  pptDeck?: LivePptDeck; // 网页开播台上传的课件
}

export interface LivePptSlide {
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  metrics?: { label: string; value: string; note: string }[];
}

export interface LivePptDeck {
  fileName: string;
  fileType: 'ppt' | 'pdf' | 'image';
  fileSize?: string;
  slides: LivePptSlide[];
}

// 直播回调事件时间线（开播台底部展示）
export interface LiveCallbackEvent {
  time: string; // e.g. "19:02:15"
  tag: string; // 推流回调 / 断流回调 / 录制完成回调 / 场次回调
  text: string; // e.g. "推流成功 · 状态→直播中"
}

// 直播设置（页头「直播设置」弹窗维护；开播台画质档位默认取此处配置）
export interface LiveSettings {
  pushKeyPrimary: string; // 推流鉴权主 KEY
  pushKeyBackup: string; // 推流鉴权备 KEY
  playKey: string; // 播放鉴权 KEY
  callbackKey: string; // 回调鉴权 KEY
  callbackUrl: string; // 事件回调地址
  quality: 'fluent' | 'sd' | 'hd'; // 推流画质档位：流畅 / 标清 / 高清
}

// 本场购买记录（直播管理后台迷你表格）
export interface LivePurchaseOrderRecord {
  id: string; // 订单号 e.g. "TR20251128201503912"
  user: string; // 购买用户昵称
  phone?: string; // 用户手机号（明文展示）
  amount: number; // 实付金额（元）
  paidAt: string; // 支付时间 e.g. "11-28 20:15"
  status: 'paid' | 'refunded'; // 已支付 / 已退款
}

export interface MemberRecord {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  role: UserRole;
  status: 'active' | 'muted' | 'expired';
  spendTotal: number;
  joinedAt: string;
  lastActive: string;
  notes?: string;
  roleTitle?: string;
  bio?: string;
  // 会员开通信息（前端展示用）
  membershipStatus?: 'active' | 'expired';
  membershipStart?: string;
  membershipEnd?: string;
}
