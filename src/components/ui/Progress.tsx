import {
    CheckIcon,
    SparklesIcon,
    HeadphonesIcon,
    PuzzleIcon,
    CheckCircleIcon,
    TrophyIcon,
} from './Icons'

interface ProgressBarProps {
    value: number // 0-100
    size?: 'sm' | 'md' | 'lg'
    showLabel?: boolean
    variant?: 'default' | 'success' | 'warning'
    className?: string
}

const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
}

const variantClasses = {
    default: 'bg-accent',
    success: 'bg-mint',
    warning: 'bg-sun',
}

export function ProgressBar({
    value,
    size = 'md',
    showLabel = false,
    variant = 'default',
    className = '',
}: ProgressBarProps) {
    const clampedValue = Math.min(100, Math.max(0, value))

    return (
        <div className={`w-full ${className}`}>
            {showLabel && (
                <div className="flex justify-between text-sm font-semibold text-muted-foreground mb-1.5">
                    <span>Progress</span>
                    <span className="text-foreground">{Math.round(clampedValue)}%</span>
                </div>
            )}
            <div className={`w-full bg-muted rounded-full overflow-hidden border border-border/60 ${sizeClasses[size]}`}>
                <div
                    className={`${sizeClasses[size]} ${variantClasses[variant]} rounded-full transition-[width] duration-300 ease-out`}
                    style={{ width: `${clampedValue}%` }}
                    role="progressbar"
                    aria-valuenow={clampedValue}
                    aria-valuemin={0}
                    aria-valuemax={100}
                />
            </div>
        </div>
    )
}

const STATION_ICONS = [
    SparklesIcon,
    HeadphonesIcon,
    PuzzleIcon,
    CheckCircleIcon,
    TrophyIcon,
] as const

// 5-Station Ocean Adventure Track
interface ModuleStepsProps {
    currentModule: number
    completedModules: number[]
    totalModules?: number
    onModuleClick?: (module: number) => void
    moduleNames: string[]
    moduleTimes?: number[]
}

export function ModuleSteps({
    currentModule,
    completedModules,
    totalModules = 5,
    onModuleClick,
    moduleNames,
    moduleTimes,
    orientation = 'horizontal',
}: ModuleStepsProps & { orientation?: 'horizontal' | 'vertical' }) {
    const isVertical = orientation === 'vertical'

    const validCompleted = completedModules.filter((m) => m >= 1 && m <= totalModules)
    const maxCompleted = validCompleted.length > 0 ? Math.max(...validCompleted) : 0
    const maxReachedModule = Math.min(totalModules, maxCompleted + 1)

    return (
        <div className={`flex w-full ${isVertical ? 'flex-col gap-3' : 'items-start justify-between'}`}>
            {Array.from({ length: totalModules }, (_, i) => i + 1).map((moduleNum, idx) => {
                const isCompleted = completedModules.includes(moduleNum)
                const isCurrent = moduleNum === currentModule
                const isAccessible = moduleNum <= maxReachedModule
                const StationIcon = STATION_ICONS[idx % STATION_ICONS.length]
                const isLast = moduleNum === totalModules

                if (isVertical) {
                    return (
                        <div key={moduleNum} className="relative flex items-center gap-3 w-full">
                            {!isLast && (
                                <div
                                    aria-hidden="true"
                                    className={`absolute left-[21px] top-11 h-5 w-1.5 rounded-full ${
                                        isCompleted ? 'bg-mint' : 'bg-border'
                                    }`}
                                />
                            )}
                            <button
                                type="button"
                                onClick={() => isAccessible && onModuleClick?.(moduleNum)}
                                disabled={!isAccessible}
                                className={`
                                    relative z-10 w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-bold
                                    transition-[transform,background-color,border-color,box-shadow] duration-200
                                    ${isCompleted
                                        ? 'bg-mint text-white border-2 border-mint shadow-sm hover:scale-105 cursor-pointer'
                                        : isCurrent
                                            ? 'bg-accent text-white border-2 border-accent ring-4 ring-accent/20 scale-105 cursor-pointer'
                                            : isAccessible
                                                ? 'bg-surface text-foreground border-2 border-border hover:border-accent hover:scale-105 cursor-pointer'
                                                : 'bg-surface text-muted-foreground border-2 border-border opacity-60 cursor-not-allowed'
                                    }
                                `}
                                aria-label={`${moduleNames[idx] || `Module ${moduleNum}`}${isCompleted ? ' (completed)' : isCurrent ? ' (current)' : ''}`}
                            >
                                {isCompleted ? (
                                    <CheckIcon className="w-5 h-5" />
                                ) : (
                                    <StationIcon className="w-5 h-5" />
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => isAccessible && onModuleClick?.(moduleNum)}
                                disabled={!isAccessible}
                                className={`flex-1 min-w-0 flex items-center justify-between gap-2 text-left rounded-xl px-2.5 py-2 transition-colors ${
                                    isCurrent
                                        ? 'bg-tint-blue text-accent font-semibold'
                                        : isAccessible
                                            ? 'hover:bg-muted/70 text-foreground cursor-pointer'
                                            : 'text-muted-foreground opacity-70 cursor-not-allowed'
                                }`}
                            >
                                <span className="text-sm truncate">{moduleNames[idx]}</span>
                                {moduleTimes && (
                                    <span className="text-xs text-muted-foreground font-semibold whitespace-nowrap shrink-0">
                                        {moduleTimes[idx]}m
                                    </span>
                                )}
                            </button>
                        </div>
                    )
                }

                return (
                    <div
                        key={moduleNum}
                        className={`module-step ${isCompleted ? 'completed' : ''} flex flex-col items-center flex-1`}
                    >
                        <button
                            type="button"
                            onClick={() => isAccessible && onModuleClick?.(moduleNum)}
                            disabled={!isAccessible}
                            className={`
                                relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-bold
                                transition-[transform,background-color,border-color,box-shadow] duration-200
                                ${isCompleted
                                    ? 'bg-mint text-white border-2 border-mint shadow-sm hover:scale-105 cursor-pointer'
                                    : isCurrent
                                        ? 'bg-accent text-white border-2 border-accent ring-4 ring-accent/20 scale-105 cursor-pointer'
                                        : isAccessible
                                            ? 'bg-surface text-foreground border-2 border-border hover:border-accent hover:scale-105 cursor-pointer'
                                            : 'bg-surface text-muted-foreground border-2 border-border opacity-60 cursor-not-allowed'
                                }
                            `}
                            aria-label={`${moduleNames[idx] || `Module ${moduleNum}`}${isCompleted ? ' (completed)' : isCurrent ? ' (current)' : ''}`}
                        >
                            {isCompleted ? (
                                <CheckIcon className="w-5 h-5" />
                            ) : (
                                <StationIcon className="w-5 h-5" />
                            )}
                        </button>
                        <span
                            className={`
                                mt-2 text-xs text-center max-w-[96px] truncate hidden sm:block
                                ${isCurrent ? 'text-accent font-bold' : isCompleted ? 'text-mint font-semibold' : 'text-muted-foreground'}
                            `}
                        >
                            {moduleNames[idx]}
                        </span>
                    </div>
                )
            })}
        </div>
    )
}
