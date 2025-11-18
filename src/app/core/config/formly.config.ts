import { ConfigOption } from '@ngx-formly/core';
import { InputWithIconType } from '../../shared/field-types/input-with-icon.type';
import { EnhancedSelectType } from '../../shared/field-types/enhanced-select.type';
import { RepeaterType } from '../../shared/field-types/repeater.type';

export const formlyConfig: ConfigOption = {
  types: [
    { name: 'input-icon', component: InputWithIconType },
    { name: 'select-enhanced', component: EnhancedSelectType },
    { name: 'repeater', component: RepeaterType },
  ],
  validationMessages: [
    { name: 'required', message: 'This field is required' },
    { name: 'email', message: 'Please enter a valid email address' },
    { name: 'minlength', message: (err, field) => `Minimum length is ${field.props?.['minLength']}` },
    { name: 'maxlength', message: (err, field) => `Maximum length is ${field.props?.['maxLength']}` },
    { name: 'min', message: (err, field) => `Minimum value is ${field.props?.['min']}` },
    { name: 'max', message: (err, field) => `Maximum value is ${field.props?.['max']}` },
    { name: 'pattern', message: 'Invalid format' },
    { name: 'strongPassword', message: 'Password must contain uppercase, lowercase, number and special character' },
    { name: 'matchField', message: 'Fields do not match' },
    { name: 'phoneNumber', message: 'Please enter a valid phone number' },
    { name: 'url', message: 'Please enter a valid URL' },
  ],
};

