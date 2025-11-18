# Angular Complex Forms System

A production-ready, highly reusable Angular forms architecture with complex input components, dynamic fields, multi-step forms, and extensible validation.

## 🚀 Quick Start

```bash
npm install
npm start
```

Navigate to `http://localhost:4200/demo` to see all features in action.

## 📋 Features

### ✨ Complex Input Components
- **Icons**: 4 positions (left, right, left-inline, right-inline)
- **Labels**: top, placeholder, floating
- **Validation**: Sync, async, API-based
- **Customization**: Prefix, suffix, help text, custom styling

### 🎯 Enhanced Select Fields
- Searchable with debouncing
- Multiple selection
- Grouped options
- Async options loading
- Clearable selections
- Custom bindings

### 🔄 Dynamic/Conditional Fields
Show/hide or enable/disable fields based on other field values with operators:
- `eq`, `neq`, `gt`, `lt`, `gte`, `lte`
- `in`, `notIn`, `includes`

### 🪜 Multi-Step Forms
- Visual step indicators
- Conditional steps
- Per-step validation
- Progress tracking
- Forward/backward navigation

### ✅ Custom Validators
Pre-built validators:
- Strong password
- Phone number
- URL validation
- Field matching
- Min/max values
- Date ranges
- File validation

### 🌐 API Validation
Abstract service pattern for async API validation with:
- Debouncing
- Custom error handling
- Easy mocking for tests

## 📁 Architecture

```
src/app/
├── core/                  # Framework-agnostic infrastructure
│   ├── base/             # Base classes for extension
│   ├── config/           # Configuration
│   ├── interfaces/       # TypeScript interfaces
│   ├── models/           # Domain models
│   ├── services/         # Abstract services
│   ├── validators/       # Custom validators
│   └── utils/            # Utilities
├── shared/               # Reusable components
│   ├── components/       # Form components
│   └── field-types/      # Custom Formly field types
├── demo/                 # Demo showcase
└── examples/             # Extension examples
```

## 🎨 Usage Examples

### Simple Form with Icons

```typescript
const fields: FormlyFieldConfig[] = [
  {
    key: 'email',
    type: 'input-icon',
    props: {
      label: 'Email',
      labelPosition: 'top',
      inputType: 'email',
      required: true,
      icons: [
        {
          name: '✉️',
          position: 'left-inline',
          clickable: false
        }
      ]
    }
  }
];
```

### Dynamic Fields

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

### Multi-Step Form

```typescript
const steps: FormStepConfig[] = [
  {
    id: 'account',
    title: 'Account Information',
    description: 'Basic account details',
    fields: [...],
    onNext: async (data) => {
      await validateWithAPI(data);
    }
  }
];
```

### Custom Validation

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

## 🔧 Extension

### Extending Field Types

```typescript
export class CustomInputType extends InputWithIconType {
  // Add custom functionality
  override getPlaceholder(): string {
    return super.getPlaceholder() || 'Custom default';
  }
}
```

### Extending Form Components

```typescript
export class AutoSaveFormComponent extends BaseFormComponent {
  ngOnInit(): void {
    this.setupForm();
    this.setupAutoSave();
  }
}
```

### Extending Validation Services

```typescript
export class CustomValidationService extends AbstractValidationService {
  override validateField(...): Observable<ValidationResponse> {
    // Custom API logic
  }
}
```

See `EXTENSION_GUIDE.md` for detailed examples.

## 📚 Documentation

- **[FORMS_ARCHITECTURE.md](./FORMS_ARCHITECTURE.md)** - Complete architecture guide
- **[EXTENSION_GUIDE.md](./EXTENSION_GUIDE.md)** - How to extend for one-off cases
- **[src/app/examples/](./src/app/examples/)** - Code examples

## 🏗️ Design Principles

1. **Configuration over Code**: Define forms declaratively
2. **Separation of Concerns**: Core, Shared, Features
3. **Type Safety**: Strong TypeScript typing throughout
4. **Extensibility**: Base classes and abstract services
5. **Reusability**: High component reuse across forms
6. **Testability**: Easy to unit test and mock

## 🎯 Best Practices

### When to Extend vs Modify
- ✅ **Extend**: One-off features, specific use cases
- ❌ **Modify Base**: Common patterns, bug fixes

### Form Organization
```typescript
// Good: Focused, single responsibility
export class ContactFormComponent extends BaseFormComponent {
  // Just contact form logic
}

// Bad: Too many responsibilities
export class MegaFormComponent extends BaseFormComponent {
  // Contact + Payment + Shipping + ...
}
```

### Validation Strategy
1. **Sync validators**: Client-side rules (required, email)
2. **Async validators**: API calls (username availability)
3. **Custom validators**: Business logic (password strength)
4. **Field-level messages**: Override default error messages

## 🧪 Testing

```bash
npm test
```

## 🚢 Production Build

```bash
npm run build
```

Build artifacts stored in `dist/`.

## 📊 Comparison: Angular Forms vs Formly

This architecture leverages **Formly** for:
- Configuration-driven forms
- Custom field types
- Built-in validation system
- Extensibility

While maintaining flexibility to use pure Angular Reactive Forms when needed.

## 🔮 Future Enhancements

- [ ] Form state management (NgRx)
- [ ] Enhanced accessibility (ARIA)
- [ ] Internationalization (i18n)
- [ ] Visual form builder UI
- [ ] API schema generation
- [ ] Advanced field types (date picker, rich text, file upload)

## 📝 License

MIT

## 🤝 Contributing

This is a demonstration project showing best practices for building complex, reusable Angular forms.

---

Built with ❤️ using Angular 16, Formly, and TypeScript
