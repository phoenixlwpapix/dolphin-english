import { CheckIcon } from './Icons'

interface ProgressBarProps {
    value: number // 0-100
    size?: 'sm' | 'md' | 'lg'
    showLabel?: boolean
    variant?: 'default' | 'success' | 'warning'
    className?: string
}

const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
}

const variantClasses = {
    default: 'bg-primary-500',
    success: 'bg-success',
    warning: 'bg-warning',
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
                <div className="flex justify-between text-sm text-muted-foreground mb-1">
                    <span>Progress</span>
                    <span>{Math.round(clampedValue)}%</span>
                </div>
            )}
            <div className={`w-full bg-surface rounded-full overflow-hidden ${sizeClasses[size]}`}>
                <div
                    className={`${sizeClasses[size]} ${variantClasses[variant]} rounded-full transition-all duration-300 ease-out`}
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

// Module Progress Steps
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

    // Calculate the highest module the user can access
    // Users can access all completed modules plus the next one (maxCompleted + 1)
    const validCompleted = completedModules.filter((m) => m >= 1 && m <= totalModules)
    const maxCompleted = validCompleted.length > 0 ? Math.max(...validCompleted) : 0
    const maxReachedModule = Math.min(totalModules, maxCompleted + 1)

    return (
        <div className={`flex w-full ${isVertical ? 'flex-col gap-4' : 'items-center justify-between'}`}>
            {Array.from({ length: totalModules }, (_, i) => i + 1).map((moduleNum) => {
                const isCompleted = completedModules.includes(moduleNum)
                const isCurrent = moduleNum === currentModule
                const isAccessible = moduleNum <= maxReachedModule

                return (
                    <div
                        key={moduleNum}
                        className={`${!isVertical ? `module-step ${isCompleted ? 'completed' : ''}` : ''} flex ${isVertical ? 'flex-row items-center gap-3 w-full' : 'flex-col items-center flex-1'}`}
                    >
                        <button
                            onClick={() => isAccessible && onModuleClick?.(moduleNum)}
                            disabled={!isAccessible}
                            className={`
                ${isVertical ? 'w-10 h-10 text-base' : 'w-12 h-12 text-lg'} 
                rounded-lg flex items-center justify-center shrink-0
                font-bold transition-all duration-200
                ${isCompleted
                                    ? 'bg-success text-white hover:scale-105 cursor-pointer'
                                    : isCurrent
                                        ? 'bg-accent text-white scale-110 cursor-pointer'
                                        : isAccessible
                                            ? 'bg-surface text-foreground border-2 border-border hover:border-accent hover:scale-105 cursor-pointer'
                                            : 'bg-muted text-muted-foreground opacity-50 cursor-not-allowed'
                                }
              `}
                            aria-label={`${moduleNames[moduleNum - 1] || `Module ${moduleNum}`}${isCompleted ? ' (completed)' : isCurrent ? ' (current)' : ''}`}
                        >
                            {isCompleted ? (
                                <CheckIcon className="w-5 h-5" />
                            ) : (
                                moduleNum
                            )}
                        </button>
                        <span
                            className={`
                                ${isVertical ? 'text-left text-sm' : 'mt-2 text-xs text-center max-w-[88px] truncate hidden sm:block'}
                                ${isCurrent ? 'text-accent font-semibold' : 'text-muted-foreground'}
                            `}
                        >
                            {moduleNames[moduleNum - 1]}
                        </span>
                        {isVertical && moduleTimes && (
                            <span className="ml-auto text-xs text-muted-foreground font-medium whitespace-nowrap">
                                {moduleTimes[moduleNum - 1]} min
                            </span>
                        )}
                    </div>
                )
            })}
        </div>
    )
}
