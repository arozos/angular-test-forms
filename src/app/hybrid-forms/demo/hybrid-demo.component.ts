import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HybridInputComponent } from '../components/hybrid-input.component';
import { ConditionalFieldDirective } from '../directives/conditional-field.directive';
import { ImplementationNavComponent } from '../../shared/components/implementation-nav.component';
import { CustomValidators } from '../../core/validators/custom-validators';

@Component({
  selector: 'app-hybrid-demo',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HybridInputComponent,
    ConditionalFieldDirective,
    ImplementationNavComponent
  ],
  template: `
    <app-implementation-nav></app-implementation-nav>
    <div class="container">
      <h1>Hybrid Forms Implementation</h1>
      <p class="lead">Mixing directives, reactive forms, and configuration</p>

      <div class="tabs">
        <button 
          *ngFor="let tab of tabs" 
          [class.active]="activeTab === tab.id"
          (click)="activeTab = tab.id"
          class="tab-button"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="tab-content">
        <div *ngIf="activeTab === 'icons'" class="demo-section">
          <h2>Input Fields with Icons (Directive-based)</h2>
          <form [formGroup]="iconForm">
            <app-hybrid-input
              formControlName="email"
              label="Email"
              labelPosition="top"
              inputType="email"
              icon="✉️"
              iconPosition="left-inline"
            ></app-hybrid-input>

            <app-hybrid-input
              formControlName="password"
              label="Password"
              labelPosition="top"
              inputType="password"
              icon="🔒"
              iconPosition="left-inline"
            ></app-hybrid-input>
          </form>
        </div>

        <div *ngIf="activeTab === 'dynamic'" class="demo-section">
          <h2>Conditional Fields (Directive-based)</h2>
          <form [formGroup]="dynamicForm">
            <select formControlName="accountType" class="form-control mb-3">
              <option value="">Select type</option>
              <option value="personal">Personal</option>
              <option value="business">Business</option>
            </select>

            <div *appShowWhen="{ field: 'accountType', operator: 'eq', value: 'personal' }; appShowWhenForm: dynamicForm">
              <app-hybrid-input
                formControlName="personalName"
                label="Full Name"
                labelPosition="top"
              ></app-hybrid-input>
            </div>

            <div *appShowWhen="{ field: 'accountType', operator: 'eq', value: 'business' }; appShowWhenForm: dynamicForm">
              <app-hybrid-input
                formControlName="companyName"
                label="Company Name"
                labelPosition="top"
              ></app-hybrid-input>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
      border-bottom: 2px solid #dee2e6;
    }

    .tab-button {
      padding: 0.75rem 1.5rem;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      cursor: pointer;
      font-weight: 500;
      color: #6c757d;
    }

    .tab-button.active {
      color: #0d6efd;
      border-bottom-color: #0d6efd;
    }

    .demo-section {
      background: white;
      padding: 2rem;
      border-radius: 0.5rem;
      border: 1px solid #dee2e6;
    }

    .mb-3 {
      margin-bottom: 1rem;
    }
  `]
})
export class HybridDemoComponent implements OnInit {
  activeTab = 'icons';

  tabs = [
    { id: 'icons', label: 'Input with Icons' },
    { id: 'dynamic', label: 'Dynamic Fields' }
  ];

  iconForm!: FormGroup;
  dynamicForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.iconForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    this.dynamicForm = this.fb.group({
      accountType: [''],
      personalName: [''],
      companyName: ['']
    });
  }
}

