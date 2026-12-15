import { User, Post, Column, Course, LiveSession, MemberRecord, TencentMeetingRecord, LiveSettings, LivePurchaseOrderRecord, CourseStudyRecord, LiveViewRecord } from './types';
import avatarMark from './assets/avatar_mark.png';
import avatarRich from './assets/avatar_rich.png';
import avatarJohn from './assets/avatar_john.png';
import avatarJerry from './assets/avatar_jerry.png';

export const pinnedNoticesMock = [
  {
    id: 'pin-1',
    text: '【📣9.17会员直播｜加息如期兑现，AI放缓如期放鸽】本期直播将为大家带来：• 近期市况点评与分析 • 宏...'
  },
  {
    id: 'pin-2',
    text: '「图片」【🧧新人必看】点击链接了解→ 🔗【财不外露】知识星球全景介绍 → 🔗【财不外露】星球新手使...'
  },
  {
    id: 'pin-3',
    text: '「图片」【🌟财不外露星球组合】 📌 组合完整介绍：点击查看→ 🔗【星球组合】财不外露星球组合全拆解...'
  }
];

export const currentUserMock: User = {
  id: 'u-founder',
  name: '老林说宏观',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  role: 'founder',
  roleTitle: '星主 / 资深宏观对冲基金经理',
  bio: '20年二级市场投研老兵，专注全天候大类资产配置与高安全边际投资。财不外露，静水流深。',
  joinedAt: '2024-01-01',
  vipExpireAt: '2099-12-31',
  followingCount: 18,
  followersCount: 14280,
  points: 8640,
};

export const demoVipUserMock: User = {
  id: 'u-vip-01',
  name: '远山求道',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  role: 'vip',
  roleTitle: '年度白金会员',
  bio: '实体创业者，长期价值定投践行者，在不确定性中寻找确定性复利。',
  joinedAt: '2024-03-15',
  vipExpireAt: '2027-03-15',
  followingCount: 35,
  followersCount: 129,
  points: 1250,
};

export const demoGuestUserMock: User = {
  id: 'u-guest-01',
  name: '新晋星友_8888',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  role: 'guest',
  roleTitle: '已注册 (未开通VIP)',
  bio: '新加入「财不外露」星球，正在开启资产配置进阶之旅。',
  joinedAt: '2026-09-20',
  vipExpireAt: '未开通',
  followingCount: 0,
  followersCount: 0,
  points: 50,
};

export const initialPostsMock: Post[] = [
  {
    id: 'post-mark',
    author: {
      id: 'u-mark',
      name: 'Mark',
      avatar: avatarMark,
      role: 'vip',
      roleTitle: '资深策略分析师',
    },
    isPinned: false,
    isVipOnly: false,
    title: '美国消费大超预期，经济韧性十足',
    content: `美国8月零售销售环比增长 1.2%，明显高于市场预期的0.8%，7月则由下降0.6%修正为下降0.5%。更重要的是，用于 GDP核算的“控制组”零售销售环比增长 1.4%，创2024年9月以来最大增幅，远高于预期的0.4%。\n\n消费增长也较为广泛：线上销售增长2.6%，电子产品增长1.6%，餐饮消费增长1.2%。虽然汽油价格上涨推动加油站销售增长3.1%，但剔除汽油后，整体零售销售仍增长1.1%。`,
    tags: ['市场资讯', '宏观市场'],
    likes: 31,
    isLiked: false,
    commentsCount: 19,
    sharesCount: 8,
    createdAt: '2026-09-17 16:42',
    likers: ['SYY', '不要辣椒', '玉面飞龙', 'melody', 'Star', '一v莉', 'Abb', '秋单', '盒儿云', '彬彬'],
    likersCount: 31,
    featuredComment: {
      id: 'fc-mark',
      author: {
        name: 'Mark',
        role: 'vip',
      },
      content: '“控制组”零售销售，指的是剔除汽车、汽油、建材和餐饮后，美国居民更真实、更稳定的零售销售。',
      createdAt: '2026-09-17 17:28',
      likes: 5,
      isLiked: false,
    },
    comments: [
      {
        id: 'c-mark-1',
        author: {
          name: '稳健老张',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
          role: 'vip',
        },
        content: '数据拉长到百年维度的视角太有启发了，不能刻舟求剑！',
        createdAt: '1小时前',
        likes: 14,
      }
    ]
  },
  {
    id: 'post-1',
    author: {
      id: 'u-founder',
      name: '老林说宏观',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'founder',
      roleTitle: '星主',
      badge: '主理人置顶',
    },
    isPinned: true,
    isVipOnly: false,
    title: '【老林深度】全球降息大周期启动：为什么防御性红利资产仍然是压舱石？',
    content: `随着海外宏观流动性拐点确立，国内市场资金对于“确定性股息现金流”的偏好没有发生根本逆转。\n\n很多星友在问：弹性成长股起来了，红利低波还要不要留？\n我的核心结论是：**任何时候都不要清空你的底仓压舱石**。进攻靠认知，防守靠纪律。建议按照 4:3:3 仓位模型分布（高股息类现金流资产 40%，出海及核心科技资产 30%，海外宽基与流动性储备 30%）。\n\n下周二晚我们将在直播间详细推演四季度资金流向与安全边际打分表。`,
    tags: ['宏观策略', '大类资产配置', '红利低波'],
    stocks: [
      { code: '000015', name: '红利低波ETF', price: '1.142', change: '+0.48%', isUp: true },
      { code: '600900', name: '长江电力', price: '30.15', change: '+1.12%', isUp: true },
      { code: '.IXIC', name: '纳斯达克', price: '18074.5', change: '+0.84%', isUp: true }
    ],
    likes: 342,
    isLiked: false,
    commentsCount: 58,
    sharesCount: 29,
    createdAt: '2026-09-22 09:30',
    likers: ['远山求道', '稳健老张', '理财小周', '资产配置小陈', '苏若曦', '林晨', '张启明', '静水流深'],
    likersCount: 42,
    featuredComment: {
      id: 'fc-1',
      author: {
        name: '老林说宏观',
        role: 'founder',
      },
      content: '补充说明：下周二直播间演示的资金流向表已上传至内部资料库，VIP会员可在“学习专区”直接下载。',
      createdAt: '1小时前',
      likes: 12,
      isLiked: false,
    },
    comments: [
      {
        id: 'c-1',
        author: {
          name: '稳健老张',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
          role: 'vip',
        },
        content: '林总说得极对，牛市更需要纪律！去年追高科技股吃过大亏，今年靠长电和红利ETF吃到了稳稳的幸福。',
        createdAt: '1小时前',
        likes: 19,
      },
      {
        id: 'c-2',
        author: {
          name: '理财小周',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
          role: 'guest',
        },
        content: '期待周二晚上的直播，已经设置好日历提醒了！',
        createdAt: '30分钟前',
        likes: 6,
      }
    ]
  },
  {
    id: 'post-2',
    author: {
      id: 'u-founder',
      name: '老林说宏观',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'founder',
      roleTitle: '星主',
    },
    isPinned: false,
    isVipOnly: true,
    title: '【VIP专属研报】2026 Q4 极度精选：12家具备自由现金流定价优势的港股/A股底仓标的',
    content: `【本贴为财不外露·私享星球VIP专享】\n\n在估值体系重塑的大背景下，单纯依靠市盈率（PE）已不能有效度量下行风险。我们团队历时两周，通过剔除应收账款粉饰与过度资本开支，筛选出近5年自由现金流（FCF）复合收益率大于 8.5% 的核心底仓清单。\n\n清单包含：\n1. 高端装备与出海隐形冠军（3家）\n2. 具备定价垄断权的公用与资源品（4家）\n3. 平台型科技现金奶牛（5家）\n具体买入估值底及股息率安全阈值请查看内部附件表格。`,
    tags: ['VIP独享', '底仓标的', '自由现金流'],
    stocks: [
      { code: '00700.HK', name: '腾讯控股', price: '412.80', change: '+2.18%', isUp: true },
      { code: '601857', name: '中国石油', price: '8.45', change: '-0.35%', isUp: false }
    ],
    likes: 218,
    isLiked: true,
    commentsCount: 36,
    sharesCount: 15,
    createdAt: '2026-09-21 15:30',
    comments: [
      {
        id: 'c-3',
        author: {
          name: '资产配置小陈',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
          role: 'vip',
        },
        content: '附件已下载并认真阅读，清单里的估值锚点给得太精准了，省去了几十个小时看财报的繁琐工作！',
        createdAt: '昨天 18:20',
        likes: 12,
      }
    ]
  },
  {
    id: 'post-3',
    author: {
      id: 'u-assistant',
      name: '陈清（投研助教）',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      role: 'guest',
      roleTitle: '内容助教 / 注册特许金融分析师',
    },
    isPinned: false,
    isVipOnly: false,
    title: '答星友问：如何看懂上市公司现金流量表里的“含金量”？',
    content: `今天在提问区有位同学问：为什么有些公司利润表净利润很高，但股价连跌三年？\n\n答案就在**“销售商品、提供劳务收到的现金 / 营业收入”**这个比率上。如果这个比率长期低于 90%，说明大量利润都是应收账款（白条），在产业链中没有议价权。\n\n真正的好生意，是像自来水厂或某些龙头消费品一样：一手交钱，一手交货，甚至可以预收经销商货款！这就是我们常说的“无息杠杆”。大家可以在专栏第三讲《财报透视》中查看详细案例分析。`,
    tags: ['财报分析', '干货教学', '现金流'],
    likes: 189,
    isLiked: false,
    commentsCount: 22,
    sharesCount: 18,
    createdAt: '2026-09-20 10:15',
    comments: []
  }
];

export const columnsMock: Column[] = [
  {
    id: 'col-ai-1',
    title: '「AI产业」剖析',
    subtitle: '理清AI产业链结构与投资脉络',
    cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80',
    author: '志诚 / 若琪',
    authorTitle: 'AI前沿科技投研组',
    price: 399,
    originPrice: 799,
    subscriberCount: 1520,
    chapterCount: 2,
    tags: ['AI产业', '算力底座', '商业模式'],
    status: 'published',
    isCompleted: true,
    leaders: ['若琪', '志诚'],
    chapters: [
      {
        id: 'ch-ai-1',
        title: '全球 AI 算力基础设施与芯片产业链全景深度剖析',
        wordCount: 3820,
        status: 'published',
        updatedAt: '2026-09-02 14:30',
        createdAt: '2026-09-02 14:30',
        readCount: 1520,
        readerCount: 860,
        likesCount: 98,
        summary: '从先进制程、高带宽内存(HBM)到先进封装(CoWoS)，深度拆解算力底座的供需结构、成本曲线与关键瓶颈点。',
        author: '志诚',
        tags: ['算力底座', '半导体', '投资脉络'],
        content: '## 一、市场状态：广度、风险与仓位\n\n本轮美股行情的核心矛盾不在于指数点位，而在于**市场广度**与**风险偏好**的匹配程度。\n\n- 广度指标：新高个股数量持续扩张，行情质量健康\n- 风险指标：期权偏度与VIX期货期限结构处于温和区间\n- 仓位建议：维持标配略偏高，逢回调加仓优质算力龙头\n\n## 二、产业链关键瓶颈\n\n先进封装（CoWoS）产能依旧是2026年算力供给的最大约束，预计供需缺口将维持至明年下半年。',
        comments: [
          {
            id: 'cmt-ai-1-1',
            author: { name: 'Rich', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80', role: 'vip' },
            content: '宏观大盘的指标分析已经完结，接下来会进行行业和企业端的指标拆解了！',
            createdAt: '2026-09-24 18:30',
            likes: 12
          },
          {
            id: 'cmt-ai-1-2',
            author: { name: 'Emily', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80', role: 'member' },
            content: '券商行情软件有哪些？',
            createdAt: '2026-09-24 21:23',
            likes: 5
          }
        ]
      },
      {
        id: 'ch-ai-2',
        title: '大模型 Infra 与云厂商 AI 原生重构的商业化路径',
        wordCount: 2640,
        status: 'draft',
        updatedAt: '2026-09-12 10:15',
        readCount: 0,
        readerCount: 0,
        likesCount: 0,
        summary: '探讨全球公有云巨头从传统 IaaS 向 AI PaaS/MaaS 转型的盈利模式，以及私有化算力租赁市场的演变。',
        author: '若琪',
        tags: ['云厂商', 'MaaS', '商业模式']
      },
      {
        id: 'ch-ai-3',
        title: '边缘侧大模型落地：手机、PC 与具身智能机器人的供应链机遇',
        wordCount: 3100,
        status: 'archived',
        updatedAt: '2026-09-15 16:20',
        createdAt: '2026-09-15 16:20',
        readCount: 650,
        readerCount: 380,
        likesCount: 32,
        summary: '端侧 NPU 算力提升带来的消费电子换机周期与核心零部件价值量拆解。',
        author: '若琪',
        tags: ['端侧AI', '消费电子']
      }
    ]
  },
  {
    id: 'col-ai-2',
    title: '「AI趋势」解析',
    subtitle: '多模态演进与边缘AI终端爆发趋势',
    cover: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=500&auto=format&fit=crop&q=80',
    author: '若琪',
    authorTitle: '前沿科技研究员',
    price: 299,
    originPrice: 599,
    subscriberCount: 840,
    chapterCount: 1,
    tags: ['AI趋势', '边缘计算'],
    status: 'published',
    isCompleted: false,
    leaders: ['若琪'],
    chapters: [
      {
        id: 'ch-ai-3',
        title: '边缘侧大模型落地：手机、PC 与具身智能机器人的供应链机遇',
        wordCount: 3100,
        status: 'archived',
        updatedAt: '2026-09-15 16:20',
        createdAt: '2026-09-15 16:20',
        readCount: 650,
        readerCount: 380,
        likesCount: 32,
        summary: '端侧 NPU 算力提升带来的消费电子换机周期与核心零部件价值量拆解。',
        author: '若琪',
        tags: ['端侧AI', '消费电子']
      }
    ]
  },
  {
    id: 'col-ai-3',
    title: '「公司解构」洞察',
    subtitle: '全球科技巨头财报与商业模式穿透',
    cover: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&auto=format&fit=crop&q=80',
    author: '志诚',
    authorTitle: '美股资深分析师',
    price: 399,
    originPrice: 799,
    subscriberCount: 720,
    chapterCount: 1,
    tags: ['公司解构', '科技巨头'],
    status: 'published',
    isCompleted: false,
    leaders: ['志诚'],
    chapters: [
      {
        id: 'ch-ai-4',
        title: '英伟达 vs 谷歌自研 TPU：生态壁垒与护城河实战评估',
        duration: '25分钟',
        wordCount: 4200,
        isFreeTrial: false,
        updatedAt: '2026-09-10 11:30',
        createdAt: '2026-09-10 11:30',
        readCount: 1120,
        readerCount: 640,
        summary: 'CUDA 开发者生态如何构建起最坚固的算力护城河，自研芯片突围难在何处。',
        isPinned: true,
        author: '志诚',
        tags: ['英伟达', 'CUDA生态']
      }
    ]
  },
  {
    id: 'col-ai-4',
    title: '「投资策略」实战',
    subtitle: '科技股估值重构与波段配置模型',
    cover: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=500&auto=format&fit=crop&q=80',
    author: '若琪 / 志诚',
    authorTitle: '策略合伙人',
    price: 499,
    originPrice: 999,
    subscriberCount: 310,
    chapterCount: 0,
    tags: ['投资策略', '估值模型'],
    status: 'published',
    isCompleted: false,
    leaders: ['若琪', '志诚'],
    chapters: []
  },
  {
    id: 'col-ai-5',
    title: '「数据趋势」解析',
    subtitle: '全网开发者与模型调用量高频监测',
    cover: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=500&auto=format&fit=crop&q=80',
    author: '若琪',
    authorTitle: '量化数据工程师',
    price: 299,
    originPrice: 599,
    subscriberCount: 260,
    chapterCount: 0,
    tags: ['数据趋势', '高频数据'],
    status: 'published',
    isCompleted: false,
    leaders: ['若琪'],
    chapters: []
  },
  {
    id: 'col-ai-6',
    title: '「金融产品」分析',
    subtitle: '科技创新主题公募、ETF 与期权避险工具',
    cover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&auto=format&fit=crop&q=80',
    author: '志诚',
    authorTitle: '特许金融分析师',
    price: 299,
    originPrice: 599,
    subscriberCount: 410,
    chapterCount: 0,
    tags: ['ETF', '期权避险'],
    status: 'published',
    isCompleted: false,
    leaders: ['志诚'],
    chapters: []
  },
  {
    id: 'col-ai-7',
    title: '「底层资产」剖析',
    subtitle: '高确定性核心现金流与关键技术节点',
    cover: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?w=500&auto=format&fit=crop&q=80',
    author: '若琪',
    authorTitle: '前沿产业顾问',
    price: 399,
    originPrice: 799,
    subscriberCount: 520,
    chapterCount: 0,
    tags: ['底层资产', '高确定性'],
    status: 'published',
    isCompleted: true,
    leaders: ['若琪'],
    chapters: []
  },
  {
    id: 'col-ai-8',
    title: '其他',
    subtitle: '未归类前沿专题与研讨记录',
    cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&auto=format&fit=crop&q=80',
    author: '财不外露教研组',
    authorTitle: '教研团队',
    price: 99,
    originPrice: 199,
    subscriberCount: 180,
    chapterCount: 0,
    tags: ['散篇专题'],
    status: 'published',
    isCompleted: false,
    leaders: ['教研组'],
    chapters: []
  },
  {
    id: 'col-1',
    title: '《严肃理财：从零搭建全天候家庭资产负债表》',
    subtitle: '告别盲目跟风，掌握机构级资产配置、现金流推演与风险隔离心法',
    cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&auto=format&fit=crop&q=80',
    author: '老林说宏观',
    authorTitle: '星主 / 20年基金经理',
    price: 299,
    originPrice: 599,
    subscriberCount: 894,
    chapterCount: 12,
    tags: ['家庭资产配置', '全天候策略', '硬核干货'],
    status: 'published',
    chapters: [
      { id: 'ch-1', title: '发刊词：为什么在不确定年代，财不外露是最高级的投资智慧？', duration: '15分钟', wordCount: 3600, isFreeTrial: true, updatedAt: '2024-02-01', readCount: 3820, summary: '阐述严肃理财底层认知与普通投资者的三大陷阱' },
      { id: 'ch-2', title: '第01讲：资产负债表体检——你的资产真的能产生正向现金流吗？', duration: '22分钟', wordCount: 5200, isFreeTrial: true, updatedAt: '2024-02-05', readCount: 2910, summary: '实操表格教学：梳理沉睡资产与致命负债' },
      { id: 'ch-3', title: '第02讲：全天候资产配置框架：股、债、商品与流动性的动态平衡', duration: '28分钟', wordCount: 6800, isFreeTrial: false, updatedAt: '2024-02-12', readCount: 1650, summary: '深度解析桥水全天候模型如何本土化改造' },
      { id: 'ch-4', title: '第03讲：避开流动性黑洞：三层安全防御池与应急机制', duration: '18分钟', wordCount: 4500, isFreeTrial: false, updatedAt: '2024-02-19', readCount: 1420, summary: '极端市场波动下的现金流护城河' },
      { id: 'ch-5', title: '第04讲：大额现金管理与海外低波工具实用图谱', duration: '24分钟', wordCount: 5800, isFreeTrial: false, updatedAt: '2024-02-26', readCount: 1205, summary: '美债ETF、大额存单与货币基金组合配置' }
    ]
  },
  {
    id: 'col-2',
    title: '《财报透视实战：避开财务粉饰与识别真正护城河》',
    subtitle: '教你像审计师一样拆解三大报表，一眼看穿“假白马”与“真印钞机”',
    cover: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&auto=format&fit=crop&q=80',
    author: '陈清（投研助教）',
    authorTitle: '注册特许金融分析师 / 前四大会计师',
    price: 199,
    originPrice: 399,
    subscriberCount: 620,
    chapterCount: 10,
    tags: ['财报分析', '避雷指南', '价值挖掘'],
    status: 'published',
    chapters: [
      { id: 'ch-201', title: '试读讲：读懂财报是普通投资者唯一的“透视眼”', duration: '12分钟', wordCount: 3100, isFreeTrial: true, updatedAt: '2024-03-01', readCount: 2200, summary: '为什么看K线赔钱，看财报才能睡好觉' },
      { id: 'ch-202', title: '第01讲：资产负债表黑洞——商誉与应收账款的达摩克利斯之剑', duration: '25分钟', wordCount: 5900, isFreeTrial: false, updatedAt: '2024-03-08', readCount: 980, summary: '经典暴雷案例深度还原与识别指标' }
    ]
  },
  {
    id: 'col-3',
    title: '《宏观流动性与周期定投心法》',
    subtitle: '把握美联储与央行货币脉搏，在周期底部拾起带血的廉价筹码',
    cover: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?w=500&auto=format&fit=crop&q=80',
    author: '老林说宏观',
    authorTitle: '星主',
    price: 359,
    originPrice: 699,
    subscriberCount: 450,
    chapterCount: 8,
    tags: ['周期律', '货币流动性', '逆向定投'],
    status: 'published',
    chapters: [
      { id: 'ch-301', title: '先导课：万物皆周期，顺应周期的力量', duration: '18分钟', wordCount: 4100, isFreeTrial: true, updatedAt: '2024-03-10', readCount: 1800, summary: '信贷周期与美林时钟的现代演变' }
    ]
  },
  {
    id: 'col-4',
    title: '《大类资产防御图谱：红利与固收+实操》',
    subtitle: '解析美债、红利低波与高息工具，打造穿越熊市的永续现金流盾牌',
    cover: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=500&auto=format&fit=crop&q=80',
    author: '老林说宏观',
    authorTitle: '星主',
    price: 269,
    originPrice: 538,
    subscriberCount: 512,
    chapterCount: 9,
    tags: ['红利低波', '固收防守', '现金流'],
    status: 'published',
    chapters: [
      { id: 'ch-401', title: '发刊词：防守是投资的第一美德', duration: '14分钟', wordCount: 3300, isFreeTrial: true, updatedAt: '2024-03-15', readCount: 1540, summary: '如何用红利低波对抗不确定性' }
    ]
  }
];

// 课程分类（后台「分类设置」维护，后台筛选与 C 端课程页分类 tab 共用）
export const courseCategoriesMock: string[] = ['基础与工具', '市场与产业', '策略与实战'];

// 课程购买记录生成：批量生成订单明细，供详情页分页演示
const genCourseOrders = (count: number, amount: number): LivePurchaseOrderRecord[] => {
  const names = ['王倩', '刘子航', '陈亦飞', '赵一鸣', '周芷若', '孙嘉禾', '吴桐', '郑好', '何雨欣', '杨帆', '许诺', '林晚', '苏黎', '顾北', '沈南', '江白', '陆瑶', '方远', '秦深', '宋雨'];
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return Array.from({ length: count }, (_, i) => ({
    id: `TR202611${pad((i % 28) + 1)}${pad((i * 7) % 24)}${pad((i * 13) % 60)}${pad((i * 137) % 100000, 5)}`,
    user: names[i % names.length],
    amount,
    paidAt: `2026-11-${pad((i % 28) + 1)} ${pad((i * 7) % 24)}:${pad((i * 13) % 60)}`,
    status: (i + 1) % 9 === 0 ? 'refunded' : 'paid'
  } as LivePurchaseOrderRecord));
};

export const coursesMock: Course[] = [
  {
    id: 'course-1',
    title: '公募基金投研与组合构建实战营（18讲精编）',
    description: '摆脱追涨杀跌，学会评判基金经理真本领与风格漂移，搭建年化稳健的组合。',
    cover: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=500&auto=format&fit=crop&q=80',
    instructor: '老林说宏观',
    instructorTitle: '前公募投资总监',
    instructorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    category: '基础与工具',
    modules: ['基金筛选', '风格漂移', '组合构建', '智能止盈'],
    totalDuration: '8小时35分钟',
    lessonsCount: 18,
    completedLessons: 6,
    price: 499,
    originPrice: 899,
    studentsCount: 1120,
    status: 'published',
    isFeatured: true,
    shelfTime: '2026-09-10 10:00',
    orderCount: 1186,
    revenue: 591814,
    completionRate: 34,
    avgCompletedLessons: 6,
    studyRecords: [
      { id: 'sr-101', user: '王倩', completedCount: 7, lastStudyAt: '12-08 21:14' },
      { id: 'sr-102', user: '陈亦飞', completedCount: 12, lastStudyAt: '12-07 08:22' },
      { id: 'sr-103', user: '周芷若', completedCount: 9, lastStudyAt: '12-05 22:03' },
      { id: 'sr-104', user: '刘子航', completedCount: 4, lastStudyAt: '12-06 19:40' },
      { id: 'sr-105', user: '赵一鸣', completedCount: 2, lastStudyAt: '11-05 20:11' }
    ],
    purchaseOrders: genCourseOrders(26, 499),
    lessons: [
      { id: 'ls-1', title: '第01课：基金筛选的“四象限法则”', duration: '24:30', isFreeTrial: true, completed: true, summary: '从业绩、风控、规模、费率四个维度建立基金初筛框架。', videoName: '01-基金筛选四象限法则.mp4' },
      { id: 'ls-2', title: '第02课：一眼看穿基金经理的重仓与换手率', duration: '31:15', isFreeTrial: true, completed: true, summary: '通过持仓穿透与换手特征识别基金经理的真实操作风格。', videoName: '02-重仓与换手率.mp4' },
      { id: 'ls-3', title: '第03课：红利与价值风格基金的定投曲线', duration: '28:40', isFreeTrial: false, completed: true, summary: '红利低波资产的周期属性与不同市况下的定投节奏。', videoName: '03-红利与价值定投曲线.mp4' },
      { id: 'ls-4', title: '第04课：海外QDII基金跨市场配置指南', duration: '35:20', isFreeTrial: false, completed: false, summary: 'QDII 额度、汇率与费率摩擦对跨市场配置的影响。', videoName: '04-QDII跨市场配置.mp4' },
      { id: 'ls-5', title: '第05课：如何利用指数估值百分位进行智能止盈', duration: '29:50', isFreeTrial: false, completed: false, summary: '估值百分位分批止盈的触发条件与回测数据。', videoName: '05-指数估值智能止盈.mp4' }
    ]
  },
  {
    id: 'course-2',
    title: '可转债与固收+低回撤策略全解析',
    description: '下有保底、上不封顶的非对称性投资工具！掌握三低轮动与强赎博弈实战。',
    cover: 'https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?w=500&auto=format&fit=crop&q=80',
    instructor: '李默然',
    instructorTitle: '固收+资深策略师',
    instructorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    category: '策略与实战',
    modules: ['双低轮动', '强赎博弈', '保底机制'],
    totalDuration: '6小时20分钟',
    lessonsCount: 12,
    completedLessons: 2,
    price: 399,
    originPrice: 699,
    studentsCount: 780,
    status: 'published',
    isFeatured: true,
    shelfTime: '2026-10-08 14:30',
    orderCount: 756,
    revenue: 301644,
    completionRate: 41,
    avgCompletedLessons: 5,
    studyRecords: [
      { id: 'sr-201', user: '郑好', completedCount: 11, lastStudyAt: '12-07 23:02' },
      { id: 'sr-202', user: '孙嘉禾', completedCount: 6, lastStudyAt: '12-08 20:15' },
      { id: 'sr-203', user: '吴桐', completedCount: 3, lastStudyAt: '12-04 13:50' }
    ],
    purchaseOrders: genCourseOrders(17, 399),
    lessons: [
      { id: 'ls-201', title: '第01课：认识可转债——散户能碰的最好防守反击武器', duration: '22:10', isFreeTrial: true, completed: true, summary: '可转债的债底保护、转股期权与 T+0 交易特性。', videoName: '01-认识可转债.mp4' },
      { id: 'ls-202', title: '第02课：纯债价值、转股溢价率与双低策略核心算法', duration: '34:45', isFreeTrial: false, completed: false, summary: '双低值计算、轮动池构建与调仓纪律。', videoName: '02-双低策略核心算法.mp4' }
    ]
  },
  {
    id: 'course-3',
    title: '财报识谎：从三大报表拆穿业绩粉饰',
    description: '看懂资产负债表、利润表与现金流量表的勾稽关系，识别财务粉饰的十二个典型信号。',
    cover: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&auto=format&fit=crop&q=80',
    instructor: 'Rich',
    instructorTitle: '核心合伙人 / 金融资管高管',
    instructorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    category: '基础与工具',
    modules: ['勾稽关系', '粉饰信号', '现金流验证'],
    totalDuration: '4小时52分钟',
    lessonsCount: 9,
    completedLessons: 0,
    price: 299,
    originPrice: 599,
    studentsCount: 426,
    status: 'published',
    isFeatured: false,
    shelfTime: '2026-11-18 09:00',
    orderCount: 410,
    revenue: 122590,
    completionRate: 28,
    avgCompletedLessons: 3,
    studyRecords: [
      { id: 'sr-301', user: '杨帆', completedCount: 5, lastStudyAt: '12-06 18:44' },
      { id: 'sr-302', user: '何雨欣', completedCount: 2, lastStudyAt: '12-08 09:31' }
    ],
    purchaseOrders: genCourseOrders(12, 299),
    lessons: [
      { id: 'ls-301', title: '第01课：三大报表的全景勾稽关系', duration: '26:05', isFreeTrial: true, completed: false, summary: '利润、资产与现金流之间的联动验证路径。', videoName: '01-三大报表勾稽关系.mp4' },
      { id: 'ls-302', title: '第02课：收入确认的十二个粉饰信号', duration: '31:40', isFreeTrial: false, completed: false, summary: '应收异常、客户集中与四季度突击收入的识别要点。', videoName: '02-收入粉饰信号.mp4' }
    ]
  },
  {
    id: 'course-4',
    title: '全球资产配置白皮书课（录制中）',
    description: '从美林时钟到全天候策略，搭建跨股、债、金、油的全球大类资产配置框架。',
    cover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&auto=format&fit=crop&q=80',
    instructor: 'John',
    instructorTitle: '特邀专家 / 国际证券特约研究员',
    instructorAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    category: '策略与实战',
    modules: ['美林时钟', '全天候', '跨市场对冲'],
    totalDuration: '—',
    lessonsCount: 0,
    completedLessons: 0,
    price: 0,
    studentsCount: 0,
    status: 'draft',
    isFeatured: false,
    orderCount: 0,
    revenue: 0,
    lessons: []
  },
  {
    id: 'course-5',
    title: '期权入门与备兑策略实操（旧版）',
    description: '期权基础合约要素、希腊字母与备兑开仓实操（已下架，待新版录制后重新上架）。',
    cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&auto=format&fit=crop&q=80',
    instructor: 'Rich',
    instructorTitle: '核心合伙人 / 金融资管高管',
    instructorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    category: '基础与工具',
    modules: ['合约要素', '希腊字母', '备兑开仓'],
    totalDuration: '5小时18分钟',
    lessonsCount: 10,
    completedLessons: 0,
    price: 359,
    originPrice: 599,
    studentsCount: 352,
    status: 'archived',
    isFeatured: false,
    shelfTime: '2026-06-15 11:00',
    orderCount: 348,
    revenue: 124932,
    completionRate: 46,
    avgCompletedLessons: 5,
    studyRecords: [
      { id: 'sr-501', user: '许诺', completedCount: 8, lastStudyAt: '10-15 21:20' }
    ],
    purchaseOrders: genCourseOrders(8, 359),
    lessons: [
      { id: 'ls-501', title: '第01课：期权合约要素与四类基本头寸', duration: '28:00', isFreeTrial: true, completed: false, summary: '权利金、行权价与到期日的基本要素拆解。', videoName: '01-期权合约要素.mp4' }
    ]
  }
];

export const liveSessionsMock: LiveSession[] = [
  {
    id: 'live-1',
    title: '【今晚 20:00 直播】全球议息会议推演与四季度持仓复盘',
    host: '老林说宏观',
    hostAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    hostTitle: '星主',
    scheduledTime: '今晚 20:00 开始（开播倒计时 01:25:30）',
    status: 'live',
    viewersCount: 685,
    description: '聚焦汇率走势、美联储降息路径及国内增量政策对A股与港股的核心映射，实时连线解答星友提问。',
    cover: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=80',
  },
  {
    id: 'live-2',
    title: '【回放】手把手教你搭建家庭资产防守网与年金保险配置',
    host: '陈清（助教）',
    hostAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    hostTitle: '内容助教',
    scheduledTime: '2024-09-12 已结束',
    status: 'replay',
    viewersCount: 1540,
    description: '家庭顶梁柱的保障计划、重疾与医疗杠杆、年金锁定终身利率的实操误区拆解。',
    cover: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=500&auto=format&fit=crop&q=80',
    replayDuration: '1小时42分钟',
  }
];

// 直播分类（后台「分类设置」维护，后台筛选与 C 端共用）
export const liveCategoriesMock: string[] = ['市场行情', '板块机会', '重点个股', '配置思考'];

// 商城虚拟商品（录播付费绑定用；上架时默认按单购价自动创建，也可关联已有商品）
export const mallProductsMock: { id: string; name: string; price: number }[] = [
  { id: 'prod-1', name: '年度星球会员（虚拟商品）', price: 365 },
  { id: 'prod-2', name: '宏观策略专题月卡（虚拟商品）', price: 49 },
  { id: 'prod-3', name: 'AI 产业专题研报合集', price: 68 },
  { id: 'prod-4', name: '期权实战系列课单节', price: 59 },
  { id: 'prod-5', name: '大宗商品周期专题回放包', price: 39 }
];

export const tencentMeetingsMock: TencentMeetingRecord[] = [
  {
    id: 'tm-live-1',
    meetingCode: '372615804',
    title: '【盘后直播】收盘快评：缩量反弹下的主线确认与仓位应对',
    columnTag: '市场行情',
    columnId: 'col-ai-5',
    summary: '<h3>核心议题导览</h3><ul><li><strong>缩量反弹研判：</strong>结合两市量能与北向资金流向，区分超跌反抽与主线切换。</li><li><strong>仓位与应对策略：</strong>梳理高股息底仓与算力成长方向的高低切换触发信号。</li></ul><blockquote>欢迎在直播间讨论区留下关注个股或板块，主讲人将在答疑环节集中回应。</blockquote>',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'live',
    orientation: 'landscape',
    scheduledStartTime: '2026-12-06 20:00',
    actualStartTime: '2026-12-06 19:58',
    joinUrl: 'https://meeting.tencent.com/dm/372615804',
    participantsCount: 685,
    cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-1',
    meetingCode: '215342596',
    title: '【AI产业】剖析: 全球AI算力基础设施与芯片产业链全景深度剖析',
    columnTag: '板块机会',
    columnId: 'col-ai-1',
    summary: '梳理光模块、HBM存储与先进封装最新排产追踪，评估四季度北美云厂商 Capex 资本开支指引。',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'upcoming',
    orientation: 'landscape',
    scheduledStartTime: '2027-03-05 09:00',
    actualStartTime: '——',
    joinUrl: 'https://meeting.tencent.com/dm/215342596',
  },
  {
    id: 'tm-2',
    meetingCode: '673134016',
    title: '【AI趋势】解析: 2026 自主智能体 Agent 产业落地与推理架构',
    columnTag: '板块机会',
    columnId: 'col-ai-2',
    summary: '拆解多模态 Agent 在企业级工作流中的商业闭环，测算推理侧算力消耗斜率与核心受益环节。',
    creator: '若琪',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'live',
    orientation: 'landscape',
    scheduledStartTime: '2026-09-28 14:00',
    actualStartTime: '2026-09-28 13:57',
    participantsCount: 412,
    cover: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?w=1280&h=720&fit=crop&q=85',
    guests: [{ name: '陈博', title: '半导体首席分析师' }],
    assistants: ['小助理-安安'],
    joinUrl: 'https://meeting.tencent.com/dm/673134016',
  },
  {
    id: 'tm-3',
    meetingCode: '108909847',
    title: '【公司解构】洞察: 英伟达 (NVIDIA) 护城河与自研 ASIC 芯片竞争博弈',
    columnTag: '重点个股',
    columnId: 'col-ai-3',
    summary: '——',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'upcoming',
    scheduledStartTime: '2026-09-22 10:30',
    actualStartTime: '——',
    joinUrl: 'https://meeting.tencent.com/dm/108909847',
  },
  {
    id: 'tm-4',
    meetingCode: '701480417',
    title: '【投资策略】实战: 科技成长股估值重构与波段止盈防守模型',
    columnTag: '配置思考',
    columnId: 'col-ai-4',
    summary: '——',
    creator: '若琪',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'upcoming',
    scheduledStartTime: '2026-09-20 09:30',
    actualStartTime: '——',
    joinUrl: 'https://meeting.tencent.com/dm/701480417',
  },
  {
    id: 'tm-5',
    meetingCode: '168688945',
    title: '【底层资产】剖析: 深度拆解大模型供应链核心现金流节点',
    columnTag: '重点个股',
    columnId: 'col-ai-7',
    summary: '——',
    creator: '若琪',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'upcoming',
    scheduledStartTime: '2026-09-19 16:30',
    actualStartTime: '——',
    joinUrl: 'https://meeting.tencent.com/dm/168688945',
  },
  {
    id: 'tm-6',
    meetingCode: '523566894',
    title: '【数据趋势】解析: 宏观流动性演化与全球算力调用高频监测',
    columnTag: '板块机会',
    columnId: 'col-ai-5',
    summary: '——',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'upcoming',
    scheduledStartTime: '2026-09-19 09:00',
    actualStartTime: '——',
    joinUrl: 'https://meeting.tencent.com/dm/523566894',
  },
  {
    id: 'tm-7',
    meetingCode: '340592206',
    title: '【金融产品】分析: 结构化固收+与科技创新主题 ETF 避险实操',
    columnTag: '配置思考',
    columnId: 'col-ai-6',
    summary: '梳理结构化固收+工具适用边界与高股息底仓风险平衡实操。',
    creator: '若琪',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    orientation: 'landscape',
    recordStatus: 'ready',
    scheduledStartTime: '2026-09-18 19:00',
    actualStartTime: '2026-09-18 19:02',
    participantsCount: 348,
    joinUrl: 'https://meeting.tencent.com/dm/340592206',
    cover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-8',
    meetingCode: '870625953',
    title: '【AI产业圆桌】大模型云服务 MaaS 商业化与私有化算力租赁模式演变',
    columnTag: '板块机会',
    columnId: 'col-ai-1',
    summary: '系统分析了 Token 经济学与推理成本下行曲线，研讨了企业私有化部署和算力调优的最新实操案例，总结了 4 条核心选股与产业验证逻辑。',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    orientation: 'landscape',
    recordStatus: 'ready',
    scheduledStartTime: '2026-09-17 21:05',
    actualStartTime: '2026-09-17 21:01',
    recordDuration: '1小时38分钟',
    recordSize: '1.42 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_870625953.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/870625953',
    isOnShelf: true,
    shelfTime: '2026-09-17 22:30',
    daysSinceShelf: 2,
    replayPrice: 49,
    originPrice: 99,
    isPurchased: false,
    purchasedCount: 36,
    participantsCount: 1260,
    cover: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=80',
    minutesMarkdown: `### 一、本场直播核心议程

1. **Token 经济学模型与推理算力成本测算**：单次推理成本在未来 18 个月预计下降 70%，推动边缘计算爆发。
2. **云厂商 MaaS 转型路径**：自研芯片替代率正从 15% 提升至 35%，混合云私有化部署成为大客户刚需。
3. **产业链验证**：梳理了光模块、液冷与先进封装核心供应商的三季报预期与确定性订单能见度。

### 二、关键资产观察框架

| 核心环节 | 需求驱动逻辑 | 跟踪观测指标 |
| :--- | :--- | :--- |
| 云端推理卡 | 多步反思链消耗倍数扩张 | 单百万 Token 推理成本 |
| 光互联与交换 | 集群间 KV-Cache 高速同步 | 800G / 1.6T 放量指引 |
| 行业 SaaS 龙头 | 按效果计费替代传统席位制 | AI ARR 占比及净留存率 |

> 完整图文纪要向会员限免期及单场已购用户开放，点击上方章节锚点可快速定位回放节点。`
  },
  {
    id: 'tm-9',
    meetingCode: '790735112',
    title: '【专栏闭门会】科技成长股三季报复盘与大类资产防守策略推演',
    columnTag: '配置思考',
    columnId: 'col-ai-4',
    summary: '全面复盘了科技成长股三季度业绩波动，对比了算力端与应用端的现金流表现，深入拆解了红利与固收+防守仓位的动态再平衡模型。',
    creator: '若琪',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    orientation: 'portrait',
    recordStatus: 'ready',
    isOnShelf: true,
    shelfTime: '2026-09-12 22:40',
    daysSinceShelf: 4,
    replayPrice: 59,
    originPrice: 119,
    isPurchased: false,
    purchasedCount: 935,
    participantsCount: 1420,
    cover: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?w=800&auto=format&fit=crop&q=80',
    minutesMarkdown: "1. 宏观流动性环境对科技成长股估值中枢的压制与释放关键节点分析。\n2. 现金流与估值双轮驱动：挑选具备真实内生现金流支撑、自由现金流收益率 > 5% 的低估值龙头。\n3. 组合实操指引：在震荡市中维持 30% 红利低波底层仓位，以增强组合防守韧性。"
  },
  {
    id: 'tm-10',
    meetingCode: '452891033',
    title: '【宏观对冲】美联储降息周期下美元指数与全球流动性再平衡',
    columnTag: '市场行情',
    columnId: 'col-ai-5',
    summary: '深度剖析美联储降息节奏对新兴市场汇率及资产价格重估的传导机制。',
    creator: '老林说宏观',
    status: 'finished',
    scheduledStartTime: '2026-09-10 20:30',
    actualStartTime: '2026-09-10 20:28',
    recordDuration: '1小时45分钟',
    recordSize: '1.55 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_452891033.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/452891033',
    isOnShelf: true,
    shelfTime: '2026-09-10 22:30',
    daysSinceShelf: 8,
    replayPrice: 39,
    originPrice: 79,
    isPurchased: false,
    purchasedCount: 1180,
    participantsCount: 1650,
    cover: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-11',
    meetingCode: '891230445',
    title: '【衍生品实操】期权隐波高企时刻的跨式套利与尾部风险对冲',
    columnTag: '配置思考',
    columnId: 'col-ai-6',
    summary: '围绕财报季期权隐波微笑曲线，详细演示了买入跨式与卖出勒式的对冲平衡点。',
    creator: '张启明',
    creatorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-09-08 19:30',
    actualStartTime: '2026-09-08 19:32',
    recordDuration: '2小时12分钟',
    recordSize: '1.92 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_891230445.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/891230445',
    isOnShelf: true,
    shelfTime: '2026-09-08 22:10',
    daysSinceShelf: 12,
    replayPrice: 49,
    originPrice: 99,
    isPurchased: false,
    purchasedCount: 426,
    participantsCount: 980,
    cover: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-12',
    meetingCode: '612783901',
    title: '【大宗商品】铜铝库存周期与新能源电网投资景气度交叉验证',
    columnTag: '重点个股',
    columnId: 'col-ai-7',
    summary: '结合全球主要交易所库存及电网招标高频数据，推演工业金属中长期供需缺口。',
    creator: '苏若曦',
    creatorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-09-05 15:00',
    actualStartTime: '2026-09-05 14:58',
    recordDuration: '1小时28分钟',
    recordSize: '1.30 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_612783901.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/612783901',
    isOnShelf: false,
    shelfTime: '2026-09-05 18:00',
    daysSinceShelf: 20,
    replayPrice: 39,
    originPrice: 69,
    isPurchased: false,
    purchasedCount: 318,
    participantsCount: 860,
    cover: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-13',
    meetingCode: '319827604',
    title: '【量化策略】多因子选股模型在震荡行情中的换手衰减与交易成本优化',
    columnTag: '配置思考',
    columnId: 'col-ai-2',
    summary: '针对近期量化阿尔法波动，分享了降低双边印花与滑点损耗的自适应执行算法。',
    creator: '林晨',
    creatorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-09-03 20:00',
    actualStartTime: '2026-09-03 20:01',
    recordDuration: '1小时50分钟',
    recordSize: '1.62 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_319827604.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/319827604',
    isOnShelf: true,
    shelfTime: '2026-09-03 22:30',
    daysSinceShelf: 20,
    replayPrice: 59,
    originPrice: 99,
    isPurchased: false,
    purchasedCount: 389,
    participantsCount: 920,
    cover: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-14',
    meetingCode: '908142573',
    title: '【实盘推演】半导体周期底部确认与存储芯片景气反转交易线索',
    columnTag: '板块机会',
    columnId: 'col-ai-1',
    summary: '对比了 DRAM / NAND 现货合约价上行曲线，系统梳理了产业链封测与模组核心标的。',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-09-01 20:30',
    actualStartTime: '2026-09-01 20:30',
    recordDuration: '2小时00分钟',
    recordSize: '1.75 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_908142573.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/908142573',
    cover: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-15',
    meetingCode: '582301947',
    title: '【闭门私享】高净值星友资产配置架构与境外多币种现金管理实操',
    columnTag: '配置思考',
    columnId: 'col-ai-4',
    summary: '系统探讨了家族信托底层结构、美元美债配置工具及多币种账户合规汇兑指引。',
    creator: '老林说宏观',
    status: 'finished',
    scheduledStartTime: '2026-08-28 19:30',
    actualStartTime: '2026-08-28 19:29',
    recordDuration: '2小时18分钟',
    recordSize: '2.05 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_582301947.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/582301947',
    cover: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-16',
    meetingCode: '741902385',
    title: '【AI产业】光通信 800G/1.6T 光模块供应链全球扩产与硅光方案渗透',
    columnTag: '板块机会',
    columnId: 'col-ai-1',
    summary: '针对北美四大云厂商最新资本开支展望，推演了高端光模块出货量与竞争格局。',
    creator: '若琪',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-08-25 20:00',
    actualStartTime: '2026-08-25 20:02',
    recordDuration: '1小时35分钟',
    recordSize: '1.40 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_741902385.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/741902385',
    isOnShelf: true,
    shelfTime: '2026-08-25 22:00',
    daysSinceShelf: 29,
    replayPrice: 45,
    originPrice: 89,
    isPurchased: false,
    purchasedCount: 356,
    participantsCount: 870,
    cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-17',
    meetingCode: '263819045',
    title: '【固定收益】城投债资产荒下信用下沉与化债政策落地成效实勘',
    columnTag: '配置思考',
    columnId: 'col-ai-6',
    summary: '梳理了地方化债一揽子支持工具的推进进度，对中短期高息城投债收益率利差进行复盘。',
    creator: '张启明',
    creatorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-08-22 14:30',
    actualStartTime: '2026-08-22 14:31',
    recordDuration: '1小时40分钟',
    recordSize: '1.48 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_263819045.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/263819045',
    isOnShelf: false,
    shelfTime: '2026-08-22 16:30',
    daysSinceShelf: 34,
    replayPrice: 39,
    originPrice: 79,
    isPurchased: false,
    purchasedCount: 204,
    participantsCount: 640,
    cover: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-18',
    meetingCode: '694182503',
    title: '【行业解码】消费电子钛合金材料与折叠屏铰链供应链技术演进',
    columnTag: '重点个股',
    columnId: 'col-ai-7',
    summary: '拆解了头部手机品牌秋季旗舰新品物料清单，重点分析了精密结构件厂商利润率弹性。',
    creator: '苏若曦',
    creatorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-08-19 20:00',
    actualStartTime: '2026-08-19 19:59',
    recordDuration: '1小时25分钟',
    recordSize: '1.22 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_694182503.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/694182503',
    isOnShelf: true,
    shelfTime: '2026-08-19 22:10',
    daysSinceShelf: 33,
    replayPrice: 49,
    originPrice: 99,
    isPurchased: false,
    purchasedCount: 298,
    participantsCount: 760,
    cover: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-19',
    meetingCode: '158920374',
    title: '【前沿探索】具身智能机器人人形关节电机与减速器产业化痛点',
    columnTag: '板块机会',
    columnId: 'col-ai-1',
    summary: '针对人形机器人量产下半场，对比谐波与行星减速器的力矩密度及规模化降本瓶颈。',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-08-15 19:30',
    actualStartTime: '2026-08-15 19:30',
    recordDuration: '1小时52分钟',
    recordSize: '1.68 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_158920374.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/158920374',
    cover: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-20',
    meetingCode: '839401726',
    title: '【量化实盘】CTA 趋势跟踪策略在商品高波动率环境下的持仓管理',
    columnTag: '配置思考',
    columnId: 'col-ai-4',
    summary: '复盘了能化与黑色系板块在突发地缘事件下的趋势跟踪信号触发与风控减仓逻辑。',
    creator: '林晨',
    creatorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-08-12 20:30',
    actualStartTime: '2026-08-12 20:33',
    recordDuration: '2小时10分钟',
    recordSize: '1.95 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_839401726.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/839401726',
    isOnShelf: true,
    shelfTime: '2026-08-12 22:40',
    daysSinceShelf: 39,
    replayPrice: 59,
    originPrice: 119,
    isPurchased: false,
    purchasedCount: 265,
    participantsCount: 690,
    cover: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-21',
    meetingCode: '492108537',
    title: '【宏观沙龙】中央汇金增持与高股息红利资产重估长期逻辑',
    columnTag: '市场行情',
    columnId: 'col-ai-5',
    summary: '系统论证了长端国债利率低位徘徊背景下，类债红利资产作为基本盘底仓的确定性价值。',
    creator: '老林说宏观',
    status: 'finished',
    scheduledStartTime: '2026-08-08 19:00',
    actualStartTime: '2026-08-08 18:58',
    recordDuration: '1小时48分钟',
    recordSize: '1.58 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_492108537.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/492108537',
    isOnShelf: true,
    shelfTime: '2026-08-08 21:50',
    daysSinceShelf: 43,
    replayPrice: 39,
    originPrice: 79,
    isPurchased: false,
    purchasedCount: 412,
    participantsCount: 980,
    cover: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-22',
    meetingCode: '918374205',
    title: '【海外科技】美股云计算巨头 Capex 资本开支指引与软件 SaaS 估值分歧',
    columnTag: '板块机会',
    columnId: 'col-ai-1',
    summary: '对比了微软、亚马逊与谷歌的云业务增速及 AI 变现率，梳理了 SaaS 企业的降本增效拐点。',
    creator: '若琪',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-08-05 21:00',
    actualStartTime: '2026-08-05 21:02',
    recordDuration: '1小时40分钟',
    recordSize: '1.50 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_918374205.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/918374205',
    isOnShelf: false,
    shelfTime: '2026-08-05 23:00',
    daysSinceShelf: 47,
    replayPrice: 49,
    originPrice: 99,
    isPurchased: false,
    purchasedCount: 186,
    participantsCount: 520,
    cover: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-23',
    meetingCode: '625901843',
    title: '【商品期权】原油地缘政治溢价波动下的领口策略构建与盈亏比测算',
    columnTag: '配置思考',
    columnId: 'col-ai-6',
    summary: '结合中东地缘态势演进，详细测算了基于布伦特原油期权构建无成本领口组合的实操方案。',
    creator: '张启明',
    creatorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-08-01 20:00',
    actualStartTime: '2026-08-01 19:59',
    recordDuration: '1小时32分钟',
    recordSize: '1.38 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_625901843.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/625901843',
    isOnShelf: true,
    shelfTime: '2026-08-01 22:00',
    daysSinceShelf: 47,
    replayPrice: 49,
    originPrice: 99,
    isPurchased: false,
    purchasedCount: 342,
    participantsCount: 830,
    cover: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-24',
    meetingCode: '371849206',
    title: '【新能源专题】光伏全产业链排产去库与出海中东本地化建厂可行性',
    columnTag: '重点个股',
    columnId: 'col-ai-7',
    summary: '跟踪硅料/硅片价格筑底信号，深度调研了光伏组件头部企业在沙特等国新能源电站中标细节。',
    creator: '苏若曦',
    creatorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-07-28 15:30',
    actualStartTime: '2026-07-28 15:30',
    recordDuration: '1小时44分钟',
    recordSize: '1.52 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_371849206.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/371849206',
    cover: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'tm-25',
    meetingCode: '804291637',
    title: '【季度策略研讨】年中大类资产配置全景推演与三季度投资主线布局',
    columnTag: '配置思考',
    columnId: 'col-ai-4',
    summary: '四位核心导师闭门联席，系统推演了下半年宏观利率、科技主线、大宗商品与衍生品对冲策略。',
    creator: '志诚',
    creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'finished',
    scheduledStartTime: '2026-07-20 19:30',
    actualStartTime: '2026-07-20 19:28',
    recordDuration: '2小时45分钟',
    recordSize: '2.50 GB',
    recordUrl: 'https://cdn.wealth-circle.com/tencent-meeting/rec_804291637.mp4',
    joinUrl: 'https://meeting.tencent.com/dm/804291637',
    isOnShelf: true,
    shelfTime: '2026-07-20 22:30',
    daysSinceShelf: 55,
    replayPrice: 68,
    originPrice: 128,
    isPurchased: false,
    purchasedCount: 528,
    participantsCount: 1150,
    cover: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
  }
];

// ===== 直播场次补充 mock：流名称 / 推流信息 / 观看与订单统计 / 购买记录 =====
const STREAM_CHARS = 'abcdefghijkmnpqrstuvwxyz23456789';

// 由种子稳定生成 8 位流码（形如 live-a7xk92mf，刷新后保持一致）
export const genStreamCode = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  let code = '';
  for (let i = 0; i < 8; i++) {
    h = (h * 48271) % 2147483647;
    code += STREAM_CHARS[h % STREAM_CHARS.length];
  }
  return 'live-' + code;
};

// 按流名称分配推流地址 / 密钥 / 播放地址（既有场次与新建直播共用同一套 mock 规则）
export const buildLiveStreamMock = (streamCode: string) => ({
  streamCode,
  pushUrl: `rtmp://push.wealthplanet.cn/live/${streamCode}?txSecret=8f3b${streamCode.slice(5)}`,
  pushKey: '8f3b7c2e91a5d640',
  playUrl: `https://play.wealthplanet.cn/live/${streamCode}.flv`,
});

const pad2 = (n: number) => String(n).padStart(2, '0');
const cbTime = (h: number, min: number, s: number) => `${pad2(h)}:${pad2(min)}:${pad2(s)}`;

// 按昵称稳定生成演示手机号（同一用户每次刷新保持一致）
const genMockPhone = (name: string) => {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return `1${[3, 5, 7, 8][h % 4]}${String(h % 1000000000).padStart(9, '0')}`;
};

// 给既有 mock 场次统一补齐推流、统计、预约、中控互动与回放字段（一期全量横屏 16:9）
tencentMeetingsMock.forEach((m, idx) => {
  Object.assign(m, buildLiveStreamMock(genStreamCode(m.id)));
  m.orientation = 'landscape';
  m.broadcastLayout = m.broadcastLayout || 'pip';
  if (!m.guests) {
    m.guests = idx % 2 === 0
      ? [{ name: idx % 4 === 0 ? '陈博' : '林致远', title: idx % 4 === 0 ? '半导体首席分析师' : '宏观策略合伙人' }]
      : [];
  }
  if (!m.assistants) {
    m.assistants = ['小助理-安安'];
  }
  m.allMuted = m.allMuted ?? false;
  if (!m.recordStatus) {
    m.recordStatus = m.status === 'finished' ? 'ready' : 'none';
  }
  m.chatEnabled = m.chatEnabled ?? true;
  m.likeEnabled = m.likeEnabled ?? true;
  m.reserveEnabled = m.reserveEnabled ?? true;
  m.pinnedNotice = m.pinnedNotice ?? '欢迎进入闭门直播间，本场 PPT 资料与测算表可在配套专栏研读。';
  m.mutedUsers = m.mutedUsers ?? (m.status === 'live' ? ['广告号882'] : []);

  const totalWatch = m.participantsCount ?? (m.status === 'finished' ? 300 + idx * 13 : 0);
  m.watchCount = totalWatch;
  m.peakOnline = totalWatch ? Math.round(totalWatch * (m.status === 'live' ? 1.0 : 0.72)) : 0;
  m.reservedCount = m.status === 'upcoming'
    ? 280 + idx * 24
    : Math.max(totalWatch ? Math.round(totalWatch * 0.42) : 320, 320 + idx * 18);
  m.stay15mCount = totalWatch ? Math.round(totalWatch * 0.76) : 0;
  m.avgWatchMinutes = totalWatch ? 44 + (idx % 5) * 6 : 0;
  m.interactionsCount = totalWatch ? Math.round(totalWatch * 0.46) : 0;
  m.likesCount = totalWatch ? Math.round(totalWatch * 0.62) : 0;
  m.replayWatchCount = m.status === 'finished' ? Math.round(totalWatch * 0.66) : 0;
  m.orderCount = m.purchasedCount ?? 0;
  m.replayRevenue = (m.replayPrice ?? 0) * m.orderCount;
  m.terminalStats = { h5: 62, pc: 27, ios: 11 };

  const peak = m.peakOnline || 360;
  m.onlineCurve = [
    { time: '20:00', count: Math.round(peak * 0.35) },
    { time: '20:15', count: Math.round(peak * 0.68) },
    { time: '20:30', count: Math.round(peak * 0.88) },
    { time: '20:42', count: peak, note: '核心图表拆解峰值' },
    { time: '21:00', count: Math.round(peak * 0.91) },
    { time: '21:15', count: Math.round(peak * 0.84) },
    { time: '21:30', count: Math.round(peak * 0.72) },
    { time: '21:45', count: Math.round(peak * 0.56) }
  ];

  const off = idx % 7;
  if (m.status === 'live') {
    m.callbackEvents = [
      { time: cbTime(20, 15 + off, 3), tag: '推流回调', text: '推流成功 · 状态→直播中' },
    ];
  } else if (m.status === 'finished') {
    m.callbackEvents = [
      { time: cbTime(19, 2 + off, 15), tag: '推流回调', text: '推流成功 · 状态→直播中' },
      { time: cbTime(20, 31 + off, 47), tag: '断流回调', text: '推流断开 · 状态→已结束' },
      { time: cbTime(20, 35 + off, 2), tag: '录制完成回调', text: '录制文件已生成 · 待上架' },
    ];
  } else if (m.status === 'upcoming') {
    m.callbackEvents = [
      { time: cbTime(18, 40 + off, 0), tag: '场次回调', text: '场次已创建，等待推流开播' },
    ];
  }

  m.liveComments = [
    { id: `cmt-${m.id}-0`, user: m.assistants?.[0] || '小助理-安安', role: 'assistant', content: '欢迎大家进入闭门直播间，PPT 配套数据表已上传专栏，有疑问直接发在讨论区~', time: '19:59' },
    { id: `cmt-${m.id}-1`, user: '老周', role: 'member', content: '前排占座！今天盘后缩量反弹得挺突然，正好想听主讲拆解下成交额结构。', time: '20:01' },
    { id: `cmt-${m.id}-2`, user: 'Wendy', role: 'member', content: '声音和 PPT 画面都很清晰，延迟也不高。', time: '20:03' },
    { id: `cmt-${m.id}-3`, user: '大熊', role: 'member', content: '今天算力和半导体尾盘回流明显，是机构回补还是游资博弈？', time: '20:06' },
    { id: `cmt-${m.id}-4`, user: '阿May', role: 'member', content: '笔记已备好，坐等第 6 页的行业景气度对比表。', time: '20:09' },
    { id: `cmt-${m.id}-5`, user: '陈一鸣', role: 'member', content: '美债10Y收益率如果破4%，高股息和成长风格怎么权衡？', time: '20:14', featured: true },
    { id: `cmt-${m.id}-6`, user: m.creator || '主讲', role: 'host', content: '如果破4%，建议高股息守住底仓，成长方向等右侧量能确认再加仓，后面图表会重点展开。', time: '20:16' },
    { id: `cmt-${m.id}-7`, user: '林若水', role: 'member', content: '这页框架图非常清晰，节奏比以前清楚很多。', time: '20:19' },
    { id: `cmt-${m.id}-8`, user: '周子昂', role: 'member', content: '请问四季度黄金还适合继续定投吗？还是等回调到均线附近？', time: '20:20', featured: true },
    { id: `cmt-${m.id}-9`, user: '广告号882', role: 'member', content: '加微免费领内部牛股代码...', time: '20:21', blockedSensitive: true, deleted: true },
    { id: `cmt-${m.id}-10`, user: '峰哥', role: 'member', content: '红利低波这两天波动很小，作为组合压舱石心里踏实不少。', time: '20:23' },
    { id: `cmt-${m.id}-11`, user: '岚姐', role: 'member', content: '上个月按主讲说的控制单行业仓位不超过 20%，这次回撤少了一半。', time: '20:25', featured: true },
    { id: `cmt-${m.id}-12`, user: '可乐', role: 'member', content: '主讲刚才提到的分红率测算口径，包含年中特别分红吗？', time: '20:27' },
    { id: `cmt-${m.id}-13`, user: m.assistants?.[0] || '小助理-安安', role: 'assistant', content: '包含最近四个季度滚动分红口径，明细表在专栏第 3 篇附件里可直接下载查看。', time: '20:29' },
    { id: `cmt-${m.id}-14`, user: '森林', role: 'member', content: '光模块和北美云厂商资本开支的关联度讲得太透彻了，刚把估值模型截图保存了。', time: '20:32' },
    { id: `cmt-${m.id}-15`, user: 'Lisa', role: 'member', content: '如果后续成交量放大到 1.8 万亿以上，主线会切到顺周期还是继续围绕硬科技？', time: '20:35', featured: true },
    { id: `cmt-${m.id}-16`, user: '南希', role: 'member', content: '请问本次直播回放大概播完多久后会上架专栏？', time: '20:38' },
    { id: `cmt-${m.id}-17`, user: '游客7491', role: 'member', content: '外部带单群发个二维码拉人', time: '20:39', blockedSensitive: true, deleted: true },
    { id: `cmt-${m.id}-18`, user: m.creator || '主讲', role: 'host', content: '放量初期先看景气度率先兑现的科技龙头，回放一般结束 15 分钟内自动转码上架。', time: '20:41' }
  ];

  m.replayChapters = [
    { timeLabel: '00:00:00', title: '开场宏观框架与核心变量定调' },
    { timeLabel: '00:25:10', title: '核心产业与资金流向对比拆解' },
    { timeLabel: '00:55:00', title: '四季度仓位结构与风险控制答疑' }
  ];

  const baseDateStr = String((m.actualStartTime && m.actualStartTime !== '——' ? m.actualStartTime : m.scheduledStartTime) || '2026-11-20 20:00');
  const meetingYear = /^\d{4}/.test(baseDateStr) ? baseDateStr.slice(0, 4) : '2026';
  const meetingDay = /^\d{4}-\d{2}-\d{2}/.test(baseDateStr) ? baseDateStr.slice(0, 10) : `${meetingYear}-11-20`;

  const reserveUsers = ['陈一鸣', '林若水', '周子昂', '何小风', 'Wendy', '老周', '大熊', '阿May'];
  m.reservations = reserveUsers.map((u, rIdx) => ({
    id: `res-${m.id}-${rIdx + 1}`,
    user: u,
    phone: genMockPhone(u),
    memberRole: rIdx % 4 === 3 ? '普通用户' : '年度会员',
    reservedAt: `${meetingYear}-09-${pad2(15 + (rIdx % 10))} ${pad2(10 + rIdx)}:${pad2((rIdx * 13) % 60)}`,
    remindSent: true,
    attendance: m.status === 'upcoming'
      ? 'absent'
      : rIdx % 4 === 3
        ? 'absent'
        : rIdx % 3 === 2 && m.status === 'finished'
          ? 'watched_replay'
          : 'watched_live'
  }));

  if (m.status === 'finished') {
    m.whitelist = ['陈博（嘉宾）', '小助理-安安'];
    const amount = m.replayPrice ?? 59;
    const orderUsers = ['峰哥', '岚姐', '森林', '一v莉', '秋单', 'Wendy', '老周', '阿May', '大熊', '可乐', 'Lisa', '老猫', '一鸣', '南希', '青龙', '小满'];
    const orderCount = 22 + ((idx * 5) % 12);
    const orderSeq = (n: number) => `TR${(m.meetingCode || '000000000').padEnd(9, '0')}${pad2(idx + 1)}${pad2(n)}`;
    m.purchaseOrders = Array.from({ length: orderCount }, (_, n) => ({
      id: orderSeq(n + 1),
      user: orderUsers[n % orderUsers.length],
      phone: genMockPhone(orderUsers[n % orderUsers.length]),
      amount,
      paidAt: `${meetingDay} ${pad2(20 + (n % 3))}:${pad2((n * 17) % 60)}`,
      status: (n + 1) % 9 === 0 ? 'refunded' : 'paid'
    } as LivePurchaseOrderRecord));
    const viewUsers = ['峰哥', 'Wendy', '老周', '岚姐', '大熊', '可乐', 'Lisa', '森林', '老猫', '南希', '一鸣', '青龙'];
    const terminals: LiveViewRecord['terminal'][] = ['移动 H5', 'PC Web', 'iOS App'];
    const viewCount = 8 + ((idx * 3) % 6);
    m.viewRecords = Array.from({ length: viewCount }, (_, n) => {
      const source: LiveViewRecord['source'] = n % 4 === 0 ? 'both' : n % 3 === 2 ? 'replay' : 'live';
      const user = viewUsers[n % viewUsers.length];
      const userCommentCnt = (m.liveComments || []).filter(c => c.user === user && !c.deleted).length;
      const likes = ((n * 3 + idx) % 12) + 1;
      return {
        id: `lv-${m.id}-${n + 1}`,
        user,
        phone: genMockPhone(user),
        userRole: n % 5 === 4 ? '单购用户' : '年度会员',
        source,
        terminal: terminals[n % terminals.length],
        watchDuration: source === 'both'
          ? `1小时${pad2(10 + (n * 5) % 25)}分钟`
          : `${pad2(18 + ((n * 9) % 40))}分钟`,
        likesCount: likes,
        commentsCount: userCommentCnt,
        interactionsCount: likes + userCommentCnt,
        lastWatchAt: source === 'live'
          ? `${meetingDay} ${pad2(20 + (n % 2))}:${pad2((n * 13) % 60)}`
          : `${meetingYear}-12-${pad2(((n + idx) % 8) + 1)} ${pad2(19 + (n % 3))}:${pad2((n * 23) % 60)}`
      };
    });
  } else if (m.status === 'live') {
    const viewUsers = ['峰哥', 'Wendy', '老周', '岚姐', '大熊', '可乐', 'Lisa', '森林'];
    const terminals: LiveViewRecord['terminal'][] = ['移动 H5', 'PC Web', 'iOS App'];
    const viewCount = 5 + ((idx * 3) % 4);
    m.viewRecords = Array.from({ length: viewCount }, (_, n) => {
      const user = viewUsers[n % viewUsers.length];
      const userCommentCnt = (m.liveComments || []).filter(c => c.user === user && !c.deleted).length;
      const likes = ((n * 5 + idx) % 15) + 1;
      return {
        id: `lv-${m.id}-${n + 1}`,
        user,
        phone: genMockPhone(user),
        userRole: '年度会员',
        source: 'live',
        terminal: terminals[n % terminals.length],
        watchDuration: `${pad2(8 + ((n * 9) % 40))}分钟`,
        likesCount: likes,
        commentsCount: userCommentCnt,
        interactionsCount: likes + userCommentCnt,
        lastWatchAt: `${meetingDay} ${pad2(20 + (n % 2))}:${pad2((n * 17) % 60)}`
      };
    });
  }
});

// ===== 直播设置 mock：推流/播放鉴权 KEY、事件回调地址、推流画质档位（页头「直播设置」弹窗维护） =====
export const liveSettingsMock: LiveSettings = {
  pushKeyPrimary: 'tx-push-primary-9f3a2b7c1d4e8f60',
  pushKeyBackup: 'tx-push-backup-3c5d8e2a91b4f076',
  playKey: 'tx-play-7e2f9a4c6d3b5810',
  callbackKey: 'tx-callback-1a8d4f7c2e9b3065',
  callbackUrl: 'https://api.wealth-circle.com/api/live/callback',
  quality: 'sd',
};

export const membersMock: MemberRecord[] = [
  {
    id: 'm-1',
    name: '老林说宏观',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    phone: '13800008888',
    role: 'founder',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-01-01',
    lastActive: '刚刚',
    roleTitle: '星主 / 资深宏观对冲基金经理',
    bio: '20年二级市场投研老兵，专注全天候大类资产配置与高安全边际底仓实践。',
    notes: '星球创始人、主理人',
  },
  {
    id: 'm-rich',
    name: 'Rich',
    avatar: avatarRich,
    phone: '13800001688',
    role: 'partner',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-01-02',
    lastActive: '10分钟前',
    roleTitle: '核心合伙人 / 金融资管高管',
    bio: '10年全球对冲基金投资经验，深耕大宗商品衍生品与跨市场套利交易。',
    notes: '星球合伙人',
  },
  {
    id: 'm-john',
    name: 'John',
    avatar: avatarJohn,
    phone: '13900007766',
    role: 'guest',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-01-08',
    lastActive: '15分钟前',
    roleTitle: '特邀专家 / 国际证券特约研究员',
    bio: '专注海外宽基指数、QDII套利模型与美欧跨境资本流动监测。',
    notes: '特邀海外投研专家',
  },
  {
    id: 'm-jerry',
    name: 'Jerry',
    avatar: avatarJerry,
    phone: '13600005544',
    role: 'guest',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-01-12',
    lastActive: '25分钟前',
    roleTitle: '实战导师 / 资产规划导师',
    bio: '注册理财规划师（CFP），累计辅导300+中产家庭梳理资产负债表与现金流。',
    notes: '家庭理财规划导师',
  },
  {
    id: 'm-mark',
    name: 'Mark',
    avatar: avatarMark,
    phone: '13700009922',
    role: 'vip',
    status: 'active',
    spendTotal: 2999,
    joinedAt: '2024-01-15',
    lastActive: '3分钟前',
    membershipStatus: 'active',
    membershipStart: '2024-01-15',
    membershipEnd: '长期有效',
    roleTitle: '资深策略分析师 / 核心贡献者',
    bio: '擅长宏观流动性推演、信用利差跟踪与美国零售消费零售周期解码。',
    notes: '终身合伙人会员，高频优质内容创作者',
  },
  {
    id: 'm-2',
    name: '陈清（投研助教）',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    phone: '13900001234',
    role: 'guest',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-01-10',
    lastActive: '5分钟前',
    roleTitle: '内容助教 / 特许金融分析师 (CFA)',
    bio: '专注专栏案例答疑、上市公司财报排雷与现金流量表含金量校验。',
    notes: '特邀投研助教，拥有专栏发布权限',
  },
  {
    id: 'm-3',
    name: '远山求道',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    phone: '13700005678',
    role: 'vip',
    status: 'active',
    spendTotal: 1299,
    joinedAt: '2024-03-15',
    lastActive: '12分钟前',
    roleTitle: '年度VIP白金会员 / 实体创业者',
    bio: '实体创业者，长期价值定投践行者，在不确定性中寻找确定性复利。',
    notes: '年度VIP付费会员，活跃提问者',
  },
  {
    id: 'm-4',
    name: '稳健老张',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    phone: '13500009988',
    role: 'vip',
    status: 'active',
    spendTotal: 899,
    joinedAt: '2024-04-02',
    lastActive: '1小时前',
    roleTitle: '年度VIP会员 / 退休工程师',
    bio: '严守投资纪律，专注长江电力等高股息公用资产与红利低波定投。',
    notes: '红利资产深度实践者',
  },
  {
    id: 'm-7',
    name: '资产配置小陈',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    phone: '13600002233',
    role: 'vip',
    status: 'active',
    spendTotal: 899,
    joinedAt: '2024-04-18',
    lastActive: '2小时前',
    roleTitle: '年度VIP会员 / 资深精算师',
    bio: '坚持 4:3:3 资产配置框架，专注于安全边际与长周期底仓压舱石建设。',
    notes: '深度研报精读会员',
  },
  {
    id: 'm-8',
    name: '苏若曦',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    phone: '13800003344',
    role: 'guest',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-02-01',
    lastActive: '30分钟前',
    roleTitle: '特邀智囊 / 大宗消费投研总监',
    bio: '前券商新财富分析师，专注全球商品牛熊周期与消费龙头护城河评估。',
    notes: '星球智囊团核心成员',
  },
  {
    id: 'm-9',
    name: '林晨',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    phone: '13900005566',
    role: 'partner',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-02-15',
    lastActive: '45分钟前',
    roleTitle: '特邀智囊 / 量化成长合伙人',
    bio: '清华计算机本硕，前量化私募投资经理，擅长跨品种动量与CTA趋势模型。',
    notes: '量化模型特邀导师',
  },
  {
    id: 'm-10',
    name: 'SYY',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    phone: '18800007890',
    role: 'vip',
    status: 'active',
    spendTotal: 899,
    joinedAt: '2024-05-10',
    lastActive: '10分钟前',
    roleTitle: '年度VIP会员 / 互联网大厂技术中层',
    bio: '践行被动宽基定投，通过资产配置平滑职业周期波动。',
    notes: '星球高赞活跃星友',
  },
  {
    id: 'm-11',
    name: '玉面飞龙',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80',
    phone: '13100004455',
    role: 'vip',
    status: 'active',
    spendTotal: 899,
    joinedAt: '2024-05-22',
    lastActive: '18分钟前',
    roleTitle: '年度VIP会员 / 私募研究员',
    bio: '聚焦港股低估高分红央企，深度跟踪腾讯与港股科技折价机会。',
    notes: '实盘跟踪高手',
  },
  {
    id: 'm-12',
    name: 'Star',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&auto=format&fit=crop&q=80',
    phone: '17700006611',
    role: 'vip',
    status: 'active',
    spendTotal: 899,
    joinedAt: '2024-06-01',
    lastActive: '22分钟前',
    membershipStatus: 'expired',
    membershipStart: '2024-06-01',
    membershipEnd: '2025-06-01',
    roleTitle: '年度VIP会员 / 医药分析师',
    bio: '严选高ROE与充沛自由现金流资产，陪伴优秀企业穿越周期。',
    notes: '研报互动先锋',
  },
  {
    id: 'm-5',
    name: '理财小周',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    phone: '18600003421',
    role: 'guest',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-09-01',
    lastActive: '30分钟前',
    roleTitle: '新晋星友 / 95后职场新人',
    bio: '跟着各位老前辈从零学习，正在逐步建立自己的第一个十万理财账户。',
    notes: '积极求教的年轻星友',
  },
  {
    id: 'm-13',
    name: 'melody',
    avatar: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=100&auto=format&fit=crop&q=80',
    phone: '15800009900',
    role: 'guest',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-09-08',
    lastActive: '40分钟前',
    roleTitle: '新晋星友 / 独立设计师',
    bio: '关注货币基金、短债与低回撤固收理财，先学会不亏钱。',
    notes: '稳健保守型新手',
  },
  {
    id: 'm-14',
    name: '盒儿云',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
    phone: '13300007722',
    role: 'vip',
    status: 'active',
    spendTotal: 899,
    joinedAt: '2024-06-15',
    lastActive: '1小时前',
    roleTitle: '年度VIP会员 / 财务总监',
    bio: '精细化推演家庭现金流断裂点，搭建抗通胀抗风险的大类资产组合。',
    notes: '高质量财务讨论者',
  },
  {
    id: 'm-15',
    name: '彬彬',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80',
    phone: '18500001122',
    role: 'guest',
    status: 'active',
    spendTotal: 0,
    joinedAt: '2024-09-12',
    lastActive: '3小时前',
    roleTitle: '新晋星友 / 软件工程师',
    bio: '利用空余时间系统学习宏观周期规律，力求做到投资不盲从。',
    notes: '热心星友',
  }
];
