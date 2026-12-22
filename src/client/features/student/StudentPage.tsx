import { useState } from 'react'
import type { Submission } from '../../../shared/types'
import { fetchStudentRecords } from '../../api/endpoints'
import Header from '../../components/Header'
import Loading from '../../components/Loading'
import { useRemoteData } from '../../hooks/useRemoteData'
import RecordCard from './RecordCard'
import RemarksDialog from './RemarksDialog'

export default function StudentPage() {
  const { data: records, setData: setRecords, error } = useRemoteData(fetchStudentRecords)
  const [openSection, setOpenSection] = useState<string>()

  function handleSubmitted(submission: Submission) {
    setRecords((current) =>
      current?.map((record) => (record.section === submission.section ? { ...record, submission } : record)),
    )
  }

  return (
    <div className="min-h-screen bg-base-200">
      <Header title="My grades" />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        {error && <p role="alert" className="alert alert-error">{error}</p>}
        {!records && !error && <Loading label="Reading your grades" />}
        {records?.length === 0 && <p>You are not in any class record yet. Ask your teacher.</p>}
        {records?.map((record) => (
          <RecordCard key={record.section} record={record} onSubmitRemarks={() => setOpenSection(record.section)} />
        ))}
      </main>
      {openSection && (
        <RemarksDialog section={openSection} onClose={() => setOpenSection(undefined)} onSubmitted={handleSubmitted} />
      )}
    </div>
  )
}
