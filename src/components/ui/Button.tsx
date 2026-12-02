import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { buttonClasses } from './buttonStyles.ts'
import type { ButtonSize, ButtonVariant } from './buttonStyles.ts'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...rest} />
}

interface ButtonLinkProps {
  to: string
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  children: ReactNode
  state?: unknown
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className, children, state }: ButtonLinkProps) {
  return (
    <Link to={to} state={state} className={buttonClasses(variant, size, className)}>
      {children}
    </Link>
  )
}
