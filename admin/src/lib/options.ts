/** Returns the display label for a select option value, or the fallback when the value is unknown. */
export function labelFor<T extends string>(
  options: readonly { value: T; label: string }[],
  value: string,
  fallback = "",
): string {
  return options.find((option) => option.value === value)?.label ?? fallback;
}
