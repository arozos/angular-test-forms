import { Injectable } from '@angular/core';
import { FormGroup, AbstractControl } from '@angular/forms';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';

export interface ConditionalRule {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'notIn' | 'includes';
  value: any;
  action?: 'show' | 'hide' | 'enable' | 'disable';
}

export interface ConditionalFieldConfig {
  fieldKey: string;
  rules: ConditionalRule[];
  control?: AbstractControl;
}

@Injectable({
  providedIn: 'root'
})
export class ConditionalFieldService {
  private destroy$ = new Subject<void>();

  /**
   * Setup conditional logic for fields in a form
   * Pure Reactive Forms approach using RxJS operators
   */
  setupConditionalFields(
    form: FormGroup,
    configs: ConditionalFieldConfig[]
  ): () => void {
    configs.forEach(config => {
      const control = config.control || form.get(config.fieldKey);
      if (!control) return;

      const dependentFields = config.rules.map(rule => rule.field);
      const dependentControls = dependentFields
        .map(key => form.get(key))
        .filter((ctrl): ctrl is AbstractControl => ctrl !== null);

      if (dependentControls.length === 0) return;

      combineLatest(
        dependentControls.map(ctrl => ctrl.valueChanges)
      )
        .pipe(
          debounceTime(100),
          takeUntil(this.destroy$)
        )
        .subscribe(() => {
          const shouldShow = this.evaluateRules(form, config.rules);
          this.applyAction(control, shouldShow, config.rules[0]?.action || 'show');
        });

      // Initial evaluation
      const initialShouldShow = this.evaluateRules(form, config.rules);
      this.applyAction(control, initialShouldShow, config.rules[0]?.action || 'show');
    });

    // Return cleanup function
    return () => {
      this.destroy$.next();
      this.destroy$.complete();
    };
  }

  private evaluateRules(form: FormGroup, rules: ConditionalRule[]): boolean {
    return rules.every(rule => {
      const control = form.get(rule.field);
      if (!control) return false;

      const value = control.value;

      switch (rule.operator) {
        case 'eq':
          return value === rule.value;
        case 'neq':
          return value !== rule.value;
        case 'gt':
          return value > rule.value;
        case 'lt':
          return value < rule.value;
        case 'gte':
          return value >= rule.value;
        case 'lte':
          return value <= rule.value;
        case 'in':
          return Array.isArray(rule.value) && rule.value.includes(value);
        case 'notIn':
          return Array.isArray(rule.value) && !rule.value.includes(value);
        case 'includes':
          return Array.isArray(value) && value.includes(rule.value);
        default:
          return false;
      }
    });
  }

  private applyAction(
    control: AbstractControl,
    condition: boolean,
    action: 'show' | 'hide' | 'enable' | 'disable'
  ): void {
    if (action === 'show' || action === 'hide') {
      // For show/hide, we typically use CSS or *ngIf in template
      // Here we enable/disable as a proxy
      if (condition) {
        control.enable();
      } else {
        control.disable();
        control.setValue(null);
      }
    } else if (action === 'enable') {
      if (condition) {
        control.enable();
      } else {
        control.disable();
      }
    } else if (action === 'disable') {
      if (condition) {
        control.disable();
      } else {
        control.enable();
      }
    }
  }

  /**
   * Check if a field should be visible based on form state
   */
  shouldShowField(form: FormGroup, rules: ConditionalRule[]): boolean {
    return this.evaluateRules(form, rules);
  }
}

