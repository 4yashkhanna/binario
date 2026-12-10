import { Component } from '@angular/core';

@Component({
  selector: 'app-how',
  template: `
    <section class="how" aria-labelledby="how-title">
      <div class="container">
        <p class="overline">How booking works</p>
        <h2 id="how-title" class="h-section">From a route on the map<br class="d-none d-md-inline" /> to a seat by the window</h2>
        <div class="how__window">
          <img src="img/train-window.webp" alt="Inside a quiet train carriage, looking out at a valley" width="1600" height="1067" loading="lazy" decoding="async" />
        </div>
        <ol class="how__steps" role="list" style="--track: url(img/track.svg)">
          @for (s of steps; track s.n) {
            <li>
              <span class="how__station" aria-hidden="true"></span>
              <p class="overline">Stop {{ s.n }}</p>
              <h3>{{ s.t }}</h3>
              <p class="muted">{{ s.d }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class How {
  readonly steps = [
    { n: 1, t: 'Pick a route', d: 'Start from one of the five routes, or tell us the cities you want to see.' },
    { n: 2, t: 'Change the stops', d: 'Add nights, swap a city, or ask for first class and sleeper cabins.' },
    { n: 3, t: 'Send an enquiry', d: 'A planner checks seats and hotels and replies with a full price within one working day.' },
  ];
}
