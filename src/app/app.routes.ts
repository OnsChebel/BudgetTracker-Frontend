import { Routes } from '@angular/router';
import { Accounts } from './components/accounts/accounts';
import { Budgets } from './components/budgets/budgets';
import { Transactions } from './components/transactions/transactions';
import { Categories } from './components/categories/categories';
import { Dashboard } from './components/dashboard/dashboard';
import { Login } from './components/login/login';
import { Loans } from './components/loans/loans';
import { Profile } from './components/profile/profile';
import { Signup } from './components/signup/signup';
import { authGuard } from './services/auth-guard';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'signup', component: Signup },
  { path: 'accounts', component: Accounts, canActivate: [authGuard] },
  { path: 'budgets', component: Budgets, canActivate: [authGuard] },
  { path: 'transactions', component: Transactions, canActivate: [authGuard] },
  { path: 'categories', component: Categories, canActivate: [authGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'loans', component: Loans, canActivate: [authGuard] },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
