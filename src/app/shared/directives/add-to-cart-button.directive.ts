import { Directive, HostBinding, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appAddToCartBtn]',
  standalone: true
})
export class AddToCartButtonDirective {
  @Input() appAddToCartBtn = false; // parent can control "already in cart"

  @HostBinding('class.btn-loading') isLoading = false;
  @HostBinding('class.btn-hover') isHover = false;
  @HostBinding('attr.aria-busy') get ariaBusy() { return this.isLoading ? 'true' : 'false'; }
  @HostBinding('disabled') get disabled() { return this.isLoading || this.appAddToCartBtn; }

  @HostListener('mouseenter') onEnter() { this.isHover = true; }
  @HostListener('mouseleave') onLeave() { this.isHover = false; }

  // NOTE: Actual addToCart call component me hi rakho (directive sirf UI behavior kare)
  @HostListener('click', ['$event'])
  onClick(e: Event) {
    if (this.disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    this.isLoading = true;
    // demo delay: real me component addToCart ke success pe false karwa sakta hai
    setTimeout(() => (this.isLoading = false), 700);
  }
}
