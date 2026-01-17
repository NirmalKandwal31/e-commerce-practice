import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-payment-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './payment-page.component.html',
  styleUrl: './payment-page.component.scss'
})
export class PaymentPageComponent {

  selectedPaymentMethod: string = '';
  paymentForm!: any;
  toaster: boolean = false;

  constructor(private fb: FormBuilder) { }
  ngOnInit() {
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.minLength(16), Validators.maxLength(16)]],
      expiryDate: ['', Validators.pattern('(0[1-9]|1[0-2])\\/([0-9]{2})')],
      cvv: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(4)]],
      paypalEmail: ['', [Validators.email]]
    });
  }

  onPaymentMethodSelect(method: string) {
    this.selectedPaymentMethod = method;
  }

  processPayment() {
    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }
    if (!this.selectedPaymentMethod) {
      alert('Please select a payment method.');
      return;
    }
    this.toaster = true;
  }

}
