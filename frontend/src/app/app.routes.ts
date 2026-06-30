import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'login', loadComponent: () => import('./pages/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./pages/register.component').then(m => m.RegisterComponent) },
  { path: 'home', loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent) },
  { path: 'search', loadComponent: () => import('./pages/search.component').then(m => m.SearchComponent) },
  { path: 'bands/:id', loadComponent: () => import('./pages/band-details.component').then(m => m.BandDetailsComponent) },
  { path: 'plans', loadComponent: () => import('./pages/subscription.component').then(m => m.SubscriptionComponent) },
  { path: 'favorites', canActivate: [authGuard], loadComponent: () => import('./pages/favorites.component').then(m => m.FavoritesComponent) },
  { path: 'import', canActivate: [authGuard], loadComponent: () => import('./pages/import.component').then(m => m.ImportComponent) },
  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./pages/profile.component').then(m => m.ProfileComponent) },
  { path: 'playlists', canActivate: [authGuard], loadComponent: () => import('./pages/playlists.component').then(m => m.PlaylistsComponent) },
  { path: 'playlists/:id', canActivate: [authGuard], loadComponent: () => import('./pages/playlist-details.component').then(m => m.PlaylistDetailsComponent) },
  { path: 'transactions', canActivate: [authGuard], loadComponent: () => import('./pages/transactions.component').then(m => m.TransactionsComponent) },
  { path: '**', redirectTo: 'home' }
];
