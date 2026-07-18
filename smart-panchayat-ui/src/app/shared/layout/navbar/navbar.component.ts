import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NavigationEnd, Router } from '@angular/router';
import { Subject, filter, interval, merge, of, switchMap, takeUntil } from 'rxjs';
import { LanguageService } from '../../../core/services/language.service';
import { NotificationItem, NotificationService } from '../../../core/services/notification.service';
import { SessionService } from '../../../core/services/session.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  @Input() isCompactViewport = false;
  @Input() isSidebarCollapsed = false;
  @Output() menuToggle = new EventEmitter<void>();

  unreadCount = 0;
  notifications: NotificationItem[] = [];
  isNotificationOpen = false;
  isProfileMenuOpen = false;
  pageTitle = 'Dashboard';
  pageSection = 'Workspace';

  private readonly destroy$ = new Subject<void>();
  private readonly labels = {
    search: { en: 'Search modules, cases, or records' },
    notifications: { en: 'Notifications' },
    unread: { en: 'unread' },
    noNotifications: { en: 'No notifications yet.' },
    logout: { en: 'Log Out' },
    openComplaint: { en: 'Open Complaint' },
    openCertificate: { en: 'Open Certificate' }
  } as const;

  constructor(
    public readonly session: SessionService,
    public readonly language: LanguageService,
    private readonly router: Router,
    private readonly notificationService: NotificationService,
    private readonly hostElement: ElementRef<HTMLElement>
  ) {}

  ngOnInit(): void {
    this.updatePageMeta(this.router.url);

    merge(
      of(null),
      interval(60000),
      this.router.events.pipe(filter((event) => event instanceof NavigationEnd))
    )
      .pipe(
        switchMap(() => this.notificationService.getUnreadCount()),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (count) => {
          this.unreadCount = count;
        },
        error: () => {
          this.unreadCount = 0;
        }
      });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event) => {
        this.updatePageMeta(event.urlAfterRedirects);
        this.isNotificationOpen = false;
        this.isProfileMenuOpen = false;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  t(key: keyof typeof this.labels): string {
    const entry = this.labels[key] as { en: string; ta?: string; hi?: string };
    return entry[this.language.currentLanguage] ?? entry.en;
  }

  openComplaintArea(): void {
    void this.router.navigateByUrl(this.session.complaintHomeRoute);
  }

  openCertificateArea(): void {
    void this.router.navigateByUrl(this.session.certificateHomeRoute);
  }

  toggleNotifications(): void {
    this.isProfileMenuOpen = false;
    this.isNotificationOpen = !this.isNotificationOpen;

    if (this.isNotificationOpen) {
      this.loadNotifications();
      this.markNotificationsAsRead();
    }
  }

  toggleProfileMenu(): void {
    this.isNotificationOpen = false;
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  logout(): void {
    this.session.clearSession();
    void this.router.navigate(['/login']);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isNotificationOpen = false;
    this.isProfileMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    if (!target || this.hostElement.nativeElement.contains(target)) {
      return;
    }

    this.isNotificationOpen = false;
    this.isProfileMenuOpen = false;
  }

  private updatePageMeta(url: string): void {
    const mappings = [
      { match: '/dashboard/super-admin', title: 'Roles / Hierarchy', section: 'Administration' },
      { match: '/dashboard/admin/officers', title: 'Roles / Hierarchy', section: 'Administration' },
      { match: '/dashboard/admin/citizens', title: 'Users', section: 'Administration' },
      { match: '/complaints', title: 'Complaints', section: 'Management' },
      { match: '/certificates', title: 'Certificates', section: 'Management' },
      { match: '/announcements', title: 'Announcements', section: 'Communication' },
      { match: '/can/register', title: 'CAN Registration', section: 'Services' },
      { match: '/can/recover', title: 'CAN Recovery', section: 'Services' },
      { match: '/dashboard', title: 'Dashboard', section: 'Workspace' }
    ];

    const resolved = mappings.find((item) => url.startsWith(item.match)) ?? mappings[mappings.length - 1];
    this.pageTitle = resolved.title;
    this.pageSection = resolved.section;
  }

  private loadNotifications(): void {
    this.notificationService
      .getMyNotifications()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (notifications) => {
          this.notifications = notifications.slice(0, 8);
        },
        error: () => {
          this.notifications = [];
        }
      });
  }

  private markNotificationsAsRead(): void {
    if (this.unreadCount <= 0) {
      return;
    }

    this.notificationService
      .markAllAsRead()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.unreadCount = 0;
          this.notifications = this.notifications.map((notification) => ({
            ...notification,
            read: true
          }));
        },
        error: () => undefined
      });
  }
}
