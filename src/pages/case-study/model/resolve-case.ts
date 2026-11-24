import type { CaseStudy } from '@/entities/case-study'
import type { Project } from '@/entities/project'

/**
 * The case to render for a project: its full case study when one is written, otherwise a
 * short one built from the highlights data, so every project link leads somewhere useful.
 */
export function resolveCase(project: Project, study: CaseStudy | undefined): CaseStudy {
  if (study) return study
  return {
    slug: project.slug,
    title: project.name,
    period: project.years,
    intro: { muted: project.what, strong: project.result },
    meta: [
      { label: 'Kind', value: project.kind },
      { label: 'Period', value: project.years },
    ],
    ...(project.facts.length > 0
      ? {
          numbers: {
            note: 'in short',
            items: project.facts.map((f) => ({ value: f.value, caption: f.label })),
          },
        }
      : {}),
    ownership: { owned: project.did, team: [] },
    ...(project.stack.length > 0 ? { stack: [{ group: 'Built with', items: project.stack }] } : {}),
  }
}

/** Previous and next project, wrapping around, for the pager at the bottom. */
export function neighbours<T>(items: readonly T[], index: number) {
  const n = items.length
  return { previous: items[(index - 1 + n) % n], next: items[(index + 1) % n] }
}
