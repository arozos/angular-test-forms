import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidators {
  static strongPassword(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const hasUpperCase = /[A-Z]/.test(control.value);
      const hasLowerCase = /[a-z]/.test(control.value);
      const hasNumeric = /[0-9]/.test(control.value);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(control.value);
      const isLongEnough = control.value.length >= 8;

      const passwordValid = hasUpperCase && hasLowerCase && hasNumeric && hasSpecialChar && isLongEnough;

      return passwordValid ? null : {
        strongPassword: {
          hasUpperCase,
          hasLowerCase,
          hasNumeric,
          hasSpecialChar,
          isLongEnough
        }
      };
    };
  }

  static matchField(fieldName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.parent) {
        return null;
      }

      const matchingControl = control.parent.get(fieldName);
      if (!matchingControl) {
        return null;
      }

      return control.value === matchingControl.value ? null : { matchField: { field: fieldName } };
    };
  }

  static phoneNumber(countryCode?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const phoneRegex = /^[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/;
      return phoneRegex.test(control.value) ? null : { phoneNumber: true };
    };
  }

  static url(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      try {
        new URL(control.value);
        return null;
      } catch {
        return { url: true };
      }
    };
  }

  static minValue(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value === null || control.value === undefined || control.value === '') {
        return null;
      }

      const value = Number(control.value);
      return isNaN(value) || value < min ? { minValue: { min, actual: value } } : null;
    };
  }

  static maxValue(max: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (control.value === null || control.value === undefined || control.value === '') {
        return null;
      }

      const value = Number(control.value);
      return isNaN(value) || value > max ? { maxValue: { max, actual: value } } : null;
    };
  }

  static dateRange(minDate?: Date, maxDate?: Date): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const date = new Date(control.value);
      
      if (minDate && date < minDate) {
        return { dateRange: { minDate, actual: date } };
      }

      if (maxDate && date > maxDate) {
        return { dateRange: { maxDate, actual: date } };
      }

      return null;
    };
  }

  static fileSize(maxSizeInMB: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value || !(control.value instanceof File)) {
        return null;
      }

      const file = control.value as File;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

      return file.size > maxSizeInBytes
        ? { fileSize: { maxSize: maxSizeInMB, actualSize: (file.size / 1024 / 1024).toFixed(2) } }
        : null;
    };
  }

  static fileType(allowedTypes: string[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value || !(control.value instanceof File)) {
        return null;
      }

      const file = control.value as File;
      const fileType = file.type.toLowerCase();
      const fileName = file.name.toLowerCase();

      const isValidType = allowedTypes.some(type => {
        if (type.startsWith('.')) {
          return fileName.endsWith(type);
        }
        return fileType.includes(type);
      });

      return isValidType ? null : { fileType: { allowedTypes, actualType: file.type } };
    };
  }
}

