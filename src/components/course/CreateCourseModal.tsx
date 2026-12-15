'use client'

import { useState, useRef, useEffect, type ChangeEvent, type DragEvent } from 'react'
import Image from 'next/image'
import { useQuery, useMutation } from 'convex/react'
import { api } from "../../../convex/_generated/api";
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useI18n } from '@/lib/i18n'
import { FileTextIcon, ImageIcon, UploadIcon, SparklesIcon, ZapIcon } from '@/components/ui/Icons'
import { CEFR_LEVELS, DIFFICULTY_CONFIG, type DifficultyLevel } from '@/lib/constants'
import type { CourseAnalysis } from '@/lib/schemas/article'

interface CreateCourseModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: (courseId: string) => void
}

type InputMode = 'text' | 'image'

interface AnalyzeResponse {
    content: string
    title: string
    difficulty: DifficultyLevel
    wordCount: number
    analyzedData: CourseAnalysis
    isPublic?: boolean
}

export function CreateCourseModal({ isOpen, onClose, onSuccess }: CreateCourseModalProps) {
    const { t, language } = useI18n()
    const currentUser = useQuery(api.users.getCurrentUser)
    const creditInfo = useQuery(api.credits.getBalance)
    const isAdmin = currentUser?.role === 'admin'
    const createCourse = useMutation(api.courses.create)
    const createProgress = useMutation(api.progress.create)

    const [mode, setMode] = useState<InputMode>('text')
    const [text, setText] = useState('')
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isPublic, setIsPublic] = useState(false)
    const [difficulty, setDifficulty] = useState<'auto' | DifficultyLevel>('auto')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length

    async function handleImageFile(file: File) {
        if (!file.type.startsWith('image/')) {
            setError('Please select an image file')
            return
        }

        setImageFile(file)
        setError(null)

        // Create preview
        const reader = new FileReader()
        reader.onload = (e) => {
            setImagePreview(e.target?.result as string)
        }
        reader.readAsDataURL(file)
    }

    function handleDrop(e: DragEvent<HTMLDivElement>) {
        e.preventDefault()
        e.stopPropagation()
        const file = e.dataTransfer.files[0]
        if (file) handleImageFile(file)
    }

    function handleDragOver(e: DragEvent<HTMLDivElement>) {
        e.preventDefault()
        e.stopPropagation()
    }

    function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (file) handleImageFile(file)
    }

    async function handleSubmit() {
        setIsAnalyzing(true)
        setError(null)

        try {
            if (!isAdmin) {
                const balance = creditInfo?.balance ?? 0
                const cost = creditInfo?.aiCourseCost ?? 10
                if (balance < cost) {
                    throw new Error(
                        t.create.insufficientCredits
                            .replace('{cost}', String(cost))
                            .replace('{balance}', String(balance))
                    )
                }
            }

            let articleText = text

            // If image mode, first extract text via OCR
            if (mode === 'image' && imageFile) {
                const formData = new FormData()
                formData.append('image', imageFile)

                const ocrResponse = await fetch('/api/ocr', {
                    method: 'POST',
                    body: formData,
                })

                if (!ocrResponse.ok) {
                    throw new Error('OCR failed')
                }

                const ocrData = await ocrResponse.json()
                articleText = ocrData.text
            }

            if (!articleText.trim()) {
                throw new Error('No text to analyze')
            }

            // Analyze the article
            const analyzeResponse = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: articleText, language, isPublic, difficulty: difficulty === 'auto' ? null : difficulty }),
            })

            if (!analyzeResponse.ok) {
                throw new Error('Analysis failed')
            }

            const result = await analyzeResponse.json() as AnalyzeResponse

            // Create course in Convex
            const courseId = await createCourse({
                content: result.content,
                title: result.title,
                difficulty: result.difficulty,
                wordCount: result.wordCount,
                analyzedData: result.analyzedData,
                isPublic: result.isPublic,
            })

            // Initialize progress
            await createProgress({ courseId })

            onSuccess(courseId)
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Something went wrong'
            setError(
                message.startsWith('INSUFFICIENT_CREDITS')
                    ? t.create.insufficientCredits
                        .replace('{cost}', String(creditInfo?.aiCourseCost ?? 10))
                        .replace('{balance}', String(creditInfo?.balance ?? 0))
                    : message
            )
        } finally {
            setIsAnalyzing(false)
        }
    }

    function resetForm() {
        setText('')
        setImageFile(null)
        setImagePreview(null)
        setError(null)
        setIsAnalyzing(false)
        setIsPublic(false)
        setDifficulty('auto')
    }

    function handleClose() {
        resetForm()
        onClose()
    }

    const hasEnoughCredits = isAdmin || ((creditInfo?.balance ?? 0) >= (creditInfo?.aiCourseCost ?? 10))
    const creditsReady = isAdmin || creditInfo !== undefined
    const hasInput = (mode === 'text' && wordCount >= 50) || (mode === 'image' && imageFile !== null)
    const canSubmit = hasInput && creditsReady && hasEnoughCredits
    const displayCreditCost = creditInfo?.aiCourseCost ?? 10
    const displayCreditBalance = creditInfo === undefined ? '...' : String(creditInfo?.balance ?? 0)

    return (
        <Modal
            isOpen={isOpen}
            onClose={isAnalyzing ? () => {} : handleClose}
            title={isAnalyzing ? undefined : t.create.title}
            size="lg"
            showCloseButton={!isAnalyzing}
        >
            {isAnalyzing ? (
                <CourseCreationLoader mode={mode} language={language} />
            ) : (
                <>
                    {/* Mode Tabs */}
                    <div className="flex bg-muted/50 p-1 rounded-xl mb-6 border border-border/50">
                        <button
                            onClick={() => setMode('text')}
                            className={`
                                flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200
                                ${mode === 'text'
                                    ? 'bg-background text-primary shadow-sm ring-1 ring-border/50'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                                }
                            `}
                        >
                            <span className="flex items-center justify-center gap-2">
                                <FileTextIcon className="w-4 h-4" />
                                {t.create.textTab}
                            </span>
                        </button>
                        <button
                            onClick={() => setMode('image')}
                            className={`
                                flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200
                                ${mode === 'image'
                                    ? 'bg-background text-primary shadow-sm ring-1 ring-border/50'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                                }
                            `}
                        >
                            <span className="flex items-center justify-center gap-2">
                                <ImageIcon className="w-4 h-4" />
                                {t.create.imageTab}
                            </span>
                        </button>
                    </div>

                    {/* Content Area */}
                    {mode === 'text' ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                            <textarea
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder={t.create.textPlaceholder}
                                className="
                                    w-full h-64 p-4 rounded-xl bg-background/50 border border-border
                                    text-foreground placeholder:text-muted-foreground resize-none
                                    focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50
                                    transition-all duration-200
                                "
                                disabled={isAnalyzing}
                            />

                            {/* Word count + Difficulty */}
                            <div className="flex justify-between items-center text-sm px-1">
                                <span className="text-muted-foreground">
                                    {t.create.wordCount}: <span className="font-medium text-foreground">{wordCount}</span>
                                </span>
                                <DifficultySelect
                                    value={difficulty}
                                    onChange={setDifficulty}
                                    disabled={isAnalyzing}
                                    label={t.create.difficultyLabel}
                                    autoLabel={t.create.difficultyAuto}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                            {/* Drop zone */}
                            <div
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onClick={() => fileInputRef.current?.click()}
                                className={`
                                    h-64 rounded-xl border-2 border-dashed transition-all cursor-pointer
                                    flex flex-col items-center justify-center gap-4
                                    ${imagePreview
                                        ? 'border-primary/50 bg-primary/5'
                                        : 'border-border bg-background/50 hover:border-primary/50 hover:bg-primary/5'
                                    }
                                `}
                            >
                                {imagePreview ? (
                                    <div className="relative w-full h-full p-2 group">
                                        <Image
                                            src={imagePreview}
                                            alt="Preview"
                                            fill
                                            unoptimized
                                            sizes="(max-width: 768px) 100vw, 640px"
                                            className="object-contain rounded-lg p-2"
                                        />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                                            <p className="text-white font-medium">{t.create.clickToChange}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                                            <UploadIcon className="w-8 h-8 text-muted-foreground" />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-foreground font-medium mb-1">{t.create.clickOrDrop}</p>
                                            <p className="text-sm text-muted-foreground">{t.create.imageDropzone}</p>
                                        </div>
                                    </>
                                )}
                            </div>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />

                            <div className="flex justify-between items-center px-1">
                                {imagePreview ? (
                                    <Button variant="ghost" size="sm" onClick={(e) => {
                                        e.stopPropagation();
                                        setImageFile(null)
                                        setImagePreview(null)
                                    }}>
                                        {t.common.delete}
                                    </Button>
                                ) : <span />}
                                <DifficultySelect
                                    value={difficulty}
                                    onChange={setDifficulty}
                                    disabled={isAnalyzing}
                                    label={t.create.difficultyLabel}
                                    autoLabel={t.create.difficultyAuto}
                                />
                            </div>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="mt-4 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-in fade-in slide-in-from-top-2">
                            {error}
                        </div>
                    )}

                    {/* Admin Options */}
                    {isAdmin && (
                        <div className="mt-6 flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                            <div className="relative flex items-center">
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={isPublic}
                                    onClick={() => setIsPublic(!isPublic)}
                                    className={`
                                        relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                                        transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2
                                        ${isPublic ? 'bg-accent' : 'bg-input'}
                                    `}
                                >
                                    <span className="sr-only">{t.create.publicCourse}</span>
                                    <span
                                        aria-hidden="true"
                                        className={`
                                            pointer-events-none inline-block h-5 w-5 transform rounded-full bg-background shadow ring-0 
                                            transition duration-200 ease-in-out
                                            ${isPublic ? 'translate-x-5' : 'translate-x-0'}
                                        `}
                                    />
                                </button>
                            </div>
                            <span className="text-sm font-medium text-foreground">
                                {t.create.publicCourse}
                            </span>
                        </div>
                    )}

                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-border/50 bg-muted/30 p-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                            <ZapIcon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground">
                                {isAdmin
                                    ? t.create.adminCreditsFree
                                    : t.create.aiCourseCost
                                        .replace('{cost}', String(displayCreditCost))
                                        .replace('{balance}', displayCreditBalance)}
                            </p>
                            {!isAdmin && !hasEnoughCredits && creditInfo != null && (
                                <p className="mt-1 text-xs font-medium text-destructive">
                                    {t.create.insufficientCredits
                                        .replace('{cost}', String(creditInfo.aiCourseCost))
                                        .replace('{balance}', String(creditInfo.balance))}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-border/50">
                        <Button variant="ghost" onClick={handleClose} disabled={isAnalyzing}>
                            {t.common.cancel}
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={!canSubmit}
                            isLoading={isAnalyzing}
                            className="shadow-lg shadow-primary/20"
                        >
                            {isAnalyzing ? t.create.analyzing : t.create.startLearning}
                        </Button>
                    </div>
                </>
            )}
        </Modal>
    )
}

interface DifficultySelectProps {
    value: 'auto' | DifficultyLevel
    onChange: (v: 'auto' | DifficultyLevel) => void
    disabled: boolean
    label: string
    autoLabel: string
}

function DifficultySelect({ value, onChange, disabled, label, autoLabel }: DifficultySelectProps) {
    return (
        <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">{label}:</span>
            <div className="relative flex items-center">
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value as 'auto' | DifficultyLevel)}
                    disabled={disabled}
                    className="text-sm font-medium bg-background border border-border rounded-lg pl-1 pr-6 py-0.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer appearance-none"
                >
                    <option value="auto">{autoLabel}</option>
                    {CEFR_LEVELS.map(level => (
                        <option key={level} value={level}>{level} — {DIFFICULTY_CONFIG[level].label}</option>
                    ))}
                </select>
                <span className="pointer-events-none absolute right-1.5 text-muted-foreground text-xs">▾</span>
            </div>
        </div>
    )
}

function CourseCreationLoader({ mode, language }: { mode: 'text' | 'image'; language: string }) {
    const [step, setStep] = useState(0)
    const [tipIndex, setTipIndex] = useState(0)

    const stepsZH = [
        mode === 'image' ? '正在使用 OCR 提取图片中的文字...' : '正在准备提交课文内容...',
        '正在连接 AI 引擎 (Gemini 3.5 Flash)...',
        '词汇精析中：提取 PET 核心词、固定搭配与记忆窍门...',
        '考题设计中：生成 PET Part 5 完形填空与语境选词义...',
        '阅读出题中：生成 PET Part 3 阅读理解与双语解析...',
        '正在收尾：写入云端数据库并初始化 5 模块进度...',
    ]

    const stepsEN = [
        mode === 'image' ? 'Extracting text from image via OCR...' : 'Preparing text content...',
        'Connecting to AI engine (Gemini 3.5 Flash)...',
        'Extracting PET core vocabulary, collocations & memory hooks...',
        'Crafting PET Part 5 Cloze test & Word-in-Context MCQs...',
        'Building PET Part 3 reading comprehension & bilingual notes...',
        'Finalizing: Saving to cloud & initializing 5-module progress...',
    ]

    const tipsZH = [
        '学习小贴士：在「沉浸阅读」中点击任意高亮词，可随时听发音、看搭配并一键标为「容易忘」。',
        '学习小贴士：PET 完形填空答错的词会自动加入「容易忘」清单，在第 5 关优先强化记忆！',
        '学习小贴士：每个核心词都会在预习、精读、完形、语境题和主动回忆中反复出现 4–5 次。',
        '学习小贴士：学完一篇文章后，去「词汇练习」筛选「容易忘」做一轮 AI 语境测验，记住不遗忘！',
        '学习小贴士：在「学习分析」中可以按 PET 题型查看完形填空、语境词义和阅读理解的正确率。',
    ]

    const tipsEN = [
        'Tip: Tap any highlighted word during Guided Reading for instant audio, collocations & shaky tracking.',
        'Tip: Missed words in PET Cloze are automatically flagged as Shaky for your Module 5 Recall Sprint!',
        'Tip: Every target word gets 4–5 active touchpoints across warmup, reading, cloze, and recall.',
        'Tip: Filter by "Shaky" in the Vocabulary tab anytime to drill words you tend to forget.',
        'Tip: Track your PET Cloze, Word-in-Context, and Reading accuracy in the Analytics dashboard.',
    ]

    const steps = language === 'zh' ? stepsZH : stepsEN
    const tips = language === 'zh' ? tipsZH : tipsEN

    // Advance steps
    useEffect(() => {
        const interval = setInterval(() => {
            setStep(prev => (prev < steps.length - 1 ? prev + 1 : prev))
        }, 6000)
        return () => clearInterval(interval)
    }, [steps.length])

    // Cycle tips
    useEffect(() => {
        const interval = setInterval(() => {
            setTipIndex(prev => (prev + 1) % tips.length)
        }, 5000)
        return () => clearInterval(interval)
    }, [tips.length])

    // Simulated progress percentage
    const progress = Math.min(99, Math.round(((step + 1) / steps.length) * 100))

    return (
        <div className="py-12 px-6 flex flex-col items-center justify-center space-y-8 animate-in fade-in zoom-in-95 duration-300">
            {/* Pulsing Glowing Circle */}
            <div className="relative w-24 h-24 flex items-center justify-center">
                {/* Outermost rippling ring (primary color) */}
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping [animation-duration:2s]" />
                {/* Secondary rippling ring (accent color) */}
                <div className="absolute inset-2 rounded-full bg-accent/15 animate-ping [animation-duration:3s] [animation-delay:0.5s]" />
                {/* Rotating dashed border ring */}
                <div className="absolute inset-2 rounded-full border-2 border-dashed border-primary/50 animate-spin [animation-duration:10s]" />
                {/* Central solid primary circle with icon */}
                <div className="relative w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 text-white animate-float">
                    <SparklesIcon className="w-8 h-8 text-white animate-pulse" />
                </div>
            </div>

            {/* Title & Status */}
            <div className="text-center space-y-2.5 max-w-md">
                <h3 className="text-xl font-bold text-foreground tracking-tight">
                    {language === 'zh' ? '正在创建 AI 课程' : 'Creating AI Course'}
                </h3>
                <p className="text-sm text-primary font-semibold h-5 flex items-center justify-center text-center">
                    {steps[step]}
                </p>
            </div>

            {/* Shimmering Progress Bar */}
            <div className="w-full max-w-xs space-y-2">
                <div className="h-2 bg-muted rounded-full overflow-hidden relative">
                    <div 
                        className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                    <span className="text-primary font-bold">{progress}%</span>
                    <span className="text-accent font-bold">Gemini 3.5 Flash</span>
                </div>
            </div>

            {/* Reassuring tips card with primary tint */}
            <div className="w-full max-w-sm p-4 bg-primary/5 border border-primary/10 rounded-2xl text-center min-h-[72px] flex items-center justify-center transition-all duration-500 animate-in fade-in duration-500">
                <p className="text-xs text-primary/80 leading-relaxed font-medium">
                    {tips[tipIndex]}
                </p>
            </div>
        </div>
    )
}
