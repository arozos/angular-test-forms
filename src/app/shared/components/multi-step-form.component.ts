import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule, FormlyFormOptions } from '@ngx-formly/core';
import { FormStepConfig } from '../../core/interfaces/form-step.interface';

@Component({
  selector: 'app-multi-step-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule],
  template: `
    <div class="multi-step-form">
      <!-- Step Indicator -->
      <div *ngIf="showStepIndicator" class="step-indicator">
        <div 
          *ngFor="let step of visibleSteps; let i = index" 
          class="step-item"
          [class.active]="i === currentStepIndex"
          [class.completed]="i < currentStepIndex"
          [class.disabled]="!canNavigateToStep(i)"
          (click)="navigateToStep(i)"
        >
          <div class="step-number">
            <span *ngIf="i < currentStepIndex">✓</span>
            <span *ngIf="i >= currentStepIndex">{{ i + 1 }}</span>
          </div>
          <div class="step-info">
            <div class="step-title">{{ step.title }}</div>
            <div class="step-description" *ngIf="step.description">
              {{ step.description }}
            </div>
          </div>
        </div>
      </div>

      <!-- Current Step Form -->
      <div class="step-content">
        <h3 *ngIf="currentStep" class="step-title-main">
          {{ currentStep.title }}
        </h3>
        <p *ngIf="currentStep?.description" class="step-description-main">
          {{ currentStep?.description }}
        </p>

        <form [formGroup]="form">
          <formly-form 
            [form]="form" 
            [fields]="currentFields" 
            [model]="model"
            [options]="options"
          ></formly-form>
        </form>

        <!-- Validation Error -->
        <div *ngIf="stepValidationError" class="alert alert-danger">
          {{ stepValidationError }}
        </div>
      </div>

      <!-- Navigation Buttons -->
      <div class="step-actions">
        <button 
          type="button" 
          class="btn btn-secondary"
          (click)="previousStep()"
          [disabled]="!canGoPrevious()"
        >
          {{ previousText }}
        </button>

        <div class="step-counter">
          Step {{ currentStepIndex + 1 }} of {{ visibleSteps.length }}
        </div>

        <button 
          type="button" 
          class="btn btn-primary"
          (click)="nextStep()"
          *ngIf="!isLastStep()"
          [disabled]="!canGoNext()"
        >
          {{ nextText }}
        </button>

        <button 
          type="button" 
          class="btn btn-success"
          (click)="submitForm()"
          *ngIf="isLastStep()"
          [disabled]="!form.valid || submitting"
        >
          {{ submitText }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .multi-step-form {
      max-width: 800px;
      margin: 0 auto;
    }

    .step-indicator {
      display: flex;
      justify-content: space-between;
      margin-bottom: 2rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 0.5rem;
    }

    .step-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex: 1;
      padding: 0.75rem;
      cursor: pointer;
      transition: all 0.3s;
      border-radius: 0.25rem;
    }

    .step-item:hover:not(.disabled) {
      background: rgba(13, 110, 253, 0.1);
    }

    .step-item.active {
      background: rgba(13, 110, 253, 0.15);
    }

    .step-item.completed .step-number {
      background: #198754;
      color: white;
    }

    .step-item.disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .step-number {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #dee2e6;
      font-weight: 600;
      flex-shrink: 0;
      transition: all 0.3s;
    }

    .step-item.active .step-number {
      background: #0d6efd;
      color: white;
    }

    .step-info {
      flex: 1;
      min-width: 0;
    }

    .step-title {
      font-weight: 600;
      font-size: 0.875rem;
      color: #212529;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .step-description {
      font-size: 0.75rem;
      color: #6c757d;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .step-content {
      background: white;
      padding: 2rem;
      border-radius: 0.5rem;
      border: 1px solid #dee2e6;
      margin-bottom: 1.5rem;
      min-height: 300px;
    }

    .step-title-main {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      color: #212529;
    }

    .step-description-main {
      margin: 0 0 1.5rem 0;
      color: #6c757d;
    }

    .step-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 0.5rem;
    }

    .step-counter {
      font-weight: 500;
      color: #6c757d;
      font-size: 0.875rem;
    }

    .btn {
      padding: 0.5rem 1.5rem;
      font-size: 1rem;
      border-radius: 0.25rem;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
      font-weight: 500;
    }

    .btn-primary {
      background-color: #0d6efd;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #0b5ed7;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }

    .btn-secondary:hover:not(:disabled) {
      background-color: #5c636a;
    }

    .btn-success {
      background-color: #198754;
      color: white;
    }

    .btn-success:hover:not(:disabled) {
      background-color: #157347;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .alert {
      padding: 0.75rem 1.25rem;
      margin-bottom: 1rem;
      border: 1px solid transparent;
      border-radius: 0.25rem;
    }

    .alert-danger {
      color: #842029;
      background-color: #f8d7da;
      border-color: #f5c2c7;
    }
  `]
})
export class MultiStepFormComponent implements OnInit {
  @Input() steps: FormStepConfig[] = [];
  @Input() model: any = {};
  @Input() showStepIndicator = true;
  @Input() allowBackNavigation = true;
  @Input() validateOnStepChange = true;
  @Input() nextText = 'Next';
  @Input() previousText = 'Previous';
  @Input() submitText = 'Submit';

  @Output() stepChange = new EventEmitter<number>();
  @Output() formSubmit = new EventEmitter<any>();
  @Output() formComplete = new EventEmitter<any>();

  form = new FormGroup({});
  options: FormlyFormOptions = {};
  currentStepIndex = 0;
  stepValidationError: string | null = null;
  submitting = false;
  visitedSteps: Set<number> = new Set([0]);

  get currentStep(): FormStepConfig | null {
    return this.visibleSteps[this.currentStepIndex] || null;
  }

  get currentFields(): FormlyFieldConfig[] {
    return this.currentStep?.fields || [];
  }

  get visibleSteps(): FormStepConfig[] {
    return this.steps.filter(step => {
      if (!step.conditionalDisplay) {
        return true;
      }

      const { dependsOn, condition } = step.conditionalDisplay;
      const value = this.model[dependsOn];
      return condition(value);
    });
  }

  ngOnInit(): void {
    this.visitedSteps.add(0);
  }

  canGoPrevious(): boolean {
    return this.allowBackNavigation && this.currentStepIndex > 0;
  }

  canGoNext(): boolean {
    if (this.validateOnStepChange && !this.isStepValid()) {
      return false;
    }
    return this.currentStepIndex < this.visibleSteps.length - 1;
  }

  isLastStep(): boolean {
    return this.currentStepIndex === this.visibleSteps.length - 1;
  }

  canNavigateToStep(index: number): boolean {
    return this.visitedSteps.has(index) || index <= this.currentStepIndex;
  }

  navigateToStep(index: number): void {
    if (this.canNavigateToStep(index) && index !== this.currentStepIndex) {
      if (index < this.currentStepIndex || !this.validateOnStepChange || this.isStepValid()) {
        this.goToStep(index);
      }
    }
  }

  async previousStep(): Promise<void> {
    if (this.canGoPrevious()) {
      const step = this.currentStep;
      if (step?.onPrevious) {
        step.onPrevious(this.model);
      }
      this.goToStep(this.currentStepIndex - 1);
    }
  }

  async nextStep(): Promise<void> {
    this.stepValidationError = null;

    if (!this.isStepValid()) {
      this.markCurrentStepTouched();
      return;
    }

    const step = this.currentStep;
    if (step?.validation?.validatorFn && !step.validation.validatorFn()) {
      this.stepValidationError = step.validation.errorMessage || 'Step validation failed';
      return;
    }

    if (step?.onNext) {
      try {
        await step.onNext(this.model);
      } catch (error) {
        this.stepValidationError = 'An error occurred while processing this step';
        return;
      }
    }

    this.goToStep(this.currentStepIndex + 1);
  }

  async submitForm(): Promise<void> {
    if (!this.form.valid) {
      this.markCurrentStepTouched();
      return;
    }

    const step = this.currentStep;
    if (step?.validation?.validatorFn && !step.validation.validatorFn()) {
      this.stepValidationError = step.validation.errorMessage || 'Step validation failed';
      return;
    }

    this.submitting = true;
    this.formSubmit.emit(this.model);

    setTimeout(() => {
      this.submitting = false;
      this.formComplete.emit(this.model);
    }, 1000);
  }

  private goToStep(index: number): void {
    this.currentStepIndex = index;
    this.visitedSteps.add(index);
    this.stepValidationError = null;
    this.form = new FormGroup({});
    this.stepChange.emit(index);
  }

  private isStepValid(): boolean {
    if (!this.validateOnStepChange) {
      return true;
    }

    const currentFields = this.currentFields;
    return currentFields.every(field => {
      const control = this.form.get(field.key as string);
      return !control || control.valid;
    });
  }

  private markCurrentStepTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }
}

