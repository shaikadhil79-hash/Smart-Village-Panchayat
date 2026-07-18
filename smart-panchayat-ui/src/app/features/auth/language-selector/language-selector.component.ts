import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Router } from '@angular/router';
import {
  AVAILABLE_LANGUAGES,
  LanguageService,
  SupportedLanguage
} from '../../../core/services/language.service';

@Component({
  selector: 'app-language-selector',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './language-selector.component.html',
  styleUrl: './language-selector.component.css'
})
export class LanguageSelectorComponent {
  readonly languages = AVAILABLE_LANGUAGES;
  private isNavigating = false;

  constructor(
    private readonly router: Router,
    public language: LanguageService
  ) {}

  chooseLanguage(selectedLanguage: SupportedLanguage): void {
    this.language.setLanguage(selectedLanguage);
  }

  goToLogin(): void {
    if (!this.language.hasSelectedLanguage()) {
      return;
    }
    void this.navigateOnce(['/login'], 'continue-login click');
  }

  goToRegister(): void {
    if (!this.language.hasSelectedLanguage()) {
      return;
    }
    void this.navigateOnce(['/register'], 'continue-register click');
  }

  private async navigateOnce(commands: string[], source: string): Promise<void> {
    const targetUrl = this.router.serializeUrl(this.router.createUrlTree(commands));

    if (this.isNavigating) {
      console.log('[RouteTrace][LanguageSelector] Navigation skipped: in progress', {
        source,
        from: this.router.url,
        to: targetUrl
      });
      return;
    }

    if (this.router.url === targetUrl) {
      console.log('[RouteTrace][LanguageSelector] Navigation skipped: already at target', {
        source,
        targetUrl
      });
      return;
    }

    this.isNavigating = true;
    console.log('[RouteTrace][LanguageSelector] Navigating', {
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
