import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '../../../core/services/session.service';

@Component({
  selector: 'app-certificate-landing',
  standalone: true,
  template: ''
})
export class CertificateLandingComponent implements OnInit {
  constructor(private router: Router, private session: SessionService) {}

  ngOnInit() {
    this.router.navigateByUrl(this.session.certificateHomeRoute);
  }
}
