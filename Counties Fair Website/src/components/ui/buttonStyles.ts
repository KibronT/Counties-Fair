import { cn } from '../../utils/cn.ts'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'md' | 'sm'

const base =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-md border transition-colors disabled:opacity-60 disabled:cursor-not-allowed'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-navy text-white border-navy hover:bg-navy-dark hover:border-navy-dark',
  secondary: 'bg-white text-navy border-line-strong hover:bg-pale hover:border-teal',
  ghost: 'bg-transparent text-teal-dark border-transparent hover:bg-pale underline-offset-2 hover:underline',
}

const sizes: Record<ButtonSize, string> = {
  md: 'px-4 py-2.5 text-base',
  sm: 'px-3 py-1.5 text-sm',
}

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(base, variants[variant], sizes[size], className)
}
