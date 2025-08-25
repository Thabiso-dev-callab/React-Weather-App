import React from 'react'
export interface Alert { event?:string; description?:string; start?:number; end?:number; sender_name?:string }
export default function AlertsBanner({alerts,onClose}:{alerts:Alert[],onClose:()=>void}){
  if(!alerts || alerts.length===0) return null
  const a = alerts[0]
  const until = a.end ? new Date(a.end*1000).toLocaleString() : ''
  return (
    <div className="card alert flex items-start gap-3">
      <div>⚠️</div>
      <div className="flex-1">
        <div className="font-semibold">{a.event || 'Weather Alert'}{until ? ` — until ${until}`:''}</div>
        {a.description && <div className="small mt-1 whitespace-pre-wrap">{a.description}</div>}
        {a.sender_name && <div className="small mt-1">Source: {a.sender_name}</div>}
      </div>
      <button className="btn" onClick={onClose} aria-label="Dismiss alert">Dismiss</button>
    </div>
  )
}
