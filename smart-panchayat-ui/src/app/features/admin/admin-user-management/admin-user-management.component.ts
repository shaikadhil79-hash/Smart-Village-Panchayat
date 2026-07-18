import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiMessageService } from '../../../core/services/api-message.service';
import { AuthService, ManagedUser, UserManagementPayload } from '../../../core/services/auth.service';
import { MasterService } from '../../../core/services/master.service';
import { SessionService } from '../../../core/services/session.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { PageHeaderComponent } from '../../../shared/ui/page-header/page-header.component';

type AdminUserPageType = 'citizen' | 'officer';
type AdminPageMode = 'standard' | 'super-admin';
type LocationOption = { id: number; name: string };
type ManageableRole =
  | 'ADMIN'
  | 'PANCHAYAT_ADMIN'
  | 'MANAGER'
  | 'VERIFIER'
  | 'COLLECTOR'
  | 'SERVICE'
  | 'WORKER'
  | 'STAFF'
  | 'VOLUNTEER'
  | 'USER';

@Component({
  selector: 'app-admin-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './admin-user-management.component.html',
  styleUrl: './admin-user-management.component.css'
})
export class AdminUserManagementComponent implements OnInit {
  pageType: AdminUserPageType = 'citizen';
  pageMode: AdminPageMode = 'standard';
  form: UserManagementPayload = this.createEmptyUserForm();
  users: ManagedUser[] = [];
  selectedRowId: number | string | null = null;
  selectedId: number | string | null = null;
  selectedRoleFilter = 'ALL';
  currentCreator: ManagedUser | null = null;

  states: LocationOption[] = [];
  districts: LocationOption[] = [];
  panchayats: LocationOption[] = [];
  villages: LocationOption[] = [];
  wards: LocationOption[] = [];

  loading = false;
  saving = false;
  message = '';
  messageTone: 'info' | 'success' | 'error' = 'info';
  readonly hierarchyRoles: ManageableRole[] = [
    'PANCHAYAT_ADMIN',
    'MANAGER',
    'VERIFIER',
    'STAFF',
    'WORKER',
    'SERVICE',
    'COLLECTOR',
    'VOLUNTEER',
    'USER'
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private masterService: MasterService,
    public session: SessionService,
    private apiMessage: ApiMessageService,
    private readonly feedback: UiFeedbackService
  ) {}

  ngOnInit() {
    const routeType = this.activatedRoute.snapshot.data['userType'];
    const routeMode = this.activatedRoute.snapshot.data['adminMode'];
    this.pageType = routeType === 'officer' ? 'officer' : 'citizen';
    this.pageMode = routeMode === 'super-admin' ? 'super-admin' : 'standard';
    this.form.role = this.pageType === 'officer' ? this.manageableRoleOptions[0] : null;

    if (!this.canAccessPage) {
      return;
    }

    if (this.isPanchayatScopedCreator) {
      this.loadCreatorScope();
      return;
    }

    this.loadStates();
    this.loadUsers();
  }

  get canAccessPage() {
    return this.pageMode === 'super-admin' ? this.session.canUseSuperAdminControls : this.session.canManageUsers;
  }

  get isPanchayatScopedCreator() {
    return ['PANCHAYAT_ADMIN', 'MANAGER'].includes(this.session.rawRole);
  }

  get pageTitle() {
    if (this.pageMode === 'super-admin') {
      return 'Super Admin Control';
    }

    return this.pageType === 'officer' ? 'Hierarchy Management' : 'Citizen Management';
  }

  get pageSubtitle() {
    if (this.pageMode === 'super-admin') {
      return 'Create system-wide admins and higher hierarchy roles, then manage the accounts from one governance page.';
    }

    if (this.isPanchayatScopedCreator) {
      return 'Your state, district, and panchayat stay locked to your own jurisdiction. Choose only the village and ward inside that panchayat.';
    }

    return this.pageType === 'officer'
      ? 'Create lower hierarchy roles with location mapping that matches the current signed-in authority.'
      : 'Create citizen accounts with mapped location dropdowns and manage existing citizens.';
  }

  get createButtonLabel() {
    return this.pageType === 'officer'
      ? `Create ${this.formatRoleLabel(this.selectedHierarchyRole)}`
      : 'Create Citizen';
  }

  get emptyStateLabel() {
    return this.pageType === 'officer' ? 'No hierarchy accounts found.' : 'No citizens found.';
  }

  get currentRoleFilter() {
    return this.pageType === 'officer' ? 'STAFF' : 'CITIZEN';
  }

  get selectedHierarchyRole(): ManageableRole {
    const role = (this.form.role || 'STAFF').toUpperCase() as ManageableRole;
    return this.manageableRoleOptions.includes(role) ? role : (this.manageableRoleOptions[0] as ManageableRole);
  }

  get selectedLocationScopeRole() {
    return this.pageType === 'officer' ? this.selectedHierarchyRole : 'CITIZEN';
  }

  get needsVillageSelection() {
    return !this.isPanchayatLevelRole(this.selectedLocationScopeRole);
  }

  get needsWardSelection() {
    return !this.isPanchayatLevelRole(this.selectedLocationScopeRole);
  }

  get manageableRoleOptions() {
    if (this.pageMode === 'super-admin') {
      return ['ADMIN', ...this.hierarchyRoles.filter((role) => role !== 'USER')] as ManageableRole[];
    }

    if (this.session.rawRole === 'SUPER_ADMIN') {
      return ['PANCHAYAT_ADMIN', ...this.hierarchyRoles.filter((role) => role !== 'PANCHAYAT_ADMIN')] as ManageableRole[];
    }

    if (this.session.rawRole === 'ADMIN') {
      return [...this.hierarchyRoles];
    }

    if (this.session.rawRole === 'PANCHAYAT_ADMIN') {
      return this.hierarchyRoles.filter((role) => role !== 'PANCHAYAT_ADMIN');
    }

    if (this.session.rawRole === 'MANAGER') {
      return ['STAFF', 'WORKER', 'SERVICE', 'COLLECTOR', 'VOLUNTEER', 'USER'];
    }

    return ['USER'] as ManageableRole[];
  }

  get roleFilterOptions() {
    return ['ALL', ...this.manageableRoleOptions];
  }

  goToDashboard() {
    this.router.navigateByUrl('/dashboard');
  }

  goToOtherPage() {
    if (this.pageMode === 'super-admin') {
      this.router.navigateByUrl('/dashboard/admin/citizens');
      return;
    }

    this.router.navigateByUrl(this.pageType === 'officer' ? '/dashboard/admin/citizens' : '/dashboard/admin/officers');
  }

  loadStates() {
    this.masterService.getStates().subscribe({
      next: (response) => {
        this.states = response ?? [];
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load states.');
      }
    });
  }

  onStateChange(stateId: number | null = this.form.stateId ?? null) {
    this.form.stateId = stateId;
    this.form.districtId = null;
    this.form.panchayatId = null;
    this.form.villageId = null;
    this.form.wardId = null;
    this.districts = [];
    this.panchayats = [];
    this.villages = [];
    this.wards = [];

    if (!stateId) {
      return;
    }

    this.masterService.getDistricts(stateId).subscribe({
      next: (response) => {
        this.districts = response ?? [];
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load districts.');
      }
    });
  }

  onDistrictChange(districtId: number | null = this.form.districtId ?? null) {
    this.form.districtId = districtId;
    this.form.panchayatId = null;
    this.form.villageId = null;
    this.form.wardId = null;
    this.panchayats = [];
    this.villages = [];
    this.wards = [];

    if (!districtId) {
      return;
    }

    this.masterService.getPanchayats(districtId).subscribe({
      next: (response) => {
        this.panchayats = response ?? [];
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load panchayats.');
      }
    });
  }

  onPanchayatChange(panchayatId: number | null = this.form.panchayatId ?? null) {
    this.form.panchayatId = panchayatId;
    this.form.villageId = null;
    this.form.wardId = null;
    this.villages = [];
    this.wards = [];

    if (!panchayatId) {
      return;
    }

    this.masterService.getVillages(panchayatId).subscribe({
      next: (response) => {
        this.villages = response ?? [];
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load villages.');
      }
    });
  }

  onVillageChange(villageId: number | null = this.form.villageId ?? null) {
    this.form.villageId = villageId;
    this.form.wardId = null;
    this.wards = [];

    if (!villageId) {
      return;
    }

    this.masterService.getWards(villageId).subscribe({
      next: (response) => {
        this.wards = response ?? [];
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load wards.');
      }
    });
  }

  submit() {
    const payload = this.normalizePayload();
    if (!payload) {
      this.messageTone = 'error';
      this.message = `Fill in username, phone, email, password, role, and location to create the ${this.pageType}.`;
      this.feedback.warning(this.message, 'Missing account details');
      return;
    }

    this.saving = true;
    this.message = '';

    const request =
      this.pageType === 'officer'
        ? this.selectedHierarchyRole === 'STAFF'
          ? this.authService.createOfficer(payload)
          : this.authService.createHierarchyUser(payload)
        : this.authService.createCitizen(payload);

    request.subscribe({
      next: (response) => {
        this.saving = false;
        this.messageTone = 'success';
        this.message = this.apiMessage.getSuccessMessage(
          response,
          `${this.pageType === 'officer' ? this.formatRoleLabel(this.selectedHierarchyRole) : 'Citizen'} created successfully.`
        );
        this.feedback.success(this.message, 'Account created');
        this.form = this.createEmptyUserForm();
        this.districts = [];
        this.panchayats = [];
        this.villages = [];
        this.wards = [];
        this.form.role = this.pageType === 'officer' ? this.manageableRoleOptions[0] : null;
        if (this.isPanchayatScopedCreator) {
          this.form.stateId = this.currentCreator?.stateId ?? null;
          this.form.districtId = this.currentCreator?.districtId ?? null;
          this.form.panchayatId = this.currentCreator?.panchayatId ?? null;
          this.loadScopedLocations();
        } else {
          this.loadStates();
        }
        this.loadUsers();
      },
      error: (error) => {
        this.saving = false;
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(
          error,
          `Unable to create the ${this.pageType === 'officer' ? this.formatRoleLabel(this.selectedHierarchyRole) : this.pageType}.`
        );
        this.feedback.error(this.message, 'Create failed');
      }
    });
  }

  loadUsers() {
    if (!this.canAccessPage) {
      this.users = [];
      this.loading = false;
      return;
    }

    this.loading = true;

    this.authService.getAllUsers().subscribe({
      next: (response) => {
        const normalizedFilter = this.selectedRoleFilter.toUpperCase();
        this.users = (response ?? []).filter((user) => {
          const userRole = (user.role || '').toUpperCase();
          const samePanchayat =
            !this.isPanchayatScopedCreator || !this.currentCreator?.panchayatId || user.panchayatId === this.currentCreator.panchayatId;

          if (!samePanchayat) {
            return false;
          }

          if (this.pageType === 'citizen') {
            return userRole === this.currentRoleFilter;
          }

          return normalizedFilter === 'ALL'
            ? this.manageableRoleOptions.includes(userRole as ManageableRole)
            : userRole === normalizedFilter;
        });
        this.selectedId = this.users.find((user) => user.id === this.selectedId)?.id ?? this.users[0]?.id ?? null;
        this.selectedRowId = this.selectedId;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, `Unable to load ${this.pageType} accounts.`);
      }
    });
  }

  deleteUser(user: ManagedUser) {
    const label = this.pageType === 'officer' ? 'Officer' : 'Citizen';
    this.feedback
      .confirm({
        title: `Delete ${label}`,
        message: `Delete ${label} "${user.name}"?`,
        confirmLabel: 'Delete',
        tone: 'danger'
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.authService.deleteUser(user.id).subscribe({
          next: (response) => {
            this.messageTone = 'success';
            this.message = this.apiMessage.getSuccessMessage(response, `${label} deleted successfully.`);
            this.feedback.success(this.message, 'Account deleted');
            this.loadUsers();
          },
          error: (error) => {
            this.messageTone = 'error';
            this.message = this.apiMessage.getErrorMessage(error, `Unable to delete the ${this.pageType}.`);
            this.feedback.error(this.message, 'Delete failed');
          }
        });
      });
  }

  onRoleFilterChange() {
    this.loadUsers();
  }

  selectRow(row: ManagedUser, index?: number) {
    this.selectedId = row.id ?? index ?? null;
    this.selectedRowId = row.id ?? index ?? null;
  }

  getRowId(row: ManagedUser, index: number) {
    return row?.id ?? index;
  }

  onCreateRoleChange(role: string | null) {
    this.form.role = role || this.manageableRoleOptions[0];
    if (this.isPanchayatLevelRole(this.form.role)) {
      this.form.villageId = null;
      this.form.wardId = null;
      this.wards = [];
    }
  }

  formatRoleLabel(role?: string | null) {
    const normalized = (role || '').toUpperCase();
    return normalized ? normalized.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Role';
  }

  private normalizePayload(): UserManagementPayload | null {
    const username = this.form.username?.trim();
    const phone = this.form.phone?.trim();
    const email = this.form.email?.trim();
    const password = this.form.password?.trim();

    if (
      !username ||
      !phone ||
      !email ||
      !password ||
      (this.pageType === 'officer' && !this.selectedHierarchyRole) ||
      !this.form.stateId ||
      !this.form.districtId ||
      !this.form.panchayatId ||
      (this.needsVillageSelection && !this.form.villageId) ||
      (this.needsWardSelection && !this.form.wardId)
    ) {
      return null;
    }

    return {
      username,
      phone,
      email,
      password,
      role: this.pageType === 'officer' ? this.selectedHierarchyRole : null,
      stateId: this.isPanchayatScopedCreator ? this.currentCreator?.stateId ?? this.form.stateId : this.form.stateId,
      districtId: this.isPanchayatScopedCreator ? this.currentCreator?.districtId ?? this.form.districtId : this.form.districtId,
      panchayatId: this.isPanchayatScopedCreator ? this.currentCreator?.panchayatId ?? this.form.panchayatId : this.form.panchayatId,
      villageId: this.needsVillageSelection ? this.form.villageId : null,
      wardId: this.needsWardSelection ? this.form.wardId : null,
      latitude: null,
      longitude: null
    };
  }

  private loadCreatorScope() {
    this.authService.getUserById(this.session.userId).subscribe({
      next: (user) => {
        this.currentCreator = user;
        this.form.stateId = user.stateId ?? null;
        this.form.districtId = user.districtId ?? null;
        this.form.panchayatId = user.panchayatId ?? null;
        this.loadStates();
        this.loadScopedLocations();
        this.loadUsers();
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load your panchayat scope.');
      }
    });
  }

  private loadScopedLocations() {
    if (!this.currentCreator?.stateId || !this.currentCreator?.districtId || !this.currentCreator?.panchayatId) {
      return;
    }

    this.masterService.getDistricts(this.currentCreator.stateId).subscribe({
      next: (districts) => {
        this.districts = districts ?? [];
        this.form.districtId = this.currentCreator?.districtId ?? null;

        this.masterService.getPanchayats(this.currentCreator?.districtId ?? 0).subscribe({
          next: (panchayats) => {
            this.panchayats = panchayats ?? [];
            this.form.panchayatId = this.currentCreator?.panchayatId ?? null;

            this.masterService.getVillages(this.currentCreator?.panchayatId ?? 0).subscribe({
              next: (villages) => {
                this.villages = villages ?? [];
              },
              error: (error) => {
                this.messageTone = 'error';
                this.message = this.apiMessage.getErrorMessage(error, 'Unable to load villages in your panchayat.');
              }
            });
          },
          error: (error) => {
            this.messageTone = 'error';
            this.message = this.apiMessage.getErrorMessage(error, 'Unable to load panchayats in your district.');
          }
        });
      },
      error: (error) => {
        this.messageTone = 'error';
        this.message = this.apiMessage.getErrorMessage(error, 'Unable to load districts in your state.');
      }
    });
  }

  private createEmptyUserForm(): UserManagementPayload {
    return {
      username: '',
      phone: '',
      email: '',
      password: '',
      role: null,
      stateId: null,
      districtId: null,
      panchayatId: null,
      villageId: null,
      wardId: null,
      latitude: null,
      longitude: null
    };
  }

  private isPanchayatLevelRole(role?: string | null) {
    return ['PANCHAYAT_ADMIN', 'MANAGER'].includes((role || '').toUpperCase());
  }
}
