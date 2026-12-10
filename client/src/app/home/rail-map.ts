import { Component, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { ROUTES, Route } from '../core/data';
import { UiService } from '../core/ui.service';

@Component({
  selector: 'app-rail-map',
  template: `
    <section id="rail-map" class="railmap" aria-labelledby="railmap-title">
      <div class="container">
        <div class="row">
          <div class="col-12 col-lg-4 railmap__copy">
            <p class="overline">The rail map</p>
            <h2 id="railmap-title" class="h-section">Five routes,<br class="d-none d-lg-inline" /> one map.</h2>
            <p class="body-l muted">Pick one to see its stops and the time on the train between them.</p>
            <ul class="legend" role="list">
              @for (r of routes; track r.slug) {
                <li>
                  <button type="button" [class.is-active]="active() === r.slug" [attr.aria-pressed]="active() === r.slug"
                    (mouseenter)="show(r)" (focus)="show(r)" (mouseleave)="clear()" (blur)="clear()" (click)="ask(r)">
                    <i [style.background]="r.color" aria-hidden="true"></i>
                    <span class="legend__name">{{ r.name.replace('The ', '') }}</span>
                    <span class="small muted">{{ r.stops.length }} stops</span>
                  </button>
                </li>
              }
            </ul>
            <p class="small muted d-lg-none mt-2">Scroll the map sideways to see every route.</p>
          </div>
          <div class="col-12 col-lg-8">
            <div class="railmap__scroll" tabindex="0" aria-label="Map of the five Binario routes across Europe">
              <div class="railmap__map" [class.has-active]="active()">
                <img src="img/map-europe.webp" alt="" width="1060" height="795" loading="lazy" decoding="async" />
                <svg viewBox="0 0 1060 795" aria-hidden="true">
                  @for (r of routes; track r.slug) {
                    <g class="route" [class.is-active]="active() === r.slug" [attr.data-slug]="r.slug" (click)="ask(r)"
                      (mouseenter)="show(r)" (mouseleave)="clear()">
                      <polyline class="route__hit" [attr.points]="pts(r)" />
                      <polyline class="route__line" [attr.points]="pts(r)" [attr.stroke]="r.color" pathLength="1" />
                      @for (s of r.stops; track s.name) {
                        <circle [attr.cx]="s.x" [attr.cy]="s.y" r="5.5" fill="#fff" [attr.stroke]="r.color" stroke-width="2" />
                      }
                      <circle class="train" r="5" fill="#C8402F">
                        <animateMotion [attr.id]="'train-' + r.slug" dur="2.4s" begin="indefinite" fill="freeze" [attr.path]="path(r)" />
                      </circle>
                    </g>
                  }
                </svg>
                @for (r of routes; track r.slug) {
                  @for (s of r.stops; track s.name) {
                    @if (s.label) { <span class="map-label" [style.left.%]="s.label[0] / 10.6" [style.top.%]="s.label[1] / 7.95">{{ s.name }}</span> }
                  }
                  <span class="map-pill" [class.is-shown]="active() ? active() === r.slug : defaults.includes(r.slug)"
                    [style.left.%]="r.pill.x / 10.6" [style.top.%]="r.pill.y / 7.95">{{ r.pill.text }}</span>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class RailMap {
  private ui = inject(UiService);
  private host = inject(ElementRef<HTMLElement>);
  readonly routes = ROUTES;
  readonly defaults = ['alpine-line', 'imperial-capitals', 'atlantic-coast'];
  readonly active = signal<string | null>(null);

  constructor() {
    // On narrow screens the map scrolls sideways; start it on the Alps, where most routes meet.
    afterNextRender(() => {
      const el = this.host.nativeElement.querySelector('.railmap__scroll') as HTMLElement | null;
      if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth * 0.5 - el.clientWidth / 2;
    });
  }

  pts(r: Route) { return r.stops.map(s => `${s.x},${s.y}`).join(' '); }
  path(r: Route) { return 'M' + r.stops.map(s => `${s.x} ${s.y}`).join(' L'); }

  /** Interaction #3: dim the others, redraw the line, run a train along it. */
  show(r: Route) {
    if (this.active() === r.slug) return;
    this.active.set(r.slug);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const g = this.host.nativeElement.querySelector(`g[data-slug="${r.slug}"]`) as SVGGElement | null;
    g?.querySelector('.route__line')?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
    (this.host.nativeElement.querySelector(`#train-${r.slug}`) as SVGAnimationElement | null)?.beginElement?.();
  }
  clear() { this.active.set(null); }
  ask(r: Route) {
    this.ui.prefill.set({ route: r.slug });
    this.ui.scrollTo('enquiry');
  }
}
