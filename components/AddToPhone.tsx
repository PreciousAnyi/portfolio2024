'use client'
import { useRef } from 'react'
import { Icon } from './Icons'

export function AddToPhone({ name, url }: { name: string; url: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  return <>
    <button type="button" className="pill soft" onClick={() => ref.current?.showModal()}>Add to phone</button>
    <dialog ref={ref} className="sheet" aria-label={`Add ${name} to your phone`} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
      <div><h2>Put {name} on your home screen</h2>
        <ol><li><b><Icon name="open" size={20} /></b>Open {name} on your phone.</li><li><b><Icon name="share" size={20} /></b>On iPhone, tap Share. On Android, tap the menu.</li><li><b><Icon name="plus" size={20} /></b>Choose Add to Home Screen.</li></ol>
        <a className="pill dark" href={url} target="_blank" rel="noreferrer">Open {name}</a>
        <button type="button" className="pill" onClick={() => ref.current?.close()}>Close</button></div>
    </dialog>
  </>
}
