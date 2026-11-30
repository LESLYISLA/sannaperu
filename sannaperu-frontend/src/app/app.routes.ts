import { Routes } from '@angular/router';
import { AgendarCitaComponent } from './pages/agendar-cita/agendar-cita.component';
import { MisCitasComponent } from './pages/mis-citas/mis-citas.component';
import { AdminPanelComponent } from './pages/admin-panel/admin-panel.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'agendar' },
  { path: 'agendar', component: AgendarCitaComponent },
  { path: 'mis-citas', component: MisCitasComponent },
  { path: 'admin', component: AdminPanelComponent },
  { path: '**', redirectTo: 'agendar' }
];
