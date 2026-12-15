/**
 * 学院中心（课程与云直播/回放）移动端数据源
 * 与 PC 端 coursesMock / liveCategoriesMock / tencentMeetingsMock 保持结构与业务规则一致
 */

export const liveCategoriesMock = ['市场行情', '板块机会', '重点个股', '配置思考'];

export const learningCoursesMock = [
  {
    id: 'course-hk-ipo',
    title: '港股打新公开课',
    description: '系统掌握港股新股申购底层规则、现金与孖展实操流程、综合交易成本核算、破发风险评估及甲乙组中签与回拨机制。',
    cover: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    totalDuration: '2小时33分钟',
    lessonsCount: 6,
    completedLessons: 2,
    level: '初级入门',
    category: 'foundation',
    categoryLabel: '基础与工具',
    modules: ['规则', '流程', '费用', '风险', '中签与回拨'],
    price: 69,
    originPrice: 129,
    isPurchased: true,
    studentsCount: 1840,
    instructor: '老林说宏观',
    instructorTitle: '星主 · 资深宏观对冲基金经理',
    instructorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'hk-1',
        index: '01',
        title: '第01节：港股打新底层规则与一级半市场生态全景',
        duration: '22:15',
        completed: true,
        moduleTag: '规则',
        summary: '拆解港交所主板上市标准、绿鞋机制（超额配售权）、基石投资者锁定期与红鞋分配原则。'
      },
      {
        id: 'hk-2',
        index: '02',
        title: '第02节：新股认购全流程实操（招股书、现金申购与孖展融资）',
        duration: '26:40',
        completed: true,
        moduleTag: '流程',
        summary: '从招股启动、截止认购、公布配售结果到富途/辉立暗盘交易与首日挂牌的完整时间轴演练。'
      },
      {
        id: 'hk-3',
        index: '03',
        title: '第03节：打新综合费用精算（入场费、手续费、融资利息与中签费）',
        duration: '19:30',
        completed: false,
        moduleTag: '费用',
        summary: '量化对比现金一手与高倍银行融资的打新盈亏平衡点，规避高频申购隐性摩擦成本。'
      },
      {
        id: 'hk-4',
        index: '04',
        title: '第04节：打新核心风险识别与高估值破发防守纪律',
        duration: '25:10',
        completed: false,
        moduleTag: '风险',
        summary: '如何通过保荐人历史护盘胜率、Pre-IPO轮折溢价与孖展冷热程度避开破发重灾区。'
      },
      {
        id: 'hk-5',
        index: '05',
        title: '第05节：一手中签率测算模型与公开发售甲乙组分配机制',
        duration: '28:50',
        completed: false,
        moduleTag: '中签与回拨',
        summary: '详解 500 万港币分界线下的甲组（散户）与乙组（大额）货源切分与多户申购配比策略。'
      },
      {
        id: 'hk-6',
        index: '06',
        title: '第06节：公开发售回拨机制（常规回拨 vs 套路回拨）与卖出纪律',
        duration: '31:20',
        completed: false,
        moduleTag: '中签与回拨',
        summary: '深入解析 15倍/50倍/100倍超额认购触发的回拨阶梯，以及国配不足额引发的套路回拨应对法则。'
      }
    ]
  },
  {
    id: 'course-macro',
    title: '宏观市场分析课',
    description: '搭建从宏观经济增长、通胀演进、央行利率路径、汇率博弈、全球流动性监测到政策与大类资产价格传导的完整投研框架。',
    cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    totalDuration: '3小时48分钟',
    lessonsCount: 7,
    completedLessons: 0,
    level: '核心实战',
    category: 'market',
    categoryLabel: '市场与产业',
    modules: ['增长', '通胀', '利率', '汇率', '流动性', '资产传导'],
    price: 299,
    originPrice: 499,
    isPurchased: false,
    studentsCount: 1420,
    instructor: '老林说宏观',
    instructorTitle: '星主 · 资深宏观对冲基金经理',
    instructorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'macro-1',
        index: '01',
        title: '第01节：经济增长核心观测指标（GDP结构、PMI与产出缺口）',
        duration: '28:30',
        moduleTag: '增长',
        summary: '通过库存周期、制造业/服务业 PMI 分项与高频消费数据，精准定位当前所处的经济周期象限。'
      },
      {
        id: 'macro-2',
        index: '02',
        title: '第02节：通胀形成机制与 CPI / 核心 PCE 粘性拆解',
        duration: '32:15',
        moduleTag: '通胀',
        summary: '剖析能源商品、房租项（OER）与核心服务薪资螺旋对通胀预期及实际购买力的深层影响。'
      },
      {
        id: 'macro-3',
        index: '03',
        title: '第03节：全球资产定价之锚：基准利率、点阵图与美债收益率曲线',
        duration: '35:40',
        moduleTag: '利率',
        summary: '解读美联储议息决议、长短端美债利差倒挂与期限溢价的隐含衰退概率。'
      },
      {
        id: 'macro-4',
        index: '04',
        title: '第04节：汇率形成机制、利差驱动与美元指数（DXY）分析法',
        duration: '27:10',
        moduleTag: '汇率',
        summary: '解析购买力平价、利率平价与避险属性在不同宏观情景下的主导权切换。'
      },
      {
        id: 'macro-5',
        index: '05',
        title: '第05节：全球央行资产负债表与全球流动性监测框架',
        duration: '36:20',
        moduleTag: '流动性',
        summary: '区分狭义银行间流动性与广义信用扩张，跟踪准备金余额与全球净流动性指标拐点。'
      },
      {
        id: 'macro-6',
        index: '06',
        title: '第06节：财政与货币政策协同机制及市场预期差博弈',
        duration: '29:45',
        moduleTag: '资产传导',
        summary: '理解赤字率、特别国债与降准降息工具箱的发力节奏，区分政策出台与基本面见底的时滞。'
      },
      {
        id: 'macro-7',
        index: '07',
        title: '第07节：从宏观变量到股、债、汇、商大类资产传导的实战沙盘',
        duration: '38:00',
        moduleTag: '资产传导',
        summary: '复盘典型降息周期与再通胀周期中，股票、美债、黄金及工业金属的轮动次序与配置权重。'
      }
    ]
  },
  {
    id: 'course-us-fundamental',
    title: '美股基本面与财报分析课',
    description: '深度拆解美股核心资产商业模式、SEC三张财务报表精读、管理层业绩指引追踪、多元估值锚定及财报季预期差实战案例。',
    cover: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80',
    totalDuration: '3小时46分钟',
    lessonsCount: 6,
    completedLessons: 0,
    level: '高阶策略',
    category: 'market',
    categoryLabel: '市场与产业',
    modules: ['商业模式', '三张表', '指引', '估值', '预期差与案例'],
    price: 599,
    originPrice: 899,
    isPurchased: false,
    studentsCount: 1160,
    instructor: '志诚',
    instructorTitle: '核心合伙人 · 资深分析师',
    instructorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'usf-1',
        index: '01',
        title: '第01节：美股长牛商业模式解构（网络效应、高转换成本与定价权）',
        duration: '33:20',
        moduleTag: '商业模式',
        summary: '剖析 SaaS 订阅制、消费平台与硬科技垄断企业的单位经济模型与 ROIC 持续性。'
      },
      {
        id: 'usf-2',
        index: '02',
        title: '第02节：10-K / 10-Q 三张表精读（GAAP vs Non-GAAP、SBC与自由现金流）',
        duration: '42:10',
        moduleTag: '三张表',
        summary: '还原股权激励费用（SBC）对真实利润的稀释，掌握自由现金流转化率与资产负债表排雷技巧。'
      },
      {
        id: 'usf-3',
        index: '03',
        title: '第03节：管理层业绩指引（Guidance）、RPO 剩余履约义务与电话会信号',
        duration: '31:45',
        moduleTag: '指引',
        summary: '学会从管理层下季及全年指引调整中捕捉基本面二阶导拐点。'
      },
      {
        id: 'usf-4',
        index: '04',
        title: '第04节：美股多维估值体系（PE、EV/EBITDA、EV/Sales、PEG 与 DCF）',
        duration: '38:30',
        moduleTag: '估值',
        summary: '不同生命周期企业如何匹配恰当的估值尺子，测算无风险利率变动对成长股估值中枢的弹性。'
      },
      {
        id: 'usf-5',
        index: '05',
        title: '第05节：买方一致预期（Whisper Number）与财报季预期差博弈机制',
        duration: '35:15',
        moduleTag: '预期差与案例',
        summary: '详解 Beat & Raise（双超预期且上调指引）与 Priced-in 背后的机构持仓拥挤度逻辑。'
      },
      {
        id: 'usf-6',
        index: '06',
        title: '第06节：实战案例复盘：北美核心科技龙头财报拐点与戴维斯双击实录',
        duration: '45:00',
        moduleTag: '预期差与案例',
        summary: '完整复盘英伟达、微软与 Meta 在资本开支周期与利润率释放期的财报数据跟踪与买点确认。'
      }
    ]
  },
  {
    id: 'course-ai-industry',
    title: 'AI 产业链研究课',
    description: '硬核拆解全球人工智能产业全链条：从底层智算算力、GPU/ASIC芯片、光互连、北美电力与电网基建到企业级 Agent 应用。',
    cover: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?w=800&auto=format&fit=crop&q=80',
    totalDuration: '3小时50分钟',
    lessonsCount: 6,
    completedLessons: 0,
    level: '前沿精选',
    category: 'market',
    categoryLabel: '市场与产业',
    modules: ['算力芯片', '光通信', '电网基建', 'AIDC数据中心', '应用闭环'],
    price: 699,
    originPrice: 999,
    isPurchased: false,
    studentsCount: 1680,
    instructor: '若琪',
    instructorTitle: '前沿产业顾问',
    instructorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'ai-1',
        index: '01',
        title: '第01节：全球算力底座：GPU/TPU/ASIC 与先进封装（CoWoS）全景',
        duration: '36:15',
        moduleTag: '算力芯片',
        summary: '从晶圆代工制造到 CoWoS 产能供需瓶颈，梳理英伟达架构与定制加速芯片演进。'
      },
      {
        id: 'ai-2',
        index: '02',
        title: '第02节：光互联革命：从 800G 到 1.6T 光模块、LPO 与 CPO 方案比选',
        duration: '34:20',
        moduleTag: '光通信',
        summary: '智算集群网络拓扑演进，测算 GPU 与光模块数量配比的超额弹性。'
      },
      {
        id: 'ai-3',
        index: '03',
        title: '第03节：AI的终极瓶颈：北美电力供需、核能SMR与变压器供应链',
        duration: '41:10',
        moduleTag: '电网基建',
        summary: '深度剖析 AIDC 功耗爆发给独立发电商、电网设备与核能带来的结构性红利。'
      },
      {
        id: 'ai-4',
        index: '04',
        title: '第04节：液冷温控、高密机架与 AIDC 基础设施选址与能效壁垒',
        duration: '29:50',
        moduleTag: 'AIDC数据中心',
        summary: '冷板式与浸没式液冷方案落地成本对比，追踪超大规模数据中心 PUE 指标与资本开支落地。'
      },
      {
        id: 'ai-5',
        index: '05',
        title: '第05节：企业级多模态 Agent 工作流与垂直行业商业变现拐点',
        duration: '38:40',
        moduleTag: '应用闭环',
        summary: '剖析各行业企业级自主智能体的 ROI 投资回报率测算。'
      },
      {
        id: 'ai-6',
        index: '06',
        title: '第06节：全球 AI 核心持仓组合构建与周期风险防守策略',
        duration: '42:00',
        moduleTag: '应用闭环',
        summary: '构建抗波动的核心+卫星仓位结构，防范 Capex 砍单风险。'
      }
    ]
  },
  {
    id: 'course-option-beginner',
    title: '期权小白课',
    description: '零基础入门期权五大要素、Call/Put 盈亏结构、避开末日轮归零陷阱，掌握持股收租与打折抄底四大实用场景。',
    cover: 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?w=800&auto=format&fit=crop&q=80',
    totalDuration: '2小时15分钟',
    lessonsCount: 5,
    completedLessons: 1,
    level: '初级入门',
    category: 'foundation',
    categoryLabel: '基础与工具',
    modules: ['要素', '权利义务', '盈亏图', '避坑', '四大用途'],
    price: 99,
    originPrice: 199,
    isPurchased: true,
    studentsCount: 1510,
    instructor: '张启明',
    instructorTitle: '特邀衍生品策略师',
    instructorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'optb-1',
        index: '01',
        title: '第01节：一堂课读懂期权合约五大要素',
        duration: '24:10',
        completed: true,
        moduleTag: '要素',
        summary: '标的、行权价、到期日、方向与权利金的实战直观拆解。'
      },
      {
        id: 'optb-2',
        index: '02',
        title: '第02节：看涨（Call）与看跌（Put）买卖双方的权利与保证金',
        duration: '27:30',
        completed: false,
        moduleTag: '权利义务',
        summary: '买方风险有限与卖方保证金占用机制。'
      },
      {
        id: 'optb-3',
        index: '03',
        title: '第03节：四个基本交易方向到期盈亏图推演',
        duration: '26:00',
        completed: false,
        moduleTag: '盈亏图',
        summary: 'Long/Short Call & Put 到期收益曲线与盈亏平衡点测算。'
      },
      {
        id: 'optb-4',
        index: '04',
        title: '第04节：期权新手四大致命踩坑风险',
        duration: '28:20',
        completed: false,
        moduleTag: '避坑',
        summary: '规避末日轮归零、流动性价差、裸卖空与提前指派风险。'
      },
      {
        id: 'optb-5',
        index: '05',
        title: '第05节：期权在实战中的四大正确用途',
        duration: '29:15',
        completed: false,
        moduleTag: '四大用途',
        summary: '打折抄底、持股收租、锁定浮盈与黑天鹅尾部保险。'
      }
    ]
  },
  {
    id: 'course-us-technical',
    title: '美股技术面分析课',
    description: '摒弃玄学指标，从趋势定义、价格结构、箱体区间、左右侧交易纪律、量价配合到波动率控仓，建立高胜率客观交易体系。',
    cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&auto=format&fit=crop&q=80',
    totalDuration: '3小时37分钟',
    lessonsCount: 6,
    completedLessons: 0,
    level: '进阶实战',
    category: 'market',
    categoryLabel: '市场与产业',
    modules: ['趋势', '结构', '区间', '量价', '仓位防守'],
    price: 499,
    originPrice: 799,
    isPurchased: false,
    studentsCount: 940,
    instructor: '志诚',
    instructorTitle: '核心合伙人 · 资深分析师',
    instructorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'ust-1',
        index: '01',
        title: '第01节：趋势判定基石：高低点结构、均线系统与道氏理论实战',
        duration: '31:20',
        moduleTag: '趋势',
        summary: '用高低点推演过滤市场噪音，定义不同时间周期的主趋势与次级折返。'
      },
      {
        id: 'ust-2',
        index: '02',
        title: '第02节：横盘箱体与筹码密集区：突破有效性验证与假突破应对',
        duration: '38:15',
        moduleTag: '结构',
        summary: '解析机构吸筹与派发区间的量价特征，掌握假突破后的快速止损反手策略。'
      },
      {
        id: 'ust-3',
        index: '03',
        title: '第03节：左右侧交易哲学：右侧顺势加仓 vs 左侧关键位试仓风控',
        duration: '29:40',
        moduleTag: '左右侧',
        summary: '明确两种交易体系的胜率与盈亏比数学期望。'
      },
      {
        id: 'ust-4',
        index: '04',
        title: '第04节：量价配合原理与成交量分布（Volume Profile）',
        duration: '36:30',
        moduleTag: '量价',
        summary: '用成交量验证价格运动的真实意图，定位机构大资金防守底线。'
      },
      {
        id: 'ust-5',
        index: '05',
        title: '第05节：真实波动幅度（ATR）与自适应仓位管理模型',
        duration: '32:50',
        moduleTag: '仓位防守',
        summary: '根据标的自身历史波动率动态调整单笔风险敞口。'
      },
      {
        id: 'ust-6',
        index: '06',
        title: '第06节：形态失效即逃生：黑天鹅防守纪律与系统性风控清单',
        duration: '35:00',
        moduleTag: '仓位防守',
        summary: '建立交易日志复盘闭环，杜绝情绪化交易。'
      }
    ]
  },
  {
    id: 'course-option-advanced',
    title: '期权基础与风险管理',
    description: '掌握希腊字母三维拆解、隐含波动率微笑曲线、CSP/Covered Call 现金流策略及垂直价差、领口组合风险控制法则。',
    cover: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    totalDuration: '3小时12分钟',
    lessonsCount: 6,
    completedLessons: 0,
    level: '高阶策略',
    category: 'strategy',
    categoryLabel: '组合与风控',
    modules: ['希腊字母', '波动率', '备兑收租', '价差组合', '对冲风控'],
    price: 599,
    originPrice: 899,
    isPurchased: false,
    studentsCount: 780,
    instructor: '张启明',
    instructorTitle: '特邀衍生品策略师',
    instructorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'opta-1',
        index: '01',
        title: '第01节：期权定价内核与五大希腊字母三维拆解',
        duration: '32:10',
        moduleTag: '希腊字母',
        summary: 'Delta/Gamma/Theta/Vega/Rho 在真实持仓中的动态敏感度。'
      },
      {
        id: 'opta-2',
        index: '02',
        title: '第02节：隐含波动率（IV）百分位、微笑曲线与财报 IV Crush',
        duration: '30:40',
        moduleTag: '波动率',
        summary: '判断权利金贵贱与财报前后波动率坍塌规律。'
      },
      {
        id: 'opta-3',
        index: '03',
        title: '第03节：现金流增强实操：CSP 与 Covered Call',
        duration: '33:15',
        moduleTag: '备兑收租',
        summary: '行权价、到期时间与滚动移仓（Roll）标准动作。'
      },
      {
        id: 'opta-4',
        index: '04',
        title: '第04节：风险封顶组合：垂直价差与领口（Collar）策略',
        duration: '31:50',
        moduleTag: '价差组合',
        summary: '锁定最大亏损敞口的同时降低权利金净支出。'
      },
      {
        id: 'opta-5',
        index: '05',
        title: '第05节：名义本金敞口控制与 Beta-Delta 组合对冲',
        duration: '32:05',
        moduleTag: '对冲风控',
        summary: '防止卖方杠杆失控的核心保证金安全垫管理。'
      },
      {
        id: 'opta-6',
        index: '06',
        title: '第06节：期权真实爆仓复盘与 Gamma 逼空应对',
        duration: '32:00',
        moduleTag: '对冲风控',
        summary: '高倍裸卖空极端行情风险案例与跨市场对冲实录。'
      }
    ]
  },
  {
    id: 'course-portfolio-risk',
    title: '组合构建与风险管理课',
    description: '面向长期复利投资者的资产配置总纲：设定收益与回撤目标、跨资产相关性分散、核心卫星仓位配比与极端行情再平衡纪律。',
    cover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    totalDuration: '3小时05分钟',
    lessonsCount: 5,
    completedLessons: 0,
    level: '核心实战',
    category: 'strategy',
    categoryLabel: '组合与风控',
    modules: ['目标量化', '资产相关性', '核心卫星', '再平衡', '极端风控'],
    price: 399,
    originPrice: 599,
    isPurchased: false,
    studentsCount: 1090,
    instructor: '老林说宏观',
    instructorTitle: '星主 · 资深宏观对冲基金经理',
    instructorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    lessons: [
      {
        id: 'pr-1',
        index: '01',
        title: '第01节：投资目标量化设定与最大回撤阈值管理',
        duration: '34:00',
        moduleTag: '目标量化',
        summary: '匹配资金久期、必要收益率与心理回撤承受边界。'
      },
      {
        id: 'pr-2',
        index: '02',
        title: '第02节：股、债、黄金、现金的宏观象限相关性矩阵',
        duration: '38:20',
        moduleTag: '资产相关性',
        summary: '构建真正低相关性的跨市场防御组合。'
      },
      {
        id: 'pr-3',
        index: '03',
        title: '第03节：核心红利底仓 + 卫星科技弹性的动态配置',
        duration: '36:40',
        moduleTag: '核心卫星',
        summary: '兼顾组合抗跌韧性与产业趋势超额收益。'
      },
      {
        id: 'pr-4',
        index: '04',
        title: '第04节：阈值再平衡 vs 日历再平衡的实操收益差异',
        duration: '35:10',
        moduleTag: '再平衡',
        summary: '用机械化纪律兑现高抛低吸红利。'
      },
      {
        id: 'pr-5',
        index: '05',
        title: '第05节：黑天鹅压力测试与现金缓冲池调度规则',
        duration: '40:50',
        moduleTag: '极端风控',
        summary: '避免流动性危机时刻被动斩仓的底层组合架构。'
      }
    ]
  }
];

export const learningLiveMeetingsMock = {
  // 当前主推演播室场次（可切换 live / upcoming 演示不同首屏状态）
  spotlight: {
    id: 'tm-live-0',
    title: '全球议息会议推演与四季度核心持仓复盘',
    columnTag: '市场行情',
    columnId: 'col-us-stock',
    summary: `<p>聚焦汇率走势、美联储降息路径及国内增量政策对 A 股与港股的核心映射，直播间实时互动解答星友提问。</p><h3>内容大纲</h3><ul><li><strong>全球利率周期与汇率锚点</strong>：拆解美联储点阵图预期差与离岸人民币波段区间。</li><li><strong>国内政策主线映射</strong>：对比高股息底仓与科技成长线的资金承接力度。</li><li><strong>四季度持仓应对</strong>：复盘组合仓位配比、止盈止损纪律与答疑交流。</li></ul><blockquote>本场 PPT 资料与测算表已传至配套专栏，欢迎提前预习并在讨论区留言。</blockquote>`,
    creator: '老林说宏观',
    creatorTitle: '星主 · 资深宏观对冲基金经理',
    creatorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    guests: [{ name: '陈博', title: '半导体首席分析师' }],
    pinnedNotice: '本场 PPT 资料与四季度宏观测算表已上传至配套专栏，有问题欢迎在讨论区留言。',
    status: 'live',
    orientation: 'landscape',
    scheduledStartTime: '2026-09-28 20:00',
    actualStartTime: '2026-09-28 19:56',
    participantsCount: 685,
    likesCount: 248,
    cover: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80',
    minutesMarkdown: `### 一、本场直播核心议程

1. **全球利率周期与汇率锚点**（20:00 – 20:25）：拆解美联储点阵图预期差、10 年期美债收益率中枢以及离岸人民币汇率波段区间。
2. **国内增量政策与行业映射**（20:25 – 20:55）：对比财政发力节奏下，顺周期高股息与科技成长两条主线的资金承接力度。
3. **四季度核心持仓结构复盘**（20:55 – 21:20）：复盘当前组合仓位配比、止盈止损纪律以及跨市场对冲工具的使用边界。
4. **直播间实时答疑互动**（21:20 – 21:40）：围绕星友评论区提出的具体持仓与行业问题集中解答。

### 二、关键资产观察框架

| 观察维度 | 核心跟踪指标 | 四季度配置应对 |
| :--- | :--- | :--- |
| 宏观流动性 | 10Y 美债收益率 / 美元指数 | 利率回落期适度提升长久期科技与港股权重 |
| 国内政策面 | 特别国债发行斜率 / 社融分项 | 重点关注内需修复与设备更新链条现金流改善 |
| 组合防守垫 | 红利低波股息率与波动率 | 维持底仓安全垫，回撤控制优先于短线博弈 |

> 直播采用腾讯云高清推流，画面延迟控制在 3 秒以内；直播结束后约 30 分钟将在本频道自动上架完整录播与结构化图文纪要。`,
    liveComments: [
      { id: 'lc-0a', author: '小助理-安安', isAssistant: true, avatar: '/static/avatar_qingxi.jpg', time: '20:00', content: '欢迎进入直播间，PPT 配套数据表已传专栏，有问题直接发讨论区，我会整理精选给主讲老师~' },
      { id: 'lc-1', author: '陈一鸣', avatar: '/static/avatar_rich.png', time: '20:14', content: '美债10Y收益率如果破4%，港股高股息和成长风格怎么权衡？' },
      { id: 'lc-1h', author: '老林说宏观', isHost: true, avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80', time: '20:16', content: '如果破4%，建议高股息守住底仓，成长风格先等右侧成交额确认，第二部分我结合汇率图再拆解。' },
      { id: 'lc-2', author: '林若水', avatar: '/static/avatar_qingxi.jpg', time: '20:18', content: '前面仓位配比那张图非常清晰，底仓拿稳红利心里踏实很多。' },
      { id: 'lc-3', author: '周子昂', avatar: '/static/ziran.jpg', time: '20:22', content: '请问四季度黄金还适合继续定投吗？' },
      { id: 'lc-self', author: '我', isSelf: true, avatar: '/static/avatar_user_hd.jpg', time: '20:23', content: '请问红利底仓和成长方向之间的比例大概怎么配更稳？' }
    ]
  },
  // 另一场进行中的横屏直播间（一期统一 16:9 横屏）
  portraitLive: {
    id: 'tm-2',
    title: '2026 自主智能体 Agent 产业落地与推理算力架构',
    columnTag: '板块机会',
    columnId: 'col-ai-trend',
    status: 'live',
    orientation: 'landscape',
    scheduledStartTime: '2026-09-29 20:00',
    actualStartTime: '2026-09-29 19:55',
    summary: `<p>拆解多模态 Agent 在企业级工作流中的商业闭环，测算推理侧算力消耗斜率与核心受益环节。</p><ul><li><strong>商业模式闭环</strong>：复盘金融、编程与客服三类高频工作流的付费拐点。</li><li><strong>推理算力弹性</strong>：长上下文与多步工具调用对并发吞吐的拉动测算。</li></ul><blockquote>直播采用横屏 PPT + 讲师同框推流，建议点击全屏查看图表细节。</blockquote>`,
    creator: '若琪',
    creatorTitle: '前沿产业顾问',
    creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    guests: [{ name: '林致远', title: 'AI 算力架构专家' }],
    pinnedNotice: '本场 Agent 算力测算表已传至专栏，建议点击右下角全屏横向观看 PPT 图表。',
    participantsCount: 412,
    likesCount: 386,
    cover: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?w=1280&h=720&fit=crop&q=85',
    minutesMarkdown: `### 一、本场直播核心脉络

1. **企业级 Agent 商业闭环验证**：复盘金融、编程与客服三类高频工作流的 Token 转化效率与付费留存拐点。
2. **推理算力需求非线性放大**：长上下文、多步规划与工具调用对并发吞吐和显存带宽的拉动效应。
3. **产业链受益梯队梳理**：对比云端推理芯片、高速互联光模块及端侧 NPU 模组的业绩兑现节奏。

### 二、Agent 推理算力观察表

| 核心环节 | 需求驱动逻辑 | 跟踪观测指标 |
| :--- | :--- | :--- |
| 云端推理卡 | 多步反思链消耗倍数扩张 | 单百万 Token 推理成本 |
| 光互联与交换 | 集群间 KV-Cache 高速同步 | 800G / 1.6T 放量指引 |
| 行业 SaaS 龙头 | 按效果计费替代传统席位制 | AI ARR 占比及净留存率 |

> 支持随时切换清晰度、横屏全屏查看 PPT 表格或切换至「简介」查看完整观察表。`,
    liveComments: [
      { id: 'plc-0a', author: '小助理-安安', isAssistant: true, avatar: '/static/avatar_qingxi.jpg', time: '20:01', content: '欢迎大家！本场由若琪老师主讲，重点问题可随时在讨论区提问。' },
      { id: 'plc-1', author: '张维', avatar: '/static/avatar_rich.png', time: '20:06', content: '多步 Agent 跑一次消耗的 Token 比单轮问答高好多倍，推理卡需求是不是明显被低估了？' },
      { id: 'plc-2h', author: '若琪', isHost: true, avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80', time: '20:08', content: '是的，按实测链路看复杂任务平均会触发 8-15 次内部调用，等会表二会给具体算力弹性测算。' },
      { id: 'plc-3', author: '林若水', avatar: '/static/avatar_qingxi.jpg', time: '20:11', content: '横屏 PPT 图表很清楚，配合右侧画中画看得很舒服。' },
      { id: 'plc-4', author: '周子昂', avatar: '/static/ziran.jpg', time: '20:14', content: '软件 SaaS 这块现在应该重点盯哪个 ARR 指标？' },
      { id: 'plc-self', author: '我', isSelf: true, avatar: '/static/avatar_user_hd.jpg', time: '20:15', content: '多步推理链测算表一会儿专栏里能直接看吗？' }
    ]
  },
  // 后续直播排期清单
  upcomingList: [
    {
      id: 'tm-1',
      title: '全球AI算力基础设施与芯片产业链全景深度剖析',
      columnTag: '板块机会',
      columnId: 'col-ai-industry',
      status: 'upcoming',
      scheduledStartTime: '2026-10-02 19:30',
      dateBadge: '10-02',
      timeBadge: '19:30',
      summary: `<p>四季度北美云厂商资本开支密集披露在即，本场从一线供应链排产出发，带你穿透 AI 算力基础设施景气度。</p><h3>分享大纲</h3><ul><li><strong>光模块与高速互联</strong>：800G / 1.6T 交付节奏与海外订单能见度追踪。</li><li><strong>HBM 存储与先进封装</strong>：CoWoS 产能爬坡对上游设备材料的拉动弹性。</li><li><strong>CAPEX 指引校验</strong>：四大云厂资本开支斜率与估值切换窗口判断。</li></ul><blockquote>欢迎点击下方预约提醒，开播前 15 分钟将推送开播通知。</blockquote>`,
      creator: '志诚',
      creatorTitle: '核心合伙人 · 资深分析师',
      creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      participantsCount: 356,
      cover: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&auto=format&fit=crop&q=80'
    },
    {
      id: 'tm-3',
      title: '英伟达 (NVIDIA) 护城河与自研 ASIC 芯片竞争博弈',
      columnTag: '重点个股',
      columnId: 'col-ai-industry',
      status: 'upcoming',
      scheduledStartTime: '2026-10-05 20:00',
      dateBadge: '10-05',
      timeBadge: '20:00',
      summary: `<p>自研 ASIC 芯片浪潮兴起背景下，通用 GPU 的生态壁垒还能守住多少份额？本场通过总拥有成本模型做定量比对。</p><ul><li><strong>TCO 成本拆解</strong>：训练与推理不同负载下 GPU 与 ASIC 的性价比拐点。</li><li><strong>软件生态护城河</strong>：CUDA 与编译器迁移成本对云大厂客户粘性的真实影响。</li></ul>`,
      creator: '志诚',
      creatorTitle: '核心合伙人 · 资深分析师',
      creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      participantsCount: 289,
      cover: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80'
    },
    {
      id: 'tm-4',
      title: '科技成长股估值重构与波段止盈防守模型',
      columnTag: '配置思考',
      columnId: 'col-trade-discipline',
      status: 'upcoming',
      scheduledStartTime: '2026-10-08 20:00',
      dateBadge: '10-08',
      timeBadge: '20:00',
      summary: `<p>震荡行情下如何拿住高弹性科技成长股同时避免剧烈回撤？本场讲解可落地的动态止盈防守框架。</p><ul><li><strong>波动率分位择时</strong>：识别情绪过热区的历史统计规律。</li><li><strong>自由现金流底线</strong>：用现金流收益率锚定成长股的安全边际。</li></ul>`,
      creator: '若琪',
      creatorTitle: '前沿产业顾问',
      creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      participantsCount: 245,
      cover: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80'
    }
  ],
  // 往期云点播回放（含 7 天内会员限免 & 超 7 天单场付费 & 已购买）
  replayList: [
    {
      id: 'tm-8',
      title: '大模型云服务 MaaS 商业化与私有化算力租赁模式演变',
      columnTag: '板块机会',
      columnId: 'col-ai-industry',
      status: 'finished',
      scheduledStartTime: '2026-09-26 20:00',
      shelfTime: '2026-09-26 22:30',
      daysSinceShelf: 2,
      recordDuration: '1小时38分钟',
      replayPrice: 49,
      originPrice: 99,
      isPurchased: false,
      creator: '志诚',
      creatorTitle: '核心合伙人 · 资深分析师',
      creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      viewsCount: 1260,
      cover: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&auto=format&fit=crop&q=80',
      summary: `<h3>课程背景</h3><p>大模型应用正在从「参数竞赛」转向「推理经济性竞赛」，本场直播结合云厂商一线定价与算力账本，拆解 MaaS 商业化盈利拐点。</p><h3>本场要点</h3><ul><li><strong>Token 经济学</strong>：单位推理成本持续下探背后，云厂商毛利率如何维持。</li><li><strong>私有化算力租赁</strong>：金融与大型政企混合云部署趋势与国产替代比例变化。</li><li><strong>供应链拆解</strong>：光模块、液冷与先进封装环节的订单确认度对比。</li></ul>`,
      minutesMarkdown: `1. **Token 经济学与推理算力成本测算**：单次推理成本在未来 18 个月预计下降 70%，推动边缘计算爆发。
2. **云厂商 MaaS 转型路径**：自研芯片替代率正从 15% 提升至 35%，混合云私有化部署成为大客户刚需。
3. **产业链验证**：梳理了光模块、液冷与先进封装核心供应商的三季报预期与确定性订单能见度。
4. **星友连线答疑**：重点解答了英伟达芯片量产交付周期与二阶导标的估值溢价问题。`
    },
    {
      id: 'tm-9',
      title: '科技成长股三季报复盘与大类资产防守策略推演',
      columnTag: '配置思考',
      columnId: 'col-trade-discipline',
      status: 'finished',
      scheduledStartTime: '2026-09-24 20:00',
      shelfTime: '2026-09-24 22:40',
      daysSinceShelf: 4,
      recordDuration: '2小时05分钟',
      replayPrice: 59,
      originPrice: 119,
      isPurchased: false,
      creator: '若琪',
      creatorTitle: '前沿产业顾问',
      creatorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      viewsCount: 1420,
      cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&auto=format&fit=crop&q=80',
      summary: `<p>全面复盘科技成长股三季度业绩成色，对比算力基础设施与应用软件端的自由现金流表现。</p><ul><li><strong>业绩分化校验</strong>：区分订单兑现型与纯估值拔高型标的。</li><li><strong>防守仓位配置</strong>：红利低波与固收资产在震荡期的动态再平衡比例。</li></ul>`,
      minutesMarkdown: `1. **宏观流动性环境**：拆解长端美债波动对科技成长股估值中枢的压制与释放节点。
2. **现金流与估值双轮驱动**：挑选具备真实内生现金流支撑、自由现金流收益率 > 5% 的低估值龙头。
3. **组合实操指引**：在震荡市中维持 30% 红利低波底层仓位，增强组合防守韧性。`
    },
    {
      id: 'tm-10',
      title: '美联储降息周期下美元指数与全球流动性再平衡',
      columnTag: '市场行情',
      columnId: 'col-us-stock',
      status: 'finished',
      scheduledStartTime: '2026-09-22 20:30',
      shelfTime: '2026-09-22 22:30',
      daysSinceShelf: 6,
      recordDuration: '1小时45分钟',
      replayPrice: 39,
      originPrice: 79,
      isPurchased: false,
      creator: '老林说宏观',
      creatorTitle: '星主 · 资深宏观对冲基金经理',
      creatorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      viewsCount: 1650,
      cover: 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?w=800&auto=format&fit=crop&q=80',
      summary: `<p>围绕美联储降息周期开启后的跨境流动性切换，推演美元指数、离岸汇率与港股/黄金的配置优先级。</p><ul><li><strong>利率与汇率锚点</strong>：降息路径变化对新兴市场风险偏好的传导。</li><li><strong>跨资产轮动框架</strong>：黄金、短久期美债与港股高股息品种的仓位配比思路。</li></ul>`,
      minutesMarkdown: `1. **美联储点阵图与中性利率重估**：长端美债收益率下行通道中的波段配置节奏。
2. **港股互联网与高股息修复**：离岸人民币汇率弹性恢复背景下的估值修复空间。
3. **跨市场避险组合构建**：黄金与短久期美债在降息初期的仓位配比建议。`
    },
    {
      id: 'tm-11',
      title: '期权隐波高企时刻的跨式套利与尾部风险对冲',
      columnTag: '配置思考',
      columnId: 'col-liquidity-deriv',
      status: 'finished',
      scheduledStartTime: '2026-09-14 20:00',
      shelfTime: '2026-09-14 22:15',
      daysSinceShelf: 14,
      recordDuration: '1小时32分钟',
      replayPrice: 49,
      originPrice: 99,
      isPurchased: true,
      creator: '张启明',
      creatorTitle: '特邀衍生品策略师',
      creatorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      viewsCount: 1120,
      cover: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80',
      summary: `<p>结合美股及港股重点公司财报窗口期隐含波动率走势，演示跨式套利与尾部风险保护仓位的搭建方法。</p><ul><li><strong>IV 微笑曲线解读</strong>：识别财报前被过度定价的期权权利金。</li><li><strong>保证金与回撤边界</strong>：双腿组合盈亏平衡点及极端跳空应对预案。</li></ul>`,
      minutesMarkdown: `1. **隐含波动率（IV）交易逻辑**：如何在财报季前识别被高估的权利金定价。
2. **双腿价差风控实操**：明确最大潜在亏损与保证金动态释放点。
3. **尾部风险保险仓位**：用极低成本虚值 Put 对冲黑天鹅跳空风险。`
    },
    {
      id: 'tm-12',
      title: '北美科技财报季前瞻与核心龙头 CAPEX 资本开支拆解',
      columnTag: '重点个股',
      columnId: 'col-ai-industry',
      status: 'finished',
      scheduledStartTime: '2026-09-08 20:00',
      shelfTime: '2026-09-08 22:00',
      daysSinceShelf: 20,
      recordDuration: '1小时50分钟',
      replayPrice: 59,
      originPrice: 99,
      isPurchased: false,
      creator: '志诚',
      creatorTitle: '核心合伙人 · 资深分析师',
      creatorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      viewsCount: 1380,
      cover: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
      summary: `<p>逐家拆解微软、谷歌、Meta 与亚马逊最新资本开支指引，寻找北美 AI 供应链业绩确定性最高的核心环节。</p><ul><li><strong>四大云厂 Capex 拆解</strong>：服务器采购结构与定制加速卡比重演变。</li><li><strong>现金流与折旧测算</strong>：评估高强度资本开支对软件主业利润率的影响。</li></ul>`,
      minutesMarkdown: `1. **四大云厂 Capex 增速对比**：服务器采购结构向定制 AI 加速卡倾斜的边际趋势。
2. **利润率与折旧压力测算**：评估高额资本开支对软件与广告主业自由现金流的影响。
3. **重点供应链排产追踪**：光模块与电源管理芯片的三季度出货校验。`
    }
  ]
};
