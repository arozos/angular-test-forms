import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'reactive',
    loadComponent: () => import('./reactive-forms/demo/reactive-forms-demo.component').then(m => m.ReactiveFormsDemoComponent)
  },
  {
    path: 'formly',
    loadComponent: () => import('./formly-forms/demo/formly-demo.component').then(m => m.FormlyDemoComponent)
  },
  {
    path: 'hybrid',
    loadComponent: () => import('./hybrid-forms/demo/hybrid-demo.component').then(m => m.HybridDemoComponent)
  },
  {
    path: 'comparison',
    loadComponent: () => import('./comparison/comparison-dashboard.component').then(m => m.ComparisonDashboardComponent)
  },
  // Legacy routes for backward compatibility
  { path: 'angular-forms', redirectTo: '/reactive', pathMatch: 'full' },
  { path: 'demo', redirectTo: '/formly', pathMatch: 'full' },
  { path: '', redirectTo: '/comparison', pathMatch: 'full' },
];

