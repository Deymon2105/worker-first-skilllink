import { Routes } from '@angular/router';
import { adminGuard, authGuard, invitadoGuard, trabajadorGuard } from './core/auth/guards';

export const routes: Routes = [
  {
    path: '',
    title: 'SkillLink — Conecta tu talento',
    loadComponent: () => import('./features/home/home').then((m) => m.HomePage),
  },
  {
    path: 'categorias',
    title: 'Categorías — SkillLink',
    loadComponent: () =>
      import('./features/categorias/categorias').then((m) => m.CategoriasPage),
  },
  {
    path: 'servicios',
    title: 'Servicios — SkillLink',
    loadComponent: () =>
      import('./features/catalogo/catalogo').then((m) => m.CatalogoPage),
  },
  {
    path: 'servicios/:id',
    title: 'Servicio — SkillLink',
    loadComponent: () =>
      import('./features/catalogo/servicio-detalle').then((m) => m.ServicioDetallePage),
  },
  {
    path: 'perfil/:username',
    title: 'Perfil — SkillLink',
    loadComponent: () =>
      import('./features/perfil-publico/perfil-publico').then((m) => m.PerfilPublicoPage),
  },
  {
    path: 'login',
    title: 'Iniciar sesión — SkillLink',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./features/auth/login').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    title: 'Crear cuenta — SkillLink',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./features/auth/registro').then((m) => m.RegistroPage),
  },
  {
    path: 'panel',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/panel/panel-layout').then((m) => m.PanelLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'servicios' },
      {
        path: 'servicios',
        title: 'Mis servicios — SkillLink',
        canActivate: [trabajadorGuard],
        loadComponent: () =>
          import('./features/panel/mis-servicios').then((m) => m.MisServiciosPage),
      },
      {
        path: 'servicios/nuevo',
        title: 'Publicar servicio — SkillLink',
        canActivate: [trabajadorGuard],
        loadComponent: () =>
          import('./features/panel/servicio-form').then((m) => m.ServicioFormPage),
      },
      {
        path: 'servicios/:id/editar',
        title: 'Editar servicio — SkillLink',
        canActivate: [trabajadorGuard],
        loadComponent: () =>
          import('./features/panel/servicio-form').then((m) => m.ServicioFormPage),
      },
      {
        path: 'solicitudes',
        title: 'Solicitudes — SkillLink',
        loadComponent: () =>
          import('./features/panel/solicitudes').then((m) => m.SolicitudesPage),
      },
      {
        path: 'perfil',
        title: 'Mi perfil — SkillLink',
        loadComponent: () =>
          import('./features/panel/mi-perfil').then((m) => m.MiPerfilPage),
      },
      {
        path: 'admin',
        title: 'Admin — SkillLink',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/panel/admin/admin-page').then((m) => m.AdminPage),
      },
    ],
  },
  {
    path: '**',
    title: 'Página no encontrada — SkillLink',
    loadComponent: () =>
      import('./features/no-encontrado/no-encontrado').then((m) => m.NoEncontradoPage),
  },
];
