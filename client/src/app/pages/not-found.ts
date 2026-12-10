import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="page-simple">
      <div class="container">
        <p class="overline">Error 404</p>
        <h1 class="h-section">This platform doesn't exist</h1>
        <p class="body-l muted">The page may have moved, or the link has a typo. The trains are all on the homepage.</p>
        <a routerLink="/" class="btn-rail mt-3">Back to the homepage <i class="pi pi-arrow-right" aria-hidden="true"></i></a>
      </div>
    </section>
  `,
})
export default class NotFound {}
