import type { Translations } from "./zh";

export const en: Translations = {
  // Common
  common: {
    loading: "Loading...",
    error: "An error occurred",
    retry: "Retry",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    delete: "Delete",
    back: "Back",
    next: "Next",
    previous: "Previous",
    complete: "Complete",
    restart: "Restart",
    created: "Created",
    deleteCourse: "Delete Course",
    removeCourse: "Remove Course",
    restartConfirm:
      "Are you sure you want to restart? This will lose all current progress.",
    deleteConfirm: "Are you sure you want to delete this course?",
    removeConfirm:
      "Are you sure you want to remove this course? Your progress will be cleared.",
    public: "Public",
  },

  // App
  app: {
    title: "Dolphin English",
    subtitle: "Turn every article into an English lesson",
  },

  // Homepage
  home: {
    myCourses: "My Courses",
    newCourse: "New Course",
    noCourses: "No courses yet",
    noCoursesDesc: "Create your first course to start learning",
    lastStudied: "Last studied",
    progress: "Progress",
    difficulty: "Difficulty",
    searchPlaceholder: "Search course titles...",
    allDifficulties: "All",
    sortByLastStudied: "Last Studied",
    sortByAddedDate: "Added",
    noResults: "No matching courses found",
    clearFilters: "Clear filters",
    accountSettings: "Manage your account preferences",
    loadingCourses: "Loading courses...",
    tryAdjusting:
      "Try adjusting your search or filters to find what you're looking for.",
    completedCourses: "Completed",
    myPaths: "My Paths",
    standaloneCourses: "Standalone Courses",
  },

  // Create Course
  create: {
    title: "Create New Course",
    textTab: "Paste Text",
    imageTab: "Upload Image",
    textPlaceholder:
      "Paste your English article here (350-600 words recommended)...",
    imageDropzone: "Supports PNG, JPG, WebP & Apple HEIC/HEIF photos (up to 5 pages)",
    analyzing: "Generating PET vocab course...",
    wordCount: "Word count",
    recommended: "Recommended: 350-600 words",
    tooShort: "Article too short, at least 350 words recommended",
    tooLong: "Article is quite long, under 600 words recommended",
    startLearning: "Start Learning",
    publicCourse: "Public Course",
    privateCourse: "My Course Only",
    clickToChange: "Click to change",
    clickOrDrop: "Click to upload or drag & drop pages",
    difficultyLabel: "Difficulty",
    difficultyAuto: "Auto Detect",
    aiCourseCost:
      "This AI course generation costs {cost} credits. Current balance: {balance}.",
    insufficientCredits:
      "Not enough credits: generating a course needs {cost} credits. Current balance: {balance}.",
    adminCreditsFree: "Admins can generate courses without spending credits.",
    convertingImages: "Converting & optimizing images (Apple HEIC supported)...",
    pageBadge: "Page {num}",
    addMorePages: "Add more pages ({count}/{max})",
    maxPagesReached: "Up to {max} pages per course",
    moveEarlier: "Move earlier",
    moveLater: "Move later",
    removePage: "Remove page",
    reorderHint: "Ordered left-to-right; cross-page paragraphs are stitched automatically",
    unsupportedImage: "Unsupported file format. Please choose an image or Apple HEIC photo.",
    imageProcessFailed: "Failed to process image. Please try again.",
  },

  // Course Learning
  course: {
    module: "Module",
    totalTime: "Estimated time",
    minutes: "min",
    joinCourse: "Join Course",
    joined: "Joined",
    articlePreview: "Article Preview",
    startLearning: "Start Learning",
    pleaseSignIn: "Please sign in to join this course",
    viewArticle: "View Article",
    articleReference: "Article Reference",
    highlightedText:
      "Highlighted text shows where this word or evidence appears in the article",
    courseProgress: "Course Progress",
    words: "words",
    whatYouWillMaster: "PET Vocabulary & Practice Overview",
    coreVocabCount: "{count} Core Words",
    clozeBlanksCount: "{count} Cloze Blanks",
    readingQuestionsCount: "{count} PET Questions",
    vocabPreviewTitle: "Target Vocabulary Preview",
    moreWords: "+ {count} more",
    petReadyTag: "PET Vocab Edition",
  },

  // Module Names
  modules: {
    warmup: "Core Vocab Warmup",
    reading: "Guided Reading & Audio",
    cloze: "PET Cloze & Context Vocab",
    comprehension: "PET Reading Comprehension",
    recall: "Active Vocab Recall & Retell",
    // Legacy keys kept for backward compatibility
    objectives: "Learning Objectives",
    listening: "Full Listening",
    analysis: "Paragraph Analysis",
    vocabulary: "Vocabulary",
    quiz: "Comprehension Quiz",
    reproduction: "Content Reproduction",
  },

  // Module 1: Core Vocab Warmup
  warmup: {
    title: "Core Vocab Warmup",
    subtitle:
      "Preview key PET words and collocations before reading so the text feels effortless",
    goalsTitle: "Lesson Goals",
    coreWords: "Core PET Words",
    usefulWords: "Useful Transfer Words",
    extendedWords: "Extended Words",
    collocations: "Collocations",
    memoryTip: "Memory Hook",
    synonyms: "Synonyms",
    exampleSentence: "In the Article",
    knowIt: "I Know This",
    markShaky: "Shaky",
    markedShaky: "Marked Shaky",
    progressLabel: "{reviewed} / {total} words previewed",
    shakyCount: "{count} shaky",
    startReading: "Start Guided Reading",
    filterAll: "All",
    filterShaky: "Shaky",
    tapHint:
      "Tap any word to hear it, see collocations & memory hooks, and flag words you tend to forget",
  },

  // Module 2: Guided Reading & Audio
  reading: {
    title: "Guided Reading & Audio",
    subtitle:
      "Read along with audio and tap any highlighted word for instant pronunciation, meaning & collocations",
    playAll: "Play Audio",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    speed: "Speed",
    slow: "Slow",
    normal: "Normal",
    fast: "Fast",
    highlightOn: "Highlights: ON",
    highlightOff: "Highlights: OFF",
    toggleHighlights: "Toggle core word highlights",
    tapWordHint:
      "Tap any highlighted word to hear pronunciation, check collocations & mark shaky words",
    encounteredCount: "{count} / {total} words explored",
    shakyBadge: "Shaky",
    masteredBadge: "Mastered",
    markAsShaky: "Mark as Shaky",
    unmarkShaky: "Got It (Unmark)",
    collocations: "Collocations",
    memoryTip: "Memory Hook",
    closePopover: "Close",
    proceedToCloze: "Continue to PET Cloze & Context",
  },

  // Module 3: PET Cloze & Context Vocab
  cloze: {
    title: "PET Cloze & Context Vocab",
    subtitle:
      "Cambridge PET Part 5 Cloze and Word-in-Context drills to lock vocabulary into real sentences",
    partATab: "Part A · PET Cloze",
    partBTab: "Part B · Word in Context",
    selectBlankHint:
      "Click a numbered blank in the passage, then pick the best PET option below",
    blankLabel: "Blank {num}",
    filledProgress: "{filled} / {total} filled",
    checkAll: "Check All Answers",
    retryMissed: "Retry Missed Blanks ({count})",
    continueToPartB: "Continue to Part B: Word in Context",
    scoreSummary: "Cloze Score: {score} / {total}",
    allBlanksCorrect: "Awesome! All cloze blanks are correct!",
    coachingTitle: "PET Coaching Note",
    whyCorrect: "Why this fits",
    distractorNote: "Distractor notes",
    collocationCue: "Collocation / Context Clue",
    targetWord: "Target Word",
    autoFlaggedShaky:
      "Missed words were automatically marked Shaky for focused review in Module 5",
    skills: {
      collocation: "Collocation",
      meaning: "Context Meaning",
      phrasalVerb: "Phrasal Verb",
      grammarLink: "Grammar Link",
    },
    styles: {
      synonym: "Synonym Match",
      definition: "Contextual Meaning",
      usageMatch: "Usage Match",
    },
    contextTitle: "Word in Context",
    contextHint:
      "Read the sentence from the article and pick the closest meaning or replacement for the highlighted word",
    sentenceFromArticle: "Sentence from Article",
    retryWrongContext: "Retry Wrong Questions ({count})",
    partBComplete: "Word-in-Context Drill Complete!",
    proceedToReadingQuiz: "Continue to PET Reading Quiz",
    legacyTitle: "Legacy Course Format (No PET Cloze Yet)",
    legacyDesc:
      "Upgrade for free to PET Vocab V2 to unlock interactive Cloze tests and Word-in-Context drills.",
    skipForNow: "Skip for Now",
  },

  // Module 5: Active Vocab Recall & Retell
  recall: {
    title: "Active Vocab Recall & Retell",
    subtitle:
      "Conquer shaky words first, then retell the story using your new vocabulary",
    partATab: "Step 1 · Active Recall Sprint",
    partBTab: "Step 2 · Keyword Retell & Notes",
    shakyPriorityBadge: "Shaky Words First",
    cardProgress: "{remaining} left · {cleared} / {total} cleared",
    fillRecallHint:
      "Use the sentence context and hint to recall the missing word aloud before revealing",
    showFirstLetter: "First-Letter Hint",
    revealAnswer: "Reveal Word",
    stillShaky: "Still Shaky (Ask Again)",
    gotItMastered: "Got It! (Mastered)",
    sprintComplete: "Recall Sprint Cleared!",
    sprintCompleteDesc:
      "You actively recalled every target word. Now retell the article using them!",
    continueToRetell: "Continue to Retell",
    retellTitle: "Retell Using Core Vocabulary",
    retellHint:
      "Follow the story beats aloud and tap each keyword to hear it & check it off",
    storyBeats: "Story Beats",
    usedWordsCount: "{used} / {total} keywords used",
    dolphinNotesTitle: "Dolphin Vocab Notes",
    dolphinNotesDesc:
      "A quick recap of key collocations, tricky words & memory hooks from this lesson",
    finishCourse: "Finish Lesson",
    celebrationTitle: "Awesome! Lesson Complete!",
    celebrationDesc:
      "You completed the full PET vocabulary warmup, guided reading, cloze, reading quiz, and active recall loop.",
    statsMastered: "Words Mastered",
    statsShakySaved: "Shaky Words Saved",
    statsClozeScore: "Cloze Accuracy",
    statsReadingScore: "Reading Accuracy",
    practiceShakyCta: "Practice Shaky Words",
    backToHome: "Back to My Courses",
  },

  // V1 -> V2 Upgrade
  upgrade: {
    bannerTitle: "Upgrade to PET Vocab Mode (V2)",
    bannerDesc:
      "Re-analyze this course for free to unlock PET Cloze tests, Word-in-Context drills, collocations & shaky-word tracking.",
    upgradeButton: "Upgrade Free",
    upgrading: "Upgrading course (~15–25s)...",
    upgradeSuccess: "Upgraded! PET Vocab V2 is now active.",
    upgradeError: "Upgrade failed. Please try again.",
    confirmTitle: "Upgrade Course to PET Vocab V2",
    confirmDesc:
      "AI will re-analyze the article for free (0 credits) to generate PET Cloze, Word-in-Context MCQs, and collocations. Existing progress will safely adapt to the 5-module layout.",
    badgeV2: "V2 PET",
    badgeV1: "V1 Legacy",
    batchUpgrade: "Upgrade All Legacy ({count})",
    batchUpgrading: "Upgrading {current} / {total}...",
  },

  // Legacy Module 1: Objectives
  objectives: {
    title: "Learning Objectives",
    afterLearning: "After this lesson, you will be able to:",
  },

  // Legacy Module 2: Listening
  listening: {
    title: "Listen to Full Article",
    playAll: "Play All",
    pause: "Pause",
    resume: "Resume",
    speed: "Speed",
    slow: "Slow",
    normal: "Normal",
    fast: "Fast",
  },

  // Legacy Module 3: Analysis
  analysis: {
    title: "Paragraph Analysis",
    paragraph: "Paragraph",
    summary: "Key Point",
    languagePoints: "Language Points",
    practice: "Read Along",
    listenAgain: "Listen Again",
    stop: "Stop",
  },

  // Legacy Module 4: Vocabulary
  vocabulary: {
    title: "Vocabulary Learning",
    essential: "Essential",
    transferable: "Transferable",
    extended: "Extended",
    definition: "Definition",
    example: "Example from article",
    playPronunciation: "Play pronunciation",
    wordsReviewed: "words reviewed",
  },

  // Module 4: PET Reading Comprehension Quiz
  quiz: {
    title: "Comprehension Quiz",
    question: "Question",
    of: "/",
    checkAnswer: "Check Answer",
    correct: "Correct!",
    incorrect: "Try again",
    seeReference: "See reference",
    score: "Score",
    passed: "Passed",
    tryAgain: "Try Again",
    needsRetry: "Some questions need to be redone",
    wrongCount: "You got {count} question(s) wrong",
    retryWrong: "Retry Wrong Questions",
    allCorrect: "All Correct!",
    round: "Round ",
    roundSuffix: "",
    questionTypes: {
      mainIdea: "Main Idea",
      detail: "Detail",
      vocabulary: "Vocabulary",
      inference: "Inference",
      attitudePurpose: "Attitude & Purpose",
      cloze: "PET Cloze",
      vocabInContext: "Word in Context",
    },
    explanation: "Explanation",
    evidenceInPassage: "Evidence in Passage",
    highlightInArticle: "View Highlighted in Article",
    petReadingTitle: "PET Reading Comprehension",
    petReadingSubtitle:
      "Cambridge PET Part 3 practice: main idea, detail, inference & writer's attitude",
  },

  // Legacy Module 6: Reproduction
  reproduction: {
    title: "Content Reproduction",
    timeline: "Timeline Ordering",
    retelling: "Keyword Retelling",
    paraphrase: "Sentence Paraphrase",
    dolphinSummary: "Dolphin Notes",
    dolphinSummaryDesc: "A fun review of key grammar and language points",
    dragToSort: "Drag to sort",
    selectAnswer: "Select the correct paraphrase",
    keywordHint: "Use these keywords to retell the main ideas of the article:",
    keySummaries: "Key summaries from the article:",
    noContent: "No content to display",
    courseComplete:
      "Congratulations! You have completed all learning modules for this course.",
    backToHome: "Back to Home",
    tryAgain: "Try Again",
  },

  // Settings
  settings: {
    language: "Language",
    chinese: "中文",
    english: "English",
  },

  // Auth
  auth: {
    signIn: "Sign In",
    signUp: "Sign Up",
    signOut: "Sign Out",
    signInTitle: "Welcome",
    email: "Email",
    password: "Password",
    signInError: "Invalid email or password",
    signUpError: "Could not create account",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
  },

  // Sidebar
  sidebar: {
    publicCourses: "Public Courses",
    myCourses: "My Courses",
    noPublicCourses: "No public courses",
    noMyCourses: "No courses yet",
    settings: "Settings",
    navigation: "Navigation",
    analytics: "Analytics",
    learningPaths: "Learning Paths",
    vocabPractice: "Vocabulary",
    admin: "Admin",
    explore: "Explore",
    userMenu: "Account",
    creditBalance: "Credit Balance",
    creditsUnit: "credits",
    adminCreditsFree: "Admin free",
  },

  // Paths
  paths: {
    title: "Learning Paths",
    createPath: "New Path",
    joinPath: "Join Path",
    leavePath: "Leave Path",
    joined: "Joined",
    courses: "Courses",
    courseCount: "{count} Courses",
    progress: "Progress",
    noPaths: "No learning paths yet",
    noPathsDesc: "Admins can create learning paths to organize course sequences",
    pathDetail: "Path Details",
    currentCourse: "Current Course",
    completedCourses: "Completed Courses",
    description: "Description",
    titleEn: "English Title",
    titleZh: "Chinese Title",
    descriptionEn: "English Description",
    descriptionZh: "Chinese Description",
    selectCourses: "Select Courses",
    reorderCourses: "Reorder Courses",
    coverGradient: "Cover Color",
    deletePath: "Delete Path",
    deletePathConfirm:
      "Are you sure you want to delete this learning path? Enrolled users will keep their course progress.",
    overallProgress: "Overall Progress",
    startPath: "Start Learning",
    continuePath: "Continue Learning",
  },

  // Analytics
  analytics: {
    title: "Learning Analytics",
    totalWords: "Words Learned",
    coursesCompleted: "Courses Completed",
    coursesInProgress: "In Progress",
    vocabularyClicked: "Vocabulary Reviewed",
    vocabMastered: "Vocab Mastered",
    vocabShaky: "Shaky Words",
    clozeAccuracy: "Cloze Accuracy",
    quizAccuracy: "PET Accuracy by Question Type",
    accuracy: "Accuracy",
    mastery: "Mastery",
    vocabularyMastery: "Vocabulary Mastery by Level",
    activityHeatmap: "Study Activity",
    studyTrends: "Weekly Study Trends",
    noData: "No data yet",
    activities: "activities",
    less: "Less",
    more: "More",
  },

  // Vocabulary Practice
  vocabPractice: {
    title: "Vocabulary Practice",
    allCourses: "All Courses",
    allCategories: "All Categories",
    flipCard: "Click to flip",
    known: "Mastered",
    learning: "Learning",
    shaky: "Shaky",
    mastered: "Mastered",
    statusAll: "All Status",
    shakyFilter: "Shaky",
    masteredFilter: "Mastered",
    learningFilter: "Learning",
    shakyWords: "Shaky",
    masteredWords: "Mastered",
    masteryStatus: "Mastery Status",
    shakyPriority: "Prioritize Shaky Words",
    collocations: "Collocations",
    memoryTip: "Memory Hook",
    mistakesCount: "{count} mistakes",
    markShaky: "Mark Shaky",
    markMastered: "Mark Mastered",
    quizTypes: {
      definition: "Definition",
      fillBlank: "Fill in the Blank",
      translate: "Translation",
      contextMeaning: "Word in Context",
      collocation: "Collocation",
    },
    noCourses: "No vocabulary yet",
    noCoursesDesc: "Join courses to see their vocabulary here for practice",
    totalWords: "Total Words",
    reviewedWords: "Reviewed",
    fromCourse: "From",
    showAnswer: "Show Definition",
    nextWord: "Next",
    prevWord: "Previous",
    shuffleMode: "Shuffle",
    progress: "Progress",
    filterByCourse: "Filter by course",
    filterByCategory: "Filter by category",
    flashcardMode: "Flashcards",
    listMode: "Word List",
    searchWords: "Search words...",
    quizMode: "AI Quiz",
    quizTitle: "AI Vocabulary Quiz",
    quizDesc: "AI generates personalized quiz questions from your vocabulary",
    startQuiz: "Start Quiz",
    quizWordCount: "Questions",
    generating: "AI is generating questions...",
    questionOf: "{current} / {total}",
    checkAnswer: "Check Answer",
    correct: "Correct!",
    incorrect: "Incorrect",
    nextQuestion: "Next Question",
    quizComplete: "Quiz Complete!",
    quizScore: "Score: {score}/{total}",
    quizReview: "Review Mistakes",
    yourAnswer: "Your answer",
    correctAnswer: "Correct answer",
    retryQuiz: "Try Again",
    backToCards: "Back to Cards",
    needMoreWords: "Need at least 4 words to start a quiz",
    aiSentences: "AI Examples",
    aiSentencesLoading: "Generating sentences...",
    aiSentencesError: "Generation failed, try again",
    moreSentences: "More Examples",
  },

  // Landing Page
  landing: {
    heroTitle: "Dolphin English",
    heroSubtitle:
      "Improve your English reading and listening with real-world content. All CEFR levels from A1 to C2.",
    heroNote:
      "Paste an English article and turn it into a Cambridge PET-aligned lesson with core vocab warmup, guided reading, interactive cloze tests, word-in-context drills, comprehension, and active recall.",
    startLearning: "Start Learning",
    learnMore: "Learn More",
    readyToStart: "Ready to start your journey?",
    featuresTitle: "Features",
    whyChoose: "Why Choose Dolphin English?",
    whyChooseDesc:
      "A modern approach to English learning with AI-powered tools and real-world content.",
    version: "v2.0 PET Vocab Edition",
    stats: {
      levels: "CEFR Levels",
      ai: "AI-Generated",
      free: "Free",
    },
    proof: {
      time: "minute lessons",
      range: "level range",
    },
    flowLabel: "Learning Flow",
    flowTitle: "From one article to a complete learning path",
    flowDesc:
      "Dolphin English does more than translate. It turns real content into a rhythm you can listen to, read closely, practice, and retell.",
    flow: {
      importTitle: "Import real articles",
      importDesc:
        "Paste text or upload an image, then use the content you actually want to read.",
      analyzeTitle: "AI builds a PET vocab lesson",
      analyzeDesc:
        "Core vocabulary, collocations, memory hooks, PET Cloze tests, context MCQs, and reading checks are generated automatically.",
      practiceTitle: "Master words in 5 steps",
      practiceDesc:
        "Warmup → Guided Reading → PET Cloze → Reading Quiz → Active Recall so words truly stick.",
    },
    modulesLabel: "Course Structure",
    modulesTitle: "Five modules built for PET vocabulary & reading mastery",
    modulesDesc:
      "Skip tedious paragraph breakdowns — every lesson reinforces core words across warmup, interactive reading, PET cloze, comprehension, and active recall.",
    moduleDescriptions: {
      warmup:
        "Preview PET target words, collocations, and memory hooks — and flag shaky words early.",
      reading:
        "Listen and read the full passage, tapping any highlighted word for instant audio and meaning.",
      cloze:
        "Interactive Cambridge PET Part 5 cloze blanks plus word-in-context MCQs with coaching notes.",
      comprehension:
        "PET Part 3 main idea, detail, inference, and attitude questions with passage evidence.",
      recall:
        "Shaky-word active recall sprint followed by keyword retelling and Dolphin Vocab Notes.",
      objectives:
        "Know the target skills and language points before you begin.",
      listening:
        "Listen through the full article to build context and rhythm.",
      analysis:
        "Break down paragraphs, sentence patterns, expressions, and bilingual explanations.",
      vocabulary:
        "Study words in essential, transferable, and extended tiers.",
      quiz: "Check understanding through main idea, detail, and vocabulary questions.",
      reproduction:
        "Practice output with ordering, keywords, and paraphrasing.",
    },
    quote: {
      text1: "To have another language",
      text2: "is to possess a second soul.",
    },
    startToday: "Start Today",
    joinThousands:
      "Join thousands of learners improving their English skills with our AI-powered platform.",
    features: {
      daily: {
        title: "25 Minutes a Day",
        desc: "Focused PET vocabulary & reading lessons built for daily habit.",
      },
      real: {
        title: "Real Articles",
        desc: "Learn from actual news and stories so words stick in context.",
      },
      level: {
        title: "A1-C2 & PET Ready",
        desc: "Full CEFR coverage with authentic Cambridge PET (B1) exam tasks.",
      },
      ai: {
        title: "AI Cloze & Context Drills",
        desc: "Auto-generated PET cloze tests, word-in-context MCQs, and shaky-word review.",
      },
    },
  },

  // Pricing
  pricing: {
    label: "Credit Pricing",
    title: "Use credits for AI course generation",
    subtitle:
      "New users receive 60 free credits. AI course generation consumes credits; studying, reviewing, and revisiting generated lessons does not.",
    recommended: "Recommended",
    buyCredits: "Get Credits",
    highlights: [
      {
        value: "60",
        title: "Free signup credits",
        desc: "Enough to try the full AI course generation workflow.",
      },
      {
        value: "10",
        title: "Credits per course",
        desc: "Generating one complete article-based course costs 10 credits.",
      },
      {
        value: "0",
        title: "Studying generated courses",
        desc: "Listening, cloze, quizzes, and progress tracking stay free.",
      },
    ],
    creditModelLabel: "Usage Rules",
    creditModelTitle: "Credits are spent only on AI generation",
    creditModelDesc:
      "This keeps frequent study affordable: credits are used when creating new AI content, extra practice, or example sentences. Generated courses can be reviewed repeatedly.",
    usage: {
      course: {
        cost: "10 credits",
        title: "AI course generation",
        desc: "Generate vocab warmup, guided reading, PET cloze, reading comprehension, and active recall modules from one article.",
      },
      quiz: {
        cost: "3 credits",
        title: "Extra AI quiz",
        desc: "Create a fresh personalized practice set from course vocabulary or shaky words.",
      },
      sentences: {
        cost: "1 credit",
        title: "AI example sentences",
        desc: "Generate contextual examples and Chinese explanations for vocabulary transfer.",
      },
    },
    packagesLabel: "Credit Packs",
    packagesTitle: "From light trials to long-term study",
    packagesDesc:
      "Credit packs are designed for on-demand purchase. This structure can validate user demand before payment integration.",
    packages: {
      starter: {
        name: "Starter",
        desc: "For occasionally turning good articles into lessons.",
        price: "$3",
        credits: "100 credits, about 10 AI courses",
        featured: false,
        features: [
          "For light users",
          "AI course generation",
          "Extra quizzes and examples",
          "Credits valid for 12 months",
        ],
      },
      growth: {
        name: "Growth",
        desc: "The main plan for steady weekly learning.",
        price: "$7",
        credits: "300 credits, about 30 AI courses",
        featured: true,
        features: [
          "Lower cost per course",
          "For 5-7 articles per week",
          "Full learning history support",
          "Credits valid for 12 months",
        ],
      },
      pro: {
        name: "Pro",
        desc: "For heavy learners and content creators.",
        price: "$14",
        credits: "800 credits, about 80 AI courses",
        featured: false,
        features: [
          "Best credit value",
          "Batch course generation",
          "Long-term study reserve",
          "Credits valid for 12 months",
        ],
      },
    },
    notes: {
      rolloverTitle: "Clear credit validity",
      rolloverDesc:
        "Purchased credits are valid for 12 months, and credits closest to expiry are used first.",
      transparentTitle: "Confirm before spending",
      transparentDesc:
        "Before generating AI content, users see the expected credit cost and confirm generation.",
      freeTitle: "Free study remains free",
      freeDesc:
        "Public courses, generated courses, and daily learning progress do not cost extra credits.",
    },
  },

  // Admin
  admin: {
    title: "Admin Panel",
    courses: "Public Courses",
    paths: "Learning Paths",
    enrollments: "Enrollments",
    editCourse: "Edit Course",
    editPath: "Edit Path",
    noCourses: "No public courses yet",
    noPaths: "No learning paths yet",
    courseTitle: "Course Title",
    created: "Created",
    actions: "Actions",
    editMeta: "Edit Info",
    saveChanges: "Save Changes",
    totalPublicCourses: "Public Courses",
    totalPaths: "Learning Paths",
    totalEnrollments: "Total Enrollments",
    format: "Format",
    upgradeToV2: "Upgrade V2",
    upgrading: "Upgrading...",
  },

  // Footer
  footer: {
    product: "Product",
    features: "Features",
    pricing: "Pricing",
    resources: "Resources",
    blog: "Blog",
    community: "Community",
    help: "Help Center",
    company: "Company",
    about: "About Us",
    careers: "Careers",
    legal: "Legal",
    privacy: "Privacy",
    terms: "Terms",
    copyright: "© 2026 Dolphin English. All rights reserved.",
    slogan: "The next generation learning tool for English learners.",
  },

  // Playful Youth Adventure Copy
  playful: {
    welcomeTag: "Ocean English Quest",
    welcomeTitle: "Hey {name}! Ready for today's quest?",
    welcomeSubtitle: "Pick an article and sail through 5 quick stations to lock in PET vocabulary!",
    resumeQuest: "Continue Your Quest",
    stationProgress: "Station {current}/{total}",
    startMission: "Start Quest",
    continueMission: "Continue Quest",
    reviewMission: "Play Again",
    quickCreate: "Scan or Paste Article",
    tryDemoTitle: "Try a 15-Second Mini PET Cloze!",
    tryDemoSubtitle: "Tap the blanks in this mini story and pick the best collocation — no sign-in needed",
    demoCorrect: "Spot on! That collocation fits like a glove!",
    demoWrong: "Almost! Check the clue around the blank and try another option.",
    demoReset: "Play Again",
    adventureMapTitle: "5-Station Ocean Adventure Map",
    adventureMapSubtitle: "Every article turns into 5 bite-sized stations so new PET words actually stick",
    vocabVaultTitle: "Dolphin Vocab Vault",
    vocabVaultSubtitle: "Every word you've collected lives here — conquer your Shaky words first!",
    previewMissionCta: "Join & Start Quest",
    previewAlreadyJoinedCta: "Jump Into Quest",
    mascotCheering: "Warm up with these core words & collocations first — reading will feel like smooth sailing!",
    mascotCelebrate: "Woohoo! You conquered all 5 stations and leveled up your PET vocabulary!",
    emptyCoursesSpeech: "Your adventure pack is empty! Scan a page or hop into Explore to pick your first story!",
    emptyVocabSpeech: "Your Vocab Vault is waiting! Start any reading quest and core words will appear right here!",
  },
};
