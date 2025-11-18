import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { CustomValidators } from '../../core/validators/custom-validators';

export interface FieldConfig {
  key: string;
  type: 'input' | 'select' | 'textarea' | 'checkbox' | 'radio';
  defaultValue?: any;
  disabled?: boolean;
  validators?: any[];
  asyncValidators?: any[];
}

@Injectable({
  providedIn: 'root'
})
export class ReactiveFormBuilderService {
  constructor(private fb: FormBuilder) {}

  /**
   * Create a FormGroup from field configurations
   * Pure Reactive Forms approach - type-safe and explicit
   */
  createFormGroup(fields: FieldConfig[]): FormGroup {
    const group: Record<string, AbstractControl> = {};

    fields.forEach(field => {
      const validators = field.validators || [];
      const asyncValidators = field.asyncValidators || [];

      group[field.key] = this.fb.control(
        {
          value: field.defaultValue ?? null,
          disabled: field.disabled ?? false
        },
        validators,
        asyncValidators
      );
    });

    return this.fb.group(group);
  }

  /**
   * Helper to create common validators
   */
  static validators = {
    required: Validators.required,
    email: Validators.email,
    minLength: (min: number) => Validators.minLength(min),
    maxLength: (max: number) => Validators.maxLength(max),
    pattern: (pattern: string | RegExp) => Validators.pattern(pattern),
    min: (min: number) => Validators.min(min),
    max: (max: number) => Validators.max(max),
    strongPassword: CustomValidators.strongPassword,
    matchField: (fieldName: string) => CustomValidators.matchField(fieldName),
    phoneNumber: CustomValidators.phoneNumber,
    url: CustomValidators.url,
    minValue: (min: number) => CustomValidators.minValue(min),
    maxValue: (max: number) => CustomValidators.maxValue(max)
  };
}

