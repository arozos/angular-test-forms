import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-implementation-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="implementation-nav">
      <div class="nav-container">
        <h3 class="nav-title">Form Implementations</h3>
        <div class="nav-links">
          <a 
            routerLink="/comparison" 
            routerLinkActive="active"
            class="nav-link"
          >
            Comparison
          </a>
          <a 
            routerLink="/reactive" 
            routerLinkActive="active"
            class="nav-link"
          >
            Reactive Forms
          </a>
          <a 
            routerLink="/formly" 
            routerLinkActive="active"
            class="nav-link"
          >
            Formly
          </a>
          <a 
            routerLink="/hybrid" 
            routerLinkActive="active"
            class="nav-link"
          >
            Hybrid
          </a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .implementation-nav {
      background: #f8f9fa;
      border-bottom: 2px solid #dee2e6;
      padding: 1rem 0;
      margin-bottom: 2rem;
    }

    .nav-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .nav-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #212529;
    }

    .nav-links {
      display: flex;
      gap: 1rem;
    }

    .nav-link {
      padding: 0.5rem 1rem;
      text-decoration: none;
      color: #495057;
      border-radius: 0.25rem;
      transition: all 0.2s;
      font-weight: 500;
    }

    .nav-link:hover {
      background: #e9ecef;
      color: #212529;
    }

    .nav-link.active {
      background: #0d6efd;
      color: white;
    }

    .nav-link.active:hover {
      background: #0b5ed7;
    }
  `]
})
export class ImplementationNavComponent {}

