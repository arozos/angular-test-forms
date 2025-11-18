import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export interface ConditionalRule {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'notIn' | 'includes';
  value: any;
}

@Directive({
  selector: '[appShowWhen]',
  standalone: true
})
export class ConditionalFieldDirective implements OnInit, OnDestroy {
  @Input() appShowWhen!: ConditionalRule | ConditionalRule[];
  @Input() appShowWhenForm!: FormGroup;

  private destroy$ = new Subject<void>();
  private hasView = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {}

  ngOnInit(): void {
    if (!this.appShowWhenForm) {
      console.warn('appShowWhenForm is required for appShowWhen directive');
      return;
    }

    const rules = Array.isArray(this.appShowWhen) ? this.appShowWhen : [this.appShowWhen];
    const dependentFields = rules.map(rule => rule.field);

    dependentFields.forEach(fieldName => {
      const control = this.appShowWhenForm.get(fieldName);
      if (control) {
        control.valueChanges
          .pipe(takeUntil(this.destroy$))
          .subscribe(() => {
            this.updateView();
          });
      }
    });

    // Initial evaluation
    this.updateView();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateView(): void {
    const shouldShow = this.evaluateRules();
    
    if (shouldShow && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!shouldShow && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }

  private evaluateRules(): boolean {
    if (!this.appShowWhenForm) return false;

    const rules = Array.isArray(this.appShowWhen) ? this.appShowWhen : [this.appShowWhen];

    return rules.every(rule => {
      const control = this.appShowWhenForm.get(rule.field);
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
}

