// import { HttpClient } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { BehaviorSubject, Observable, shareReplay } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class SharedService {

//   baseUrl: any = "https://dummyjson.com";



//   constructor(private http: HttpClient) { }


//   // APIs for products
//   getAllProducts(): Observable<any> {
//     return this.http.get(this.baseUrl + '/products');
//   }
//   //only for pagination
//   getProductsPaged(limit: number, skip: number): Observable<any> {
//     return this.http.get(this.baseUrl + `/products?limit=${limit}&skip=${skip}`);
//   }

//   getProductDetailsById(id: number): Observable<any> {
//     return this.http.get(this.baseUrl + `/products/${id}`);
//   }

//   getCategoriesList(): Observable<any> {
//     return this.http.get(this.baseUrl + `/products/categories`).pipe(shareReplay(1));
//   }

//   getCategoriesListAPI(): Observable<any[]> {
//     return this.http.get<any[]>("http://localhost:8080/api/categories").pipe(shareReplay(1));
//   }

//   addProduct(productData: any): Observable<any> {
//     return this.http.post(this.baseUrl + `/products/add`, productData);
//   }


//   searchProducts(query: string): Observable<any> {
//     return this.http.get(this.baseUrl + `/products/search?q=${query}`);
//   }



// }
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, shareReplay } from 'rxjs';

const CART_KEY = 'cart_items';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  baseUrl: any = "https://dummyjson.com";

  // ✅ Cart State (same)
  private _addedItemsList$ = new BehaviorSubject<any[]>(JSON.parse(localStorage.getItem(CART_KEY) || '[]'));
  addedItemsList = this._addedItemsList$.asObservable();

  // ✅ UI Filters State (NEW)
  private _searchQuery$ = new BehaviorSubject<string>('');
  searchQuery$ = this._searchQuery$.asObservable();

  private _selectedCategory$ = new BehaviorSubject<string>('Categories');
  selectedCategory$ = this._selectedCategory$.asObservable();

  constructor(private http: HttpClient) { }

  // ✅ Filters setters (NEW)
  setSearchQuery(query: string) {
    this._searchQuery$.next(query);
  }

  setSelectedCategory(category: string) {
    this._selectedCategory$.next(category);
  }

  // APIs for products
  getAllProducts(): Observable<any> {
    return this.http.get(this.baseUrl + '/products');
  }

  // Pagination
  getProductsPaged(limit: number, skip: number): Observable<any> {
    return this.http.get(this.baseUrl + `/products?limit=${limit}&skip=${skip}`);
  }

  getProductDetailsById(id: number): Observable<any> {
    return this.http.get(this.baseUrl + `/products/${id}`);
  }

  getCategoriesList(): Observable<any> {
    return this.http.get(this.baseUrl + `/products/categories`).pipe(shareReplay(1));
  }

  // ✅ NEW: category endpoint
  getProductsByCategory(categorySlug: string): Observable<any> {
    return this.http.get(this.baseUrl + `/products/category/${categorySlug}`);
  }

  addProduct(productData: any): Observable<any> {
    return this.http.post(this.baseUrl + `/products/add`, productData);
  }

  searchProducts(query: string): Observable<any> {
    return this.http.get(this.baseUrl + `/products/search?q=${query}`);
  }

  // Cart update
  setAddedItemListForCart(products: any) {
    this._addedItemsList$.next(products);
    localStorage.setItem(CART_KEY, JSON.stringify(products));
  }

  setRemoveFromCart(productId: number) {
    const currentItems = this._addedItemsList$.getValue();
    const updatedItems = currentItems.filter(product => product.id !== productId);

    this._addedItemsList$.next(updatedItems);
    localStorage.setItem(CART_KEY, JSON.stringify(updatedItems));
  }
}
