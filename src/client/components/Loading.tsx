export default function Loading({ label, className }: { label: string; className?: string }) {
  return (
    <p role="status" className={className}>
      <span className="loading loading-spinner mr-2" />
      {label}
    </p>
  )
}
