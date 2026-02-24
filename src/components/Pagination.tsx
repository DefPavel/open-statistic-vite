type Props = {
  page: number
  totalItems: number
  perPage: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, totalItems, perPage, onPageChange }: Props) {
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage))
  const start = (page - 1) * perPage
  const end = Math.min(start + perPage, totalItems)
  const from = totalItems > 0 ? start + 1 : 0

  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-between border-t border-slate-800 px-6 py-3">
      <div className="text-sm text-slate-500">
        {from}–{end} из {totalItems}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          ←
        </button>
        <span className="px-2 text-sm text-slate-500">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          →
        </button>
      </div>
    </div>
  )
}
