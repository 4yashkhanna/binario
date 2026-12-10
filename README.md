# Binario

A European rail-trip planning homepage built with Angular and PrimeNG from the team's Figma design. The app is in `client/`.

- Responsive homepage: train-window hero with a route search, interactive rail map, Lucerne slider, route cards, how booking works, live postcards (weather and euro rates) and a booking enquiry ticket.
- The search, the booking enquiry and the Contact Us postcard dialog all validate on the client.
- There is no backend yet: submissions are saved in the browser's localStorage (`client/src/app/core/api.ts` has one place to point them at a server).
- PrimeNG 22 needs a PrimeUI licence key. Students qualify for the free Community licence: paste the key into `client/src/app/primeui-license.ts`. Without it, PrimeNG shows a small licence notice in the corner.

## Run it

```bash
cd client
npm install
npm start
```

Pushing to `main` publishes the site to GitHub Pages (see `.github/workflows/pages.yml`).

Live data: Open-Meteo (weather), Frankfurter (ECB euro rates). Map data © OpenStreetMap contributors.
