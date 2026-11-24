import raw from '@content/cv.yaml'

import { parseContent } from '@/shared/lib/content'

import type { Resume, ResumeFocus, ResumeJob } from '../model/schema'
import { resumeSchema } from '../model/schema'

export const RESUME: Resume = parseContent(resumeSchema, raw, 'cv.yaml')

/** Skill groups in the order a focus wants them. */
export const skillsFor = (focus: ResumeFocus) =>
  focus.skills.flatMap((group) => RESUME.skills.filter((skill) => skill.group === group))

/**
 * A job's points with the ones tagged for this focus first; the rest keep their order.
 * (Array.prototype.sort is stable, so ties never shuffle.)
 */
export const pointsFor = (job: ResumeJob, focus: ResumeFocus) =>
  [...job.points]
    .sort((a, b) => Number(b.for.includes(focus.id)) - Number(a.for.includes(focus.id)))
    .map((p) => p.text)
