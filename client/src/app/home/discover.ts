import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { PLACES } from '../core/data';
import { LiveService } from '../core/live.service';
import { UiService } from '../core/ui.service';

@Component({
  selector: 'app-discover',
  template: `
    <section id="discover" class="discover" aria-labelledby="discover-title">
      <img class="discover__bg" src="img/discover-lucerne.webp" srcset="img/discover-lucerne-960.webp 960w, img/discover-lucerne.webp 1920w" sizes="100vw"
        alt="" width="1920" height="1080" loading="lazy" decoding="async" />
      <div class="discover__scrim" aria-hidden="true"></div>
      <div class="discover__pager d-none d-lg-block" aria-hidden="true">
        <span class="discover__line"></span>
        @for (i of [1, 2, 3, 4, 5]; track i) {
          @if (i === 2) { <span class="discover__current" [style.top.px]="pagerY(i)">2</span> }
          @else { <span class="discover__dot" [style.top.px]="pagerY(i)"></span> }
        }
        <span class="discover__count">02 / 05</span>
      </div>
      <div class="container-fluid discover__inner">
        <div class="row g-5 align-items-start">
          <div class="col-12 col-lg-5 discover__copy">
            <p class="overline text-white">Discover · The Alpine Line</p>
            <p class="discover__ghost" aria-hidden="true">Zurich</p>
            <h2 id="discover-title" class="discover__name">Lucerne</h2>
            <p class="discover__text">A lakeside city of covered wooden bridges, 41 minutes from Zurich. Two nights here leaves time for Mount Pilatus and a steamer across the lake.</p>
            <ul class="chips" role="list" aria-label="Lucerne today">
              <li>{{ weather() }}</li>
              <li>{{ rate() }}</li>
              <li>Next train from Zurich 09:04</li>
            </ul>
            <button type="button" class="btn-rail" (click)="ask()">Ask about the Alpine Line <i class="pi pi-arrow-right" aria-hidden="true"></i></button>
            <p class="discover__ghost discover__ghost--next" aria-hidden="true">Interlaken</p>
          </div>
          <div class="col-12 col-lg-7 discover__slider-col">
            <div class="places" #track tabindex="0" role="region" aria-roledescription="carousel" aria-label="Things to do in Lucerne. Use the arrow keys to move."
              (keydown.arrowright)="step(1); $event.preventDefault()" (keydown.arrowleft)="step(-1); $event.preventDefault()" (scroll)="onScroll()">
              @for (p of places; track p.name; let i = $index) {
                <article class="place" [class.is-current]="i === index()" [attr.aria-label]="(i + 1) + ' of ' + places.length + ': ' + p.name">
                  <h3 class="place__name">{{ p.name }}</h3>
                  <p class="place__time">{{ p.time }}</p>
                  <div class="place__photo">
                    <img [src]="'img/' + p.img + '.webp'" [alt]="p.name" [width]="p.w" [height]="p.h" loading="lazy" decoding="async" />
                    <button type="button" class="save" [class.is-saved]="saved(p.name)" [attr.aria-pressed]="saved(p.name)"
                      [attr.aria-label]="(saved(p.name) ? 'Remove ' : 'Save ') + p.name + (saved(p.name) ? ' from' : ' to') + ' My trip'" (click)="save(p.name, $event)">
                      <i class="pi" [class.pi-bookmark]="!saved(p.name)" [class.pi-bookmark-fill]="saved(p.name)" aria-hidden="true"></i>
                    </button>
                  </div>
                </article>
              }
            </div>
            <div class="discover__controls">
              <div class="d-flex gap-3">
                <button type="button" class="round-glass" aria-label="Previous place" (click)="step(-1)" [disabled]="index() === 0"><i class="pi pi-chevron-left" aria-hidden="true"></i></button>
                <button type="button" class="round-glass" aria-label="Next place" (click)="step(1)" [disabled]="index() === places.length - 1"><i class="pi pi-chevron-right" aria-hidden="true"></i></button>
              </div>
              <p class="discover__counter" aria-live="polite"><span>{{ '0' + (index() + 1) }}</span><i aria-hidden="true"></i><span>{{ '0' + places.length }}</span></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Discover {
  private ui = inject(UiService);
  private toast = inject(MessageService);
  private live = inject(LiveService);
  readonly track = viewChild<ElementRef<HTMLElement>>('track');
  readonly places = PLACES;
  readonly index = signal(0);
  readonly weather = signal('Today · loading…');
  readonly rate = signal('€1 = CHF –');

  constructor() {
    this.live.weather(47.05, 8.31).then(w => this.weather.set(w ? `Today ${w.now}° · ${w.label}` : 'Weather unavailable'));
    this.live.rates().then(r => this.rate.set(`€1 = CHF ${r.rates['CHF'].toFixed(2)}`));
  }

  pagerY(i: number) { return [0, 147, 274, 447, 597, 747][i]; }
  saved(n: string) { return this.ui.saved().includes(n); }

  save(name: string, ev: Event) {
    const on = this.ui.toggleSave(name);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      (ev.currentTarget as HTMLElement).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 });
    document.querySelector('.trip-badge')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 300 });
    this.toast.add({ severity: on ? 'success' : 'info', summary: on ? 'Saved to My trip' : 'Removed from My trip', detail: name, life: 3000 });
  }

  step(d: number) {
    const i = Math.max(0, Math.min(this.places.length - 1, this.index() + d));
    this.index.set(i);
    const el = this.track()?.nativeElement;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  onScroll() {
    const el = this.track()?.nativeElement;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    const x = el.scrollLeft;
    let best = 0;
    cards.forEach((c, i) => { if (Math.abs(c.offsetLeft - el.offsetLeft - x) < Math.abs(cards[best].offsetLeft - el.offsetLeft - x)) best = i; });
    if (x + el.clientWidth >= el.scrollWidth - 4) best = cards.length - 1;
    this.index.set(best);
  }

  ask() {
    this.ui.prefill.set({ route: 'alpine-line' });
    this.ui.scrollTo('enquiry');
  }
}
