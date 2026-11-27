import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="flex min-h-screen flex-col items-center justify-center px-4 text-center" style="background-color: var(--tx-body-bg)">
      <span class="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <app-icon name="printer" [size]="40" />
      </span>
      <p class="mt-8 text-6xl font-bold text-heading">404</p>
      <h1 class="mt-3 text-xl font-semibold text-heading">{{ t('notFound.title') }}</h1>
      <p class="mt-2 max-w-sm text-sm text-muted">{{ t('notFound.subtitle') }}</p>
      <div class="mt-8 flex gap-3">
        <a routerLink="/" class="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
          <app-icon name="arrow-left" [size]="16" /> {{ t('notFound.home') }}
        </a>
        @if (isAuth()) {
          <a routerLink="/app" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('notFound.dashboard') }}
          </a>
        }
      </div>
    </div>
  `,
})
export class NotFoundPageComponent {
  private auth = inject(AuthService);
  readonly isAuth = this.auth.isAuthenticated;

  constructor() {
    usePageTitle('notFound.title');
  }
}
