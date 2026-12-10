import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UiService } from '../core/ui.service';

@Component({
  selector: 'app-sent',
  imports: [RouterLink, DatePipe],
  template: `
    <section class="page-simple">
      <div class="container">
        @if (s) {
          <p class="overline">Enquiry received</p>
          <h1 class="h-section">Your ticket is on the planner's desk</h1>
          <div class="sent-ticket">
            <div><span class="overline muted">Ticket</span><b>{{ s.ref }}</b></div>
            <div><span class="overline muted">Route</span><b>{{ s.route }}</b></div>
            <div><span class="overline muted">Dates</span><b>{{ s.dates?.[0] | date: 'd MMM' }} – {{ s.dates?.[1] | date: 'd MMM y' }}</b></div>
            <div><span class="overline muted">Travellers</span><b>{{ s.pax }}</b></div>
          </div>
          <p class="body-l muted">A planner replies to <b>{{ s.email }}</b> within one working day with seats, hotels and a full price. Nothing has been charged.</p>
        } @else {
          <p class="overline">Booking enquiry</p>
          <h1 class="h-section">No enquiry to show</h1>
          <p class="body-l muted">This page shows your ticket right after you send an enquiry.</p>
        }
        <div class="d-flex flex-wrap gap-3 mt-4">
          <a routerLink="/" class="btn-rail">Back to the routes <i class="pi pi-arrow-right" aria-hidden="true"></i></a>
          <button type="button" class="btn-outline" (click)="ui.openContact()">Contact us</button>
        </div>
      </div>
    </section>
  `,
})
export default class Sent {
  readonly ui = inject(UiService);
  readonly s = inject(Router).currentNavigation()?.extras.state as { ref: string; route: string; email: string; dates?: Date[]; pax: number } | undefined
    ?? (history.state?.ref ? history.state : undefined);
}
