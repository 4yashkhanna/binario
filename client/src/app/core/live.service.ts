import { Injectable } from '@angular/core';

export interface Weather { now: number; label: string; days: { day: string; max: number; label: string }[]; }

const code = (c: number) =>
  c === 0 ? 'Clear' : c <= 2 ? 'Sunny spells' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 67 ? 'Rain'
    : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Storm';

/** Live data from free, key-less APIs. Each call is cached for the session; failures fall back. */
@Injectable({ providedIn: 'root' })
export class LiveService {
  private weatherCache = new Map<string, Promise<Weather | null>>();
  private ratesP: Promise<{ rates: Record<string, number>; live: boolean }> | null = null;

  weather(lat: number, lng: number): Promise<Weather | null> {
    const key = `${lat},${lng}`;
    if (!this.weatherCache.has(key)) {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code&daily=temperature_2m_max,weather_code&forecast_days=5&timezone=auto`;
      this.weatherCache.set(key, fetch(url).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(d => ({
        now: Math.round(d.current.temperature_2m),
        label: code(d.current.weather_code),
        days: d.daily.time.map((t: string, i: number) => ({
          day: new Date(t).toLocaleDateString('en-GB', { weekday: 'short' }),
          max: Math.round(d.daily.temperature_2m_max[i]),
          label: code(d.daily.weather_code[i]),
        })),
      })).catch(() => null));
    }
    return this.weatherCache.get(key)!;
  }

  rates() {
    this.ratesP ??= fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=CHF,CZK,HUF')
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(d => ({ rates: d.rates as Record<string, number>, live: true }))
      .catch(() => ({ rates: { CHF: 0.94, CZK: 25.1, HUF: 395 }, live: false }));
    return this.ratesP;
  }
}
