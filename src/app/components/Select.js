"use client";

import { useId } from 'react';
import * as RadixSelect from '@radix-ui/react-select';
import { usePreferences } from './PreferencesProvider';

// Canonical select built on @radix-ui/react-select.
// Keeps the legacy prop API (options/value/onChange(value)/variant/size/...)
// so existing consumers keep working; keyboard + ARIA behaviour (Arrow keys,
// Enter/Space, Escape, typeahead, focus management) comes from Radix.
const EMPTY_VALUE = '__select-empty__';

export default function Select({
  options = [],
  value,
  onChange,
  placeholder = "Select an option",
  variant = "default",
  size = "md",
  disabled = false,
  className = "",
  required = false,
  label,
  error,
  fullWidth = false,
  icon,
  name,
  id,
  // eslint-disable-next-line no-unused-vars
  usePortal = false, // kept for API compatibility; Radix always portals
  ariaLabel,
}) {
  const { locale } = usePreferences();
  const autoId = useId();
  const triggerId = id || autoId;
  const labelId = `${triggerId}-label`;

  const toKey = (v) => (v === '' || v === undefined || v === null ? EMPTY_VALUE : String(v));
  const isEmptyValue = (v) => v === '' || v === undefined || v === null;

  const selectedOption = options.find((option) => !isEmptyValue(option.value) && String(option.value) === String(value));
  const rootValue = isEmptyValue(value) ? undefined : String(value);

  // Variants — translucent glass surface, gold accent on hover/focus/open.
  // (html[data-theme='light'] .theme-select-trigger in globals.css keeps the
  // light-theme contrast via !important overrides.)
  const variants = {
    default: "border-white/10 bg-[#0e1b12]/55 text-gray-100 backdrop-blur-md hover:border-[#e8c547]/45 hover:bg-[#0e1b12]/70",
    primary: "border-white/10 bg-[#0e1b12]/50 text-gray-200 backdrop-blur-md hover:border-[#e8c547]/45",
    secondary: "border-white/10 bg-white/5 text-gray-300 hover:border-[#e8c547]/40",
    dark: "border-white/10 bg-[#0e1b12]/80 text-gray-200 hover:border-[#e8c547]/45",
  };

  const sizes = {
    sm: "min-h-8 px-3 py-1 text-xs",
    md: "min-h-11 px-4 py-2.5 text-sm",
    lg: "min-h-14 px-4 py-3.5 text-base",
  };

  const handleValueChange = (nextKey) => {
    const option = options.find((opt) => toKey(opt.value) === nextKey);
    if (!option) return;
    if (typeof onChange === 'function') {
      onChange(option.value);
    }
  };

  return (
    <div className={`relative ${fullWidth ? 'w-full' : ''} ${className}`}>
      {label && (
        <label id={labelId} htmlFor={triggerId} className="mb-2 block text-sm font-medium text-gray-400">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
      )}

      <RadixSelect.Root
        value={rootValue}
        onValueChange={handleValueChange}
        disabled={disabled}
        name={name}
        required={required}
      >
        <RadixSelect.Trigger
          id={triggerId}
          aria-label={ariaLabel}
          aria-required={required || undefined}
          aria-labelledby={label ? labelId : undefined}
          className={`theme-select-trigger group inline-flex w-full items-center justify-between gap-2 rounded-xl border text-left transition-all duration-300 focus:border-[#e8c547]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]/50 data-[state=open]:border-[#e8c547]/60 data-[state=open]:ring-2 data-[state=open]:ring-[#e8c547]/20 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant] || variants.default} ${sizes[size] || sizes.md}`}
        >
          <span className="flex min-w-0 items-center gap-2">
            {icon && <i className={`${icon} text-[#e8c547]`} aria-hidden="true"></i>}
            {selectedOption?.icon && !icon && <i className={`${selectedOption.icon} text-[#e8c547]`} aria-hidden="true"></i>}
            <RadixSelect.Value placeholder={<span className="truncate text-gray-500">{placeholder}</span>}>
              {selectedOption ? (
                <span className="flex items-center gap-2 truncate">
                  {selectedOption.icon && <i className={`${selectedOption.icon} text-[#e8c547]`} aria-hidden="true"></i>}
                  <span className="truncate">{selectedOption.label}</span>
                </span>
              ) : null}
            </RadixSelect.Value>
          </span>
          <RadixSelect.Icon asChild>
            <i className="fas fa-chevron-down shrink-0 text-xs text-gray-400 transition-transform duration-300 group-data-[state=open]:rotate-180 group-data-[state=open]:text-[#e8c547]" aria-hidden="true"></i>
          </RadixSelect.Icon>
        </RadixSelect.Trigger>

        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            sideOffset={6}
            collisionPadding={8}
            className="theme-select-menu z-[100000] max-h-[min(22rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-white/10 bg-[#0e1b12]/90 text-gray-200 shadow-2xl shadow-black/40 backdrop-blur-xl backdrop-saturate-150"
          >
            <RadixSelect.Viewport className="sim-scroll max-h-72 p-1">
              {options.length === 0 ? (
                <div className="px-3 py-2 text-sm italic text-gray-500">
                  {locale === 'tr' ? 'Seçenek bulunmuyor' : 'No options available'}
                </div>
              ) : (
                options.map((option) => (
                  <RadixSelect.Item
                    key={toKey(option.value)}
                    value={toKey(option.value)}
                    disabled={option.disabled}
                    className="relative flex cursor-pointer select-none items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-[#e8c547]/15 data-[highlighted]:text-[#e8c547] data-[state=checked]:bg-[#e8c547]/15 data-[state=checked]:text-[#e8c547]"
                  >
                    {option.icon && <i className={`${option.icon} w-4 text-center`} aria-hidden="true"></i>}
                    <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                    <RadixSelect.ItemIndicator className="ml-auto">
                      <i className="fas fa-check text-xs text-[#e8c547]" aria-hidden="true"></i>
                    </RadixSelect.ItemIndicator>
                  </RadixSelect.Item>
                ))
              )}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>

      {error && (
        <p className="mt-1 text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
