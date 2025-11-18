import { ValidatorFn, AsyncValidatorFn } from '@angular/forms';
import { Observable } from 'rxjs';

export type IconPosition = 'left' | 'right' | 'left-inline' | 'right-inline';
export type LabelPosition = 'top' | 'placeholder' | 'floating';
export type FieldType = 'input' | 'select' | 'checkbox' | 'radio' | 'textarea' | 'date' | 'custom';

export interface IconConfig {
  name: string;
  position: IconPosition;
  clickable?: boolean;
  onClick?: () => void;
  svgContent?: string;
}

export interface ValidationConfig {
  validator?: ValidatorFn | ValidatorFn[];
  asyncValidator?: AsyncValidatorFn | AsyncValidatorFn[];
  messages?: Record<string, string>;
  apiValidation?: {
    endpoint: string;
    debounceTime?: number;
    method?: 'GET' | 'POST';
    params?: Record<string, any>;
  };
}

export interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
  group?: string;
  [key: string]: any;
}

export interface ConditionalConfig {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'notIn' | 'includes';
  value: any;
  action?: 'show' | 'hide' | 'enable' | 'disable';
}

export interface BaseFieldConfig {
  key: string;
  type: FieldType;
  label?: string;
  labelPosition?: LabelPosition;
  placeholder?: string;
  defaultValue?: any;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  className?: string;
  icons?: IconConfig[];
  validation?: ValidationConfig;
  conditionalDisplay?: ConditionalConfig[];
  conditionalValidation?: ConditionalConfig[];
  attributes?: Record<string, any>;
  helpText?: string;
  prefix?: string;
  suffix?: string;
}

export interface InputFieldConfig extends BaseFieldConfig {
  type: 'input';
  inputType?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  mask?: string;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
}

export interface SelectFieldConfig extends BaseFieldConfig {
  type: 'select';
  options: SelectOption[] | Observable<SelectOption[]>;
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  groupBy?: string;
  bindLabel?: string;
  bindValue?: string;
  loadOptions?: (search: string) => Observable<SelectOption[]>;
}

export interface TextareaFieldConfig extends BaseFieldConfig {
  type: 'textarea';
  rows?: number;
  autoResize?: boolean;
  maxLength?: number;
}

export interface CheckboxFieldConfig extends BaseFieldConfig {
  type: 'checkbox';
  checkboxLabel?: string;
}

export interface RadioFieldConfig extends BaseFieldConfig {
  type: 'radio';
  options: SelectOption[];
  inline?: boolean;
}

export interface DateFieldConfig extends BaseFieldConfig {
  type: 'date';
  minDate?: Date;
  maxDate?: Date;
  dateFormat?: string;
}

export type FormFieldConfig =
  | InputFieldConfig
  | SelectFieldConfig
  | TextareaFieldConfig
  | CheckboxFieldConfig
  | RadioFieldConfig
  | DateFieldConfig;

