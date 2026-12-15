import { type HTMLAttributes, forwardRef } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'elevated' | 'outlined'
    padding?: 'none' | 'sm' | 'md' | 'lg'
    interactive?: boolean
    hover?: boolean
}

const variantClasses = {
    default: 'bg-card border-2 border-border border-b-4',
    elevated: 'bg-card border-2 border-border border-b-4 shadow-md',
    outlined: 'bg-surface border-2 border-border',
}

const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className = '', variant = 'default', padding = 'md', interactive = false, hover = false, children, ...props }, ref) => {
        const isInteractive = interactive || hover
        return (
            <div
                ref={ref}
                className={`
          rounded-2xl
          ${variantClasses[variant]}
          ${paddingClasses[padding]}
          ${isInteractive ? 'group cursor-pointer card-playful-interactive' : ''}
          ${className}
        `}
                {...props}
            >
                {children}
            </div>
        )
    }
)

Card.displayName = 'Card'

// Card sub-components
export function CardHeader({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`mb-4 ${className}`} {...props}>
            {children}
        </div>
    )
}

export function CardTitle({ className = '', children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
    return (
        <h3 className={`text-lg font-semibold text-foreground ${className}`} {...props}>
            {children}
        </h3>
    )
}

export function CardDescription({ className = '', children, ...props }: HTMLAttributes<HTMLParagraphElement>) {
    return (
        <p className={`text-sm text-muted-foreground mt-1 ${className}`} {...props}>
            {children}
        </p>
    )
}

export function CardContent({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={className} {...props}>
            {children}
        </div>
    )
}

export function CardFooter({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`mt-4 pt-4 border-t border-border flex items-center gap-2 ${className}`} {...props}>
            {children}
        </div>
    )
}
