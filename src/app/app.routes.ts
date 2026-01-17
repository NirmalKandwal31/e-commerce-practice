import { Routes } from '@angular/router';
import { authGuard } from './shared/guard/auth.guard';
import { adminGuard } from './shared/guard/admin.guard';
import { canDeactivateGuard } from './shared/guard/can-deactivate.guard';

export const routes: Routes = [

    { path: '', redirectTo: 'home', pathMatch: 'full' },

    {
        path: 'login',
        loadComponent: () =>
            import('./pages/login-page/login-page.component')
                .then(m => m.LoginPageComponent)
    },
    {
        path: 'home',
        loadComponent: () =>
            import('./pages/home-screen/home-screen.component')
                .then(m => m.HomeScreenComponent)
    },
    {
        path: 'product-details/:id',
        loadComponent: () =>
            import('./pages/product-details/product-details.component')
                .then(m => m.ProductDetailsComponent)
    },

    {
        path: 'view-cart',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/view-cart/view-cart.component')
                .then(m => m.ViewCartComponent)
    },
    {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/checkout-page/checkout-page.component')
                .then(m => m.CheckoutPageComponent)
    },
    {
        path: 'payment',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./pages/payment-page/payment-page.component')
                .then(m => m.PaymentPageComponent)
    },

    // 🔐 ADMIN ONLY
    {
        path: 'add-product',
        canActivate: [authGuard, adminGuard],
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
            import('./pages/add-products/add-products.component')
                .then(m => m.AddProductsComponent)
    },

    // fallback
    { path: '**', redirectTo: 'home' }
];
