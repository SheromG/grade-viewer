export default function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}
