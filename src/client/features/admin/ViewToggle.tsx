const VIEWS = ['Grades', 'Submissions'] as const

export type View = (typeof VIEWS)[number]

export default function ViewToggle({ active, onSelect }: { active: View; onSelect: (view: View) => void }) {
  return (
    <div role="group" aria-label="View" className="join mb-5 print:hidden">
      {VIEWS.map((view) => (
        <button
          key={view}
          type="button"
          aria-pressed={view === active}
          onClick={() => onSelect(view)}
          className={`btn join-item ${view === active ? 'btn-primary' : 'bg-base-100'}`}
        >
          {view}
        </button>
      ))}
    </div>
  )
}
