import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'

// Minimal shadcn-style Select built on Radix, styled with the theme tokens in index.css.
export function Select({
  value,
  onValueChange,
  placeholder = 'Month',
  children,
}: {
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  children: React.ReactNode
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger className="inline-flex h-9 w-full items-center justify-between rounded-md bg-field px-3 text-[13px] text-ink transition focus-visible:outline-1 focus-visible:outline-muted data-[state=open]:outline-1 data-[state=open]:outline-muted sm:text-[14px]">
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon className="ml-1.5 text-muted">▾</SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="animate-pop z-[60] max-h-80 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-line bg-panel p-0.5 shadow-2xl"
        >
          <SelectPrimitive.Viewport className="max-h-80 overflow-y-auto">
            {children}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export function SelectItem({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <SelectPrimitive.Item
      value={value}
      className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-[12px] text-ink outline-none transition-colors hover:bg-pill data-[highlighted]:bg-pill sm:text-[13px]"
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="font-mono text-accent">✓</SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
