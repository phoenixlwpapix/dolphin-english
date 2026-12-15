import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { LoaderIcon } from './Icons'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
    size?: ButtonSize
    isLoading?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        'btn-tactile bg-accent text-white border border-accent border-b-primary-800 hover:bg-accent-600 disabled:bg-accent-200 disabled:border-accent-200',
    secondary:
        'btn-tactile bg-card text-foreground border-2 border-border border-b-primary-200 dark:border-b-border hover:bg-tint-blue hover:border-accent/50 disabled:opacity-50',
    ghost:
        'bg-transparent text-foreground hover:bg-muted active:bg-primary-100 transition-colors duration-150',
    danger:
        'btn-tactile bg-coral text-white border border-coral border-b-error hover:bg-error disabled:opacity-50',
    outline:
        'btn-tactile bg-card border-2 border-border text-foreground hover:bg-tint-blue hover:border-accent/60 disabled:opacity-50',
}

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-3.5 py-1.5 text-sm gap-1.5 rounded-xl',
    md: 'h-12 px-5 py-2 text-base gap-2 rounded-xl',
    lg: 'h-14 px-7 py-3 text-lg gap-2.5 rounded-xl',
    xl: 'h-16 px-9 py-4 text-xl gap-3 rounded-2xl',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
        return (
            <button
                ref={ref}
                disabled={disabled || isLoading}
                className={`
          inline-flex items-center justify-center font-semibold tracking-tight cursor-pointer
          focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2
          disabled:cursor-not-allowed
          ${variantClasses[variant]}
          ${sizeClasses[size]}
          ${className}
        `}
                {...props}
            >
                {isLoading && (
                    <LoaderIcon className="animate-spin -ml-1 mr-2 h-4 w-4" />
                )}
                {children}
            </button>
        )
    }
)

Button.displayName = 'Button'
