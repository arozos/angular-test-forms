import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { DynamicFormComponent } from '../components/dynamic-form.component';
import { MultiStepFormComponent } from '../components/multi-step-form.component';
import { FormStepConfig } from '../../core/interfaces/form-step.interface';
import { CustomValidators } from '../../core/validators/custom-validators';
import { ImplementationNavComponent } from '../../shared/components/implementation-nav.component';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';

@Component({
  selector: 'app-complex-forms-demo',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormlyModule,
    DynamicFormComponent,
    MultiStepFormComponent,
    ImplementationNavComponent
  ],
  template: `
    <app-implementation-nav></app-implementation-nav>
    <div class="container">
      <h1>Formly Forms Implementation</h1>
      <p class="lead">Configuration-driven forms with ngx-formly</p>

      <!-- Tab Navigation -->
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

      <!-- Tab Content -->
      <div class="tab-content">
        <!-- Input with Icons Demo -->
        <div *ngIf="activeTab === 'icons'" class="demo-section">
          <h2>Input Fields with Icons</h2>
          <p>Various icon positions: left, right, left-inline, right-inline</p>
          
          <app-dynamic-form
            [fields]="iconFieldsConfig"
            [model]="iconModel"
            (formSubmit)="onSubmit($event, 'Icon Form')"
          ></app-dynamic-form>
        </div>

        <!-- Enhanced Select Demo -->
        <div *ngIf="activeTab === 'select'" class="demo-section">
          <h2>Enhanced Select Fields</h2>
          <p>Searchable, grouped, clearable selects with async options</p>
          
          <app-dynamic-form
            [fields]="selectFieldsConfig"
            [model]="selectModel"
            (formSubmit)="onSubmit($event, 'Select Form')"
          ></app-dynamic-form>
        </div>

        <!-- Dynamic/Conditional Fields Demo -->
        <div *ngIf="activeTab === 'dynamic'" class="demo-section">
          <h2>Dynamic & Conditional Fields</h2>
          <p>Fields that show/hide based on other field values</p>
          
          <app-dynamic-form
            [fields]="dynamicFieldsConfig"
            [model]="dynamicModel"
            (formSubmit)="onSubmit($event, 'Dynamic Form')"
          ></app-dynamic-form>
        </div>

        <!-- Multi-Step Form Demo -->
        <div *ngIf="activeTab === 'multistep'" class="demo-section">
          <h2>Multi-Step Form</h2>
          <p>Complex wizard with conditional steps and validation</p>
          
          <app-multi-step-form
            [steps]="multiStepConfig"
            [model]="multiStepModel"
            (formComplete)="onSubmit($event, 'Multi-Step Form')"
          ></app-multi-step-form>
        </div>

        <!-- Custom Validation Demo -->
        <div *ngIf="activeTab === 'validation'" class="demo-section">
          <h2>Custom Validation</h2>
          <p>Custom validators: strong password, phone, URL, field matching</p>
          
          <app-dynamic-form
            [fields]="validationFieldsConfig"
            [model]="validationModel"
            (formSubmit)="onSubmit($event, 'Validation Form')"
          ></app-dynamic-form>
        </div>

        <!-- Complex Combined Demo -->
        <div *ngIf="activeTab === 'combined'" class="demo-section">
          <h2>Combined Complex Form</h2>
          <p>All features combined in one sophisticated form</p>
          
          <app-dynamic-form
            [fields]="combinedFieldsConfig"
            [model]="combinedModel"
            (formSubmit)="onSubmit($event, 'Combined Form')"
          ></app-dynamic-form>
        </div>
      </div>

      <!-- Submission Result -->
      <div *ngIf="lastSubmission" class="submission-result">
        <h3>Last Submission: {{ lastSubmission.formName }}</h3>
        <pre>{{ lastSubmission.data | json }}</pre>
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

    .tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
      border-bottom: 2px solid #dee2e6;
      flex-wrap: wrap;
    }

    .tab-button {
      padding: 0.75rem 1.5rem;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      cursor: pointer;
      font-weight: 500;
      color: #6c757d;
      transition: all 0.2s;
      position: relative;
      bottom: -2px;
    }

    .tab-button:hover {
      color: #0d6efd;
    }

    .tab-button.active {
      color: #0d6efd;
      border-bottom-color: #0d6efd;
    }

    .tab-content {
      min-height: 400px;
    }

    .demo-section {
      background: white;
      padding: 2rem;
      border-radius: 0.5rem;
      border: 1px solid #dee2e6;
    }

    .demo-section h2 {
      margin-top: 0;
      margin-bottom: 0.5rem;
      color: #212529;
    }

    .demo-section > p {
      color: #6c757d;
      margin-bottom: 2rem;
    }

    .submission-result {
      margin-top: 2rem;
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 0.5rem;
      border: 1px solid #dee2e6;
    }

    .submission-result h3 {
      margin-top: 0;
      color: #198754;
    }

    .submission-result pre {
      background: white;
      padding: 1rem;
      border-radius: 0.25rem;
      overflow-x: auto;
      margin: 0;
    }
  `]
})
export class FormlyDemoComponent implements OnInit {
  activeTab = 'icons';
  lastSubmission: any = null;

  tabs = [
    { id: 'icons', label: 'Input with Icons' },
    { id: 'select', label: 'Enhanced Select' },
    { id: 'dynamic', label: 'Dynamic Fields' },
    { id: 'multistep', label: 'Multi-Step Form' },
    { id: 'validation', label: 'Custom Validation' },
    { id: 'combined', label: 'Combined' }
  ];

  // Models
  iconModel: any = {};
  selectModel: any = {};
  dynamicModel: any = {};
  multiStepModel: any = {};
  validationModel: any = {};
  combinedModel: any = {};

  // Field Configurations (using FormlyFieldConfig which allows any string type)
  iconFieldsConfig: FormlyFieldConfig[] = [];
  selectFieldsConfig: FormlyFieldConfig[] = [];
  dynamicFieldsConfig: FormlyFieldConfig[] = [];
  validationFieldsConfig: FormlyFieldConfig[] = [];
  combinedFieldsConfig: FormlyFieldConfig[] = [];
  multiStepConfig: FormStepConfig[] = [];

  ngOnInit(): void {
    this.setupIconFields();
    this.setupSelectFields();
    this.setupDynamicFields();
    this.setupValidationFields();
    this.setupCombinedFields();
    this.setupMultiStepForm();
  }

  private setupIconFields(): void {
    this.iconFieldsConfig = [
      {
        key: 'searchLeft',
        type: 'input-icon',
        props: {
          label: 'Search (Left Icon)',
          labelPosition: 'top',
          placeholder: 'Search...',
          icons: [
            {
              name: '🔍',
              position: 'left',
              clickable: false
            }
          ]
        }
      },
      {
        key: 'emailRightInline',
        type: 'input-icon',
        props: {
          label: 'Email (Right Inline Icon)',
          labelPosition: 'top',
          placeholder: 'Enter your email',
          inputType: 'email',
          required: true,
          icons: [
            {
              name: '✉️',
              position: 'right-inline',
              clickable: false
            }
          ]
        }
      },
      {
        key: 'passwordToggle',
        type: 'input-icon',
        props: {
          label: 'Password (Clickable Icon)',
          labelPosition: 'top',
          placeholder: 'Enter password',
          inputType: 'password',
          required: true,
          icons: [
            {
              name: '👁️',
              position: 'right-inline',
              clickable: true,
              onClick: () => {
                console.log('Toggle password visibility');
                alert('In real app: toggle password visibility');
              }
            }
          ]
        }
      },
      {
        key: 'amountPrefix',
        type: 'input-icon',
        props: {
          label: 'Amount (Left & Right Icons)',
          labelPosition: 'top',
          placeholder: '0.00',
          inputType: 'number',
          prefix: '$',
          suffix: 'USD',
          icons: [
            {
              name: '💰',
              position: 'left',
              clickable: false
            },
            {
              name: '✓',
              position: 'right',
              clickable: false
            }
          ]
        }
      },
      {
        key: 'placeholderLabel',
        type: 'input-icon',
        props: {
          label: 'Username',
          labelPosition: 'placeholder',
          icons: [
            {
              name: '👤',
              position: 'left-inline',
              clickable: false
            }
          ]
        }
      }
    ];
  }

  private setupSelectFields(): void {
    this.selectFieldsConfig = [
      {
        key: 'country',
        type: 'select-enhanced',
        props: {
          label: 'Country',
          required: true,
          searchable: true,
          clearable: true,
          options: [
            { label: 'United States', value: 'us' },
            { label: 'United Kingdom', value: 'uk' },
            { label: 'Canada', value: 'ca' },
            { label: 'Australia', value: 'au' },
            { label: 'Germany', value: 'de' },
            { label: 'France', value: 'fr' },
            { label: 'Spain', value: 'es' },
            { label: 'Italy', value: 'it' },
            { label: 'Japan', value: 'jp' },
            { label: 'China', value: 'cn' }
          ]
        }
      },
      {
        key: 'technologies',
        type: 'select-enhanced',
        props: {
          label: 'Technologies (Multiple)',
          multiple: true,
          searchable: true,
          options: [
            { label: 'Angular', value: 'angular', group: 'Frontend' },
            { label: 'React', value: 'react', group: 'Frontend' },
            { label: 'Vue', value: 'vue', group: 'Frontend' },
            { label: 'Node.js', value: 'node', group: 'Backend' },
            { label: 'Django', value: 'django', group: 'Backend' },
            { label: 'Spring', value: 'spring', group: 'Backend' },
            { label: 'PostgreSQL', value: 'postgres', group: 'Database' },
            { label: 'MongoDB', value: 'mongo', group: 'Database' }
          ],
          groupBy: 'group'
        }
      },
      {
        key: 'asyncSelect',
        type: 'select-enhanced',
        props: {
          label: 'Async Options (Simulated)',
          searchable: true,
          options: of([
            { label: 'Option 1', value: '1' },
            { label: 'Option 2', value: '2' },
            { label: 'Option 3', value: '3' }
          ]).pipe(delay(500))
        }
      }
    ];
  }

  private setupDynamicFields(): void {
    this.dynamicFieldsConfig = [
      {
        key: 'accountType',
        type: 'select-enhanced',
        props: {
          label: 'Account Type',
          required: true,
          options: [
            { label: 'Personal', value: 'personal' },
            { label: 'Business', value: 'business' },
            { label: 'Enterprise', value: 'enterprise' }
          ]
        }
      },
      {
        key: 'personalName',
        type: 'input-icon',
        props: {
          label: 'Full Name',
          labelPosition: 'top',
          required: true,
          conditionalDisplay: [
            {
              field: 'accountType',
              operator: 'eq',
              value: 'personal'
            }
          ]
        }
      },
      {
        key: 'companyName',
        type: 'input-icon',
        props: {
          label: 'Company Name',
          labelPosition: 'top',
          required: true,
          conditionalDisplay: [
            {
              field: 'accountType',
              operator: 'in',
              value: ['business', 'enterprise']
            }
          ]
        }
      },
      {
        key: 'taxId',
        type: 'input-icon',
        props: {
          label: 'Tax ID',
          labelPosition: 'top',
          required: true,
          conditionalDisplay: [
            {
              field: 'accountType',
              operator: 'in',
              value: ['business', 'enterprise']
            }
          ]
        }
      },
      {
        key: 'employeeCount',
        type: 'input-icon',
        props: {
          label: 'Number of Employees',
          labelPosition: 'top',
          inputType: 'number',
          required: true,
          conditionalDisplay: [
            {
              field: 'accountType',
              operator: 'eq',
              value: 'enterprise'
            }
          ]
        }
      }
    ];
  }

  private setupValidationFields(): void {
    this.validationFieldsConfig = [
      {
        key: 'email',
        type: 'input-icon',
        props: {
          label: 'Email Address',
          labelPosition: 'top',
          inputType: 'email',
          required: true,
          icons: [{ name: '✉️', position: 'left-inline' }]
        },
        validators: {
          validation: [Validators.email]
        }
      },
      {
        key: 'phone',
        type: 'input-icon',
        props: {
          label: 'Phone Number',
          labelPosition: 'top',
          inputType: 'tel',
          required: true,
          helpText: 'Format: +1234567890',
          icons: [{ name: '📞', position: 'left-inline' }]
        },
        validators: {
          validation: [CustomValidators.phoneNumber()]
        }
      },
      {
        key: 'website',
        type: 'input-icon',
        props: {
          label: 'Website URL',
          labelPosition: 'top',
          inputType: 'url',
          helpText: 'Must be a valid URL',
          icons: [{ name: '🌐', position: 'left-inline' }]
        },
        validators: {
          validation: [CustomValidators.url()]
        }
      },
      {
        key: 'password',
        type: 'input-icon',
        props: {
          label: 'Password',
          labelPosition: 'top',
          inputType: 'password',
          required: true,
          helpText: 'Must contain uppercase, lowercase, number and special character',
          icons: [{ name: '🔒', position: 'left-inline' }]
        },
        validators: {
          validation: [CustomValidators.strongPassword()]
        }
      },
      {
        key: 'confirmPassword',
        type: 'input-icon',
        props: {
          label: 'Confirm Password',
          labelPosition: 'top',
          inputType: 'password',
          required: true,
          icons: [{ name: '🔒', position: 'left-inline' }]
        },
        validators: {
          validation: [CustomValidators.matchField('password')]
        }
      }
    ];
  }

  private setupCombinedFields(): void {
    this.combinedFieldsConfig = [
      {
        key: 'userType',
        type: 'select-enhanced',
        props: {
          label: 'User Type',
          required: true,
          options: [
            { label: 'Individual', value: 'individual' },
            { label: 'Organization', value: 'organization' }
          ]
        }
      },
      {
        key: 'fullName',
        type: 'input-icon',
        props: {
          label: 'Full Name',
          labelPosition: 'top',
          required: true,
          icons: [{ name: '👤', position: 'left-inline' }],
          conditionalDisplay: [
            { field: 'userType', operator: 'eq', value: 'individual' }
          ]
        }
      },
      {
        key: 'organizationName',
        type: 'input-icon',
        props: {
          label: 'Organization Name',
          labelPosition: 'top',
          required: true,
          icons: [{ name: '🏢', position: 'left-inline' }],
          conditionalDisplay: [
            { field: 'userType', operator: 'eq', value: 'organization' }
          ]
        }
      },
      {
        key: 'email',
        type: 'input-icon',
        props: {
          label: 'Email',
          labelPosition: 'top',
          inputType: 'email',
          required: true,
          icons: [{ name: '✉️', position: 'left-inline' }]
        },
        validators: {
          validation: [Validators.email]
        }
      },
      {
        key: 'country',
        type: 'select-enhanced',
        props: {
          label: 'Country',
          required: true,
          searchable: true,
          clearable: true,
          options: [
            { label: 'United States', value: 'us' },
            { label: 'United Kingdom', value: 'uk' },
            { label: 'Canada', value: 'ca' },
            { label: 'Germany', value: 'de' },
            { label: 'France', value: 'fr' }
          ]
        }
      },
      {
        key: 'skills',
        type: 'select-enhanced',
        props: {
          label: 'Skills',
          multiple: true,
          searchable: true,
          options: [
            { label: 'JavaScript', value: 'js' },
            { label: 'TypeScript', value: 'ts' },
            { label: 'Angular', value: 'angular' },
            { label: 'React', value: 'react' },
            { label: 'Vue', value: 'vue' },
            { label: 'Node.js', value: 'node' },
            { label: 'Python', value: 'python' },
            { label: 'Java', value: 'java' }
          ]
        }
      }
    ];
  }

  private setupMultiStepForm(): void {
    this.multiStepConfig = [
      {
        id: 'account',
        title: 'Account Information',
        description: 'Basic account details',
        fields: [
          {
            key: 'accountType',
            type: 'select-enhanced',
            props: {
              label: 'Account Type',
              required: true,
              options: [
                { label: 'Personal', value: 'personal' },
                { label: 'Business', value: 'business' }
              ]
            }
          },
          {
            key: 'email',
            type: 'input-icon',
            props: {
              label: 'Email',
              labelPosition: 'top',
              inputType: 'email',
              required: true,
              icons: [{ name: '✉️', position: 'left-inline' }]
            },
            validators: {
              validation: [Validators.email]
            }
          },
          {
            key: 'password',
            type: 'input-icon',
            props: {
              label: 'Password',
              labelPosition: 'top',
              inputType: 'password',
              required: true,
              icons: [{ name: '🔒', position: 'left-inline' }]
            },
            validators: {
              validation: [CustomValidators.strongPassword()]
            }
          }
        ]
      },
      {
        id: 'profile',
        title: 'Profile Details',
        description: 'Tell us about yourself',
        fields: [
          {
            key: 'firstName',
            type: 'input-icon',
            props: {
              label: 'First Name',
              labelPosition: 'top',
              required: true,
              icons: [{ name: '👤', position: 'left-inline' }]
            }
          },
          {
            key: 'lastName',
            type: 'input-icon',
            props: {
              label: 'Last Name',
              labelPosition: 'top',
              required: true,
              icons: [{ name: '👤', position: 'left-inline' }]
            }
          },
          {
            key: 'phone',
            type: 'input-icon',
            props: {
              label: 'Phone',
              labelPosition: 'top',
              inputType: 'tel',
              icons: [{ name: '📞', position: 'left-inline' }]
            },
            validators: {
              validation: [CustomValidators.phoneNumber()]
            }
          }
        ]
      },
      {
        id: 'business',
        title: 'Business Information',
        description: 'Additional business details',
        fields: [
          {
            key: 'companyName',
            type: 'input-icon',
            props: {
              label: 'Company Name',
              labelPosition: 'top',
              required: true,
              icons: [{ name: '🏢', position: 'left-inline' }]
            }
          },
          {
            key: 'industry',
            type: 'select-enhanced',
            props: {
              label: 'Industry',
              required: true,
              searchable: true,
              options: [
                { label: 'Technology', value: 'tech' },
                { label: 'Finance', value: 'finance' },
                { label: 'Healthcare', value: 'healthcare' },
                { label: 'Retail', value: 'retail' },
                { label: 'Manufacturing', value: 'manufacturing' }
              ]
            }
          }
        ],
        conditionalDisplay: {
          dependsOn: 'accountType',
          condition: (value: any) => value === 'business'
        }
      },
      {
        id: 'review',
        title: 'Review & Confirm',
        description: 'Please review your information',
        fields: [
          {
            key: 'terms',
            type: 'checkbox',
            props: {
              label: 'I agree to the terms and conditions',
              required: true
            }
          }
        ]
      }
    ];
  }

  onSubmit(data: any, formName: string): void {
    this.lastSubmission = { data, formName };
    console.log(`${formName} submitted:`, data);
  }
}

