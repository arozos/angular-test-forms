import { Directive } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

/**
 * Base class for implementing ControlValueAccessor pattern
 * Provides default implementation for form integration
 */
@Directive({
  standalone: true
})
export abstract class BaseControlValueAccessor<T = any> implements ControlValueAccessor {
  protected value: T | null = null;
  protected disabled = false;

  // Callbacks
  protected onChange = (value: T | null) => {};
  protected onTouched = () => {};

  writeValue(value: T | null): void {
    this.value = value;
    this.onValueChange(value);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.onDisabledChange(isDisabled);
  }

  protected updateValue(value: T | null): void {
    if (this.value !== value) {
      this.value = value;
      this.onChange(value);
      this.onTouched();
    }
  }

  // Override in child classes for custom behavior
  protected onValueChange(value: T | null): void {}
  protected onDisabledChange(isDisabled: boolean): void {}
}

