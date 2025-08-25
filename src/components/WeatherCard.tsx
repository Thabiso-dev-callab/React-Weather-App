import React from 'react'

export default function WeatherCard({data,unit,view,loading}:{data:any,unit:'metric'|'imperial',view:'hourly'|'daily',loading:boolean}){
  if(loading) return <div className="card">Loading…</div>
  if(!data) return <div className="card">No data. Search or allow location.</div>

  const tempUnit = unit==='metric'?'°C':'°F'
  const windy = unit==='metric'?'m/s':'mph'
  const name = data.timezone || data.name || 'Location'
  const currentIcon = data.current?.weather?.[0]?.icon
  const iconUrl = currentIcon ? `https://openweathermap.org/img/wn/${currentIcon}@2x.png` : ''

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <div className="small">{name}</div>
          <div className="big">{Math.round(data.current?.temp ?? data.main?.temp ?? 0)}{tempUnit}</div>
          <div className="small">Humidity {data.current?.humidity ?? data.main?.humidity ?? '—'}% · Wind {data.current?.wind_speed ?? data.wind?.speed ?? '—'} {windy}</div>
        </div>
        {iconUrl && <img src={iconUrl} alt="" width="72" height="72" />}
      </div>

      {view==='hourly' ? (
        <div className="mt-4">
          <div className="small mb-2">Next hours</div>
          <div className="flex gap-2 overflow-auto">
            {(data.hourly||[]).slice(0,12).map((h:any,i:number)=>(
              <div key={i} className="pill">
                <div className="small">{new Date(h.dt*1000).getHours()}:00</div>
                <div>{Math.round(h.temp)}{tempUnit}</div>
                {h.weather?.[0]?.icon && <img src={`https://openweathermap.org/img/wn/${h.weather[0].icon}.png`} alt="" />}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <div className="small mb-2">Next days</div>
          <div className="flex gap-2 overflow-auto">
            {(data.daily||[]).slice(0,7).map((d:any,i:number)=>(
              <div key={i} className="pill">
                <div className="small">{new Date(d.dt*1000).toLocaleDateString(undefined,{weekday:'short'})}</div>
                {'temp' in d ? (
                  <div>{Math.round(d.temp?.max ?? 0)}{tempUnit}<span className="small"> / {Math.round(d.temp?.min ?? 0)}{tempUnit}</span></div>
                ) : (
                  <div>{Math.round((d.temp?.max ?? 0))}{tempUnit}</div>
                )}
                {d.weather?.[0]?.icon && <img src={`https://openweathermap.org/img/wn/${d.weather[0].icon}.png`} alt="" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
