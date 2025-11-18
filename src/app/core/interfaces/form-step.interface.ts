import { FormFieldConfig } from './form-field-config.interface';

export interface FormStepConfig {
  id: string;
  title: string;
  description?: string;
  fields: any[]; // Using any[] to allow FormlyFieldConfig with custom types
  validation?: {
    validatorFn?: () => boolean;
    errorMessage?: string;
  };
  conditionalDisplay?: {
    dependsOn: string;
    condition: (value: any) => boolean;
  };
  onNext?: (data: any) => void | Promise<void>;
  onPrevious?: (data: any) => void;
}

export interface MultiStepFormConfig {
  steps: FormStepConfig[];
  showStepIndicator?: boolean;
  allowBackNavigation?: boolean;
  validateOnStepChange?: boolean;
  saveProgressEnabled?: boolean;
  progressKey?: string;
}

