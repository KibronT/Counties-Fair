import { useId } from 'react'
import type { TaxonomyOption } from '../../data/taxonomies.ts'

interface RadioGroupProps<T extends string> {
  legend: string
  name: string
  options: TaxonomyOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Optional explanation shown under the legend. */
  hint?: string
}

/** Single-choice filter rendered as native radio buttons for full keyboard support. */
export function RadioFilterGroup<T extends string>({ legend, name, options, value, onChange, hint }: RadioGroupProps<T>) {
  const id = useId()
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-navy">{legend}</legend>
      {hint && <p className="mb-2 text-sm leading-5 text-ink-muted">{hint}</p>}
      <ul className="space-y-1.5">
        {options.map((opt) => {
          const inputId = `${id}-${opt.id}`
          const hintId = opt.hint ? `${inputId}-hint` : undefined
          return (
            <li key={opt.id}>
              <div className="flex items-start gap-2">
                <input
                  id={inputId}
                  type="radio"
                  name={`${id}-${name}`}
                  checked={value === opt.id}
                  onChange={() => onChange(opt.id)}
                  aria-describedby={hintId}
                  className="mt-1 h-4 w-4 shrink-0 accent-teal"
                />
                <label htmlFor={inputId} className="cursor-pointer text-base leading-6 text-ink">
                  {opt.label}
                  {opt.hint && (
                    <span id={hintId} className="block text-sm leading-5 text-ink-muted">
                      {opt.hint}
                    </span>
                  )}
                </label>
              </div>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}

interface CheckboxGroupProps<T extends string> {
  legend: string
  options: TaxonomyOption<T>[]
  values: T[]
  onChange: (values: T[]) => void
  hint?: string
}

/** Multi-choice filter. Selections within a group are combined with OR. */
export function CheckboxFilterGroup<T extends string>({ legend, options, values, onChange, hint }: CheckboxGroupProps<T>) {
  const id = useId()
  const toggle = (optionId: T) => {
    onChange(values.includes(optionId) ? values.filter((v) => v !== optionId) : [...values, optionId])
  }
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-navy">
        {legend}
        {values.length > 0 && <span className="ml-1.5 font-normal text-ink-muted">({values.length} selected)</span>}
      </legend>
      {hint && <p className="mb-2 text-sm text-ink-muted">{hint}</p>}
      <ul className="space-y-1.5">
        {options.map((opt) => {
          const inputId = `${id}-${opt.id}`
          return (
            <li key={opt.id} className="flex items-start gap-2">
              <input
                id={inputId}
                type="checkbox"
                checked={values.includes(opt.id)}
                onChange={() => toggle(opt.id)}
                className="mt-1 h-4 w-4 shrink-0 accent-teal"
              />
              <label htmlFor={inputId} className="cursor-pointer text-base leading-6 text-ink">
                {opt.label}
              </label>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
