import { Component, inject, signal } from '@angular/core';
import { POSTCARDS } from '../core/data';
import { LiveService } from '../core/live.service';
import { UiService } from '../core/ui.service';

interface Card { city: string; stamp: string; img: string; r: number; temp: string; label: string; rate: string; live: boolean; }

@Component({
  selector: 'app-postcards',
  template: `
    <section id="postcards" class="postcards" aria-labelledby="postcards-title">
      <div class="container">
        <p class="overline">Postcards from the line</p>
        <h2 id="postcards-title" class="h-section text-white">Weather and money at four stops today</h2>
        <p class="body-l postcards__lede">Each stamp shows today's forecast from Open-Meteo. Each postmark shows the euro rate from the European Central Bank.</p>
        <ul class="postcards__grid" role="list">
          @for (c of cards(); track c.city) {
            <li class="pc" [style.--r]="c.r + 'deg'">
              <img class="pc__photo" [src]="'img/' + c.img + '.webp'" [alt]="c.city" width="376" height="248" loading="lazy" decoding="async" />
              <div class="stamp pc__stamp" [attr.aria-label]="c.city + ' today: ' + c.temp + ', ' + c.label">
                <div class="stamp__in"><b>{{ c.temp }}</b><span>{{ c.label }}</span><em>{{ c.stamp }}</em></div>
              </div>
              <div class="postmark pc__postmark"><span>Today</span><b>{{ c.rate }}</b></div>
            </li>
          }
          <li class="pc-back">
            <p class="pc-back__note">Questions about a route, a group trip or step-free access? Write to us and a planner will reply within a day.</p>
            <div class="pc-back__right">
              <div class="stamp stamp--sm" aria-hidden="true"><div class="stamp__in"><b>B1</b><span>Binario</span><em>Platform 1</em></div></div>
              <p class="pc-back__to">To: the Binario planners</p>
              <span class="pc-back__line" aria-hidden="true"></span>
              <button type="button" class="btn-rail" (click)="ui.openContact()">Write to us <i class="pi pi-arrow-right" aria-hidden="true"></i></button>
            </div>
          </li>
        </ul>
        <p class="small postcards__note">{{ note() }}</p>
      </div>
    </section>
  `,
})
export class Postcards {
  readonly ui = inject(UiService);
  private live = inject(LiveService);
  readonly note = signal('Loading today’s weather and rates…');
  readonly cards = signal<Card[]>(POSTCARDS.map(p => ({
    city: p.city, stamp: p.stamp, img: p.img, r: p.r, temp: '–°', label: '…',
    rate: p.currency === 'EUR' ? 'Paid in euro' : `€1 = ${p.currency} –`, live: false,
  })));

  constructor() { this.load(); }

  private async load() {
    const [rates, ...weather] = await Promise.all([this.live.rates(), ...POSTCARDS.map(p => this.live.weather(p.lat, p.lng))]);
    const fallback = [{ t: 18, l: 'Sunny' }, { t: 21, l: 'Clear' }, { t: 24, l: 'Sunny' }, { t: 23, l: 'Light wind' }];
    this.cards.set(POSTCARDS.map((p, i) => {
      const w = weather[i];
      return {
        city: p.city, stamp: p.stamp, img: p.img, r: p.r,
        temp: `${w ? w.now : fallback[i].t}°`, label: w ? w.label : fallback[i].l,
        rate: p.currency === 'EUR' ? 'Paid in euro' : `€1 = ${p.currency} ${rates.rates[p.currency].toFixed(p.currency === 'CHF' ? 2 : 1)}`,
        live: !!w,
      };
    }));
    const allLive = weather.every(Boolean) && rates.live;
    this.note.set(allLive ? `Live today, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.` : 'Some live data could not load, so typical values are shown.');
  }
}
