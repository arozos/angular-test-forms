import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ImplementationNavComponent } from './shared/components/implementation-nav.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ImplementationNavComponent],
  template: `
    <app-implementation-nav></app-implementation-nav>
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: []
})
export class AppComponent {}
