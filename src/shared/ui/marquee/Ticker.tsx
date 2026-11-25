import { Hairline } from '../hairline'
import { Label } from '../label'
import { Marquee } from './Marquee'
import styles from './Ticker.module.css'

interface TickerProps {
  /** Fixed caption on the left; it names the list and is not part of the loop. */
  label: string
  items: readonly string[]
  /** One full loop, seconds. */
  durationS: number
}

/** A section's closing strip: a hairline, a fixed caption and a looping list. */
export function Ticker({ label, items, durationS }: TickerProps) {
  return (
    <div className={styles.ticker}>
      <Hairline />
      <Label className={styles.label}>{label}</Label>
      <Marquee
        items={items}
        durationS={durationS}
        gapPx={28}
        className={styles.marquee}
        ariaLabel={label}
      />
    </div>
  )
}
