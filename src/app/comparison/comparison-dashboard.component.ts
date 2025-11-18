import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ImplementationNavComponent } from '../shared/components/implementation-nav.component';

@Component({
  selector: 'app-comparison-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ImplementationNavComponent],
  template: `
    <app-implementation-nav></app-implementation-nav>
    <div class="container">
      <h1>Forms Implementation Comparison</h1>
      <p class="lead">Compare different Angular forms approaches side-by-side</p>

      <div class="comparison-grid">
        <div class="comparison-card">
          <h2>Reactive Forms</h2>
          <p>Pure Angular Reactive Forms with ControlValueAccessor</p>
          <ul>
            <li>✅ Full control and flexibility</li>
            <li>✅ Best TypeScript support</li>
            <li>✅ No external dependencies</li>
            <li>⚠️ More verbose</li>
            <li>⚠️ ~200 lines for complex input</li>
          </ul>
          <a routerLink="/reactive" class="btn btn-primary">View Demo</a>
        </div>

        <div class="comparison-card">
          <h2>Formly</h2>
          <p>Configuration-driven forms with ngx-formly</p>
          <ul>
            <li>✅ Most concise</li>
            <li>✅ Configuration-driven</li>
            <li>✅ Custom field types</li>
            <li>⚠️ Extra dependency (~50KB)</li>
            <li>⚠️ ~50 lines for complex input</li>
          </ul>
          <a routerLink="/formly" class="btn btn-primary">View Demo</a>
        </div>

        <div class="comparison-card">
          <h2>Hybrid</h2>
          <p>Mixing directives, reactive forms, and configuration</p>
          <ul>
            <li>✅ Flexible approach</li>
            <li>✅ Directive-heavy</li>
            <li>✅ Good for migration</li>
            <li>⚠️ Can be confusing</li>
            <li>⚠️ ~150 lines for complex input</li>
          </ul>
          <a routerLink="/hybrid" class="btn btn-primary">View Demo</a>
        </div>
      </div>

      <div class="metrics-section">
        <h2>Key Metrics</h2>
        <table class="metrics-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Reactive Forms</th>
              <th>Formly</th>
              <th>Hybrid</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Bundle Size Impact</td>
              <td>0 KB</td>
              <td>~50 KB</td>
              <td>~5 KB</td>
            </tr>
            <tr>
              <td>Type Safety</td>
              <td>⭐⭐⭐⭐⭐</td>
              <td>⭐⭐⭐⭐</td>
              <td>⭐⭐⭐⭐</td>
            </tr>
            <tr>
              <td>Learning Curve</td>
              <td>Medium</td>
              <td>Low</td>
              <td>High</td>
            </tr>
            <tr>
              <td>Flexibility</td>
              <td>⭐⭐⭐⭐⭐</td>
              <td>⭐⭐⭐⭐</td>
              <td>⭐⭐⭐⭐⭐</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    h1 {
      color: #212529;
      margin-bottom: 0.5rem;
    }

    .lead {
      font-size: 1.25rem;
      color: #6c757d;
      margin-bottom: 2rem;
    }

    .comparison-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .comparison-card {
      background: white;
      padding: 2rem;
      border-radius: 0.5rem;
      border: 1px solid #dee2e6;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .comparison-card h2 {
      margin-top: 0;
      color: #0d6efd;
    }

    .comparison-card ul {
      list-style: none;
      padding: 0;
      margin: 1rem 0;
    }

    .comparison-card li {
      padding: 0.5rem 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .btn {
      display: inline-block;
      padding: 0.5rem 1.5rem;
      background: #0d6efd;
      color: white;
      text-decoration: none;
      border-radius: 0.25rem;
      margin-top: 1rem;
    }

    .btn:hover {
      background: #0b5ed7;
    }

    .metrics-section {
      background: white;
      padding: 2rem;
      border-radius: 0.5rem;
      border: 1px solid #dee2e6;
    }

    .metrics-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 1rem;
    }

    .metrics-table th,
    .metrics-table td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid #dee2e6;
    }

    .metrics-table th {
      background: #f8f9fa;
      font-weight: 600;
    }
  `]
})
export class ComparisonDashboardComponent {}

