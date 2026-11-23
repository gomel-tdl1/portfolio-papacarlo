import type { CaseStudy } from '@/entities/case-study'
import { HairlineDraw } from '@/shared/lib/motion'

const NODE = { width: 192, height: 84 }

/** Hairline schematic of a system, drawn from content; it draws itself on scroll. */
export function ArchitectureDiagram({
  diagram,
  title,
}: {
  diagram: NonNullable<CaseStudy['architecture']>
  title: string
}) {
  return (
    <HairlineDraw durationMs={2200}>
      <svg
        width={diagram.width}
        height={diagram.height}
        viewBox={`0 0 ${String(diagram.width)} ${String(diagram.height)}`}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1"
        role="img"
        aria-label={title}
      >
        {diagram.links.map((d) => (
          <path key={d} d={d} />
        ))}
        {diagram.nodes.map((node) => (
          <g key={node.title} transform={`translate(${String(node.x)} ${String(node.y)})`}>
            <rect
              width={NODE.width}
              height={NODE.height}
              stroke={node.accent ? 'var(--color-accent)' : undefined}
              strokeDasharray={node.dashed ? '4 4' : undefined}
            />
            <text
              x="16"
              y="32"
              fill={node.accent ? 'var(--color-accent)' : 'var(--color-ink)'}
              stroke="none"
              fontFamily="var(--font-mono)"
              fontSize="14"
            >
              {node.title}
            </text>
            {node.lines.map((line, i) => (
              <text
                key={line}
                x="16"
                y={56 + i * 18}
                fill="var(--color-steel)"
                stroke="none"
                fontFamily="var(--font-mono)"
                fontSize="12"
              >
                {line}
              </text>
            ))}
          </g>
        ))}
      </svg>
    </HairlineDraw>
  )
}
