import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeScreenComponent } from './home-screen.component';
import { SharedService } from '../../shared/services/shared.service';
import { AuthService } from '../../shared/services/auth.service';
import { Router, provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';

describe('HomeScreenComponent', () => {
  let component: HomeScreenComponent;
  let fixture: ComponentFixture<HomeScreenComponent>;

  let sharedServiceMock: any;
  let authMock: any;

  beforeEach(async () => {
    sharedServiceMock = {
      getAllProducts: jasmine.createSpy().and.returnValue(of({ products: [] })),
      getProductsPaged: jasmine.createSpy().and.returnValue(of({ total: 0, products: [] })),
      searchProducts: jasmine.createSpy().and.returnValue(of({ products: [] })),
      getCategoriesListAPI: jasmine.createSpy().and.returnValue(of([])),
      setAddedItemListForCart: jasmine.createSpy(),
      addedItemsList: new Subject<any[]>(),
    };

    authMock = { loginAsAdmin: jasmine.createSpy('loginAsAdmin') };

    await TestBed.configureTestingModule({
      imports: [HomeScreenComponent],
      providers: [
        provideRouter([]), // ✅ provides Router + ActivatedRoute properly
        { provide: SharedService, useValue: sharedServiceMock },
        { provide: AuthService, useValue: authMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('categoryValue should filter products by category', () => {
    component.allProducts.set([
      { id: 1, category: 'laptops', qty: 1 },
      { id: 2, category: 'smartphones', qty: 1 },
    ] as any);

    component.categoryValue('laptops');

    expect(component.selectedCategory()).toBe('laptops');
    expect(component.filteredProducts().length).toBe(1);
    expect(component.filteredProducts()[0].category).toBe('laptops');
  });

  it('checkProductDetails should navigate', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.checkProductDetails(10);

    expect(router.navigate).toHaveBeenCalledWith(['/product-details', 10]);
  });
});
