import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';


const CART_KEY = 'cart_items';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private _addedItemsList$ = new BehaviorSubject<any[]>(JSON.parse(localStorage.getItem(CART_KEY) || '[]'));
  addedItemsList = this._addedItemsList$.asObservable();

  constructor() { }

  setAddedItemListForCart(products: any) {
    this._addedItemsList$.next(products);
    localStorage.setItem(CART_KEY, JSON.stringify(products));
  }

  setRemoveFromCart(productId: number) {
    const currentItems = this._addedItemsList$.getValue();

    const updatedItems = currentItems.filter(
      product => product.id !== productId
    );

    this._addedItemsList$.next(updatedItems);
    localStorage.setItem(CART_KEY, JSON.stringify(updatedItems));
  }
}
