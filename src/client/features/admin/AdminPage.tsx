import { useState } from 'react'
import { fetchAdminOverview } from '../../api/endpoints'
import Header from '../../components/Header'
import Loading from '../../components/Loading'
import { useRemoteData } from '../../hooks/useRemoteData'
import GradeTable from './GradeTable'
import SectionTabs from './SectionTabs'
import type { Sort } from './sortStudents'
import SubmissionTable from './SubmissionTable'
import ViewToggle, { type View } from './ViewToggle'

const TITLE = 'Class records'

export default function AdminPage() {
  const { data, error } = useRemoteData(fetchAdminOverview)
  const [view, setView] = useState<View>('Grades')
  const [activeIndex, setActiveIndex] = useState(0)
  const [sort, setSort] = useState<Sort>()

  if (error) return <Header title={TITLE}><p role="alert" className="pb-5">{error}</p></Header>
  if (!data) return <Loading label="Reading class records" className="p-8" />

  const { sections, submissions } = data
  const section = sections[activeIndex]

  return (
    <div className="min-h-screen bg-base-200">
      <Header title={TITLE}>
        <SectionTabs sections={sections} activeIndex={activeIndex} onSelect={setActiveIndex} />
      </Header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {section.error ? (
          <div role="alert" className="alert alert-error">
            <span>Cannot read {section.name}. {section.error} Check the sheet, then refresh.</span>
          </div>
        ) : (
          <>
            <ViewToggle active={view} onSelect={setView} />
            {view === 'Submissions' ? (
              <SubmissionTable
                section={section.name}
                students={section.students}
                submissions={submissions.filter((submission) => submission.section === section.name)}
              />
            ) : (
              <GradeTable key={section.name} section={section} sort={sort} onSort={setSort} />
            )}
          </>
        )}
      </main>
    </div>
  )
}
