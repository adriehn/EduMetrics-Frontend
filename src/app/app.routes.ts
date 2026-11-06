import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/auth/login/login';
import { Register } from './pages/auth/register/register';
import { Carreras } from './pages/carreras/carreras';
import { authGuard } from './guards/auth-guard';
import { Consultas } from './pages/consultas/consultas';
import { Notas } from './pages/notas/notas';
import { Profile } from './pages/profile/profile';
import { Estadisticas } from './pages/estadisticas/estadisticas';
import { Plantillas } from './pages/plantillas/plantillas';
import { VerificarEmail } from './auth/verificar-email/verificar-email';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'registro', component: Register },
  { path: 'carreras', component: Carreras, canActivate: [authGuard] },
  { path: 'consultas', component: Consultas, canActivate: [authGuard] },
  { path: 'notas', component: Notas, canActivate: [authGuard] },
  { path: 'perfil', component: Profile, canActivate: [authGuard] },
  { path: 'estadisticas', component: Estadisticas, canActivate: [authGuard] },
  { path: 'plantillas', component: Plantillas, canActivate: [authGuard] },
  { path: 'verificar/:token', component: VerificarEmail },
  { path: '**', redirectTo: '' }
];