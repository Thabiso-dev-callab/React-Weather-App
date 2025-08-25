# React Weather App — Full Brief

**Includes**: real-time weather, hourly/daily tabs, location search + geolocation, alerts (One Call v3), theme + units, multiple saved locations, offline cache (service worker + localStorage), responsive design.

## Run
```bash
npm install
npm run dev
```
No `.env` needed — API key is embedded in `src/services/weatherService.ts`.

## Notes
- Alerts require OpenWeather **One Call v3** access on your API key; otherwise app falls back to current+forecast without alerts (still shows banner container only when available).
- Offline works for assets + any responses you've already fetched.
