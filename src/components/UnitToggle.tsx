import React from 'react'
import { Unit } from '../services/weatherService'
export default function UnitToggle({unit,onToggle}:{unit:Unit,onToggle:()=>void}){
  return <button className="toggle" onClick={onToggle} aria-label="Toggle units">{unit==='metric'?'°C → °F':'°F → °C'}</button>
}
