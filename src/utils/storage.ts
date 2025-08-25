export interface SavedLocation { label:string; lat:number; lon:number; unit:'metric'|'imperial' }
const KEY = 'weather_saved_locations_v3'
export function saveLocations(list: SavedLocation[]) { localStorage.setItem(KEY, JSON.stringify(list)) }
export function loadLocations(): SavedLocation[] { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : [] } catch { return [] } }
