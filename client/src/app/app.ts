import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';
import { Nav } from './layout/nav';
import { Footer } from './layout/footer';
import { ContactDialog } from './layout/contact-dialog';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast, Nav, Footer, ContactDialog],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-nav />
    <main id="main" tabindex="-1"><router-outlet /></main>
    <app-footer />
    <app-contact-dialog />
    <p-toast position="top-right" [life]="5000" styleClass="b-toast" />
  `,
})
export class App {}
