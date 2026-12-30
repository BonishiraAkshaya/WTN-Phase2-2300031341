import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guards';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/public/landing-page.component').then((m) => m.LandingPageComponent)
      },
      {
        path: 'marketplace',
        loadComponent: () => import('./features/marketplace/marketplace-browse-page.component').then((m) => m.MarketplaceBrowsePageComponent)
      },
      {
        path: 'marketplace/products/:id',
        loadComponent: () => import('./features/marketplace/product-detail-page.component').then((m) => m.ProductDetailPageComponent)
      }
    ]
  },
  {
    path: 'auth/login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login-page.component').then((m) => m.LoginPageComponent)
  },
  {
    path: 'auth/register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register-page.component').then((m) => m.RegisterPageComponent)
  },
  {
    path: 'shop',
    canActivate: [authGuard, roleGuard(['CUSTOMER'])],
    loadComponent: () => import('./layouts/customer-layout.component').then((m) => m.CustomerLayoutComponent),
    children: [
      { path: '', redirectTo: 'browse', pathMatch: 'full' },
      {
        path: 'browse',
        loadComponent: () => import('./features/marketplace/marketplace-browse-page.component').then((m) => m.MarketplaceBrowsePageComponent)
      },
      {
        path: 'products/:id',
        loadComponent: () => import('./features/marketplace/product-detail-page.component').then((m) => m.ProductDetailPageComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/customer/customer-profile-page.component').then((m) => m.CustomerProfilePageComponent)
      },
      {
        path: 'addresses',
        loadComponent: () => import('./features/customer/customer-addresses-page.component').then((m) => m.CustomerAddressesPageComponent)
      },
      {
        path: 'cart',
        loadComponent: () => import('./features/customer/cart-page.component').then((m) => m.CartPageComponent)
      },
      {
        path: 'checkout',
        loadComponent: () => import('./features/customer/checkout-page.component').then((m) => m.CheckoutPageComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/customer/orders-page.component').then((m) => m.OrdersPageComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/shared/notifications-page.component').then((m) => m.NotificationsPageComponent)
      }
    ]
  },
  {
    path: 'farmer',
    canActivate: [authGuard, roleGuard(['FARMER'])],
    loadComponent: () => import('./layouts/farmer-layout.component').then((m) => m.FarmerLayoutComponent),
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'overview',
        loadComponent: () => import('./features/farmer/farmer-overview-page.component').then((m) => m.FarmerOverviewPageComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/farmer/farmer-profile-page.component').then((m) => m.FarmerProfilePageComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./features/farmer/farmer-products-page.component').then((m) => m.FarmerProductsPageComponent)
      },
      {
        path: 'inventory',
        loadComponent: () => import('./features/farmer/farmer-inventory-page.component').then((m) => m.FarmerInventoryPageComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/farmer/farmer-orders-page.component').then((m) => m.FarmerOrdersPageComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/shared/notifications-page.component').then((m) => m.NotificationsPageComponent)
      }
    ]
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () => import('./layouts/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'farmers', pathMatch: 'full' },
      {
        path: 'farmers',
        loadComponent: () => import('./features/admin/admin-farmers-page.component').then((m) => m.AdminFarmersPageComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/admin-users-page.component').then((m) => m.AdminUsersPageComponent)
      },
      {
        path: 'categories',
        loadComponent: () => import('./features/admin/admin-categories-page.component').then((m) => m.AdminCategoriesPageComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./features/admin/admin-products-page.component').then((m) => m.AdminProductsPageComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/admin/admin-orders-page.component').then((m) => m.AdminOrdersPageComponent)
      }
    ]
  },
  {
    path: 'forbidden',
    loadComponent: () => import('./features/system/forbidden-page.component').then((m) => m.ForbiddenPageComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./features/system/not-found-page.component').then((m) => m.NotFoundPageComponent)
  }
];
