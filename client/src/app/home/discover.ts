import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ALPINE_STOPS } from '../core/data';
import { LiveService } from '../core/live.service';
import { UiService } from '../core/ui.service';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n: number) => String(n).padStart(2, '0');

@Component({
  selector: 'app-discover',
  template: `
    <section id="discover" class="discover" aria-labelledby="discover-title">
      @for (s of stops; track s.name; let i = $index) {
        <img class="discover__bg" [class.is-on]="i === stopIndex()" [class.discover__bg--zermatt]="s.name === 'Zermatt'" [src]="'img/' + s.bg + '.webp'"
          [attr.srcset]="'img/' + s.bg + '-960.webp 960w, img/' + s.bg + '.webp 1920w'" sizes="100vw"
          alt="" width="1920" height="1080" [attr.loading]="i === 1 ? null : 'lazy'" decoding="async" />
      }
      <div class="discover__scrim" aria-hidden="true"></div>

      <nav class="discover__pager d-none d-lg-block" aria-label="Stops on the Alpine Line">
        <span class="discover__line" aria-hidden="true"></span>
        <span class="discover__current" [style.top.px]="pagerY(stopIndex())" aria-hidden="true">{{ stopIndex() + 1 }}</span>
        @for (s of stops; track s.name; let i = $index) {
          <button type="button" class="discover__dot" [class.is-on]="i === stopIndex()" [style.top.px]="pagerY(i)"
            [attr.aria-label]="'Stop ' + (i + 1) + ': ' + s.name" [attr.aria-current]="i === stopIndex() ? 'step' : null" (click)="goStop(i)"></button>
        }
        <span class="discover__count" aria-hidden="true">{{ pad(stopIndex() + 1) }} / {{ pad(stops.length) }}</span>
      </nav>

      <div class="container-fluid discover__inner">
        <div class="row g-5 align-items-start">
          <div class="col-12 col-lg-5 discover__copy">
            <p class="overline text-white">Discover · The Alpine Line</p>
            <ul class="stop-pills d-lg-none" role="list" aria-label="Stops on the Alpine Line">
              @for (s of stops; track s.name; let i = $index) {
                <li><button type="button" [class.is-on]="i === stopIndex()" [attr.aria-current]="i === stopIndex() ? 'step' : null" (click)="goStop(i)">{{ s.name }}</button></li>
              }
            </ul>
            <button type="button" class="discover__ghost" [class.is-empty]="!prev()" [disabled]="!prev()" (click)="goStop(stopIndex() - 1)"
              [attr.aria-label]="prev() ? 'Previous stop: ' + prev()!.name : null" [attr.aria-hidden]="prev() ? null : 'true'">{{ prev()?.name ?? '·' }}</button>
            <div class="discover__roll" aria-live="polite">
              @for (s of [stop()]; track s.name) {
                <div class="discover__stop" [class.from-up]="dir() < 0">
                  <h2 id="discover-title" class="discover__name">{{ s.name }}</h2>
                  <p class="discover__text">{{ s.text }}</p>
                  <ul class="chips" role="list" [attr.aria-label]="s.name + ' today'">
                    <li>{{ weather() }}</li>
                    <li>{{ rate() }}</li>
                    <li>{{ s.train }}</li>
                  </ul>
                </div>
              }
            </div>
            <button type="button" class="btn-rail" (click)="ask()">Ask about the Alpine Line <i class="pi pi-arrow-right" aria-hidden="true"></i></button>
            <button type="button" class="discover__ghost discover__ghost--next" [class.is-empty]="!next()" [disabled]="!next()" (click)="goStop(stopIndex() + 1)"
              [attr.aria-label]="next() ? 'Next stop: ' + next()!.name : null" [attr.aria-hidden]="next() ? null : 'true'">{{ next()?.name ?? '·' }}</button>
          </div>
          <div class="col-12 col-lg-7 discover__slider-col">
            <div class="places" #track tabindex="0" role="region" aria-roledescription="carousel"
              [attr.aria-label]="'Things to do in ' + stop().name + '. Use the arrow keys to move.'"
              (keydown.arrowright)="step(1); $event.preventDefault()" (keydown.arrowleft)="step(-1); $event.preventDefault()" (scroll)="onScroll()">
              @for (p of places(); track stop().name + p.name; let i = $index) {
                <article class="place" [class.is-current]="i === index()" [attr.aria-label]="(i + 1) + ' of ' + places().length + ': ' + p.name">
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
                <button type="button" class="round-glass" aria-label="Next place" (click)="step(1)" [disabled]="index() === places().length - 1"><i class="pi pi-chevron-right" aria-hidden="true"></i></button>
              </div>
              <p class="discover__counter" aria-live="polite"><span>{{ pad(index() + 1) }}</span><i aria-hidden="true"></i><span>{{ pad(places().length) }}</span></p>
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
  readonly stops = ALPINE_STOPS;
  readonly pad = pad;
  /** Lucerne (stop 2 of 5) is where the design opens. */
  readonly stopIndex = signal(1);
  readonly dir = signal(1);
  readonly stop = computed(() => this.stops[this.stopIndex()]);
  readonly prev = computed(() => this.stops[this.stopIndex() - 1]);
  readonly next = computed(() => this.stops[this.stopIndex() + 1]);
  readonly places = computed(() => this.stop().places);
  readonly index = signal(0);
  readonly weather = signal('Today · loading…');
  readonly rate = signal('€1 = CHF –');
  private steering = 0;

  constructor() {
    this.loadWeather();
    this.live.rates().then(r => this.rate.set(`€1 = CHF ${r.rates['CHF'].toFixed(2)}`));
  }

  pagerY(i: number) { return [147, 274, 447, 597, 747][i]; }
  saved(n: string) { return this.ui.saved().includes(n); }

  goStop(i: number) {
    if (i < 0 || i >= this.stops.length || i === this.stopIndex()) return;
    this.dir.set(i > this.stopIndex() ? 1 : -1);
    this.stopIndex.set(i);
    this.index.set(0);
    this.track()?.nativeElement.scrollTo({ left: 0 });
    this.loadWeather();
  }

  private loadWeather() {
    const s = this.stop();
    this.weather.set('Today · loading…');
    this.live.weather(s.lat, s.lng).then(w => {
      if (this.stop() === s) this.weather.set(w ? `Today ${w.now}° · ${w.label}` : 'Weather unavailable');
    });
  }

  save(name: string, ev: Event) {
    const on = this.ui.toggleSave(name);
    if (!reduced())
      (ev.currentTarget as HTMLElement).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 });
    document.querySelector('.trip-badge')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 300 });
    this.toast.add({ severity: on ? 'success' : 'info', summary: on ? 'Saved to My trip' : 'Removed from My trip', detail: name, life: 3000 });
  }

  /** Buttons and arrow keys pick the card; the scroll follows. While it glides, scroll events don't overrule the pick. */
  step(d: number) {
    const i = Math.max(0, Math.min(this.places().length - 1, this.index() + d));
    this.index.set(i);
    const el = this.track()?.nativeElement;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    this.steering = Date.now() + 700;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: reduced() ? 'auto' : 'smooth' });
  }

  /** Swiping or trackpad scrolling: the card nearest the left edge becomes current. */
  onScroll() {
    if (Date.now() < this.steering) return;
    const el = this.track()?.nativeElement;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    const x = el.scrollLeft;
    let best = 0;
    cards.forEach((c, i) => { if (Math.abs(c.offsetLeft - el.offsetLeft - x) < Math.abs(cards[best].offsetLeft - el.offsetLeft - x)) best = i; });
    this.index.set(best);
  }

  ask() {
    this.ui.prefill.set({ route: 'alpine-line' });
    this.ui.scrollTo('enquiry');
  }
}
