import type { Sort } from './sortStudents'

type Props = { label: string; by: Sort['by']; sort?: Sort; onSort: (sort: Sort) => void; className?: string }

export default function SortHeader({ label, by, sort, onSort, className }: Props) {
  const active = sort?.by === by
  const descending = active ? !sort.descending : by === 'finalGrade'
  return (
    <th className={className} aria-sort={active ? (sort.descending ? 'descending' : 'ascending') : undefined}>
      <button type="button" className="cursor-pointer hover:underline" onClick={() => onSort({ by, descending })}>
        {label} <span aria-hidden="true">{active ? (sort.descending ? '▼' : '▲') : '↕'}</span>
      </button>
    </th>
  )
}
