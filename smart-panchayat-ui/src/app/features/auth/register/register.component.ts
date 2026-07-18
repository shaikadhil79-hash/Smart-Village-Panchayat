import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';
import { MasterService } from '../../../core/services/master.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  readonly registerForm;
  isSubmitting = false;
  isLocating = false;
  private isNavigating = false;

  useGeoLocation = false;
  states: any[] = [];
  districts: any[] = [];
  panchayats: any[] = [];
  villages: any[] = [];
  wards: any[] = [];

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly master: MasterService,
    private readonly router: Router,
    public language: LanguageService,
    private readonly feedback: UiFeedbackService
  ) {
    this.registerForm = this.fb.nonNullable.group({
      name: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', Validators.required],
      password: ['', Validators.required],
      stateId: [null as number | null],
      districtId: [null as number | null],
      panchayatId: [null as number | null],
      villageId: [null as number | null],
      wardId: [null as number | null],
      latitude: [0],
      longitude: [0]
    });
  }

  ngOnInit(): void {
    if (!this.language.hasSelectedLanguage()) {
      setTimeout(() => {
        void this.navigateOnce(['/choose-language'], 'register ngOnInit: no language selected');
      }, 0);
      return;
    }
    this.loadStates();
  }

  toggleMode() {
    this.useGeoLocation = !this.useGeoLocation;

    if (this.useGeoLocation) {
      this.registerForm.patchValue({
        stateId: null,
        districtId: null,
        panchayatId: null,
        villageId: null,
        wardId: null
      });
    }
  }

  loadStates() {
    this.master.getStates().subscribe({
      next: (res) => (this.states = res),
      error: () => this.feedback.error(this.language.text('auth.register.loadStatesFailed'), 'Unable to load locations')
    });
  }

  onStateChange() {
    const stateId = this.registerForm.value.stateId;
    if (!stateId) {
      return;
    }

    this.districts = [];
    this.panchayats = [];
    this.villages = [];
    this.wards = [];

    this.master.getDistricts(stateId).subscribe((res) => (this.districts = res));
  }

  onDistrictChange() {
    const districtId = this.registerForm.value.districtId;
    if (!districtId) {
      return;
    }

    this.panchayats = [];
    this.villages = [];
    this.wards = [];

    this.master.getPanchayats(districtId).subscribe((res) => (this.panchayats = res));
  }

  onPanchayatChange() {
    const panchayatId = this.registerForm.value.panchayatId;
    if (!panchayatId) {
      return;
    }

    this.villages = [];
    this.wards = [];

    this.master.getVillages(panchayatId).subscribe((res) => (this.villages = res));
  }

  onVillageChange() {
    const villageId = this.registerForm.value.villageId;
    if (!villageId) {
      return;
    }

    this.wards = [];
    this.master.getWards(villageId).subscribe((res) => (this.wards = res));
  }

  getLocation() {
    if (!navigator.geolocation) {
      this.feedback.warning(this.language.text('auth.register.geoNotSupported'), 'Location unavailable');
      return;
    }

    this.isLocating = true;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.isLocating = false;
        this.registerForm.patchValue({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        this.feedback.success(this.language.text('auth.register.locationCaptured'), 'Location captured');
      },
      () => {
        this.isLocating = false;
        this.feedback.error(this.language.text('auth.register.geoUnavailable'), 'Location unavailable');
      }
    );
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.feedback.warning('Complete the required registration fields before continuing.', 'Incomplete registration');
      return;
    }

    const value = this.registerForm.getRawValue();
    this.isSubmitting = true;
    this.auth
      .register({
        username: value.name,
        phone: value.phone,
        email: value.email,
        password: value.password,
        stateId: value.stateId,
        districtId: value.districtId,
        panchayatId: value.panchayatId,
        villageId: value.villageId,
        wardId: value.wardId,
        latitude: value.latitude,
        longitude: value.longitude
      })
      .subscribe({
        next: () => {
          this.isSubmitting = false;
          this.feedback.success(this.language.text('auth.register.success'), 'Registration submitted');
        },
        error: () => {
          this.isSubmitting = false;
          this.feedback.error(this.language.text('auth.register.failed'), 'Registration failed');
        }
      });
  }

  private async navigateOnce(commands: string[], source: string): Promise<void> {
    const targetUrl = this.router.serializeUrl(this.router.createUrlTree(commands));

    if (this.isNavigating) {
      console.log('[RouteTrace][Register] Navigation skipped: in progress', {
        source,
        from: this.router.url,
        to: targetUrl
      });
      return;
    }

    if (this.router.url === targetUrl) {
      console.log('[RouteTrace][Register] Navigation skipped: already at target', {
        source,
        targetUrl
      });
      return;
    }

    this.isNavigating = true;
    console.log('[RouteTrace][Register] Navigating', {
      source,
      from: this.router.url,
      to: targetUrl
    });

    try {
      await this.router.navigate(commands);
    } finally {
      this.isNavigating = false;
    }
  }
}
