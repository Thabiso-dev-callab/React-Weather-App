import React from 'react'
export default function ForecastTabs({view,onChange}:{view:'hourly'|'daily',onChange:(v:'hourly'|'daily')=>void}){
  return (
    <div className="flex gap-2 items-center justify-center my-3">
      <button className={`tab ${view==='hourly'?'tab-active':'tab-inactive'}`} onClick={()=>onChange('hourly')}>Hourly</button>
      <button className={`tab ${view==='daily'?'tab-active':'tab-inactive'}`} onClick={()=>onChange('daily')}>Daily</button>
    </div>
  )
}
