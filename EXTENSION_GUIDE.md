# Extension Guide: One-Off Customizations

This guide explains how to extend the base components and services for one-off customizations without modifying the core framework.

## Table of Contents
1. [Extending Field Types](#extending-field-types)
2. [Extending Form Components](#extending-form-components)
3. [Extending Validation Services](#extending-validation-services)
4. [When to Extend vs Modify](#when-to-extend-vs-modify)

---

## Extending Field Types

### Use Case
You need a specialized input field that's only used in one place but builds on existing functionality.

### Example: Character Count Input

See: `src/app/examples/custom-input-extension.example.ts`

```typescript
export class InputWithCharacterCountType extends InputWithIconType {
  get characterCount(): number {
    return this.formControl.value?.length || 0;
  }

  get isNearLimit(): boolean {
    const maxLength = this.props['maxLength'] as number;
    return this.remainingChars <= maxLength * 0.2;
  }

  override getPlaceholder(): string {
    return super.getPlaceholder() || 'Type something...';
  }
}
```

### Steps:
1. **Create new class** extending base field type
2. **Add custom properties/methods** for new functionality
3. **Override methods** if needed (call `super` to reuse parent logic)
4. **Customize template** to show new features
5. **Register** in formly config (optional, or use directly)

### Benefits:
✅ Reuses all base functionality  
✅ Maintains type safety  
✅ Easy to test in isolation  
✅ Can coexist with base component  

---

## Extending Form Components

### Use Case
You have a form with specific requirements like auto-save, special tracking, or custom business logic.

### Example: Auto-Save Registration Form

See: `src/app/examples/custom-form-extension.example.ts`

```typescript
export class AutoSaveRegistrationFormComponent extends BaseFormComponent {
  isSaving = false;
  lastSaved: Date | null = null;

  ngOnInit(): void {
    this.setupForm();
    this.loadDraftIfExists();
    this.setupAutoSave();
  }

  private setupAutoSave(): void {
    this.form.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.scheduleAutoSave();
      });
  }
}
```

### Inherited Features:
- `form: FormGroup` - The form instance
- `destroy$` - Cleanup observable
- `isFieldInvalid(field)` - Check field validity
- `getFieldError(field)` - Get error message
- `markFormGroupTouched()` - Touch all fields
- `resetForm()` - Reset form
- `getFormValue()` / `patchFormValue()` - Value operations

### Steps:
1. **Extend BaseFormComponent**
2. **Add custom properties** (e.g., `isSaving`, `lastSaved`)
3. **Implement ngOnInit** to setup form
4. **Add custom methods** for your specific logic
5. **Use lifecycle hooks** with `destroy$` for cleanup

### Benefits:
✅ Automatic cleanup (unsubscribe on destroy)  
✅ Reuse validation/error handling  
✅ Consistent form patterns  
✅ Easy to add analytics/tracking  

---

## Extending Validation Services

### Use Case
Your backend has specific API contracts or you need special validation logic.

### Example: Custom API Validation

See: `src/app/examples/custom-validator-service.example.ts`

```typescript
export class CustomValidationService extends AbstractValidationService {
  override validateField(
    endpoint: string,
    value: any,
    params?: Record<string, any>,
    method: 'GET' | 'POST' = 'POST'
  ): Observable<ValidationResponse> {
    return this.http.post(endpoint, { value, ...params }).pipe(
      map(response => this.transformResponse(response)),
      catchError(error => this.handleError(error))
    );
  }

  validateUsername(username: string): Observable<ValidationResponse> {
    // Specific validation method
  }
}
```

### Steps:
1. **Extend AbstractValidationService**
2. **Override validateField** for your API format
3. **Add specific methods** (e.g., `validateUsername()`)
4. **Transform responses** to standard format
5. **Handle errors** gracefully

### Benefits:
✅ Type-safe validation interface  
✅ Built-in async validator creation  
✅ Debouncing included  
✅ Consistent error handling  
✅ Easy to mock for testing  

---

## When to Extend vs Modify

### ✅ Extend When:
- Feature is used in only one place
- Logic is very specific to a use case
- You want to experiment without affecting others
- Business rule is unique to one form/field
- You need to override behavior temporarily

### ❌ Modify Base When:
- Feature would benefit multiple forms
- It's a bug fix or improvement
- It's a common pattern emerging
- Multiple teams request the same feature
- It improves the framework for everyone

---

## Real-World Examples

### 1. E-Commerce Order Form
**Extends**: BaseFormComponent  
**Why**: Needs cart management, coupon validation, shipping calculator

```typescript
export class OrderFormComponent extends BaseFormComponent {
  cartTotal$ = new BehaviorSubject(0);
  
  calculateTotal(): void {
    // Custom logic
  }
  
  applyCoupon(code: string): void {
    // Custom logic
  }
}
```

### 2. Social Media Bio Field
**Extends**: InputWithIconType  
**Why**: Needs hashtag suggestions, @mention autocomplete

```typescript
export class BioInputWithMentionsType extends InputWithIconType {
  suggestions$: Observable<string[]>;
  
  onInputChange(): void {
    // Parse @mentions and #hashtags
  }
}
```

### 3. Gaming Platform Registration
**Extends**: AbstractValidationService  
**Why**: Profanity filter, username availability in multiple games

```typescript
export class GamingValidationService extends AbstractValidationService {
  checkProfanity(text: string): Observable<ValidationResponse> {
    // Game-specific logic
  }
  
  checkUsernameAcrossGames(username: string): Observable<ValidationResponse> {
    // Multi-game check
  }
}
```

---

## Testing Extended Components

### Unit Testing

```typescript
describe('InputWithCharacterCountType', () => {
  let component: InputWithCharacterCountType;
  let fixture: ComponentFixture<InputWithCharacterCountType>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [InputWithCharacterCountType]
    });
    
    fixture = TestBed.createComponent(InputWithCharacterCountType);
    component = fixture.componentInstance;
  });

  it('should calculate character count', () => {
    component.formControl.setValue('Hello');
    expect(component.characterCount).toBe(5);
  });

  it('should warn when near limit', () => {
    component.props['maxLength'] = 10;
    component.formControl.setValue('12345678'); // 8 chars
    expect(component.isNearLimit).toBe(true);
  });
});
```

### Integration Testing

```typescript
describe('AutoSaveRegistrationFormComponent', () => {
  it('should auto-save after 2 seconds', fakeAsync(() => {
    component.form.patchValue({ email: 'test@example.com' });
    
    tick(2000);
    
    const saved = localStorage.getItem('registration_draft');
    expect(saved).toBeTruthy();
  }));
});
```

---

## Best Practices

### 1. Call Super Methods
```typescript
override getPlaceholder(): string {
  const base = super.getPlaceholder();
  return base || this.customPlaceholder;
}
```

### 2. Use Destroy$ for Cleanup
```typescript
ngOnInit(): void {
  this.form.valueChanges
    .pipe(takeUntil(this.destroy$)) // ✅ Auto cleanup
    .subscribe(...);
}
```

### 3. Document Why You're Extending
```typescript
/**
 * Custom input for product SKU entry.
 * Extends base input to add:
 * - Real-time inventory check
 * - Barcode scanner integration
 * - SKU format validation
 * 
 * Used only in: Inventory Management Module
 */
export class SkuInputType extends InputWithIconType {
  // ...
}
```

### 4. Keep Extensions Focused
```typescript
// ✅ Good: Single responsibility
export class AutoSaveFormComponent extends BaseFormComponent {
  // Only auto-save logic
}

// ❌ Bad: Too many responsibilities
export class MegaFormComponent extends BaseFormComponent {
  // Auto-save + Analytics + Chat + Notifications + ...
}
```

### 5. Consider Composition Over Inheritance
Sometimes a service + base component is better than deep inheritance:

```typescript
// Instead of extending deeply, inject services
export class MyFormComponent extends BaseFormComponent {
  constructor(
    private autoSave: AutoSaveService,
    private analytics: AnalyticsService
  ) {
    super();
  }
}
```

---

## Summary

| Approach | When to Use | Example |
|----------|-------------|---------|
| **Extend Field Type** | Custom input behavior | Character count, special validation display |
| **Extend Form Component** | Form-specific logic | Auto-save, analytics, custom flows |
| **Extend Validation Service** | API-specific validation | Custom backend integration, special rules |
| **Composition** | Multiple concerns | Combine services instead of deep inheritance |

The key is **extend for specialization, modify for generalization**.

