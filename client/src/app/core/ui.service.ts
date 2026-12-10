import { Injectable, signal } from '@angular/core';

export interface Prefill { route?: string; dates?: Date[]; pax?: number; }

/** App-wide UI state: the Contact postcard dialog, the enquiry prefill and "My trip" saves. */
@Injectable({ providedIn: 'root' })
export class UiService {
  readonly contactOpen = signal(false);
  readonly prefill = signal<Prefill | null>(null);
  readonly saved = signal<string[]>(JSON.parse(localStorage.getItem('binario:trip') || '[]'));
  private returnFocus: HTMLElement | null = null;

  openContact() {
    this.returnFocus = document.activeElement as HTMLElement | null;
    this.contactOpen.set(true);
  }
  closeContact() {
    this.contactOpen.set(false);
    setTimeout(() => this.returnFocus?.focus(), 0);
  }
  toggleSave(name: string): boolean {
    const now = this.saved().includes(name) ? this.saved().filter(s => s !== name) : [...this.saved(), name];
    this.saved.set(now);
    localStorage.setItem('binario:trip', JSON.stringify(now));
    return now.includes(name);
  }
  scrollTo(id: string) {
    // Blur first: an open overlay (calendar, list) can pull focus back and cancel a smooth scroll.
    (document.activeElement as HTMLElement | null)?.blur?.();
    setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: reduce ? 'auto' : 'smooth' });
    }, 60);
  }
}
