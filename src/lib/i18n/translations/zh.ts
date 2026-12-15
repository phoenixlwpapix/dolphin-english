// Type-safe translation structure
export interface Translations {
  common: {
    loading: string;
    error: string;
    retry: string;
    cancel: string;
    confirm: string;
    save: string;
    delete: string;
    back: string;
    next: string;
    previous: string;
    complete: string;
    restart: string;
    created: string;
    deleteCourse: string;
    removeCourse: string;
    restartConfirm: string;
    deleteConfirm: string;
    removeConfirm: string;
    public: string;
  };
  app: {
    title: string;
    subtitle: string;
  };
  home: {
    myCourses: string;
    newCourse: string;
    noCourses: string;
    noCoursesDesc: string;
    lastStudied: string;
    progress: string;
    difficulty: string;
    searchPlaceholder: string;
    allDifficulties: string;
    sortByLastStudied: string;
    sortByAddedDate: string;
    noResults: string;
    clearFilters: string;
    accountSettings: string;
    loadingCourses: string;
    tryAdjusting: string;
    completedCourses: string;
    myPaths: string;
    standaloneCourses: string;
  };
  create: {
    title: string;
    textTab: string;
    imageTab: string;
    textPlaceholder: string;
    imageDropzone: string;
    analyzing: string;
    wordCount: string;
    recommended: string;
    tooShort: string;
    tooLong: string;
    startLearning: string;
    publicCourse: string;
    privateCourse: string;
    clickToChange: string;
    clickOrDrop: string;
    difficultyLabel: string;
    difficultyAuto: string;
    aiCourseCost: string;
    insufficientCredits: string;
    adminCreditsFree: string;
    convertingImages: string;
    pageBadge: string;
    addMorePages: string;
    maxPagesReached: string;
    moveEarlier: string;
    moveLater: string;
    removePage: string;
    reorderHint: string;
    unsupportedImage: string;
    imageProcessFailed: string;
  };
  course: {
    module: string;
    totalTime: string;
    minutes: string;
    joinCourse: string;
    joined: string;
    articlePreview: string;
    startLearning: string;
    pleaseSignIn: string;
    viewArticle: string;
    articleReference: string;
    highlightedText: string;
    courseProgress: string;
    words: string;
    whatYouWillMaster: string;
    coreVocabCount: string;
    clozeBlanksCount: string;
    readingQuestionsCount: string;
    vocabPreviewTitle: string;
    moreWords: string;
    petReadyTag: string;
  };
  modules: {
    // V2 5-module PET Vocab Mastery names
    warmup: string;
    reading: string;
    cloze: string;
    comprehension: string;
    recall: string;
    // Legacy keys kept for backward compatibility
    objectives: string;
    listening: string;
    analysis: string;
    vocabulary: string;
    quiz: string;
    reproduction: string;
  };
  warmup: {
    title: string;
    subtitle: string;
    goalsTitle: string;
    coreWords: string;
    usefulWords: string;
    extendedWords: string;
    collocations: string;
    memoryTip: string;
    synonyms: string;
    exampleSentence: string;
    knowIt: string;
    markShaky: string;
    markedShaky: string;
    progressLabel: string;
    shakyCount: string;
    startReading: string;
    filterAll: string;
    filterShaky: string;
    tapHint: string;
  };
  reading: {
    title: string;
    subtitle: string;
    playAll: string;
    pause: string;
    resume: string;
    stop: string;
    speed: string;
    slow: string;
    normal: string;
    fast: string;
    highlightOn: string;
    highlightOff: string;
    toggleHighlights: string;
    tapWordHint: string;
    encounteredCount: string;
    shakyBadge: string;
    masteredBadge: string;
    markAsShaky: string;
    unmarkShaky: string;
    collocations: string;
    memoryTip: string;
    closePopover: string;
    proceedToCloze: string;
  };
  cloze: {
    title: string;
    subtitle: string;
    partATab: string;
    partBTab: string;
    selectBlankHint: string;
    blankLabel: string;
    filledProgress: string;
    checkAll: string;
    retryMissed: string;
    continueToPartB: string;
    scoreSummary: string;
    allBlanksCorrect: string;
    coachingTitle: string;
    whyCorrect: string;
    distractorNote: string;
    collocationCue: string;
    targetWord: string;
    autoFlaggedShaky: string;
    skills: {
      collocation: string;
      meaning: string;
      phrasalVerb: string;
      grammarLink: string;
    };
    styles: {
      synonym: string;
      definition: string;
      usageMatch: string;
    };
    contextTitle: string;
    contextHint: string;
    sentenceFromArticle: string;
    retryWrongContext: string;
    partBComplete: string;
    proceedToReadingQuiz: string;
    legacyTitle: string;
    legacyDesc: string;
    skipForNow: string;
  };
  recall: {
    title: string;
    subtitle: string;
    partATab: string;
    partBTab: string;
    shakyPriorityBadge: string;
    cardProgress: string;
    fillRecallHint: string;
    showFirstLetter: string;
    revealAnswer: string;
    stillShaky: string;
    gotItMastered: string;
    sprintComplete: string;
    sprintCompleteDesc: string;
    continueToRetell: string;
    retellTitle: string;
    retellHint: string;
    storyBeats: string;
    usedWordsCount: string;
    dolphinNotesTitle: string;
    dolphinNotesDesc: string;
    finishCourse: string;
    celebrationTitle: string;
    celebrationDesc: string;
    statsMastered: string;
    statsShakySaved: string;
    statsClozeScore: string;
    statsReadingScore: string;
    practiceShakyCta: string;
    backToHome: string;
  };
  upgrade: {
    bannerTitle: string;
    bannerDesc: string;
    upgradeButton: string;
    upgrading: string;
    upgradeSuccess: string;
    upgradeError: string;
    confirmTitle: string;
    confirmDesc: string;
    badgeV2: string;
    badgeV1: string;
    batchUpgrade: string;
    batchUpgrading: string;
  };
  objectives: {
    title: string;
    afterLearning: string;
  };
  listening: {
    title: string;
    playAll: string;
    pause: string;
    resume: string;
    speed: string;
    slow: string;
    normal: string;
    fast: string;
  };
  analysis: {
    title: string;
    paragraph: string;
    summary: string;
    languagePoints: string;
    practice: string;
    listenAgain: string;
    stop: string;
  };
  vocabulary: {
    title: string;
    essential: string;
    transferable: string;
    extended: string;
    definition: string;
    example: string;
    playPronunciation: string;
    wordsReviewed: string;
  };
  quiz: {
    title: string;
    question: string;
    of: string;
    checkAnswer: string;
    correct: string;
    incorrect: string;
    seeReference: string;
    score: string;
    passed: string;
    tryAgain: string;
    needsRetry: string;
    wrongCount: string;
    retryWrong: string;
    allCorrect: string;
    round: string;
    roundSuffix: string;
    questionTypes: {
      mainIdea: string;
      detail: string;
      vocabulary: string;
      inference: string;
      attitudePurpose: string;
      cloze: string;
      vocabInContext: string;
    };
    explanation: string;
    evidenceInPassage: string;
    highlightInArticle: string;
    petReadingTitle: string;
    petReadingSubtitle: string;
  };
  reproduction: {
    title: string;
    timeline: string;
    retelling: string;
    paraphrase: string;
    dolphinSummary: string;
    dolphinSummaryDesc: string;
    dragToSort: string;
    selectAnswer: string;
    keywordHint: string;
    keySummaries: string;
    noContent: string;
    courseComplete: string;
    backToHome: string;
    tryAgain: string;
  };
  settings: {
    language: string;
    chinese: string;
    english: string;
  };
  auth: {
    signIn: string;
    signUp: string;
    signOut: string;
    signInTitle: string;
    email: string;
    password: string;
    signInError: string;
    signUpError: string;
    noAccount: string;
    hasAccount: string;
  };
  sidebar: {
    publicCourses: string;
    myCourses: string;
    noPublicCourses: string;
    noMyCourses: string;
    settings: string;
    navigation: string;
    analytics: string;
    learningPaths: string;
    vocabPractice: string;
    admin: string;
    explore: string;
    userMenu: string;
    creditBalance: string;
    creditsUnit: string;
    adminCreditsFree: string;
  };
  paths: {
    title: string;
    createPath: string;
    joinPath: string;
    leavePath: string;
    joined: string;
    courses: string;
    courseCount: string;
    progress: string;
    noPaths: string;
    noPathsDesc: string;
    pathDetail: string;
    currentCourse: string;
    completedCourses: string;
    description: string;
    titleEn: string;
    titleZh: string;
    descriptionEn: string;
    descriptionZh: string;
    selectCourses: string;
    reorderCourses: string;
    coverGradient: string;
    deletePath: string;
    deletePathConfirm: string;
    overallProgress: string;
    startPath: string;
    continuePath: string;
  };
  analytics: {
    title: string;
    totalWords: string;
    coursesCompleted: string;
    coursesInProgress: string;
    vocabularyClicked: string;
    vocabMastered: string;
    vocabShaky: string;
    clozeAccuracy: string;
    quizAccuracy: string;
    accuracy: string;
    mastery: string;
    vocabularyMastery: string;
    activityHeatmap: string;
    studyTrends: string;
    noData: string;
    activities: string;
    less: string;
    more: string;
  };
  vocabPractice: {
    title: string;
    allCourses: string;
    allCategories: string;
    flipCard: string;
    known: string;
    learning: string;
    shaky: string;
    mastered: string;
    statusAll: string;
    shakyFilter: string;
    masteredFilter: string;
    learningFilter: string;
    shakyWords: string;
    masteredWords: string;
    masteryStatus: string;
    shakyPriority: string;
    collocations: string;
    memoryTip: string;
    mistakesCount: string;
    markShaky: string;
    markMastered: string;
    quizTypes: {
      definition: string;
      fillBlank: string;
      translate: string;
      contextMeaning: string;
      collocation: string;
    };
    noCourses: string;
    noCoursesDesc: string;
    totalWords: string;
    reviewedWords: string;
    fromCourse: string;
    showAnswer: string;
    nextWord: string;
    prevWord: string;
    shuffleMode: string;
    progress: string;
    filterByCourse: string;
    filterByCategory: string;
    // Mode switcher
    flashcardMode: string;
    listMode: string;
    searchWords: string;
    quizMode: string;
    // Quiz mode
    quizTitle: string;
    quizDesc: string;
    startQuiz: string;
    quizWordCount: string;
    generating: string;
    questionOf: string;
    checkAnswer: string;
    correct: string;
    incorrect: string;
    nextQuestion: string;
    quizComplete: string;
    quizScore: string;
    quizReview: string;
    yourAnswer: string;
    correctAnswer: string;
    retryQuiz: string;
    backToCards: string;
    needMoreWords: string;
    // AI sentences
    aiSentences: string;
    aiSentencesLoading: string;
    aiSentencesError: string;
    moreSentences: string;
  };
  landing: {
    heroTitle: string;
    heroSubtitle: string;
    heroNote: string;
    startLearning: string;
    learnMore: string;
    readyToStart: string;
    featuresTitle: string;
    whyChoose: string;
    whyChooseDesc: string;
    version: string;
    stats: {
      levels: string;
      ai: string;
      free: string;
    };
    proof: {
      time: string;
      range: string;
    };
    flowLabel: string;
    flowTitle: string;
    flowDesc: string;
    flow: {
      importTitle: string;
      importDesc: string;
      analyzeTitle: string;
      analyzeDesc: string;
      practiceTitle: string;
      practiceDesc: string;
    };
    modulesLabel: string;
    modulesTitle: string;
    modulesDesc: string;
    moduleDescriptions: {
      warmup: string;
      reading: string;
      cloze: string;
      comprehension: string;
      recall: string;
      objectives: string;
      listening: string;
      analysis: string;
      vocabulary: string;
      quiz: string;
      reproduction: string;
    };
    quote: {
      text1: string;
      text2: string;
    };
    startToday: string;
    joinThousands: string;
    features: {
      daily: { title: string; desc: string };
      real: { title: string; desc: string };
      level: { title: string; desc: string };
      ai: { title: string; desc: string };
    };
  };
  pricing: {
    label: string;
    title: string;
    subtitle: string;
    recommended: string;
    buyCredits: string;
    highlights: Array<{
      value: string;
      title: string;
      desc: string;
    }>;
    creditModelLabel: string;
    creditModelTitle: string;
    creditModelDesc: string;
    usage: {
      course: { cost: string; title: string; desc: string };
      quiz: { cost: string; title: string; desc: string };
      sentences: { cost: string; title: string; desc: string };
    };
    packagesLabel: string;
    packagesTitle: string;
    packagesDesc: string;
    packages: {
      starter: {
        name: string;
        desc: string;
        price: string;
        credits: string;
        featured: boolean;
        features: string[];
      };
      growth: {
        name: string;
        desc: string;
        price: string;
        credits: string;
        featured: boolean;
        features: string[];
      };
      pro: {
        name: string;
        desc: string;
        price: string;
        credits: string;
        featured: boolean;
        features: string[];
      };
    };
    notes: {
      rolloverTitle: string;
      rolloverDesc: string;
      transparentTitle: string;
      transparentDesc: string;
      freeTitle: string;
      freeDesc: string;
    };
  };
  admin: {
    title: string;
    courses: string;
    paths: string;
    enrollments: string;
    editCourse: string;
    editPath: string;
    noCourses: string;
    noPaths: string;
    courseTitle: string;
    created: string;
    actions: string;
    editMeta: string;
    saveChanges: string;
    totalPublicCourses: string;
    totalPaths: string;
    totalEnrollments: string;
    format: string;
    upgradeToV2: string;
    upgrading: string;
  };
  footer: {
    product: string;
    features: string;
    pricing: string;
    resources: string;
    blog: string;
    community: string;
    help: string;
    company: string;
    about: string;
    careers: string;
    legal: string;
    privacy: string;
    terms: string;
    copyright: string;
    slogan: string;
  };
  playful: {
    welcomeTag: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    resumeQuest: string;
    stationProgress: string;
    startMission: string;
    continueMission: string;
    reviewMission: string;
    quickCreate: string;
    tryDemoTitle: string;
    tryDemoSubtitle: string;
    demoCorrect: string;
    demoWrong: string;
    demoReset: string;
    adventureMapTitle: string;
    adventureMapSubtitle: string;
    vocabVaultTitle: string;
    vocabVaultSubtitle: string;
    previewMissionCta: string;
    previewAlreadyJoinedCta: string;
    mascotCheering: string;
    mascotCelebrate: string;
    emptyCoursesSpeech: string;
    emptyVocabSpeech: string;
  };
}

export const zh: Translations = {
  // Common
  common: {
    loading: "加载中...",
    error: "发生错误",
    retry: "重试",
    cancel: "取消",
    confirm: "确认",
    save: "保存",
    delete: "删除",
    back: "返回",
    next: "下一步",
    previous: "上一步",
    complete: "完成",
    restart: "重新开始",
    created: "创建时间",
    deleteCourse: "删除课程",
    removeCourse: "移除课程",
    restartConfirm: "确定要重新开始吗？这将丢失当前的课程进度。",
    deleteConfirm: "确定要删除这个课程吗？",
    removeConfirm: "确定要移除这个课程吗？你的学习进度将被清除。",
    public: "公开",
  },

  // App
  app: {
    title: "海豚英语",
    subtitle: "让每篇文章都变成一堂英语课",
  },

  // Homepage
  home: {
    myCourses: "我的课程",
    newCourse: "新建课程",
    noCourses: "还没有课程",
    noCoursesDesc: "创建你的第一个课程开始学习",
    lastStudied: "上次学习",
    progress: "进度",
    difficulty: "难度",
    searchPlaceholder: "搜索课程标题...",
    allDifficulties: "全部",
    sortByLastStudied: "最近学习",
    sortByAddedDate: "加入时间",
    noResults: "没有找到匹配的课程",
    clearFilters: "清空筛选",
    accountSettings: "管理您的账户偏好",
    loadingCourses: "正在加载课程...",
    tryAdjusting: "尝试调整搜索或筛选条件。",
    completedCourses: "已完成",
    myPaths: "我的路径",
    standaloneCourses: "单独课程",
  },

  // Create Course
  create: {
    title: "创建新课程",
    textTab: "粘贴文字",
    imageTab: "上传图片",
    textPlaceholder: "在此粘贴英文文章（建议350-600词）...",
    imageDropzone: "支持 PNG、JPG、WebP 及苹果 HEIC/HEIF 照片，一次最多 5 页",
    analyzing: "正在生成 PET 词汇课程...",
    wordCount: "词数",
    recommended: "推荐范围：350-600词",
    tooShort: "文章太短，建议至少350词",
    tooLong: "文章较长，建议不超过600词",
    startLearning: "开始学习",
    publicCourse: "公开课程",
    privateCourse: "仅我的课程",
    clickToChange: "点击更换",
    clickOrDrop: "点击上传或拖拽多页图片至此",
    difficultyLabel: "难度",
    difficultyAuto: "自动检测",
    aiCourseCost: "本次 AI 生成课程将扣除 {cost} 点，当前余额 {balance} 点。",
    insufficientCredits: "点数不足：生成课程需要 {cost} 点，当前余额 {balance} 点。",
    adminCreditsFree: "管理员生成课程不扣点数。",
    convertingImages: "正在转换并优化图片（支持苹果 HEIC）...",
    pageBadge: "第 {num} 页",
    addMorePages: "添加更多页面 ({count}/{max})",
    maxPagesReached: "最多支持一次上传 {max} 页图片",
    moveEarlier: "前移一页",
    moveLater: "后移一页",
    removePage: "移除此页",
    reorderHint: "按阅读顺序排列，跨页段落将自动无缝拼接",
    unsupportedImage: "不支持的文件格式，请选择图片或苹果 HEIC 照片",
    imageProcessFailed: "图片处理失败，请重试或换一张图片",
  },

  // Course Learning
  course: {
    module: "模块",
    totalTime: "预计时长",
    minutes: "分钟",
    joinCourse: "加入课程",
    joined: "已加入",
    articlePreview: "文章预览",
    startLearning: "开始学习",
    pleaseSignIn: "请先登录以加入课程",
    viewArticle: "查看原文",
    articleReference: "文章原文",
    highlightedText: "高亮文本显示该词或依据在文章中的位置",
    courseProgress: "课程进度",
    words: "词",
    whatYouWillMaster: "本课 PET 词汇与题型概览",
    coreVocabCount: "{count} 个核心词",
    clozeBlanksCount: "{count} 空完形填空",
    readingQuestionsCount: "{count} 道 PET 阅读题",
    vocabPreviewTitle: "核心目标词汇预览",
    moreWords: "+ 还有 {count} 个词",
    petReadyTag: "PET 词汇精练版",
  },

  // Module Names
  modules: {
    warmup: "核心词汇预习",
    reading: "沉浸阅读与听力",
    cloze: "PET 完形与语境词汇",
    comprehension: "PET 阅读理解精练",
    recall: "词汇通关与复述",
    // Legacy keys kept for backward compatibility
    objectives: "学习目标",
    listening: "整体听读",
    analysis: "分段精讲",
    vocabulary: "词汇学习",
    quiz: "理解检测",
    reproduction: "内容复现",
  },

  // Module 1: Core Vocab Warmup
  warmup: {
    title: "核心词汇预习",
    subtitle: "先熟悉本文 PET 高频词和常用搭配，读文章更轻松",
    goalsTitle: "本课学习目标",
    coreWords: "核心考点词",
    usefulWords: "实用迁移词",
    extendedWords: "拓展词汇",
    collocations: "常用搭配",
    memoryTip: "记忆小窍门",
    synonyms: "近义词",
    exampleSentence: "课文原句",
    knowIt: "我认识",
    markShaky: "容易忘",
    markedShaky: "已标容易忘",
    progressLabel: "已预习 {reviewed} / {total} 词",
    shakyCount: "{count} 个容易忘",
    startReading: "进入沉浸阅读",
    filterAll: "全部",
    filterShaky: "容易忘",
    tapHint: "点击卡片听发音、看搭配与记忆技巧，标出你容易忘的词",
  },

  // Module 2: Guided Reading & Audio
  reading: {
    title: "沉浸阅读与听力",
    subtitle: "边听边读，点击文章中的高亮词汇随时查义、听发音、标易忘",
    playAll: "播放全文",
    pause: "暂停",
    resume: "继续",
    stop: "停止",
    speed: "语速",
    slow: "慢速",
    normal: "正常",
    fast: "快速",
    highlightOn: "核心词高亮：开",
    highlightOff: "核心词高亮：关",
    toggleHighlights: "切换核心词高亮",
    tapWordHint: "点击任意高亮词听发音、看搭配，并一键标记「容易忘」",
    encounteredCount: "文中已查阅 {count} / {total} 词",
    shakyBadge: "容易忘",
    masteredBadge: "已掌握",
    markAsShaky: "标为容易忘",
    unmarkShaky: "记住了，取消标记",
    collocations: "常用搭配",
    memoryTip: "记忆小窍门",
    closePopover: "关闭",
    proceedToCloze: "进入 PET 完形与语境词汇",
  },

  // Module 3: PET Cloze & Context Vocab
  cloze: {
    title: "PET 完形与语境词汇",
    subtitle: "剑桥 PET Part 5 完形填空 + 语境选词义，在真实句子里彻底记住词义与搭配",
    partATab: "Part A · PET 完形填空",
    partBTab: "Part B · 语境选词义",
    selectBlankHint: "点击文章中的编号空格，在下方选出最合适的 PET 选项",
    blankLabel: "第 {num} 空",
    filledProgress: "已填 {filled} / {total} 空",
    checkAll: "提交并批改",
    retryMissed: "重做错空 ({count})",
    continueToPartB: "进入 Part B：语境选词义",
    scoreSummary: "完形得分：{score} / {total}",
    allBlanksCorrect: "太棒了！完形填空全部正确！",
    coachingTitle: "PET 考点解析",
    whyCorrect: "为什么选这一项",
    distractorNote: "干扰项辨析",
    collocationCue: "固定搭配 / 语境线索",
    targetWord: "核心词",
    autoFlaggedShaky: "答错的词已自动加入「容易忘」清单，将在第 5 关重点巩固",
    skills: {
      collocation: "固定搭配",
      meaning: "语境词义",
      phrasalVerb: "短语动词",
      grammarLink: "语法衔接",
    },
    styles: {
      synonym: "近义替换",
      definition: "语境释义",
      usageMatch: "用法辨析",
    },
    contextTitle: "语境选词义",
    contextHint: "结合课文原句，选出高亮词在此处的最准确含义或近义表达",
    sentenceFromArticle: "课文原句",
    retryWrongContext: "重做错题 ({count})",
    partBComplete: "语境词汇实战全部通关！",
    proceedToReadingQuiz: "进入 PET 阅读理解",
    legacyTitle: "当前课程为旧版格式（暂无 PET 完形填空）",
    legacyDesc: "免费一键升级为 PET 词汇版（V2），即可解锁交互式完形填空与语境选词义题。",
    skipForNow: "暂不升级，跳过本关",
  },

  // Module 5: Active Vocab Recall & Retell
  recall: {
    title: "词汇通关与复述",
    subtitle: "先攻克容易忘的词，再用核心词复述故事，把单词真正变成自己的",
    partATab: "Step 1 · 易忘词主动回忆",
    partBTab: "Step 2 · 关键词复述与海豚笔记",
    shakyPriorityBadge: "优先复习容易忘的词",
    cardProgress: "剩余 {remaining} 词 · 已通关 {cleared} / {total}",
    fillRecallHint: "根据句意和中文提示，试着说出空缺单词再核对答案",
    showFirstLetter: "首字母提示",
    revealAnswer: "查看答案",
    stillShaky: "还容易忘（稍后再测）",
    gotItMastered: "记住了！（已掌握）",
    sprintComplete: "本课核心词全部通关！",
    sprintCompleteDesc: "你已经主动回忆完所有目标词汇，接下来用这些词复述一遍文章吧。",
    continueToRetell: "进入关键词复述",
    retellTitle: "用核心词汇复述文章",
    retellHint: "按故事脉络提示试着复述内容，点击关键词可听发音并打卡",
    storyBeats: "故事脉络提示",
    usedWordsCount: "已使用 {used} / {total} 个关键词",
    dolphinNotesTitle: "海豚词汇笔记",
    dolphinNotesDesc: "轻松回顾本课高频搭配、词义陷阱和记忆要点",
    finishCourse: "完成本课学习",
    celebrationTitle: "太棒了！本课学习完成！",
    celebrationDesc: "你已完成 PET 词汇预习、沉浸阅读、完形填空、阅读理解和主动回忆全流程。",
    statsMastered: "已掌握词汇",
    statsShakySaved: "待巩固易忘词",
    statsClozeScore: "完形正确率",
    statsReadingScore: "阅读正确率",
    practiceShakyCta: "去词汇中心练易忘词",
    backToHome: "返回我的课程",
  },

  // V1 -> V2 Upgrade
  upgrade: {
    bannerTitle: "升级到 PET 词汇强化版（V2）",
    bannerDesc: "免费重新分析本课，解锁 PET 完形填空、语境选词义、词块搭配与易忘词追踪。",
    upgradeButton: "一键免费升级",
    upgrading: "正在升级课程（约 15–25 秒）...",
    upgradeSuccess: "升级成功！已开启 PET 词汇强化版。",
    upgradeError: "升级失败，请稍后重试。",
    confirmTitle: "升级课程到 PET 词汇版（V2）",
    confirmDesc: "将使用 AI 免费重新分析原文以生成 PET 完形填空、语境词义题和词汇搭配（不扣积分）。当前进度会安全适配到 5 模块结构。",
    badgeV2: "V2 PET",
    badgeV1: "V1 旧版",
    batchUpgrade: "一键升级全部旧版 ({count})",
    batchUpgrading: "正在升级 {current} / {total}...",
  },

  // Legacy Module 1: Objectives
  objectives: {
    title: "本课学习目标",
    afterLearning: "完成本课后，你将能够：",
  },

  // Legacy Module 2: Listening
  listening: {
    title: "听读全文",
    playAll: "播放全文",
    pause: "暂停",
    resume: "继续",
    speed: "语速",
    slow: "慢速",
    normal: "正常",
    fast: "快速",
  },

  // Legacy Module 3: Analysis
  analysis: {
    title: "分段精讲",
    paragraph: "段落",
    summary: "本段要点",
    languagePoints: "语言点",
    practice: "跟读练习",
    listenAgain: "再听一次",
    stop: "停止",
  },

  // Legacy Module 4: Vocabulary
  vocabulary: {
    title: "词汇学习",
    essential: "必须理解",
    transferable: "可迁移使用",
    extended: "拓展了解",
    definition: "释义",
    example: "原文例句",
    playPronunciation: "播放发音",
    wordsReviewed: "已复习单词",
  },

  // Module 4: PET Reading Comprehension Quiz
  quiz: {
    title: "理解检测",
    question: "问题",
    of: "/",
    checkAnswer: "检查答案",
    correct: "正确！",
    incorrect: "再想想",
    seeReference: "答案出处",
    score: "得分",
    passed: "通过",
    tryAgain: "再试一次",
    needsRetry: "还有错题需要重做",
    wrongCount: "你有 {count} 道题答错了",
    retryWrong: "重做错题",
    allCorrect: "全部正确！",
    round: "第",
    roundSuffix: "遍",
    questionTypes: {
      mainIdea: "主旨大意",
      detail: "细节定位",
      vocabulary: "词义理解",
      inference: "推理判断",
      attitudePurpose: "态度与目的",
      cloze: "PET 完形填空",
      vocabInContext: "语境选词义",
    },
    explanation: "题目解析",
    evidenceInPassage: "原文依据",
    highlightInArticle: "在原文中高亮查看",
    petReadingTitle: "PET 阅读理解精练",
    petReadingSubtitle: "剑桥 PET Part 3 题型训练：主旨、细节、推理与作者态度",
  },

  // Legacy Module 6: Reproduction
  reproduction: {
    title: "内容复现",
    timeline: "时间线排序",
    retelling: "关键词复述",
    paraphrase: "句型改写",
    dolphinSummary: "海豚小结",
    dolphinSummaryDesc: "轻松回顾本课重点语法和语言知识",
    dragToSort: "拖拽排序",
    selectAnswer: "选择正确的改写",
    keywordHint: "使用这些关键词复述文章主旨：",
    keySummaries: "文章关键要点：",
    noContent: "没有可显示的内容",
    courseComplete: "恭喜！你已完成本课程的所有学习模块。",
    backToHome: "返回主页",
    tryAgain: "重新排序",
  },

  // Settings
  settings: {
    language: "语言",
    chinese: "中文",
    english: "English",
  },

  // Auth
  auth: {
    signIn: "登录",
    signUp: "注册",
    signOut: "退出",
    signInTitle: "欢迎",
    email: "邮箱",
    password: "密码",
    signInError: "邮箱或密码错误",
    signUpError: "无法创建账户",
    noAccount: "还没有账户？",
    hasAccount: "已有账户？",
  },

  // Sidebar
  sidebar: {
    publicCourses: "公开课程",
    myCourses: "我的课程",
    noPublicCourses: "暂无公开课程",
    noMyCourses: "暂无课程",
    settings: "设置",
    navigation: "导航",
    analytics: "学习分析",
    learningPaths: "学习路径",
    vocabPractice: "词汇练习",
    admin: "管理后台",
    explore: "探索",
    userMenu: "账户",
    creditBalance: "积分余额",
    creditsUnit: "点",
    adminCreditsFree: "管理员免扣",
  },

  // Paths
  paths: {
    title: "学习路径",
    createPath: "创建路径",
    joinPath: "加入路径",
    leavePath: "离开路径",
    joined: "已加入",
    courses: "课程",
    courseCount: "{count} 门课程",
    progress: "进度",
    noPaths: "暂无学习路径",
    noPathsDesc: "管理员可以创建学习路径来组织课程序列",
    pathDetail: "路径详情",
    currentCourse: "当前课程",
    completedCourses: "已完成课程",
    description: "描述",
    titleEn: "英文标题",
    titleZh: "中文标题",
    descriptionEn: "英文描述",
    descriptionZh: "中文描述",
    selectCourses: "选择课程",
    reorderCourses: "调整课程顺序",
    coverGradient: "封面配色",
    deletePath: "删除路径",
    deletePathConfirm: "确定要删除这个学习路径吗？已加入的用户仍将保留其课程进度。",
    overallProgress: "整体进度",
    startPath: "开始学习",
    continuePath: "继续学习",
  },

  // Analytics
  analytics: {
    title: "学习分析",
    totalWords: "已学单词总数",
    coursesCompleted: "已完成课程",
    coursesInProgress: "学习中",
    vocabularyClicked: "已查阅词汇",
    vocabMastered: "已掌握词汇",
    vocabShaky: "待巩固易忘词",
    clozeAccuracy: "完形正确率",
    quizAccuracy: "PET 各题型正确率",
    accuracy: "正确率",
    mastery: "掌握度",
    vocabularyMastery: "词汇掌握度（按等级）",
    activityHeatmap: "学习活跃度",
    studyTrends: "每周学习趋势",
    noData: "暂无数据",
    activities: "次活动",
    less: "少",
    more: "多",
  },

  // Vocabulary Practice
  vocabPractice: {
    title: "词汇练习",
    allCourses: "全部课程",
    allCategories: "全部分类",
    flipCard: "点击翻转",
    known: "已掌握",
    learning: "学习中",
    shaky: "容易忘",
    mastered: "已掌握",
    statusAll: "全部状态",
    shakyFilter: "容易忘",
    masteredFilter: "已掌握",
    learningFilter: "学习中",
    shakyWords: "容易忘",
    masteredWords: "已掌握",
    masteryStatus: "掌握状态",
    shakyPriority: "优先测验容易忘的词",
    collocations: "常用搭配",
    memoryTip: "记忆小窍门",
    mistakesCount: "错 {count} 次",
    markShaky: "标为容易忘",
    markMastered: "标为已掌握",
    quizTypes: {
      definition: "释义选择",
      fillBlank: "句中填空",
      translate: "中英匹配",
      contextMeaning: "语境选词义",
      collocation: "固定搭配",
    },
    noCourses: "暂无词汇",
    noCoursesDesc: "加入课程后，这里会显示课程中的词汇供你练习",
    totalWords: "总词汇",
    reviewedWords: "已复习",
    fromCourse: "来自课程",
    showAnswer: "显示释义",
    nextWord: "下一个",
    prevWord: "上一个",
    shuffleMode: "随机模式",
    progress: "练习进度",
    filterByCourse: "按课程筛选",
    filterByCategory: "按分类筛选",
    flashcardMode: "闪卡",
    listMode: "词汇列表",
    searchWords: "搜索单词...",
    quizMode: "AI 测验",
    quizTitle: "AI 词汇测验",
    quizDesc: "AI 根据你的词汇生成个性化测验题",
    startQuiz: "开始测验",
    quizWordCount: "题目数量",
    generating: "AI 正在出题...",
    questionOf: "第 {current} / {total} 题",
    checkAnswer: "确认答案",
    correct: "回答正确！",
    incorrect: "回答错误",
    nextQuestion: "下一题",
    quizComplete: "测验完成！",
    quizScore: "得分：{score}/{total}",
    quizReview: "回顾错题",
    yourAnswer: "你的答案",
    correctAnswer: "正确答案",
    retryQuiz: "再测一次",
    backToCards: "返回闪卡",
    needMoreWords: "至少需要 4 个词汇才能开始测验",
    aiSentences: "AI 例句",
    aiSentencesLoading: "生成例句中...",
    aiSentencesError: "生成失败，请重试",
    moreSentences: "换一批例句",
  },

  // Landing Page
  landing: {
    heroTitle: "Dolphin English",
    heroSubtitle: "通过真实文章提升你的英语听说读写能力。覆盖 A1-C2 全 CEFR 等级。",
    heroNote: "粘贴一篇英文文章，自动生成对标剑桥 PET 的词汇预习、沉浸听读、完形填空、语境选词义、阅读理解和主动回忆，让背单词不再背完就忘。",
    startLearning: "开始学习",
    learnMore: "了解更多",
    readyToStart: "准备好开启你的旅程了吗？",
    featuresTitle: "功能特点",
    whyChoose: "为什么选择海豚英语？",
    whyChooseDesc: "AI 赋能的现代英语学习方式，基于真实世界内容。",
    version: "v2.0 PET 词汇强化版",
    stats: {
      levels: "CEFR 等级",
      ai: "AI 生成",
      free: "免费",
    },
    proof: {
      time: "分钟课程",
      range: "难度覆盖",
    },
    flowLabel: "学习流程",
    flowTitle: "从一篇文章，到一套完整学习路径",
    flowDesc: "海豚英语不是简单翻译文章，而是把真实内容拆成可以听、可以读、可以练、可以复述的学习节奏。",
    flow: {
      importTitle: "导入真实文章",
      importDesc: "粘贴文本或上传图片，把你真正想读的内容变成课程素材。",
      analyzeTitle: "AI 生成 PET 词汇课",
      analyzeDesc: "自动提取高频词汇、词块搭配与记忆技巧，生成完形填空、语境词义和阅读理解题。",
      practiceTitle: "五步高频复现",
      practiceDesc: "预习 → 精读点词 → 完形实战 → 阅读理解 → 易忘词通关，一篇文章记牢核心词。",
    },
    modulesLabel: "课程结构",
    modulesTitle: "五个模块，用 PET 实战彻底记住核心词汇",
    modulesDesc: "告别枯燥分段精讲，围绕同一篇文章设计多轮词汇复现、完形填空和语境辨析。",
    moduleDescriptions: {
      warmup: "先预习核心 PET 词、固定搭配和记忆窍门，提前标出容易忘的词。",
      reading: "边听边读全文，点按高亮词随时听发音、看搭配并标记易忘词。",
      cloze: "剑桥 PET Part 5 交互式完形填空 + 语境选词义，错词自动归集。",
      comprehension: "主旨、细节、推理与作者态度四类 PET 阅读题，附双语解析与原文依据。",
      recall: "优先攻克易忘词的主动回忆挑战，搭配关键词复述和海豚笔记收尾。",
      objectives: "先明确本课要掌握的能力和语言点。",
      listening: "完整听读文章，建立整体语感和上下文。",
      analysis: "逐段拆解句子、语法、表达和中文解释。",
      vocabulary: "按必须理解、可迁移、拓展了解三层学习词汇。",
      quiz: "用主旨、细节和词义题检测理解质量。",
      reproduction: "通过排序、关键词和改写完成输出练习。",
    },
    quote: {
      text1: "拥有另一种语言",
      text2: "就是拥有第二个灵魂。",
    },
    startToday: "即刻开始",
    joinThousands: "加入成千上万的学习者，通过我们的 AI 平台提升英语技能。",
    features: {
      daily: {
        title: "每天 25 分钟",
        desc: "短小精悍的 PET 词汇精练课，专为高频坚持设计。",
      },
      real: {
        title: "真实文章",
        desc: "告别枯燥教科书，从真实新闻和故事中记牢单词。",
      },
      level: {
        title: "A1-C2 全等级",
        desc: "覆盖全 CEFR 等级，深度贴合剑桥 PET (B1) 备考需求。",
      },
      ai: {
        title: "AI 完形与语境出题",
        desc: "自动生成高质量 PET 完形填空、词义辨析与易忘词复训。",
      },
    },
  },

  // Pricing
  pricing: {
    label: "点数定价",
    title: "用点数生成 AI 课程，学多少买多少",
    subtitle: "新用户注册送 60 点。AI 生成课程会按点数扣除，普通学习、复习、查看已生成课程不扣点。",
    recommended: "推荐",
    buyCredits: "获取点数",
    highlights: [
      {
        value: "60",
        title: "新用户赠送点数",
        desc: "注册即可获得，可用于体验完整 AI 课程生成。",
      },
      {
        value: "10",
        title: "生成一门课程",
        desc: "每次从文章生成完整课程扣 10 点。",
      },
      {
        value: "0",
        title: "学习已生成课程",
        desc: "听读、完形、测验、复习进度不再额外扣点。",
      },
    ],
    creditModelLabel: "扣点规则",
    creditModelTitle: "点数只花在 AI 生成上",
    creditModelDesc: "这样定价更适合高频学习：你只在创建新内容、生成额外练习或 AI 例句时消耗点数，已经生成的课程可以反复学习。",
    usage: {
      course: {
        cost: "10 点",
        title: "AI 生成课程",
        desc: "从一篇文章生成核心词汇预习、听读、PET 完形填空、阅读理解和主动回忆模块。",
      },
      quiz: {
        cost: "3 点",
        title: "额外 AI 测验",
        desc: "针对课程词汇或易忘词生成一组新的个性化练习。",
      },
      sentences: {
        cost: "1 点",
        title: "AI 例句",
        desc: "为单词生成上下文例句和中文解释，帮助迁移使用。",
      },
    },
    packagesLabel: "点数包",
    packagesTitle: "从轻量体验到长期学习",
    packagesDesc: "点数包适合按需购买。正式接入支付前，可先用这套结构验证用户接受度。",
    packages: {
      starter: {
        name: "Starter",
        desc: "适合偶尔把好文章变成课程。",
        price: "¥19",
        credits: "100 点，约 10 门 AI 课程",
        featured: false,
        features: ["适合轻量用户", "支持 AI 课程生成", "支持额外测验和例句", "点数 12 个月有效"],
      },
      growth: {
        name: "Growth",
        desc: "适合每周稳定学习的主力方案。",
        price: "¥49",
        credits: "300 点，约 30 门 AI 课程",
        featured: true,
        features: ["单门课程成本更低", "适合每周 5-7 篇文章", "支持完整学习记录", "点数 12 个月有效"],
      },
      pro: {
        name: "Pro",
        desc: "适合重度学习者或内容创建者。",
        price: "¥99",
        credits: "800 点，约 80 门 AI 课程",
        featured: false,
        features: ["最低点数单价", "适合批量生成课程", "支持长期学习储备", "点数 12 个月有效"],
      },
    },
    notes: {
      rolloverTitle: "点数有效期清晰",
      rolloverDesc: "购买点数 12 个月有效，系统优先消耗即将过期的点数。",
      transparentTitle: "扣点前明确提示",
      transparentDesc: "生成课程或额外 AI 内容前显示预计扣点，用户确认后再生成。",
      freeTitle: "免费学习不受影响",
      freeDesc: "公开课程、已生成课程和日常学习进度不额外扣点。",
    },
  },

  // Admin
  admin: {
    title: "管理后台",
    courses: "公共课程",
    paths: "学习路径",
    enrollments: "注册人数",
    editCourse: "编辑课程",
    editPath: "编辑路径",
    noCourses: "暂无公共课程",
    noPaths: "暂无学习路径",
    courseTitle: "课程标题",
    created: "创建时间",
    actions: "操作",
    editMeta: "编辑信息",
    saveChanges: "保存修改",
    totalPublicCourses: "公共课程总数",
    totalPaths: "学习路径总数",
    totalEnrollments: "总注册数",
    format: "课程版本",
    upgradeToV2: "升级到 V2",
    upgrading: "升级中...",
  },

  // Footer
  footer: {
    product: "产品",
    features: "功能",
    pricing: "定价",
    resources: "资源",
    blog: "博客",
    community: "社区",
    help: "帮助中心",
    company: "公司",
    about: "关于我们",
    careers: "加入我们",
    legal: "法律",
    privacy: "隐私政策",
    terms: "服务条款",
    copyright: "© 2026 海豚英语。保留所有权利。",
    slogan: "为英语学习者打造的下一代学习工具。",
  },

  // Playful Youth Adventure Copy
  playful: {
    welcomeTag: "海洋英语探险站",
    welcomeTitle: "嗨，{name}！准备出发了吗？",
    welcomeSubtitle: "今天挑一篇文章闯关，把 PET 核心词和固定搭配轻松收入囊中！",
    resumeQuest: "继续上次的闯关",
    stationProgress: "第 {current}/{total} 站",
    startMission: "开始闯关",
    continueMission: "继续闯关",
    reviewMission: "再刷一遍",
    quickCreate: "拍照或粘贴新文章",
    tryDemoTitle: "先来 15 秒体验一题 PET 完形填空！",
    tryDemoSubtitle: "点开句子里的空格选出最合适的词，马上感受海豚英语怎么帮你把单词记牢",
    demoCorrect: "太赞了！答对啦！固定搭配记得超准！",
    demoWrong: "差一点点！再看看前后搭配，试试另一个选项吧。",
    demoReset: "再玩一次",
    adventureMapTitle: "5 站海洋闯关地图",
    adventureMapSubtitle: "每篇文章拆成 5 个轻快小站，不枯燥、不硬背，玩着把核心词彻底装进脑子里",
    vocabVaultTitle: "海豚词汇宝库",
    vocabVaultSubtitle: "你收集的所有 PET 单词都在这里，先把「容易忘」的词消灭掉吧！",
    previewMissionCta: "加入并开始闯关",
    previewAlreadyJoinedCta: "直接进入闯关",
    mascotCheering: "先看看这些核心词和搭配，读文章就会像顺风冲浪一样轻松！",
    mascotCelebrate: "太厉害了！你刚刚完整通关了这 5 个海洋小站，离 PET 高分又近了一大步！",
    emptyCoursesSpeech: "你的探险书包还是空的！点上面拍张课文照片，或者去「探索」挑一篇精彩故事吧！",
    emptyVocabSpeech: "宝库里还没有单词呢！先去闯一关阅读课，核心词汇就会自动飞到这里来！",
  },
};
