import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { InputWithIconComponent, IconConfig } from '../components/input-with-icon.component';
import { EnhancedSelectComponent, SelectOption } from '../components/enhanced-select.component';
import { ReactiveDynamicFormComponent } from '../components/dynamic-form.component';
import { ReactiveMultiStepFormComponent, StepConfig } from '../components/multi-step-form.component';
import { ReactiveFormBuilderService } from '../services/reactive-form-builder.service';
import { ConditionalFieldConfig } from '../services/conditional-field.service';
import { CustomValidators } from '../../core/validators/custom-validators';
import { ImplementationNavComponent } from '../../shared/components/implementation-nav.component';

@Component({
  selector: 'app-reactive-forms-demo',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputWithIconComponent,
    EnhancedSelectComponent,
    ReactiveDynamicFormComponent,
    ReactiveMultiStepFormComponent,
    ImplementationNavComponent
  ],
  template: `
    <app-implementation-nav></app-implementation-nav>
    <div class="container">
      <h1>Reactive Forms Implementation</h1>
      <p class="lead">Pure Angular Reactive Forms with ControlValueAccessor pattern</p>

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
          
          <app-reactive-dynamic-form
            [form]="iconForm"
            (formSubmit)="onSubmit($event, 'Icon Form')"
          >
            <app-input-with-icon
              formControlName="searchLeft"
              label="Search (Left Icon)"
              labelPosition="top"
              placeholder="Search..."
              [icons]="[{ name: '🔍', position: 'left', clickable: false }]"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="emailRightInline"
              label="Email (Right Inline Icon)"
              labelPosition="top"
              placeholder="Enter your email"
              inputType="email"
              [required]="true"
              [icons]="[{ name: '✉️', position: 'right-inline', clickable: false }]"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="passwordToggle"
              label="Password (Clickable Icon)"
              labelPosition="top"
              placeholder="Enter password"
              inputType="password"
              [required]="true"
              [icons]="passwordToggleIcon"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="amountPrefix"
              label="Amount (Left & Right Icons)"
              labelPosition="top"
              placeholder="0.00"
              inputType="number"
              prefix="$"
              suffix="USD"
              [icons]="amountIcons"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="placeholderLabel"
              label="Username"
              labelPosition="placeholder"
              [icons]="[{ name: '👤', position: 'left-inline', clickable: false }]"
            ></app-input-with-icon>
          </app-reactive-dynamic-form>
        </div>

        <!-- Enhanced Select Demo -->
        <div *ngIf="activeTab === 'select'" class="demo-section">
          <h2>Enhanced Select Fields</h2>
          <p>Searchable, grouped, clearable selects with async options</p>
          
          <app-reactive-dynamic-form
            [form]="selectForm"
            (formSubmit)="onSubmit($event, 'Select Form')"
          >
            <app-enhanced-select
              formControlName="country"
              label="Country"
              [required]="true"
              [searchable]="true"
              [clearable]="true"
              [options]="countryOptions"
            ></app-enhanced-select>

            <app-enhanced-select
              formControlName="technologies"
              label="Technologies (Multiple)"
              [multiple]="true"
              [searchable]="true"
              [options]="technologyOptions"
              groupBy="group"
            ></app-enhanced-select>

            <app-enhanced-select
              formControlName="asyncSelect"
              label="Async Options (Simulated)"
              [searchable]="true"
              [options]="asyncOptions$"
            ></app-enhanced-select>
          </app-reactive-dynamic-form>
        </div>

        <!-- Dynamic/Conditional Fields Demo -->
        <div *ngIf="activeTab === 'dynamic'" class="demo-section">
          <h2>Dynamic & Conditional Fields</h2>
          <p>Fields that show/hide based on other field values</p>
          
          <app-reactive-dynamic-form
            [form]="dynamicForm"
            [conditionalFields]="dynamicConditionalFields"
            (formSubmit)="onSubmit($event, 'Dynamic Form')"
          >
            <app-enhanced-select
              formControlName="accountType"
              label="Account Type"
              [required]="true"
              [options]="accountTypeOptions"
            ></app-enhanced-select>

            <app-input-with-icon
              *ngIf="shouldShowField('personalName')"
              formControlName="personalName"
              label="Full Name"
              labelPosition="top"
              [required]="true"
            ></app-input-with-icon>

            <app-input-with-icon
              *ngIf="shouldShowField('companyName')"
              formControlName="companyName"
              label="Company Name"
              labelPosition="top"
              [required]="true"
            ></app-input-with-icon>

            <app-input-with-icon
              *ngIf="shouldShowField('taxId')"
              formControlName="taxId"
              label="Tax ID"
              labelPosition="top"
              [required]="true"
            ></app-input-with-icon>

            <app-input-with-icon
              *ngIf="shouldShowField('employeeCount')"
              formControlName="employeeCount"
              label="Number of Employees"
              labelPosition="top"
              inputType="number"
              [required]="true"
            ></app-input-with-icon>
          </app-reactive-dynamic-form>
        </div>

        <!-- Multi-Step Form Demo -->
        <div *ngIf="activeTab === 'multistep'" class="demo-section">
          <h2>Multi-Step Form</h2>
          <p>Complex wizard with conditional steps and validation</p>
          
          <app-reactive-multi-step-form
            [steps]="multiStepConfig"
            [model]="multiStepModel"
            (formComplete)="onSubmit($event, 'Multi-Step Form')"
          >
            <ng-container *ngIf="currentStepIndex === 0">
              <app-enhanced-select
                formControlName="accountType"
                label="Account Type"
                [required]="true"
                [options]="accountTypeOptions"
              ></app-enhanced-select>
              <app-input-with-icon
                formControlName="email"
                label="Email"
                labelPosition="top"
                inputType="email"
                [required]="true"
                [icons]="[{ name: '✉️', position: 'left-inline' }]"
              ></app-input-with-icon>
              <app-input-with-icon
                formControlName="password"
                label="Password"
                labelPosition="top"
                inputType="password"
                [required]="true"
                [icons]="[{ name: '🔒', position: 'left-inline' }]"
              ></app-input-with-icon>
            </ng-container>

            <ng-container *ngIf="currentStepIndex === 1">
              <app-input-with-icon
                formControlName="firstName"
                label="First Name"
                labelPosition="top"
                [required]="true"
                [icons]="[{ name: '👤', position: 'left-inline' }]"
              ></app-input-with-icon>
              <app-input-with-icon
                formControlName="lastName"
                label="Last Name"
                labelPosition="top"
                [required]="true"
                [icons]="[{ name: '👤', position: 'left-inline' }]"
              ></app-input-with-icon>
              <app-input-with-icon
                formControlName="phone"
                label="Phone"
                labelPosition="top"
                inputType="tel"
                [icons]="[{ name: '📞', position: 'left-inline' }]"
              ></app-input-with-icon>
            </ng-container>

            <ng-container *ngIf="currentStepIndex === 2 && shouldShowBusinessStep()">
              <app-input-with-icon
                formControlName="companyName"
                label="Company Name"
                labelPosition="top"
                [required]="true"
                [icons]="[{ name: '🏢', position: 'left-inline' }]"
              ></app-input-with-icon>
              <app-enhanced-select
                formControlName="industry"
                label="Industry"
                [required]="true"
                [searchable]="true"
                [options]="industryOptions"
              ></app-enhanced-select>
            </ng-container>

            <ng-container *ngIf="currentStepIndex === 3">
              <div class="form-check">
                <input class="form-check-input" type="checkbox" formControlName="terms" id="terms">
                <label class="form-check-label" for="terms">
                  I agree to the terms and conditions
                </label>
              </div>
            </ng-container>
          </app-reactive-multi-step-form>
        </div>

        <!-- Custom Validation Demo -->
        <div *ngIf="activeTab === 'validation'" class="demo-section">
          <h2>Custom Validation</h2>
          <p>Custom validators: strong password, phone, URL, field matching</p>
          
          <app-reactive-dynamic-form
            [form]="validationForm"
            (formSubmit)="onSubmit($event, 'Validation Form')"
          >
            <app-input-with-icon
              formControlName="email"
              label="Email Address"
              labelPosition="top"
              inputType="email"
              [required]="true"
              [icons]="[{ name: '✉️', position: 'left-inline' }]"
              [errorMessage]="getErrorMessage('email')"
              [isInvalid]="isFieldInvalid('email')"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="phone"
              label="Phone Number"
              labelPosition="top"
              inputType="tel"
              [required]="true"
              helpText="Format: +1234567890"
              [icons]="[{ name: '📞', position: 'left-inline' }]"
              [errorMessage]="getErrorMessage('phone')"
              [isInvalid]="isFieldInvalid('phone')"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="website"
              label="Website URL"
              labelPosition="top"
              inputType="url"
              helpText="Must be a valid URL"
              [icons]="[{ name: '🌐', position: 'left-inline' }]"
              [errorMessage]="getErrorMessage('website')"
              [isInvalid]="isFieldInvalid('website')"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="password"
              label="Password"
              labelPosition="top"
              inputType="password"
              [required]="true"
              helpText="Must contain uppercase, lowercase, number and special character"
              [icons]="[{ name: '🔒', position: 'left-inline' }]"
              [errorMessage]="getErrorMessage('password')"
              [isInvalid]="isFieldInvalid('password')"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="confirmPassword"
              label="Confirm Password"
              labelPosition="top"
              inputType="password"
              [required]="true"
              [icons]="[{ name: '🔒', position: 'left-inline' }]"
              [errorMessage]="getErrorMessage('confirmPassword')"
              [isInvalid]="isFieldInvalid('confirmPassword')"
            ></app-input-with-icon>
          </app-reactive-dynamic-form>
        </div>

        <!-- Complex Combined Demo -->
        <div *ngIf="activeTab === 'combined'" class="demo-section">
          <h2>Combined Complex Form</h2>
          <p>All features combined in one sophisticated form</p>
          
          <app-reactive-dynamic-form
            [form]="combinedForm"
            [conditionalFields]="combinedConditionalFields"
            (formSubmit)="onSubmit($event, 'Combined Form')"
          >
            <app-enhanced-select
              formControlName="userType"
              label="User Type"
              [required]="true"
              [options]="userTypeOptions"
            ></app-enhanced-select>

            <app-input-with-icon
              *ngIf="shouldShowField('fullName')"
              formControlName="fullName"
              label="Full Name"
              labelPosition="top"
              [required]="true"
              [icons]="[{ name: '👤', position: 'left-inline' }]"
            ></app-input-with-icon>

            <app-input-with-icon
              *ngIf="shouldShowField('organizationName')"
              formControlName="organizationName"
              label="Organization Name"
              labelPosition="top"
              [required]="true"
              [icons]="[{ name: '🏢', position: 'left-inline' }]"
            ></app-input-with-icon>

            <app-input-with-icon
              formControlName="email"
              label="Email"
              labelPosition="top"
              inputType="email"
              [required]="true"
              [icons]="[{ name: '✉️', position: 'left-inline' }]"
            ></app-input-with-icon>

            <app-enhanced-select
              formControlName="country"
              label="Country"
              [required]="true"
              [searchable]="true"
              [clearable]="true"
              [options]="countryOptions"
            ></app-enhanced-select>

            <app-enhanced-select
              formControlName="skills"
              label="Skills"
              [multiple]="true"
              [searchable]="true"
              [options]="skillsOptions"
            ></app-enhanced-select>
          </app-reactive-dynamic-form>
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

    .form-check {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .form-check-input {
      width: 1.25rem;
      height: 1.25rem;
    }

    .form-check-label {
      margin: 0;
    }
  `]
})
export class ReactiveFormsDemoComponent implements OnInit {
  activeTab = 'icons';
  lastSubmission: any = null;
  currentStepIndex = 0;

  tabs = [
    { id: 'icons', label: 'Input with Icons' },
    { id: 'select', label: 'Enhanced Select' },
    { id: 'dynamic', label: 'Dynamic Fields' },
    { id: 'multistep', label: 'Multi-Step Form' },
    { id: 'validation', label: 'Custom Validation' },
    { id: 'combined', label: 'Combined' }
  ];

  // Forms
  iconForm!: FormGroup;
  selectForm!: FormGroup;
  dynamicForm!: FormGroup;
  validationForm!: FormGroup;
  combinedForm!: FormGroup;
  multiStepModel: any = {};
  multiStepConfig: StepConfig[] = [];

  // Options
  countryOptions: SelectOption[] = [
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
  ];

  technologyOptions: SelectOption[] = [
    { label: 'Angular', value: 'angular', group: 'Frontend' },
    { label: 'React', value: 'react', group: 'Frontend' },
    { label: 'Vue', value: 'vue', group: 'Frontend' },
    { label: 'Node.js', value: 'node', group: 'Backend' },
    { label: 'Django', value: 'django', group: 'Backend' },
    { label: 'Spring', value: 'spring', group: 'Backend' },
    { label: 'PostgreSQL', value: 'postgres', group: 'Database' },
    { label: 'MongoDB', value: 'mongo', group: 'Database' }
  ];

  asyncOptions$ = of([
    { label: 'Option 1', value: '1' },
    { label: 'Option 2', value: '2' },
    { label: 'Option 3', value: '3' }
  ]).pipe(delay(500));

  accountTypeOptions: SelectOption[] = [
    { label: 'Personal', value: 'personal' },
    { label: 'Business', value: 'business' },
    { label: 'Enterprise', value: 'enterprise' }
  ];

  industryOptions: SelectOption[] = [
    { label: 'Technology', value: 'tech' },
    { label: 'Finance', value: 'finance' },
    { label: 'Healthcare', value: 'healthcare' },
    { label: 'Retail', value: 'retail' },
    { label: 'Manufacturing', value: 'manufacturing' }
  ];

  userTypeOptions: SelectOption[] = [
    { label: 'Individual', value: 'individual' },
    { label: 'Organization', value: 'organization' }
  ];

  skillsOptions: SelectOption[] = [
    { label: 'JavaScript', value: 'js' },
    { label: 'TypeScript', value: 'ts' },
    { label: 'Angular', value: 'angular' },
    { label: 'React', value: 'react' },
    { label: 'Vue', value: 'vue' },
    { label: 'Node.js', value: 'node' },
    { label: 'Python', value: 'python' },
    { label: 'Java', value: 'java' }
  ];

  passwordToggleIcon: IconConfig[] = [{
    name: '👁️',
    position: 'right-inline',
    clickable: true,
    onClick: () => {
      console.log('Toggle password visibility');
      alert('In real app: toggle password visibility');
    }
  }];

  amountIcons: IconConfig[] = [
    { name: '💰', position: 'left', clickable: false },
    { name: '✓', position: 'right', clickable: false }
  ];

  dynamicConditionalFields: ConditionalFieldConfig[] = [];
  combinedConditionalFields: ConditionalFieldConfig[] = [];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.setupIconForm();
    this.setupSelectForm();
    this.setupDynamicForm();
    this.setupValidationForm();
    this.setupCombinedForm();
    this.setupMultiStepForm();
  }

  private setupIconForm(): void {
    this.iconForm = this.fb.group({
      searchLeft: [''],
      emailRightInline: ['', [Validators.required, Validators.email]],
      passwordToggle: ['', Validators.required],
      amountPrefix: [''],
      placeholderLabel: ['']
    });
  }

  private setupSelectForm(): void {
    this.selectForm = this.fb.group({
      country: ['', Validators.required],
      technologies: [[]],
      asyncSelect: ['']
    });
  }

  private setupDynamicForm(): void {
    this.dynamicForm = this.fb.group({
      accountType: ['', Validators.required],
      personalName: [''],
      companyName: [''],
      taxId: [''],
      employeeCount: [null]
    });

    this.dynamicConditionalFields = [
      {
        fieldKey: 'personalName',
        rules: [{ field: 'accountType', operator: 'eq', value: 'personal', action: 'show' }]
      },
      {
        fieldKey: 'companyName',
        rules: [{ field: 'accountType', operator: 'in', value: ['business', 'enterprise'], action: 'show' }]
      },
      {
        fieldKey: 'taxId',
        rules: [{ field: 'accountType', operator: 'in', value: ['business', 'enterprise'], action: 'show' }]
      },
      {
        fieldKey: 'employeeCount',
        rules: [{ field: 'accountType', operator: 'eq', value: 'enterprise', action: 'show' }]
      }
    ];
  }

  private setupValidationForm(): void {
    this.validationForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, CustomValidators.phoneNumber()]],
      website: ['', CustomValidators.url()],
      password: ['', [Validators.required, CustomValidators.strongPassword()]],
      confirmPassword: ['', [Validators.required, CustomValidators.matchField('password')]]
    });
  }

  private setupCombinedForm(): void {
    this.combinedForm = this.fb.group({
      userType: ['', Validators.required],
      fullName: [''],
      organizationName: [''],
      email: ['', [Validators.required, Validators.email]],
      country: ['', Validators.required],
      skills: [[]]
    });

    this.combinedConditionalFields = [
      {
        fieldKey: 'fullName',
        rules: [{ field: 'userType', operator: 'eq', value: 'individual', action: 'show' }]
      },
      {
        fieldKey: 'organizationName',
        rules: [{ field: 'userType', operator: 'eq', value: 'organization', action: 'show' }]
      }
    ];
  }

  private setupMultiStepForm(): void {
    const step1Form = this.fb.group({
      accountType: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, CustomValidators.strongPassword()]]
    });

    const step2Form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: ['', CustomValidators.phoneNumber()]
    });

    const step3Form = this.fb.group({
      companyName: ['', Validators.required],
      industry: ['', Validators.required]
    });

    const step4Form = this.fb.group({
      terms: [false, Validators.requiredTrue]
    });

    this.multiStepConfig = [
      {
        id: 'account',
        title: 'Account Information',
        description: 'Basic account details',
        formGroup: step1Form
      },
      {
        id: 'profile',
        title: 'Profile Details',
        description: 'Tell us about yourself',
        formGroup: step2Form
      },
      {
        id: 'business',
        title: 'Business Information',
        description: 'Additional business details',
        formGroup: step3Form,
        conditionalDisplay: {
          dependsOn: 'accountType',
          condition: (value) => value === 'business'
        }
      },
      {
        id: 'review',
        title: 'Review & Confirm',
        description: 'Please review your information',
        formGroup: step4Form
      }
    ];
  }

  shouldShowField(fieldKey: string): boolean {
    if (this.activeTab === 'dynamic') {
      const accountType = this.dynamicForm.get('accountType')?.value;
      if (fieldKey === 'personalName') return accountType === 'personal';
      if (fieldKey === 'companyName') return ['business', 'enterprise'].includes(accountType);
      if (fieldKey === 'taxId') return ['business', 'enterprise'].includes(accountType);
      if (fieldKey === 'employeeCount') return accountType === 'enterprise';
    }
    if (this.activeTab === 'combined') {
      const userType = this.combinedForm.get('userType')?.value;
      if (fieldKey === 'fullName') return userType === 'individual';
      if (fieldKey === 'organizationName') return userType === 'organization';
    }
    return false;
  }

  shouldShowBusinessStep(): boolean {
    return this.multiStepModel.accountType === 'business';
  }

  isFieldInvalid(fieldName: string): boolean {
    let form: FormGroup;
    if (this.activeTab === 'validation') {
      form = this.validationForm;
    } else {
      return false;
    }
    const field = form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    if (!this.isFieldInvalid(fieldName)) return '';
    
    const field = this.validationForm.get(fieldName);
    if (!field || !field.errors) return '';

    const errors = field.errors;
    if (errors['required']) return 'This field is required';
    if (errors['email']) return 'Invalid email format';
    if (errors['phoneNumber']) return 'Invalid phone number';
    if (errors['url']) return 'Invalid URL';
    if (errors['strongPassword']) return 'Password must contain uppercase, lowercase, number and special character';
    if (errors['matchField']) return 'Passwords do not match';
    return 'Invalid field';
  }

  onSubmit(data: any, formName: string): void {
    this.lastSubmission = { data, formName };
    console.log(`${formName} submitted:`, data);
  }
}

