import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Registro } from './components/registro/registro';
import { Catalogo } from './components/catalogo/catalogo';
import { FichaProducto } from './components/ficha-producto/ficha-producto';
import { ConfirmacionCompra } from './components/confirmacion-compra/confirmacion-compra';
import { MiCuenta } from './components/mi-cuenta/mi-cuenta';
import { VenderProducto } from './components/vender-producto/vender-producto';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'catalogo', component: Catalogo },
  { path: 'producto/:id', component: FichaProducto },
  { path: 'confirmar-compra', component: ConfirmacionCompra },
  { path: 'mi-cuenta', component: MiCuenta },
  { path: 'vender', component: VenderProducto },
  { path: '**', redirectTo: 'login' },
];