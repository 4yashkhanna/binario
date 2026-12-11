import { Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Message } from 'primeng/message';
import { MessageService } from 'primeng/api';
import { UiService } from '../core/ui.service';
import { V, digits10to15, errorFor, revealErrors, summary } from '../core/validation';
import { submit } from '../core/api';

@Component({
  selector: 'app-contact-dialog',
  imports: [Dialog, ReactiveFormsModule, InputText, Textarea, Message],
  template: `
    <p-dialog [visible]="ui.contactOpen()" (visibleChange)="!$event && close()" [modal]="true" [dismissableMask]="true"
      [showHeader]="false" [draggable]="false" [breakpoints]="{ '767px': '100vw' }" [style]="{ width: '1000px' }"
      styleClass="postcard-dialog" [class.is-posted]="posted()" ariaLabelledBy="contact-title" (onShow)="focusFirst()">
      <div class="pcd">
        <div class="pcd__photo" aria-hidden="true">
          <img src="img/pc-nice.webp" alt="" width="440" height="692" />
        </div>
        <form class="pcd__form" [formGroup]="form" (ngSubmit)="send()" novalidate>
          <div class="stamp stamp--sm pcd__stamp" aria-hidden="true"><div class="stamp__in"><b>B1</b><span>Binario</span><em>Platform 1</em></div></div>
          @if (posted()) { <div class="postmark postmark--land" aria-hidden="true"><span>Posted</span><b>Today</b></div> }
          <h2 id="contact-title" class="h-heading">Contact us</h2>
          <p class="pcd__intro">Questions about a route, a group trip or step-free access. A planner replies within a day. Fields marked * are needed.</p>
          <div class="form-summary" aria-live="assertive">@if (summaryText()) { <p-message severity="error">{{ summaryText() }}</p-message> }</div>

          <div class="tfield" data-field="name" [class.is-error]="err('name')">
            <label for="c-name">Full name *</label>
            <input pInputText id="c-name" formControlName="name" autocomplete="name" [attr.aria-invalid]="!!err('name')" [attr.aria-describedby]="err('name') ? 'c-name-e' : null" />
            @if (err('name')) { <small id="c-name-e">{{ err('name') }}</small> }
          </div>
          <div class="tfield" data-field="email" [class.is-error]="err('email')">
            <label for="c-email">Email *</label>
            <input pInputText id="c-email" type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="!!err('email')" [attr.aria-describedby]="err('email') ? 'c-email-e' : null" />
            @if (err('email')) { <small id="c-email-e">{{ err('email') }}</small> }
          </div>
          <div class="tfield" data-field="mobile" [class.is-error]="err('mobile')">
            <label for="c-mobile">Mobile *</label>
            <input pInputText id="c-mobile" type="tel" inputmode="tel" formControlName="mobile" autocomplete="tel" placeholder="+91 98765 43210" [attr.aria-invalid]="!!err('mobile')" [attr.aria-describedby]="err('mobile') ? 'c-mobile-e' : null" />
            @if (err('mobile')) { <small id="c-mobile-e">{{ err('mobile') }}</small> }
          </div>
          <div class="tfield" data-field="message" [class.is-error]="err('message')">
            <label for="c-message">Message *</label>
            <textarea pTextarea id="c-message" rows="3" formControlName="message" maxlength="500" [attr.aria-invalid]="!!err('message')" aria-describedby="c-message-c c-message-e"></textarea>
            <div class="d-flex justify-content-between gap-3">
              <small id="c-message-e">{{ err('message') }}</small>
              <span id="c-message-c" class="counter">{{ form.value.message?.length || 0 }}/500</span>
            </div>
          </div>
          <div class="pcd__actions">
            <button type="submit" class="btn-rail" [disabled]="sending()" [attr.aria-busy]="sending()">
              {{ sending() ? 'Sending…' : 'Send message' }} @if (!sending()) { <i class="pi pi-arrow-right" aria-hidden="true"></i> } @else { <i class="pi pi-spin pi-spinner" aria-hidden="true"></i> }
            </button>
            <button type="button" class="btn-text" (click)="close()">Close <i class="pi pi-times" aria-hidden="true"></i></button>
          </div>
        </form>
      </div>
    </p-dialog>
  `,
})
export class ContactDialog {
  readonly ui = inject(UiService);
  private toast = inject(MessageService);
  private host = inject(ElementRef<HTMLElement>);
  readonly sending = signal(false);
  readonly submitted = signal(false);
  readonly posted = signal(false);
  readonly summaryText = signal('');

  readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, V.name]],
    email: ['', [Validators.required, V.email]],
    mobile: ['', [Validators.required, digits10to15]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
  });

  constructor() {
    this.form.valueChanges.subscribe(() => { if (this.form.valid) this.summaryText.set(''); });
  }

  err(k: keyof typeof this.form.controls) {
    const label = { name: 'full name', email: 'email', mobile: 'mobile number', message: 'message' }[k];
    return errorFor(this.form.controls[k], label, this.submitted());
  }

  focusFirst() { setTimeout(() => document.getElementById('c-name')?.focus(), 50); }

  close() {
    if (this.sending()) return;
    this.ui.closeContact();
  }

  async send() {
    this.submitted.set(true);
    if (this.form.invalid) {
      const n = revealErrors(this.form, document.querySelector('.postcard-dialog') ?? this.host.nativeElement);
      this.summaryText.set(summary(n));
      return;
    }
    this.summaryText.set('');
    this.sending.set(true);
    const res = await submit('/api/contact', this.form.getRawValue());
    this.sending.set(false);
    if (!res.ok) {
      this.toast.add({ severity: 'error', summary: 'Not sent yet', detail: 'We could not reach the server. Your text is kept; try again.' });
      return;
    }
    const email = this.form.getRawValue().email;
    // Interaction #10: postmark lands, then the card slides "into the postbox".
    this.posted.set(true);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    await new Promise(r => setTimeout(r, reduce ? 0 : 600));
    this.ui.closeContact();
    this.toast.add({ severity: 'success', summary: 'Postcard sent', detail: `A planner replies to ${email} within a day.` });
    setTimeout(() => {
      this.posted.set(false);
      this.submitted.set(false);
      this.form.reset();
    }, 400);
  }
}
