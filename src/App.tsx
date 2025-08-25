import React,{useEffect,useState} from 'react'
import SearchBar from './components/SearchBar'
import ThemeToggle from './components/ThemeToggle'
import UnitToggle from './components/UnitToggle'
import WeatherCard from './components/WeatherCard'
import ForecastTabs from './components/ForecastTabs'
import AlertsBanner from './components/AlertsBanner'
import LocationPrompt from './components/LocationPrompt'
import {fetchCoordsByQuery, fetchWeatherByCoords, Unit as UnitType} from './services/weatherService'
import {saveLocations, loadLocations, SavedLocation} from './utils/storage'

type Unit = UnitType
type ViewMode = 'hourly' | 'daily'

export default function App(){
  const [unit,setUnit]=useState<Unit>(()=>(localStorage.getItem('unit') as Unit)||'metric')
  const [theme,setTheme]=useState<'light'|'dark'>(()=>(localStorage.getItem('theme') as 'light'|'dark')||'dark')
  const [locations,setLocations]=useState<SavedLocation[]>(()=>loadLocations())
  const [current,setCurrent]=useState<any|null>(null)
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState<string|null>(null)
  const [view,setView]=useState<ViewMode>('hourly')
  const [showAlert,setShowAlert]=useState(true)

  useEffect(()=>{ localStorage.setItem('unit',unit) },[unit])
  useEffect(()=>{ localStorage.setItem('theme',theme); document.documentElement.classList.toggle('light', theme==='light') },[theme])

  useEffect(()=>{
    if(locations.length>0){
      const last=locations[0]
      loadForCoords(last.lat,last.lon,last.label,last.unit)
    } else if(navigator.geolocation){
      navigator.geolocation.getCurrentPosition(pos=>{
        loadForCoords(pos.coords.latitude,pos.coords.longitude,'My Location')
      }, ()=> setError('Location permission denied or unavailable. Use search.'))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])

  async function loadForCoords(lat:number,lon:number,label?:string,unitParam?:Unit){
    setLoading(true); setError(null)
    try{
      const useUnit = unitParam || unit
      const res = await fetchWeatherByCoords(lat,lon,useUnit)
      setCurrent(res)
      setShowAlert(true)

      // Browser notification while app is open
      if (res?.alerts && res.alerts.length>0) {
        if ('Notification' in window) {
          if (Notification.permission === 'granted') {
            const a = res.alerts[0]
            new Notification(a.event || 'Weather alert', { body: a.description || 'Severe weather alert' })
          } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(p => {
              if (p === 'granted') {
                const a = res.alerts[0]
                new Notification(a.event || 'Weather alert', { body: a.description || 'Severe weather alert' })
              }
            })
          }
        }
      }

      if(unitParam && unitParam !== unit) setUnit(unitParam)

      if(label){
        const existingIndex = locations.findIndex(l=> Math.abs(l.lat - lat) < 0.0001 && Math.abs(l.lon - lon) < 0.0001)
        const newEntry:SavedLocation = {label, lat, lon, unit: useUnit}
        let newList = [...locations]
        if(existingIndex !== -1){ newList.splice(existingIndex,1) }
        newList = [newEntry, ...newList].slice(0,6)
        setLocations(newList); saveLocations(newList)
      }
    }catch(e:any){
      console.error(e); setError(e?.message || 'Failed to load weather.')
    }finally{ setLoading(false) }
  }

  async function handleSearch(query:string){
    const q = query?.trim()
    if (!q) { setError('Please enter a city or location to search.'); return; }
    setLoading(true); setError(null);
    try{
      const coords = await fetchCoordsByQuery(q);
      if(!coords){ setError('Location not found. Try a different query.'); return }
      await loadForCoords(coords.lat, coords.lon, coords.name || q)
    }catch(e:any){
      console.error('Search failed:', e);
      setError(e?.message || 'Search failed');
    }finally{ setLoading(false); }
  }

  function removeLocation(lat:number, lon:number){
    const filtered = locations.filter(l=> !(l.lat===lat && l.lon===lon))
    setLocations(filtered); saveLocations(filtered)
  }

  function changeUnitForLocation(index:number, newUnit:Unit){
    const copy = [...locations]
    if(!copy[index]) return
    copy[index] = {...copy[index], unit: newUnit}
    setLocations(copy); saveLocations(copy)
  }

  const toggleUnit = ()=> setUnit(u=> u==='metric' ? 'imperial' : 'metric')
  const toggleTheme = ()=> setTheme(t=> t === 'dark' ? 'light' : 'dark')

  return (
    <div className="app-bg">
      <div className="container">
        <div className="card flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="text-xl font-bold">React Weather</div>
            <div className="small">Current, hourly and daily forecasts. Save locations.</div>
          </div>
          <div className="flex gap-2 items-center w-full md:w-auto">
            <SearchBar onSearch={handleSearch} loading={loading} />
            <UnitToggle unit={unit} onToggle={toggleUnit} />
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>

        {current?.alerts && current.alerts.length>0 && showAlert && (
          <div className="mt-3">
            <AlertsBanner alerts={current.alerts} onClose={()=>setShowAlert(false)} />
          </div>
        )}

        {error && <div className="card small mt-3" style={{color:'#f88'}}>{error}</div>}

        <div className="layout mt-3">
          <main>
            <ForecastTabs view={view} onChange={setView} />
            <WeatherCard data={current} unit={unit} view={view} loading={loading} />
          </main>
          <aside>
            <div className="card">
              <h3 className="small mb-2">Saved Locations</h3>
              <div className="flex flex-col gap-2">
                {locations.length===0 && <div className="small">No saved locations</div>}
                {locations.map((loc,idx)=>(
                  <div key={`${loc.lat}-${loc.lon}`} className="flex items-center justify-between">
                    <button className="btn" onClick={()=>loadForCoords(loc.lat,loc.lon,loc.label,loc.unit)}>{loc.label}</button>
                    <div className="flex gap-2 items-center">
                      <button className="btn" onClick={()=>changeUnitForLocation(idx, loc.unit==='metric'?'imperial':'metric')}>Unit</button>
                      <button className="btn" onClick={()=>removeLocation(loc.lat,loc.lon)}>✖</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="small mt-2">Tip: locations persist offline using localStorage.</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
