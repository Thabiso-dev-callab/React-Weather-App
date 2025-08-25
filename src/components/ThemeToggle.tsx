import React from 'react'
export default function ThemeToggle({theme,onToggle}:{theme:'light'|'dark',onToggle:()=>void}){
  return (
    <button className="toggle" onClick={onToggle} aria-label="Toggle theme">
      {theme==='dark' ? '🌙 Dark' : '☀️ Light'}
    </button>
  )
}
