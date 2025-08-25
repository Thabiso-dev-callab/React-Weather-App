export type Unit = 'metric' | 'imperial'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY

function cacheKey(prefix:string, ...parts:any[]){
  return `${prefix}_${parts.map(p=>String(p)).join('_')}`
}
function saveCache(key:string, data:any){
  try{ localStorage.setItem(key, JSON.stringify({ts:Date.now(), data})) }catch{}
}
function loadCache(key:string){
  try{ const r = localStorage.getItem(key); return r ? JSON.parse(r).data : null }catch{ return null }
}
async function ok(r: Response) {
  if (!r.ok) {
    const text = await r.text().catch(()=>r.statusText)
    throw new Error(`${r.status} ${text}`)
  }
  return r.json()
}

// Search city -> coords
export async function fetchCoordsByQuery(query: string): Promise<{lat:number,lon:number,name?:string}> {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${API_KEY}`
  const res = await ok(await fetch(url))
  return { lat: res.coord.lat, lon: res.coord.lon, name: res.name }
}

// Weather by coords (One Call v3 preferred for alerts)
export async function fetchWeatherByCoords(lat: number, lon: number, unit: Unit): Promise<any> {
  const key = cacheKey('wx', lat, lon, unit)
  try{
    const oneCall = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`
    const d = await ok(await fetch(oneCall))
    saveCache(key, d)
    return d
  } catch(e){
    // fallback
    try{
      const [cur, fc] = await Promise.all([
        ok(await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`)),
        ok(await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`))
      ])
      const hourly = (fc.list || []).map((it:any)=>({ dt: it.dt, temp: it.main?.temp, weather: it.weather }))
      const byDay: Record<string, any> = {}
      ;(fc.list || []).forEach((it:any)=>{
        const key = new Date(it.dt*1000).toISOString().split('T')[0]
        if(!byDay[key]) byDay[key] = { dt: it.dt, temp: {min: it.main.temp, max: it.main.temp}, weather: it.weather }
        byDay[key].temp.min = Math.min(byDay[key].temp.min, it.main.temp)
        byDay[key].temp.max = Math.max(byDay[key].temp.max, it.main.temp)
      })
      const daily = Object.values(byDay).slice(0,7)
      const shaped = {
        timezone: cur.name || 'Location',
        current: { temp: cur.main?.temp, humidity: cur.main?.humidity, wind_speed: cur.wind?.speed, weather: cur.weather },
        hourly, daily, alerts: []
      }
      saveCache(key, shaped)
      return shaped
    } catch(e2){
      const cached = loadCache(key)
      if(cached) return cached
      throw e2
    }
  }
}
