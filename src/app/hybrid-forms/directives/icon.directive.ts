import { Directive, Input, ElementRef, Renderer2, OnInit } from '@angular/core';

@Directive({
  selector: '[appIcon]',
  standalone: true
})
export class IconDirective implements OnInit {
  @Input() appIcon: 'left' | 'right' | 'left-inline' | 'right-inline' = 'left';
  @Input() icon: string = '';

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    if (!this.icon) return;

    const iconElement = this.renderer.createElement('span');
    this.renderer.setProperty(iconElement, 'innerHTML', this.icon);
    this.renderer.addClass(iconElement, 'icon');
    this.renderer.addClass(iconElement, `icon-${this.appIcon}`);

    const parent = this.el.nativeElement.parentElement;
    if (parent) {
      if (this.appIcon === 'left' || this.appIcon === 'left-inline') {
        this.renderer.insertBefore(parent, iconElement, this.el.nativeElement);
      } else {
        this.renderer.appendChild(parent, iconElement);
      }
    }
  }
}

