import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { SessionService } from '../../core/services/session.service';
import { NavbarComponent } from './navbar/navbar.component';
import { SidebarComponent } from './sidebar/sidebar.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, NavbarComponent],
  templateUrl: './app-layout.component.html',
  styleUrl: './app-layout.component.css'
})
export class AppLayoutComponent implements OnInit {
  isMobileSidebarOpen = false;
  isCompactViewport = false;
  isSidebarCollapsed = false;
  currentUrl = '';

  constructor(
    private readonly router: Router,
    public readonly session: SessionService
  ) {}

  ngOnInit(): void {
    this.updateViewportState();
    this.currentUrl = this.router.url;

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.currentUrl = (event as NavigationEnd).urlAfterRedirects;
        this.isMobileSidebarOpen = false;
      });
  }

  toggleSidebar(): void {
    if (this.isCompactViewport) {
      this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
      return;
    }

    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  toggleMobileSidebar(): void {
    this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
  }

  closeMobileSidebar(): void {
    this.isMobileSidebarOpen = false;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateViewportState();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isMobileSidebarOpen = false;
  }

  private updateViewportState(): void {
    this.isCompactViewport = window.innerWidth < 1024;
    if (!this.isCompactViewport) {
      this.isMobileSidebarOpen = false;
    }
  }
}
