import { Routes } from '@angular/router';
import { LanguageSelectorComponent } from './features/auth/language-selector/language-selector.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/complaints/dashboard/dashboard.component';
import { ComplaintListComponent } from './features/complaints/complaint-list/complaint-list.component';
import { ComplaintFormComponent } from './features/complaints/complaint-form/complaint-form.component';
import { ComplaintLandingComponent } from './features/complaints/complaint-landing/complaint-landing.component';
import { ComplaintOfficerComponent } from './features/complaints/complaint-officer/complaint-officer.component';
import { ComplaintAdminComponent } from './features/complaints/complaint-admin/complaint-admin.component';
import { ComplaintReviewerComponent } from './features/complaints/complaint-reviewer/complaint-reviewer.component';
import { AdminUserManagementComponent } from './features/admin/admin-user-management/admin-user-management.component';
import { AnnouncementsComponent } from './features/announcements/announcements.component';
import { CertificateLandingComponent } from './features/certificates/certificate-landing/certificate-landing.component';
import { CertificateCitizenComponent } from './features/certificates/certificate-citizen/certificate-citizen.component';
import { CertificateOfficerComponent } from './features/certificates/certificate-officer/certificate-officer.component';
import { CertificateAdminComponent } from './features/certificates/certificate-admin/certificate-admin.component';
import { CertificateReviewerComponent } from './features/certificates/certificate-reviewer/certificate-reviewer.component';
import { CertificateMyApplicationsComponent } from './features/certificates/certificate-my-applications/certificate-my-applications.component';
import { CertificateApplicationDetailsComponent } from './features/certificates/certificate-application-details/certificate-application-details.component';
import { CanRegistrationComponent } from './features/can/can-registration/can-registration.component';
import { CanRecoveryComponent } from './features/can/can-recovery/can-recovery.component';
import { AppLayoutComponent } from './shared/layout/app-layout.component';
import { authChildGuard, authGuard } from './core/guards/auth.guard';
export const routes: Routes = [
  { path: '', redirectTo: 'choose-language', pathMatch: 'full' },
  { path: 'choose-language', component: LanguageSelectorComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'dashboard/admin/citizens', component: AdminUserManagementComponent, data: { userType: 'citizen' } },
      { path: 'dashboard/admin/officers', component: AdminUserManagementComponent, data: { userType: 'officer' } },
      {
        path: 'dashboard/super-admin',
        component: AdminUserManagementComponent,
        data: { userType: 'officer', adminMode: 'super-admin' }
      },
      { path: 'announcements', component: AnnouncementsComponent },
      { path: 'complaints', component: ComplaintLandingComponent },
      { path: 'complaints/citizen', component: ComplaintListComponent },
      { path: 'complaints/officer', component: ComplaintOfficerComponent },
      { path: 'complaints/reviewer', component: ComplaintReviewerComponent },
      { path: 'complaints/admin', component: ComplaintAdminComponent },
      { path: 'create-complaint', component: ComplaintFormComponent },
      {
        path: 'complaint-details/:id',
        loadComponent: () =>
          import('./features/complaints/complaint-detail/complaint-detail.component').then(
            (module) => module.ComplaintDetailComponent
          )
      },
      { path: 'certificates', component: CertificateLandingComponent },
      { path: 'certificates/citizen', redirectTo: 'certificates/my-applications', pathMatch: 'full' },
      { path: 'certificates/apply', component: CertificateCitizenComponent },
      { path: 'certificates/my-applications', component: CertificateMyApplicationsComponent },
      { path: 'certificates/officer', component: CertificateOfficerComponent },
      { path: 'certificates/reviewer', component: CertificateReviewerComponent },
      { path: 'certificates/admin', component: CertificateAdminComponent },
      { path: 'certificates/:id', component: CertificateApplicationDetailsComponent },
      { path: 'can/register', component: CanRegistrationComponent },
      { path: 'can/recover', component: CanRecoveryComponent }
    ]
  }
];
