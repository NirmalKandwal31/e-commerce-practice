import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { SharedService } from '../../shared/services/shared.service';
import { RouterLink } from "@angular/router";
import { CartService } from '../../shared/services/cart.service';

@Component({
  selector: 'app-view-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './view-cart.component.html',
  styleUrl: './view-cart.component.scss'
})
export class ViewCartComponent {

  private cartService = inject(CartService);
  addedProducts = signal<any[]>([]);

  totalAmount = computed(() => {
    return this.addedProducts().reduce((sum, product) => {
      return sum + (product.price * product.qty)
    }, 0)
  })

  ngOnInit() {
    this.cartService.addedItemsList.subscribe({
      next: (data) => {
        this.addedProducts.set(data);

      }
    })
  }

  removeFromCart(id: number) {
    this.cartService.setRemoveFromCart(id);
  }
}
