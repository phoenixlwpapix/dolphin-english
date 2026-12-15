// Pure utility functions for progress calculations
// Database operations are now handled by Convex in convex/progress.ts

import { TOTAL_MODULES } from "./constants"

export function getCompletedModuleCount(
    completedModules: number[] | undefined,
    totalModules: number = TOTAL_MODULES
): number {
    if (!completedModules || completedModules.length === 0) return 0
    return new Set(
        completedModules.filter((m) => m >= 1 && m <= totalModules)
    ).size
}

export function isCourseCompleted(
    completedModules: number[] | undefined,
    totalModules: number = TOTAL_MODULES
): boolean {
    return getCompletedModuleCount(completedModules, totalModules) >= totalModules
}

export function getProgressPercentage(
    completedModules: number[] | undefined,
    totalModules: number = TOTAL_MODULES
): number {
    if (!completedModules || totalModules <= 0) return 0
    const completedCount = getCompletedModuleCount(completedModules, totalModules)
    return Math.min(100, Math.round((completedCount / totalModules) * 100))
}

export function isModuleAccessible(
    progress: { currentModule: number; completedModules: number[] } | null | undefined,
    moduleNumber: number
): boolean {
    if (!progress) return moduleNumber === 1
    // Can access if it's the current module or already completed
    return moduleNumber <= progress.currentModule || progress.completedModules.includes(moduleNumber)
}
