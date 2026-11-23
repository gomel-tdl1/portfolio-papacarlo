import raw from '@content/cv.yaml'

import { parseContent } from '@/shared/lib/content'

import type { Resume, ResumeFocus } from '../model/schema'
import { resumeSchema } from '../model/schema'

export const RESUME: Resume = parseContent(resumeSchema, raw, 'cv.yaml')

/** Skill groups in the order a focus wants them. */
export const skillsFor = (focus: ResumeFocus) =>
  focus.skills.flatMap((group) => RESUME.skills.filter((skill) => skill.group === group))
