import { AbstractControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';

/** One validation system for every form (hand-off section 6.0). */
export const V = {
  name: Validators.pattern(/^[A-Za-zÀ-ž .'-]{2,60}$/),
  email: Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/),
};
export const digits10to15: ValidatorFn = c => {
  if (!c.value) return null;
  const d = String(c.value).replace(/\D/g, '');
  return d.length >= 10 && d.length <= 15 && /^\+?[0-9 ()-]+$/.test(String(c.value)) ? null : { mobile: true };
};

export const MSG = {
  required: (f: string) => `Write your ${f}.`,
  name: 'Use letters only.',
  email: 'Write an email like name@example.com.',
  mobile: 'A mobile number has 10 to 15 digits.',
  message: 'Write a short message.',
};

/** The message to show under a field, or '' when it is fine (or not touched yet). */
export function errorFor(c: AbstractControl | null, label: string, submitted: boolean): string {
  if (!c || c.valid || !(c.touched || submitted)) return '';
  const e = c.errors ?? {};
  if (e['required'] && label === 'dates') return 'Pick your dates.';
  if (e['required']) return label === 'message' ? MSG.message : MSG.required(label);
  if (e['minlength'] && label === 'message') return MSG.message;
  if (e['pattern'] && label.includes('name')) return MSG.name;
  if (e['pattern'] && label === 'email') return MSG.email;
  if (e['mobile']) return MSG.mobile;
  if (e['sameStation']) return 'Pick a different station.';
  if (e['range']) return 'Pick both dates.';
  if (e['maxlength']) return 'Keep it under 500 characters.';
  return 'Check this field.';
}

/** Marks everything touched, then focuses the first invalid control. Returns the number of invalid fields. */
export function revealErrors(form: FormGroup, root: HTMLElement): number {
  form.markAllAsTouched();
  const bad = Object.keys(form.controls).filter(k => form.controls[k].invalid);
  if (bad.length) {
    const el = root.querySelector<HTMLElement>(`[data-field="${bad[0]}"] input, [data-field="${bad[0]}"] textarea, [data-field="${bad[0]}"] [role="combobox"]`);
    el?.focus();
  }
  return bad.length;
}
export const summary = (n: number) => `Please fix the ${n} field${n === 1 ? '' : 's'} marked in red.`;
