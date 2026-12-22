import type { Side } from '../../../shared/types'
import Figure from './Figure'
import { formatGrade, formatPercent, formatScore } from './grades'
import ScoreRow from './ScoreRow'

export default function GradeBreakdown({ side }: { side: Side }) {
  return (
    <section>
      <h3 className="text-xl">{side.title}</h3>
      {side.parts.map((part) => (
        <div key={part.title} className="mt-4">
          <h4 className="font-semibold">{part.title}</h4>
          <ul className="mt-2 space-y-1.5">
            {part.items.map((item) => <ScoreRow key={item.label} item={item} />)}
          </ul>
          <dl className="mt-3 grid grid-cols-3 gap-2 rounded-field bg-tertiary/20 px-3 py-2">
            <Figure label="Total" value={`${formatScore(part.total)} / ${part.max}`} />
            <Figure label="Average" value={formatGrade(part.average)} />
            <Figure label={`Weight ${formatPercent(part.weight)}`} value={formatGrade(part.weighted)} />
          </dl>
        </div>
      ))}
      <dl className="mt-4 grid grid-cols-2 gap-2 border-t-2 border-primary pt-2">
        <Figure label={`${side.title} total`} value={formatGrade(side.total)} />
        <Figure label={`${side.title} weight ${formatPercent(side.weight)}`} value={formatGrade(side.weighted)} />
      </dl>
    </section>
  )
}
