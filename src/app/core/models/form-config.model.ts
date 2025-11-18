import { FormFieldConfig } from '../interfaces/form-field-config.interface';
import { FormStepConfig, MultiStepFormConfig } from '../interfaces/form-step.interface';

export class FormConfig {
  fields: FormFieldConfig[];
  submitEndpoint?: string;
  submitMethod?: 'POST' | 'PUT' | 'PATCH';
  onSubmit?: (data: any) => void;
  onError?: (error: any) => void;
  resetAfterSubmit?: boolean;

  constructor(config: Partial<FormConfig>) {
    this.fields = config.fields || [];
    this.submitEndpoint = config.submitEndpoint;
    this.submitMethod = config.submitMethod || 'POST';
    this.onSubmit = config.onSubmit;
    this.onError = config.onError;
    this.resetAfterSubmit = config.resetAfterSubmit ?? false;
  }

  static fromJSON(json: any): FormConfig {
    return new FormConfig(json);
  }

  toJSON(): any {
    return {
      fields: this.fields,
      submitEndpoint: this.submitEndpoint,
      submitMethod: this.submitMethod,
      resetAfterSubmit: this.resetAfterSubmit,
    };
  }
}

export class MultiStepFormConfigModel implements MultiStepFormConfig {
  steps: FormStepConfig[];
  showStepIndicator: boolean;
  allowBackNavigation: boolean;
  validateOnStepChange: boolean;
  saveProgressEnabled: boolean;
  progressKey?: string;

  constructor(config: Partial<MultiStepFormConfig>) {
    this.steps = config.steps || [];
    this.showStepIndicator = config.showStepIndicator ?? true;
    this.allowBackNavigation = config.allowBackNavigation ?? true;
    this.validateOnStepChange = config.validateOnStepChange ?? true;
    this.saveProgressEnabled = config.saveProgressEnabled ?? false;
    this.progressKey = config.progressKey;
  }

  static fromJSON(json: any): MultiStepFormConfigModel {
    return new MultiStepFormConfigModel(json);
  }
}

