type ClassValue = string | false | null | undefined

/** Joins truthy class names. Always returns a string, so it fits strict `className` props. */
export function cx(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ')
}
