import {
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
} from "@angular/forms";
import { FormFieldConfig } from "../interfaces/form-field-config.interface";
import { AbstractValidationService } from "../services/abstract-validation.service";

export class DynamicFormBuilder {
  constructor(
    private fb: FormBuilder,
    private validationService?: AbstractValidationService
  ) {}

  buildFormGroup(fields: FormFieldConfig[]): FormGroup {
    const group: Record<string, FormControl> = {};

    fields.forEach((field) => {
      const validators = this.buildValidators(field);
      const asyncValidators = this.buildAsyncValidators(field);

      group[field.key] = new FormControl(
        {
          value: field.defaultValue ?? null,
          disabled: field.disabled ?? false,
        },
        validators,
        asyncValidators
      );
    });

    return this.fb.group(group);
  }

  private buildValidators(field: FormFieldConfig): any[] {
    const validators: any[] = [];

    if (field.required) {
      validators.push(Validators.required);
    }

    if (field.type === "input") {
      const inputField = field as any;

      if (inputField.inputType === "email") {
        validators.push(Validators.email);
      }

      if (inputField.minLength) {
        validators.push(Validators.minLength(inputField.minLength));
      }

      if (inputField.maxLength) {
        validators.push(Validators.maxLength(inputField.maxLength));
      }

      if (inputField.pattern) {
        validators.push(Validators.pattern(inputField.pattern));
      }
    }

    if (field.validation?.validator) {
      if (Array.isArray(field.validation.validator)) {
        validators.push(...field.validation.validator);
      } else {
        validators.push(field.validation.validator);
      }
    }

    return validators;
  }

  private buildAsyncValidators(field: FormFieldConfig): any[] {
    const asyncValidators: any[] = [];

    if (field.validation?.asyncValidator) {
      if (Array.isArray(field.validation.asyncValidator)) {
        asyncValidators.push(...field.validation.asyncValidator);
      } else {
        asyncValidators.push(field.validation.asyncValidator);
      }
    }

    if (field.validation?.apiValidation && this.validationService) {
      const { endpoint, debounceTime, method, params } =
        field.validation.apiValidation;
      asyncValidators.push(
        this.validationService.createAsyncValidator(
          endpoint,
          debounceTime,
          params,
          method
        )
      );
    }

    return asyncValidators;
  }
}
