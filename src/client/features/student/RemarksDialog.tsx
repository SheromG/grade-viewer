import { useState, type FormEvent } from 'react'
import type { Submission } from '../../../shared/types'
import { submitRemarks } from '../../api/endpoints'
import Modal from '../../components/Modal'

type Props = { section: string; onClose: () => void; onSubmitted: (submission: Submission) => void }

export default function RemarksDialog({ section, onClose, onSubmitted }: Props) {
  const [remarks, setRemarks] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSubmitted(await submitRemarks({ section, remarks, agreed }))
      onClose()
    } catch (reason) {
      setError((reason as Error).message)
      setBusy(false)
    }
  }

  return (
    <Modal label="Submit remarks" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <h2 className="text-2xl">Submit remarks</h2>
        <label htmlFor="remarks" className="mt-4 block font-semibold">Remarks (optional)</label>
        <textarea
          id="remarks"
          className="textarea mt-1 w-full"
          rows={4}
          maxLength={1000}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />
        <label className="mt-4 flex items-start gap-3">
          <input
            type="checkbox"
            required
            className="checkbox checkbox-primary mt-0.5"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <span>I confirm that my teacher has shown me my grade for {section}.</span>
        </label>
        <p className="mt-3 text-sm">You can submit only once. Your teacher will see your remarks.</p>
        {error && <p role="alert" className="mt-3 text-error">{error}</p>}
        <div className="modal-action">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!agreed || busy}>Submit</button>
        </div>
      </form>
    </Modal>
  )
}
