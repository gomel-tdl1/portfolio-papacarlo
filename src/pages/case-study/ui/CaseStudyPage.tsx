import { Link, useParams } from 'react-router'

import { findCaseStudy } from '@/entities/case-study'
import { findProject, PROJECTS } from '@/entities/project'
import { anchorHref, ANCHORS, ROUTES } from '@/shared/config'
import { toBinaryIndex } from '@/shared/lib/binary'
import { ASSEMBLE_PROPS } from '@/shared/lib/motion'
import { Container, Hairline, Label, PagePlaceholder } from '@/shared/ui'

import { neighbours, resolveCase } from '../model/resolve-case'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { CaseBlock } from './CaseBlock'
import styles from './CaseStudyPage.module.css'

/** Design: Doop canvas, page "02", frame P1 · Case study. Blocks render when content has them. */
export function CaseStudyPage() {
  const { slug = '' } = useParams()
  const project = findProject(slug)

  if (!project) {
    return (
      <PagePlaceholder title="No such case.">
        <Link to={anchorHref(ANCHORS.highlights)}>← Back to highlights</Link>
      </PagePlaceholder>
    )
  }

  const study = resolveCase(project, findCaseStudy(slug))
  const index = PROJECTS.indexOf(project)
  const { previous, next } = neighbours(PROJECTS, index)
  let block = 0
  const nextBlock = () => ++block

  return (
    <Container className={styles.page}>
      <nav className={styles.crumbs} aria-label="Case navigation">
        <span>
          <Link to={anchorHref(ANCHORS.highlights)}>← work</Link> /{' '}
          <span className={styles.current}>{study.slug}</span>
        </span>
        {next ? <Link to={ROUTES.caseStudy(next.slug)}>next: {next.slug} →</Link> : null}
      </nav>

      <header className={styles.hero} {...ASSEMBLE_PROPS}>
        <Label as="p">
          case {toBinaryIndex(index + 1)} · {study.period}
        </Label>
        <h1 className={styles.title}>{study.title}</h1>
        <p className={styles.intro}>
          {study.intro.muted} <span className={styles.strong}>{study.intro.strong}</span>
        </p>
        {study.meta.length > 0 ? (
          <dl className={styles.meta}>
            <Hairline />
            {study.meta.map((item) => (
              <div key={item.label} className={styles.metaItem}>
                <Label as="dt">{item.label}</Label>
                <dd className={styles.metaValue}>{item.value}</dd>
              </div>
            ))}
            <Hairline edge="bottom" />
          </dl>
        ) : null}
      </header>

      {study.numbers ? (
        <CaseBlock index={nextBlock()} label="Numbers" note={study.numbers.note}>
          <dl className={styles.numbers}>
            {study.numbers.items.map((item) => (
              <div key={item.value} className={styles.number}>
                <dt className={styles.numberValue}>{item.value}</dt>
                <dd className={styles.muted}>{item.caption}</dd>
              </div>
            ))}
            <Hairline edge="bottom" />
          </dl>
        </CaseBlock>
      ) : null}

      {study.tldr ? (
        <CaseBlock index={nextBlock()} label="TL;DR" note="read in 20 s">
          <dl className={styles.columns3}>
            {(
              [
                ['Problem', study.tldr.problem],
                ['Built', study.tldr.built],
                ['Result', study.tldr.result],
              ] as const
            ).map(([term, text]) => (
              <div key={term}>
                <dt className={styles.condensed}>{term}</dt>
                <dd className={styles.muted}>{text}</dd>
              </div>
            ))}
          </dl>
        </CaseBlock>
      ) : null}

      {study.ownership ? (
        <CaseBlock index={nextBlock()} label="Ownership" note="team project">
          <div className={styles.columns2}>
            <div>
              <h2 className={styles.ownTitle}>I owned</h2>
              <ul className={styles.arrows}>
                <Hairline />
                {study.ownership.owned.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            {study.ownership.team.length > 0 ? (
              <div>
                <h2 className={styles.ownTitle} data-muted="">
                  With the team
                </h2>
                <ul className={styles.arrows} data-muted="">
                  <Hairline />
                  {study.ownership.team.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </CaseBlock>
      ) : null}

      {study.architecture ? (
        <CaseBlock index={nextBlock()} label="Architecture" note="draws itself on scroll">
          <div className={styles.diagram}>
            <ArchitectureDiagram
              diagram={study.architecture}
              title={`${study.title} architecture`}
            />
          </div>
        </CaseBlock>
      ) : null}

      {study.decisions ? (
        <CaseBlock index={nextBlock()} label="Key decisions" note={String(study.decisions.length)}>
          <ul className={styles.decisions}>
            {study.decisions.map((decision, i) => (
              <li key={decision.title} className={styles.decision}>
                <Label as="p">{toBinaryIndex(i + 1)}</Label>
                <h3 className={styles.decisionTitle}>{decision.title}</h3>
                <p className={styles.muted}>{decision.text}</p>
              </li>
            ))}
          </ul>
        </CaseBlock>
      ) : null}

      {study.inside ? (
        <CaseBlock
          index={nextBlock()}
          label={study.inside.title}
          note={`${String(study.inside.items.length)} products`}
        >
          <ul className={styles.inside}>
            <Hairline />
            {study.inside.items.map((item, i) => (
              <li key={item.name} className={styles.insideRow}>
                <Label>{String.fromCharCode(97 + i)}</Label>
                <h3 className={styles.insideName}>{item.name}</h3>
                <p className={styles.insideText}>{item.text}</p>
                {item.link ? (
                  <Link to={ROUTES.caseStudy(item.link)} className={styles.insideStatus}>
                    <Label className={styles.insideLink}>open →</Label>
                  </Link>
                ) : (
                  <Label className={styles.insideStatus}>{item.status ?? ''}</Label>
                )}
                <Hairline edge="bottom" />
              </li>
            ))}
          </ul>
        </CaseBlock>
      ) : null}

      {study.differently ? (
        <CaseBlock index={nextBlock()} label="What I’d do differently" note="honest part">
          <dl className={styles.columns3}>
            {study.differently.map((item) => (
              <div key={item.title}>
                <dt className={styles.condensed}>{item.title}</dt>
                <dd className={styles.muted}>{item.text}</dd>
              </div>
            ))}
          </dl>
        </CaseBlock>
      ) : null}

      {study.stack ? (
        <CaseBlock index={nextBlock()} label="Stack">
          <dl className={styles.stack}>
            {study.stack.map((group) => (
              <div key={group.group}>
                <dt className={`${styles.condensed} ${styles.stackGroup}`}>{group.group}</dt>
                {group.items.map((item) => (
                  <dd key={item}>{item}</dd>
                ))}
              </div>
            ))}
          </dl>
        </CaseBlock>
      ) : null}

      <nav className={styles.pager} aria-label="More cases" {...ASSEMBLE_PROPS}>
        <Hairline />
        {previous ? (
          <Link to={ROUTES.caseStudy(previous.slug)} className={styles.pagerLink}>
            <Label>← previous</Label>
            <p className={styles.pagerName}>{previous.name}</p>
          </Link>
        ) : null}
        {next ? (
          <Link to={ROUTES.caseStudy(next.slug)} className={styles.pagerLink}>
            <Label>next case →</Label>
            <p className={styles.pagerName}>{next.name}</p>
          </Link>
        ) : null}
      </nav>
    </Container>
  )
}
