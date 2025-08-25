import React,{useState} from 'react'
export default function SearchBar({onSearch,loading}:{onSearch:(q:string)=>void,loading:boolean}){
  const [q,setQ]=useState('')
  return (
    <form onSubmit={e=>{e.preventDefault(); onSearch(q);}} className="flex gap-2 items-center w-full">
      <input className="input flex-1" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search city e.g. London" />
      <button className="btn" type="submit" disabled={loading}>{loading?'Searching…':'Search'}</button>
    </form>
  )
}
