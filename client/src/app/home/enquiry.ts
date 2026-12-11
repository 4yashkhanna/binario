import { Component, ElementRef, effect, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { Select } from 'primeng/select';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Message } from 'primeng/message';
import { MessageService } from 'primeng/api';
import { ROUTES } from '../core/data';
import { UiService } from '../core/ui.service';
import { V, digits10to15, errorFor, revealErrors, summary } from '../core/validation';
import { submit } from '../core/api';

const plusDays = (n: number) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const bothDates = (c: AbstractControl) => (Array.isArray(c.value) && c.value[0] && c.value[1] ? null : { range: true });

@Component({
  selector: 'app-enquiry',
  imports: [ReactiveFormsModule, Select, DatePicker, InputNumber, InputText, Textarea, Message],
  template: `
    <section id="enquiry" class="enquiry" aria-labelledby="enquiry-title">
      <div class="container">
        <p class="overline">Booking enquiry</p>
        <h2 id="enquiry-title" class="h-section">Tell us where the train should go</h2>
        <div class="enquiry__track" aria-hidden="true"></div>
        <form class="ticket" [class.is-stamped]="stamped()" [formGroup]="form" (ngSubmit)="send()" novalidate>
          <div class="ticket__body">
            <div class="ticket__head">
              <span class="overline">Binario · Enquiry ticket</span>
              <span class="small muted">No payment at this step · Fields marked * are needed</span>
            </div>
            <div class="form-summary form-summary--grid" aria-live="assertive">@if (summaryText()) { <p-message severity="error">{{ summaryText() }}</p-message> }</div>
            <div class="row g-4 gx-lg-5">
              <div class="col-12 col-md-6 col-xl-4 tfield" data-field="route" [class.is-error]="err('route')">
                <label for="e-route">Route *</label>
                <p-select inputId="e-route" formControlName="route" [options]="routes" optionLabel="name" optionValue="slug" placeholder="Pick a route"
                  appendTo="body" [attr.aria-invalid]="!!err('route')" styleClass="w-100">
                  <ng-template #item let-r><span class="ac-dot" [style.background]="r.color"></span>{{ r.name }} <span class="muted small ms-2">{{ r.days }} days</span></ng-template>
                </p-select>
                @if (err('route')) { <small>{{ err('route') }}</small> }
              </div>
              <div class="col-12 col-md-6 col-xl-4 tfield" data-field="dates" [class.is-error]="err('dates')">
                <label for="e-dates">Dates *</label>
                <p-datepicker inputId="e-dates" formControlName="dates" selectionMode="range" [numberOfMonths]="1" [minDate]="min" [maxDate]="max"
                  dateFormat="d M" placeholder="Pick dates" [readonlyInput]="true" appendTo="body" styleClass="w-100" />
                @if (err('dates')) { <small>{{ err('dates') }}</small> }
              </div>
              <div class="col-12 col-md-6 col-xl-4 tfield" data-field="pax" [class.is-error]="err('pax')">
                <label for="e-pax">Travellers *</label>
                <p-inputnumber inputId="e-pax" formControlName="pax" [min]="1" [max]="12" [showButtons]="true" buttonLayout="horizontal"
                  incrementButtonIcon="pi pi-plus" decrementButtonIcon="pi pi-minus" suffix=" adults" styleClass="w-100" />
                @if (err('pax')) { <small>{{ err('pax') }}</small> }
              </div>
              <div class="col-12 col-md-6 col-xl-4 tfield" data-field="name" [class.is-error]="err('name')">
                <label for="e-name">Full name *</label>
                <input pInputText id="e-name" formControlName="name" autocomplete="name" placeholder="Your name" [attr.aria-invalid]="!!err('name')" [attr.aria-describedby]="err('name') ? 'e-name-e' : null" />
                @if (err('name')) { <small id="e-name-e">{{ err('name') }}</small> }
              </div>
              <div class="col-12 col-md-6 col-xl-4 tfield" data-field="email" [class.is-error]="err('email')">
                <label for="e-email">Email *</label>
                <input pInputText id="e-email" type="email" formControlName="email" autocomplete="email" placeholder="you@example.com" [attr.aria-invalid]="!!err('email')" [attr.aria-describedby]="err('email') ? 'e-email-e' : null" />
                @if (err('email')) { <small id="e-email-e">{{ err('email') }}</small> }
              </div>
              <div class="col-12 col-md-6 col-xl-4 tfield" data-field="mobile" [class.is-error]="err('mobile')">
                <label for="e-mobile">Mobile *</label>
                <input pInputText id="e-mobile" type="tel" inputmode="tel" formControlName="mobile" autocomplete="tel" placeholder="+91 98765 43210" [attr.aria-invalid]="!!err('mobile')" [attr.aria-describedby]="err('mobile') ? 'e-mobile-e' : null" />
                @if (err('mobile')) { <small id="e-mobile-e">{{ err('mobile') }}</small> }
              </div>
              <div class="col-12 tfield" data-field="message">
                <label for="e-message">Message (optional)</label>
                <textarea pTextarea id="e-message" rows="2" formControlName="message" maxlength="500" placeholder="Anything we should know, like step-free access or a birthday on the way" aria-describedby="e-message-c"></textarea>
                <span id="e-message-c" class="counter text-end">{{ form.value.message?.length || 0 }}/500</span>
              </div>
            </div>
          </div>
          <div class="ticket__stub">
            <span class="overline text-white">Platform</span>
            <b class="ticket__platform" aria-hidden="true">1</b>
            <p>A planner replies within one working day with seats, hotels and a full price.</p>
            <button type="submit" class="btn-white" [disabled]="sending()" [attr.aria-busy]="sending()">
              {{ sending() ? 'Sending…' : 'Send enquiry' }}
              @if (sending()) { <i class="pi pi-spin pi-spinner" aria-hidden="true"></i> } @else { <i class="pi pi-arrow-right" aria-hidden="true"></i> }
            </button>
            @if (stamped()) { <span class="ticket__stamp" aria-hidden="true">Received</span> }
          </div>
        </form>
      </div>
    </section>
  `,
})
export class Enquiry {
  private ui = inject(UiService);
  private toast = inject(MessageService);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);
  readonly routes = ROUTES;
  readonly min = plusDays(7);
  readonly max = plusDays(365);
  readonly submitted = signal(false);
  readonly sending = signal(false);
  readonly stamped = signal(false);
  readonly summaryText = signal('');

  readonly form = inject(FormBuilder).group({
    route: [null as string | null, Validators.required],
    dates: new FormControl<Date[] | null>(null, [Validators.required, bothDates]),
    pax: [2 as number | null, [Validators.required, Validators.min(1), Validators.max(12)]],
    name: ['', [Validators.required, V.name]],
    email: ['', [Validators.required, V.email]],
    mobile: ['', [Validators.required, digits10to15]],
    message: ['', Validators.maxLength(500)],
  });

  constructor() {
    effect(() => {
      const p = this.ui.prefill();
      if (!p) return;
      this.form.patchValue({ route: p.route ?? this.form.value.route, dates: p.dates ?? this.form.value.dates, pax: p.pax ?? this.form.value.pax });
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        this.host.nativeElement.querySelector('.ticket')?.animate([{ boxShadow: '0 0 0 0 rgb(200 64 47 / .5)' }, { boxShadow: '0 0 0 14px rgb(200 64 47 / 0)' }], { duration: 900, delay: 500 });
    });
    this.form.valueChanges.subscribe(() => { if (this.form.valid) this.summaryText.set(''); });
  }

  err(k: 'route' | 'dates' | 'pax' | 'name' | 'email' | 'mobile') {
    const label = { route: 'route', dates: 'dates', pax: 'number of travellers', name: 'full name', email: 'email', mobile: 'mobile number' }[k];
    const c = this.form.controls[k];
    if (k === 'route' && c.invalid && (c.touched || this.submitted())) return 'Pick a route.';
    if (k === 'pax' && c.invalid && (c.touched || this.submitted())) return 'Travellers must be between 1 and 12.';
    return errorFor(c, label, this.submitted());
  }

  async send() {
    this.submitted.set(true);
    if (this.form.invalid) {
      const n = revealErrors(this.form, this.host.nativeElement);
      this.summaryText.set(summary(n));
      return;
    }
    this.summaryText.set('');
    this.sending.set(true);
    const v = this.form.getRawValue();
    const route = ROUTES.find(r => r.slug === v.route)!;
    const res = await submit('/api/enquiries', { ...v, routeName: route.name, dates: v.dates?.map(d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`) });
    this.sending.set(false);
    if (!res.ok) {
      this.toast.add({ severity: 'error', summary: 'Not sent yet', detail: 'We could not reach the server. Your answers are kept; try again.' });
      return;
    }
    this.stamped.set(true);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      this.toast.add({ severity: 'success', summary: 'Enquiry received', detail: `Ticket ${res.ref}. A planner replies to ${v.email} within one working day.` });
      this.router.navigate(['/enquiry/sent'], { state: { ref: res.ref, route: route.name, email: v.email, dates: v.dates, pax: v.pax } });
    }, reduce ? 0 : 700);
  }
}
