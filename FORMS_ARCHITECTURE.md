# Complex Forms Architecture

High-reusability Angular forms system with complex input components, dynamic fields, multi-step forms, and extensible validation.

## Architecture Overview

```
src/app/
├── core/                          # Core infrastructure
│   ├── base/                      # Base classes for extension
│   │   ├── base-form.component.ts
│   │   └── base-field.component.ts
│   ├── config/                    # Configuration
│   │   └── formly.config.ts
│   ├── interfaces/                # Type definitions
│   │   ├── form-field-config.interface.ts
│   │   └── form-step.interface.ts
│   ├── models/                    # Domain models
│   │   └── form-config.model.ts
│   ├── services/                  # Abstract services
│   │   ├── abstract-validation.service.ts
│   │   └── http-validation.service.ts
│   ├── validators/                # Custom validators
│   │   └── custom-validators.ts
│   └── utils/                     # Utilities
│       └── form-builder.util.ts
├── shared/                        # Shared components
│   ├── components/
│   │   ├── dynamic-form.component.ts
│   │   └── multi-step-form.component.ts
│   └── field-types/               # Custom Formly field types
│       ├── input-with-icon.type.ts
│       ├── enhanced-select.type.ts
│       └── repeater.type.ts
└── demo/                          # Demo implementation
    └── complex-forms-demo.component.ts
```

## Features

### 1. Complex Input Fields with Icons

**Icon Positions:**
- `left`: External box on the left
- `right`: External box on the right  
- `left-inline`: Inside input on the left
- `right-inline`: Inside input on the right

**Label Positions:**
- `top`: Label above input
- `placeholder`: Label as placeholder
- `floating`: Floating label (can be extended)

**Example:**
```typescript
{
  key: 'email',
  type: 'input-icon',
  props: {
    label: 'Email Address',
    labelPosition: 'top',
    inputType: 'email',
    required: true,
    icons: [
      {
        name: '✉️',
        position: 'left-inline',
        clickable: true,
        onClick: () => console.log('Icon clicked')
      }
    ],
    prefix: '$',
    suffix: 'USD',
    helpText: 'Enter your email'
  }
}
```

### 2. Enhanced Select Fields

**Features:**
- Searchable
- Multiple selection
- Grouped options
- Clearable
- Async options loading
- Custom display/value bindings

**Example:**
```typescript
{
  key: 'technologies',
  type: 'select-enhanced',
  props: {
    label: 'Technologies',
    multiple: true,
    searchable: true,
    clearable: true,
    groupBy: 'category',
    options: [
      { label: 'Angular', value: 'ng', category: 'Frontend' },
      { label: 'Node.js', value: 'node', category: 'Backend' }
    ]
  }
}
```

### 3. Dynamic/Conditional Fields

Fields that show/hide or enable/disable based on other field values.

**Operators:**
- `eq` / `neq`: Equals / Not equals
- `gt` / `lt` / `gte` / `lte`: Comparisons
- `in` / `notIn`: Array includes/excludes
- `includes`: Value includes item

**Example:**
```typescript
{
  key: 'companyName',
  type: 'input-icon',
  props: {
    label: 'Company Name',
    required: true,
    conditionalDisplay: [
      {
        field: 'accountType',
        operator: 'eq',
        value: 'business'
      }
    ]
  }
}
```

### 4. Multi-Step Forms

Wizard-style forms with:
- Step indicators
- Conditional steps
- Per-step validation
- Progress tracking
- Forward/backward navigation

**Example:**
```typescript
const steps: FormStepConfig[] = [
  {
    id: 'account',
    title: 'Account Info',
    description: 'Basic details',
    fields: [...],
    validation: {
      validatorFn: () => true,
      errorMessage: 'Custom error'
    },
    onNext: async (data) => {
      await apiCall(data);
    }
  }
];
```

### 5. Custom Validators

Pre-built validators:
- `strongPassword()`: Min 8 chars, upper/lower/number/special
- `matchField(field)`: Match another field
- `phoneNumber()`: Phone validation
- `url()`: URL validation
- `minValue(min)` / `maxValue(max)`: Numeric ranges
- `dateRange(min, max)`: Date ranges
- `fileSize(maxMB)`: File size limits
- `fileType(types)`: File type restrictions

**Example:**
```typescript
{
  key: 'password',
  type: 'input-icon',
  props: { label: 'Password', inputType: 'password' },
  validators: {
    validation: [CustomValidators.strongPassword()]
  }
}
```

### 6. API Validation

Async validation with debouncing:

**Abstract Service Pattern:**
```typescript
export abstract class AbstractValidationService {
  abstract validateField(
    endpoint: string,
    value: any,
    params?: Record<string, any>,
    method?: 'GET' | 'POST'
  ): Observable<ValidationResponse>;
}
```

**Usage:**
```typescript
{
  key: 'username',
  type: 'input-icon',
  props: { label: 'Username' },
  validation: {
    apiValidation: {
      endpoint: '/api/validate/username',
      debounceTime: 500,
      method: 'POST'
    }
  }
}
```

## Configuration Approaches

### 1. JSON Configuration

```typescript
const formConfig = FormConfig.fromJSON({
  fields: [
    { key: 'name', type: 'input', label: 'Name', required: true },
    { key: 'email', type: 'input', inputType: 'email' }
  ],
  submitEndpoint: '/api/submit',
  submitMethod: 'POST'
});
```

### 2. Class-Based Configuration

```typescript
export class RegistrationFormConfig extends FormConfig {
  constructor() {
    super({
      fields: [
        // Define fields
      ],
      onSubmit: (data) => {
        // Custom submit logic
      }
    });
  }
}
```

### 3. Formly Configuration

```typescript
const fields: FormlyFieldConfig[] = [
  {
    key: 'email',
    type: 'input-icon',
    props: { /* config */ }
  }
];
```

## Extending Components

### One-Off Customizations

Extend base components for specific needs:

```typescript
import { Component } from '@angular/core';
import { InputWithIconType } from './shared/field-types/input-with-icon.type';

@Component({
  selector: 'formly-custom-input',
  template: `
    <!-- Custom template extending input-with-icon -->
  `
})
export class CustomInputType extends InputWithIconType {
  // Add custom functionality
  override setupField(): void {
    super.setupField();
    // Custom setup
  }
}
```

### Extending Base Form

```typescript
import { Component } from '@angular/core';
import { BaseFormComponent } from './core/base/base-form.component';

@Component({
  selector: 'app-my-form'
})
export class MyFormComponent extends BaseFormComponent {
  // Inherit: form, isFieldInvalid(), getFieldError(), etc.
  
  customMethod(): void {
    // Add custom logic
  }
}
```

## Best Practices

### 1. Separation of Concerns
- **Core**: Framework-agnostic logic
- **Shared**: Reusable UI components
- **Features**: Business-specific implementations

### 2. Type Safety
All configurations are strongly typed with TypeScript interfaces.

### 3. Extensibility
- Abstract classes for services
- Base components for fields/forms
- Plugin architecture via Formly

### 4. Configuration over Code
Define forms declaratively via JSON/classes rather than imperative templates.

### 5. Validation Strategy
- Sync validators for client-side rules
- Async validators for API calls
- Custom validators for business logic
- Message customization at field level

## Usage Examples

### Simple Form
```typescript
<app-dynamic-form
  [fields]="fields"
  [model]="model"
  (formSubmit)="onSubmit($event)"
></app-dynamic-form>
```

### Multi-Step Form
```typescript
<app-multi-step-form
  [steps]="steps"
  [model]="model"
  [showStepIndicator]="true"
  [validateOnStepChange]="true"
  (formComplete)="onComplete($event)"
></app-multi-step-form>
```

## Running the Demo

```bash
npm install
npm start
```

Navigate to `http://localhost:4200/demo` to see all features in action.

## Comparison: Angular Forms vs Formly

This architecture leverages **Formly** for:
- Configuration-driven forms
- Custom field types
- Built-in validation system
- Extensibility

While maintaining flexibility to:
- Use pure Angular Reactive Forms when needed
- Create standalone components outside Formly
- Mix both approaches

## Future Enhancements

- Form state management (NgRx integration)
- Accessibility improvements (ARIA labels)
- Internationalization (i18n)
- Form builder UI
- Schema generation from API
- Advanced field types (date picker, file upload, rich text)

