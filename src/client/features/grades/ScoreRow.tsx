import type { Item } from '../../../shared/types'
import { formatScore } from './grades'

export default function ScoreRow({ item }: { item: Item }) {
  const isGiven = item.max > 0
  return (
    <li className="grid grid-cols-[4.5rem_1fr_6rem] items-center gap-3">
      <span>{item.label}</span>
      {isGiven ? (
        <progress
          className="progress progress-secondary"
          aria-label={item.label}
          value={typeof item.score === 'number' ? item.score : 0}
          max={item.max}
        />
      ) : <span />}
      <span className="text-right">{isGiven ? `${formatScore(item.score)} / ${item.max}` : 'Not given'}</span>
    </li>
  )
}
