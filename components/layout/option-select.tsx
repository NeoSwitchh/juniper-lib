"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface Option<T extends string> {
  value: T
  label: string
}

/** Typed single-value select built on the shadcn/Base UI Select. */
export function OptionSelect<T extends string>({
  id,
  value,
  options,
  onChange,
  placeholder = "Select…",
  className,
  disabled,
  "aria-label": ariaLabel,
}: {
  id?: string
  value: T | ""
  options: Option<T>[]
  onChange: (value: T) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  "aria-label"?: string
}) {
  return (
    <Select
      items={options}
      value={value || null}
      disabled={disabled}
      onValueChange={(next) => next && onChange(next as T)}
    >
      <SelectTrigger id={id} aria-label={ariaLabel} className={cn("h-8 w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
