import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { SharedService } from '../../services/shared.service';
import { AuthService } from '../../services/auth.service';


@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.scss'
})
export class NavBarComponent {
  private sharedService = inject(SharedService);
  private destroyRef = inject(DestroyRef);

  private auth = inject(AuthService);
  private router = inject(Router);

  isLoggedIn = toSignal(this.auth.isLoggedIn$, { initialValue: this.auth.isLoggedIn() });
  role = toSignal(this.auth.role$, { initialValue: this.auth.getRole() });

  selectedCategory = signal<string>('Categories');
  totalqty = signal<number>(0);

  categories = toSignal(
    this.sharedService.getCategoriesList().pipe(catchError(() => of([]))),
    { initialValue: [] as any[] }
  );

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  ngOnInit() {
    // ✅ Keep cart qty updated
    this.sharedService.addedItemsList
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((val) => {
        const qty = val.reduce((sum, item) => sum + (item.qty ?? 0), 0);
        this.totalqty.set(qty);
      });

    // ✅ Keep selected category synced (optional but nice)
    this.sharedService.selectedCategory$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((cat) => this.selectedCategory.set(cat));
  }

  focusSearch() {
    this.searchInput?.nativeElement.focus();
  }

  search(event: Event) {
    const inputText = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.sharedService.setSearchQuery(inputText);
  }

  categoryValue(slug: string) {
    this.sharedService.setSelectedCategory(slug);
    this.sharedService.setSearchQuery(''); // ✅ category select pe search clear
  }

  showAll() {
    this.sharedService.setSelectedCategory('Categories');
    this.sharedService.setSearchQuery('');
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
