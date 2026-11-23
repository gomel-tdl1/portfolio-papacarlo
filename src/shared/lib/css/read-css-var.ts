/** Reads a design token (CSS custom property) so canvas code shares one source of truth with CSS. */
export function readCssVar(
  name: `--${string}`,
  element: Element = document.documentElement,
): string {
  return getComputedStyle(element).getPropertyValue(name).trim()
}
