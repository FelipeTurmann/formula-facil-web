import { Routes } from '@angular/router';
import { authGuard,adminGuard } from './core/guards/auth.guard';
export const routes: Routes = [
 {path:'',pathMatch:'full',loadComponent:()=>import('./features/home/home').then(m=>m.Home)},
 {path:'acompanhar',loadComponent:()=>import('./layouts/public-layout').then(m=>m.PublicLayout),children:[
  {path:'',pathMatch:'full',loadComponent:()=>import('./features/acompanhamento/search').then(m=>m.PublicSearch)},
  {path:':codigo',loadComponent:()=>import('./features/acompanhamento/tracking').then(m=>m.Tracking)}
 ]},
 {path:'login',loadComponent:()=>import('./features/auth/login').then(m=>m.Login)},
 {path:'admin',canActivate:[authGuard],loadComponent:()=>import('./layouts/admin-layout').then(m=>m.AdminLayout),children:[
  {path:'',pathMatch:'full',loadComponent:()=>import('./features/dashboard/dashboard').then(m=>m.Dashboard)},
  {path:'usuarios',canActivate:[adminGuard],loadComponent:()=>import('./features/usuarios/users').then(m=>m.Users)},
  {path:'pedidos/novo',loadComponent:()=>import('./features/pedidos/order-create').then(m=>m.OrderCreate)},
  {path:'pedidos/:id',loadComponent:()=>import('./features/pedidos/order-detail').then(m=>m.OrderDetail)},
  {path:'pedidos',loadComponent:()=>import('./features/pedidos/order-list').then(m=>m.OrderList)},
 ]},
 {path:'**',loadComponent:()=>import('./shared/not-found').then(m=>m.NotFound)}
];
