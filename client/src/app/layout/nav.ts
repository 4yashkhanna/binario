import { Component, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { Drawer } from 'primeng/drawer';
import { filter } from 'rxjs';
import { UiService } from '../core/ui.service';

export const LINKS = [
  { label: 'Routes', id: 'routes' },
  { label: 'Rail map', id: 'rail-map' },
  { label: 'Postcards', id: 'postcards' },
  { label: 'Booking enquiry', id: 'enquiry' },
];

@Component({
  selector: 'app-nav',
  imports: [RouterLink, Drawer],
  template: `
    <header class="nav" [class.nav--home]="home()" [class.is-stuck]="stuck()">
      <a routerLink="/" class="logo" aria-label="Binario home">
        <img src="img/logo.svg" alt="" width="30" height="30" /><span>binario</span>
      </a>
      <nav class="nav__glass d-none d-lg-flex" aria-label="Main">
        @for (l of links; track l.id) {
          <a [href]="'#' + l.id" class="link" (click)="go($event, l.id)">{{ l.label }}</a>
        }
        <button type="button" class="link" (click)="ui.openContact()">Contact us</button>
      </nav>
      <div class="nav__end">
        <a href="#enquiry" class="btn-light d-none d-md-inline-flex" (click)="go($event, 'enquiry')">
          Plan my trip <i class="pi pi-arrow-right" aria-hidden="true"></i>
          @if (ui.saved().length) { <span class="trip-badge" [attr.aria-label]="ui.saved().length + ' saved'">{{ ui.saved().length }}</span> }
        </a>
        <button type="button" class="nav__menu d-lg-none" aria-label="Open menu" [attr.aria-expanded]="menu()" (click)="menu.set(true)">
          <i class="pi pi-bars" aria-hidden="true"></i>
        </button>
      </div>
    </header>
    <p-drawer [visible]="menu()" (visibleChange)="menu.set($event)" position="right" styleClass="b-drawer" header="Menu">
      <nav class="drawer-links" aria-label="Menu">
        @for (l of links; track l.id) {
          <a [href]="'#' + l.id" (click)="go($event, l.id)">{{ l.label }}</a>
        }
        <button type="button" (click)="menu.set(false); ui.openContact()">Contact us</button>
      </nav>
      <a href="#enquiry" class="btn-rail w-100 justify-content-center mt-4" (click)="go($event, 'enquiry')">Plan my trip <i class="pi pi-arrow-right" aria-hidden="true"></i></a>
    </p-drawer>
  `,
})
export class Nav {
  readonly ui = inject(UiService);
  private router = inject(Router);
  readonly links = LINKS;
  readonly menu = signal(false);
  readonly home = signal(true);
  /** Past the top of the page the home nav becomes a solid glass bar, so it stays readable over any section. */
  readonly stuck = signal(false);

  @HostListener('window:scroll')
  onScroll() { this.stuck.set(window.scrollY > 24); }

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(e => this.home.set((e as NavigationEnd).urlAfterRedirects.split(/[?#]/)[0] === '/'));
  }

  go(ev: Event, id: string) {
    ev.preventDefault();
    this.menu.set(false);
    if (this.home()) this.ui.scrollTo(id);
    else this.router.navigate(['/'], { fragment: id });
  }
}
