import { Directive, Input, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { BaseFieldConfig } from "../interfaces/form-field-config.interface";

@Directive()
export abstract class BaseFieldComponent implements OnInit {
  @Input() config!: BaseFieldConfig;
  @Input() control!: FormControl;

  ngOnInit(): void {
    this.setupField();
  }

  protected setupField(): void {
    // Override in child components for specific setup
  }

  get isInvalid(): boolean {
    return !!(
      this.control &&
      this.control.invalid &&
      (this.control.dirty || this.control.touched)
    );
  }

  get errorMessage(): string | null {
    if (!this.control || !this.control.errors) {
      return null;
    }

    const errors = this.control.errors;

    // Check custom validation messages first
    if (this.config.validation?.messages) {
      const errorKey = Object.keys(errors)[0];
      if (this.config.validation.messages[errorKey]) {
        return this.config.validation.messages[errorKey];
      }
    }

    // Default error messages
    if (errors["required"])
      return `${this.config.label || "This field"} is required`;
    if (errors["email"]) return "Invalid email format";
    if (errors["minlength"])
      return `Minimum length is ${errors["minlength"].requiredLength}`;
    if (errors["maxlength"])
      return `Maximum length is ${errors["maxlength"].requiredLength}`;
    if (errors["pattern"]) return "Invalid format";
    if (errors["min"]) return `Minimum value is ${errors["min"].min}`;
    if (errors["max"]) return `Maximum value is ${errors["max"].max}`;

    return "Invalid field";
  }

  onIconClick(icon: any): void {
    if (icon.clickable && icon.onClick) {
      icon.onClick();
    }
  }
}
