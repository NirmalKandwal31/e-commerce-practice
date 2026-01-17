import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, debounceTime, distinctUntilChanged, fromEvent, map, of } from 'rxjs';
import { SharedService } from '../../shared/services/shared.service';
import { NavBarComponent } from '../../shared/pages/nav-bar/nav-bar.component';


@Component({
  selector: 'app-home-screen',
  standalone: true,
  imports: [CommonModule, NavBarComponent],
  templateUrl: './home-screen.component.html',
  styleUrl: './home-screen.component.scss'
})
export class HomeScreenComponent {
  private sharedService = inject(SharedService);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);

  allProducts = signal<any[]>([]);
  filteredProducts = signal<any[]>([]);

  pagesize: number = 10;
  currentPage: number = 1;
  totalPages: number = 1;

  ngOnInit() {
    // ✅ React to (search + category + page)
    combineLatest([
      this.sharedService.searchQuery$.pipe(debounceTime(300), distinctUntilChanged()),
      this.sharedService.selectedCategory$.pipe(distinctUntilChanged())
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([searchQuery, category]) => {
        // Filter change → reset to page 1
        this.currentPage = 1;
        this.loadData(searchQuery, category);
      });

    // initial load
    this.loadData('', 'Categories');

    // infinite scroll (optional)
    fromEvent(window, 'scroll').pipe(
      debounceTime(200),
      map(() => window.innerHeight + window.scrollY >= document.body.offsetHeight - 50),
      distinctUntilChanged()
    ).subscribe((atBottom) => {
      if (atBottom) this.nextPage();
    });
  }

  private loadData(searchQuery: string, category: string) {
    const skip = (this.currentPage - 1) * this.pagesize;

    const req$ = searchQuery
      ? this.sharedService.searchProducts(searchQuery)
      : (category !== 'Categories'
        ? this.sharedService.getProductsByCategory(category)
        : this.sharedService.getProductsPaged(this.pagesize, skip));

    req$
      .pipe(
        catchError(() => of({ products: [], total: 0 })),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res: any) => {
        const productData = (res.products || []).map((p: any) => ({ ...p, qty: 1 }));

        // dummyjson search/category me bhi total aata hai
        this.totalPages = Math.max(1, Math.ceil((res.total || productData.length) / this.pagesize));

        this.allProducts.set(productData);
        this.filteredProducts.set(productData);
      });
  }

  checkProductDetails(id: number) {
    this.router.navigate(['/product-details', id]);
  }

  addQty(product: any) {
    product.qty++;
  }

  removeQty(product: any) {
    if (product.qty > 1) product.qty--;
  }

  addToCart(product: any) {
    // ✅ existing logic ko wahi rakh sakte ho; yaha short version
    // NOTE: ideally stock check pehle karo
    if (product.stock === 0) return;

    const current = JSON.parse(localStorage.getItem('cart_items') || '[]');
    const existing = current.find((x: any) => x.id === product.id);

    if (existing) existing.qty += 1;
    else current.push({ ...product, qty: 1 });

    this.sharedService.setAddedItemListForCart(current);
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.reloadWithCurrentFilters();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.reloadWithCurrentFilters();
    }
  }

  private reloadWithCurrentFilters() {
    // quick fetch current values by subscribing once
    combineLatest([this.sharedService.searchQuery$, this.sharedService.selectedCategory$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([q, cat]) => {
        this.loadData(q, cat);
      })
      .unsubscribe();
  }
}
