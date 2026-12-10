import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ROUTES } from '../core/data';
import { UiService } from '../core/ui.service';

@Component({
  selector: 'app-routes-cards',
  imports: [DecimalPipe],
  template: `
    <section id="routes" class="routes" aria-labelledby="routes-title">
      <img class="cloud cloud--1" src="img/cloud.webp" alt="" aria-hidden="true" width="600" height="400" loading="lazy" />
      <img class="cloud cloud--2" src="img/cloud.webp" alt="" aria-hidden="true" width="560" height="373" loading="lazy" />
      <img class="cloud cloud--3" src="img/cloud.webp" alt="" aria-hidden="true" width="260" height="173" loading="lazy" />
      <div class="container position-relative">
        <div class="routes__head">
          <div>
            <p class="overline">Routes</p>
            <h2 id="routes-title" class="h-section">Routes to book this summer</h2>
          </div>
          <a href="#rail-map" class="link-arrow d-none d-md-inline-flex" (click)="go($event, 'rail-map')">See all five routes <i class="pi pi-arrow-right" aria-hidden="true"></i></a>
        </div>
        <ul class="routes__list" role="list">
          @for (r of cards; track r.slug) {
            <li class="rcard">
              <div class="rcard__photo">
                <img [src]="'img/' + r.img + '.webp'" [alt]="''" width="352" height="330" loading="lazy" decoding="async" />
                <span class="rcard__badge" [class.rcard__badge--left]="r.badgeLeft">{{ r.days }} days</span>
              </div>
              <h3 class="rcard__title">{{ r.name }}</h3>
              <p class="rcard__stops">{{ stopsText(r.stops) }}</p>
              <div class="rcard__foot">
                <p>From <b>€{{ r.from | number: '1.0-0' }}</b> per person</p>
                <button type="button" class="round-rail" [attr.aria-label]="'Ask about ' + r.name" (click)="ask(r.slug)"><i class="pi pi-arrow-right" aria-hidden="true"></i></button>
              </div>
            </li>
          }
        </ul>
        <p class="small muted d-md-none mt-3">Swipe for more routes →</p>
      </div>
    </section>
  `,
})
export class RoutesCards {
  private ui = inject(UiService);
  readonly cards = ROUTES.filter(r => r.img && r.slug !== 'atlantic-coast').slice(0, 3);
  stopsText(s: { name: string }[]) { return s.map(x => x.name).join(' → '); }
  go(e: Event, id: string) { e.preventDefault(); this.ui.scrollTo(id); }
  ask(slug: string) { this.ui.prefill.set({ route: slug }); this.ui.scrollTo('enquiry'); }
}
