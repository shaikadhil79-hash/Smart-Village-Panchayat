import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  styles: [
    `
      :host ::ng-deep [page-header-actions] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 0.75rem;
      }
    `
  ],
  template: `
    <section
      class="flex flex-col gap-4 rounded-[1.75rem] border border-slate-200 bg-white px-5 py-5 shadow-sm md:flex-row md:items-start md:justify-between md:px-6"
    >
      <div class="min-w-0">
        <h1 class="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{{ title }}</h1>
        @if (subtitle) {
          <p class="mt-2 max-w-3xl text-sm leading-6 text-slate-500 sm:text-base">{{ subtitle }}</p>
        }
      </div>

      <div class="flex flex-wrap items-center gap-3 md:justify-end">
        <ng-content select="[page-header-actions]"></ng-content>
      </div>
    </section>
  `
})
export class PageHeaderComponent {
  @Input({ required: true }) title = '';
  @Input() subtitle = '';
}
