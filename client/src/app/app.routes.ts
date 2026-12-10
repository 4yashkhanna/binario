import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home/home'), title: 'Binario · Europe by train' },
  { path: 'enquiry/sent', loadComponent: () => import('./pages/sent'), title: 'Enquiry received · Binario' },
  { path: '**', loadComponent: () => import('./pages/not-found'), title: 'Not found · Binario' },
];
