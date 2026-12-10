import { Component } from '@angular/core';
import { Hero } from './hero';
import { RailMap } from './rail-map';
import { Discover } from './discover';
import { RoutesCards } from './routes-cards';
import { How } from './how';
import { Postcards } from './postcards';
import { Enquiry } from './enquiry';

@Component({
  selector: 'app-home',
  imports: [Hero, RailMap, Discover, RoutesCards, How, Postcards, Enquiry],
  template: `
    <app-hero />
    <app-rail-map />
    @defer (on viewport) { <app-discover /> } @placeholder { <div class="discover discover--ph"></div> }
    <app-routes-cards />
    <app-how />
    @defer (on viewport) { <app-postcards /> } @placeholder { <div id="postcards" class="postcards postcards--ph"></div> }
    <app-enquiry />
  `,
})
export default class Home {}
