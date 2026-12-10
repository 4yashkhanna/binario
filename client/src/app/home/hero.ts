import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { AutoComplete } from 'primeng/autocomplete';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { MessageService } from 'primeng/api';
import { STATIONS, findRoute } from '../core/data';
import { UiService } from '../core/ui.service';
import { errorFor, revealErrors } from '../core/validation';

const plusDays = (n: number) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const sameStation = (g: AbstractControl): ValidationErrors | null => {
  const f = g.get('from')?.value, t = g.get('to')?.value;
  const n = (v: unknown) => (typeof v === 'string' ? v : (v as { name?: string })?.name ?? '').toLowerCase();
  if (f && t && n(f) === n(t)) { g.get('to')?.setErrors({ ...(g.get('to')?.errors ?? {}), sameStation: true }); }
  return null;
};
const bothDates = (c: AbstractControl) => (Array.isArray(c.value) && c.value[0] && c.value[1] ? null : { range: true });

@Component({
  selector: 'app-hero',
  imports: [ReactiveFormsModule, AutoComplete, DatePicker, InputNumber],
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <picture>
        <source media="(max-width: 767.98px)" srcset="img/hero-window-960.webp" />
        <img class="hero__img" src="img/hero-window.webp" alt="View through a train window of a Swiss lake, green meadows and snowy peaks" width="1920" height="1080" fetchpriority="high" />
      </picture>
      <div class="hero__copy">
        <h1 id="hero-title" class="h-display"><span>Europe by train,</span> <span>planned stop by stop.</span></h1>
        <p class="hero__lede">Five rail routes through 21 cities in 9 countries. From €720 per person.</p>
      </div>
      <div class="container hero__ticket-wrap">
        <form class="search-ticket" [class.is-torn]="torn()" [formGroup]="form" (ngSubmit)="find()" novalidate aria-label="Find routes">
          <div class="search-ticket__fields">
            <div class="sfield" data-field="from" [class.is-error]="err('from', 'departure station')">
              <label for="s-from">From</label>
              <p-autocomplete inputId="s-from" formControlName="from" [suggestions]="results()" (completeMethod)="search($event.query)"
                optionLabel="name" [minQueryLength]="2" [forceSelection]="false" placeholder="Zurich HB" appendTo="body" panelStyleClass="b-ac-panel">
                <ng-template #item let-s><span class="ac-dot" [style.background]="s.color"></span>{{ s.name }}</ng-template>
              </p-autocomplete>
              @if (err('from', 'departure station')) { <small>{{ err('from', 'departure station') }}</small> }
            </div>
            <div class="sfield" data-field="to" [class.is-error]="err('to', 'destination')">
              <label for="s-to">To</label>
              <p-autocomplete inputId="s-to" formControlName="to" [suggestions]="results()" (completeMethod)="search($event.query)"
                optionLabel="name" [minQueryLength]="2" placeholder="St. Moritz" appendTo="body" panelStyleClass="b-ac-panel">
                <ng-template #item let-s><span class="ac-dot" [style.background]="s.color"></span>{{ s.name }}</ng-template>
              </p-autocomplete>
              @if (err('to', 'destination')) { <small>{{ err('to', 'destination') }}</small> }
            </div>
            <div class="sfield" data-field="dates" [class.is-error]="err('dates', 'dates')">
              <label for="s-dates">Dates</label>
              <p-datepicker inputId="s-dates" formControlName="dates" selectionMode="range" [numberOfMonths]="2" [minDate]="min" [maxDate]="max"
                dateFormat="d M" placeholder="Pick dates" [readonlyInput]="true" appendTo="body" panelStyleClass="b-dp-panel" />
              @if (err('dates', 'dates')) { <small>{{ err('dates', 'dates') }}</small> }
            </div>
            <div class="sfield sfield--pax" data-field="pax">
              <label for="s-pax">Travellers</label>
              <p-inputnumber inputId="s-pax" formControlName="pax" [min]="1" [max]="9" [showButtons]="true" buttonLayout="horizontal"
                incrementButtonIcon="pi pi-plus" decrementButtonIcon="pi pi-minus" />
            </div>
          </div>
          <button type="submit" class="btn-rail search-ticket__go" #go>Find routes <i class="pi pi-arrow-right" aria-hidden="true"></i></button>
        </form>
      </div>
    </section>
  `,
})
export class Hero {
  private ui = inject(UiService);
  private toast = inject(MessageService);
  private host = inject(ElementRef<HTMLElement>);
  readonly go = viewChild<ElementRef<HTMLButtonElement>>('go');
  readonly results = signal<typeof STATIONS>([]);
  readonly submitted = signal(false);
  readonly torn = signal(false);
  readonly min = plusDays(7);
  readonly max = plusDays(365);

  readonly form = inject(FormBuilder).group({
    from: [STATIONS[0] as (typeof STATIONS)[number] | string | null, Validators.required],
    to: [STATIONS.find(s => s.name === 'St. Moritz') as (typeof STATIONS)[number] | string | null, Validators.required],
    dates: new FormControl<Date[] | null>(null, [Validators.required, bothDates]),
    pax: [2, [Validators.required, Validators.min(1), Validators.max(9)]],
  }, { validators: sameStation });

  search(q: string) {
    const s = q.trim().toLowerCase();
    this.results.set(STATIONS.filter((v, i, a) => v.name.toLowerCase().includes(s) && a.findIndex(x => x.name === v.name) === i));
  }

  err(k: 'from' | 'to' | 'dates', label: string) {
    const c = this.form.controls[k];
    if (k !== 'dates' && c.value && typeof c.value === 'string' && !STATIONS.some(s => s.name.toLowerCase() === (c.value as string).toLowerCase()) && (c.touched || this.submitted()))
      return 'Pick a station from the list.';
    return errorFor(c, label, this.submitted());
  }

  find() {
    this.submitted.set(true);
    this.form.updateValueAndValidity();
    const bad = ['from', 'to', 'dates'].some(k => this.err(k as 'from', k));
    if (this.form.invalid || bad) { revealErrors(this.form, this.host.nativeElement); return; }
    const name = (v: unknown) => (typeof v === 'string' ? v : (v as { name: string }).name);
    const from = name(this.form.value.from), to = name(this.form.value.to);
    const { both, nearest } = findRoute(from, to);
    const route = both ?? nearest;
    // Interaction #1: the red stub tears off, then we move on.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.torn.set(true);
    setTimeout(() => {
      this.ui.prefill.set({ route: route?.slug, dates: this.form.value.dates ?? undefined, pax: this.form.value.pax ?? 2 });
      this.ui.scrollTo('enquiry');
      this.toast.add(both
        ? { severity: 'success', summary: `${both.name} runs from ${from} to ${to}`, detail: 'Your dates and travellers are filled in below. Add your details to ask for seats.' }
        : { severity: 'info', summary: 'No route covers both stations yet', detail: route ? `The nearest is ${route.name}. We filled it in below; say what you need in the message.` : 'Tell us the cities in the enquiry below.' });
      setTimeout(() => this.torn.set(false), 400);
    }, reduce ? 0 : 300);
  }
}
