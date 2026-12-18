'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { card } from './quiz-ui'

export default function ConfirmDialog({ title, onClose, busy, children }: {
  title: string; onClose: () => void; busy?: boolean; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return <dialog ref={ref} aria-labelledby="dialog-title" aria-describedby="dialog-copy"
    onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}
    className={`${card} fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md p-7 text-ink backdrop:bg-[#35213e]/35 backdrop:backdrop-blur-[3px] sm:p-9`}>
    <h2 id="dialog-title" className="text-2xl font-extrabold">{title}</h2>
    {children}
  </dialog>
}
