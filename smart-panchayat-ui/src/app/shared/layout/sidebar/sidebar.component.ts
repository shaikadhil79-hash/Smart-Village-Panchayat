import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { LanguageService } from '../../../core/services/language.service';
import { SessionService } from '../../../core/services/session.service';

interface SidebarItem {
  label: string;
  icon: string;
  route: string;
  active: boolean;
}

interface SidebarGroup {
  label: string;
  items: SidebarItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  @Input() currentUrl = '';
  @Input() isCompactViewport = false;
  @Input() isCollapsed = false;
  @Input() isOpen = false;
  @Output() navigate = new EventEmitter<void>();

  private readonly labels = {
    brand: { en: 'Smart Panchayat' },
    platform: { en: 'Government SaaS' },
    dashboard: { en: 'Dashboard' },
    management: { en: 'Management' },
    complaints: { en: 'Complaints' },
    certificates: { en: 'Certificates' },
    communication: { en: 'Communication' },
    announcements: { en: 'Announcements' },
    administration: { en: 'Administration' },
    users: { en: 'Users' },
    hierarchy: { en: 'Roles / Hierarchy' },
    workspace: { en: 'Workspace' }
  } as const;

  constructor(
    public readonly session: SessionService,
    public readonly language: LanguageService
  ) {}

  get navGroups(): SidebarGroup[] {
    const groups: SidebarGroup[] = [
      {
        label: this.t('workspace'),
        items: [this.createItem('dashboard', 'dashboard', '/dashboard', ['/dashboard'], true)]
      },
      {
        label: this.t('management'),
        items: [
          this.createItem('complaints', 'report_problem', this.session.complaintHomeRoute, ['/complaints']),
          this.createItem('certificates', 'description', this.session.certificateHomeRoute, ['/certificates'])
        ]
      },
      {
        label: this.t('communication'),
        items: [this.createItem('announcements', 'campaign', '/announcements', ['/announcements'])]
      }
    ];

    if (this.session.canManageUsers) {
      groups.push({
        label: this.t('administration'),
        items: [
          this.createItem('users', 'people', '/dashboard/admin/citizens', ['/dashboard/admin/citizens']),
          this.createItem(
            'hierarchy',
            'account_tree',
            this.session.canUseSuperAdminControls ? '/dashboard/super-admin' : '/dashboard/admin/officers',
            ['/dashboard/admin/officers', '/dashboard/super-admin']
          )
        ]
      });
    }

    return groups;
  }

  t(key: keyof typeof this.labels): string {
    const entry = this.labels[key] as { en: string; ta?: string; hi?: string };
    return entry[this.language.currentLanguage] ?? entry.en;
  }

  onNavigate(): void {
    this.navigate.emit();
  }

  private createItem(
    labelKey: keyof typeof this.labels,
    icon: string,
    route: string,
    matchRoutes: string[],
    exact = false
  ): SidebarItem {
    return {
      label: this.t(labelKey),
      icon,
      route,
      active: exact ? this.currentUrl === route : matchRoutes.some((segment) => this.currentUrl.startsWith(segment))
    };
  }
}
