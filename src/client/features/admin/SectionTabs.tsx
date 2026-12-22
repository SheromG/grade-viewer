import type { Section } from '../../../shared/types'

type Props = { sections: Section[]; activeIndex: number; onSelect: (index: number) => void }

const TAB_CLASSES =
  'cursor-pointer rounded-t-md px-4 py-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent'

export default function SectionTabs({ sections, activeIndex, onSelect }: Props) {
  return (
    <nav aria-label="Sections" className="flex gap-1 overflow-x-auto pt-1">
      {sections.map(({ name }, index) => {
        const isActive = index === activeIndex
        return (
          <button
            key={name}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(index)}
            className={`${TAB_CLASSES} ${isActive ? 'bg-base-200 font-semibold text-base-content' : 'hover:bg-black/20'}`}
          >
            {name}
          </button>
        )
      })}
    </nav>
  )
}
