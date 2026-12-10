import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ROUTES } from '../core/data';
import { UiService } from '../core/ui.service';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="footer">
      <div class="container position-relative">
        <div class="row g-4 gx-lg-5">
          <div class="col-12 col-lg-5">
            <p class="logo logo--light"><img src="img/logo.svg" alt="" width="30" height="30" /><span>binario</span></p>
            <p class="footer__tag">Rail trips across Europe, planned by people<br class="d-none d-md-inline" /> who ride the trains.</p>
          </div>
          <nav class="col-6 col-md-4 col-lg-2" aria-labelledby="f-routes">
            <h2 id="f-routes" class="overline">Routes</h2>
            @for (r of routes; track r.slug) { <a href="#enquiry" (click)="ask($event, r.slug)">{{ r.name }}</a> }
          </nav>
          <nav class="col-6 col-md-4 col-lg-2" aria-labelledby="f-plan">
            <h2 id="f-plan" class="overline">Plan</h2>
            <a href="#rail-map" (click)="go($event, 'rail-map')">Rail map</a>
            <a href="#postcards" (click)="go($event, 'postcards')">Postcards</a>
            <a href="#enquiry" (click)="go($event, 'enquiry')">Booking enquiry</a>
            <button type="button" (click)="ui.openContact()">Contact us</button>
          </nav>
          <div class="col-12 col-md-4 col-lg-3">
            <h2 class="overline">Live data</h2>
            <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>
            <a href="https://frankfurter.dev/" target="_blank" rel="noopener">Frankfurter · ECB</a>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>
          </div>
        </div>
        <p class="footer__giant" aria-hidden="true">binario</p>
        <div class="footer__base">
          <span>Images generated for this prototype · Weather: Open-Meteo · Rates: ECB via Frankfurter · Map data © OpenStreetMap contributors</span>
          <span>Varshita · Tanvee · Hitanshi · Yash</span>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  readonly ui = inject(UiService);
  private router = inject(Router);
  readonly routes = ROUTES;
  go(e: Event, id: string) {
    e.preventDefault();
    if (this.router.url.split(/[?#]/)[0] === '/') this.ui.scrollTo(id);
    else this.router.navigate(['/'], { fragment: id });
  }
  ask(e: Event, slug: string) {
    this.ui.prefill.set({ route: slug });
    this.go(e, 'enquiry');
  }
}
