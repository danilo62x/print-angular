import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, TabItem } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { usePageTitle } from '../../core/page-title';

type NotifKey = 'newOrder' | 'newQuote' | 'stageChange' | 'marketing';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [NgTemplateOutlet, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-5">
        <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.profileName') }}</label>
                    <input [value]="auth.user()?.name || ''" [class]="fieldCls" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.profileEmail') }}</label>
                    <input type="email" [value]="auth.user()?.email || ''" [class]="fieldCls" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.profileRole') }}</label>
                    <input [value]="auth.user()?.role || ''" [class]="fieldCls" />
                  </div>
                </div>
                <ng-container *ngTemplateOutlet="saveBtn"></ng-container>
              </div>
            }
            @case (1) {
              <div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.shopName') }}</label>
                    <input value="Gráfica Express" [class]="fieldCls" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.shopPhone') }}</label>
                    <input value="(11) 4000-1000" [class]="fieldCls" />
                  </div>
                  <div class="space-y-1.5 sm:col-span-2">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.shopAddress') }}</label>
                    <input value="Av. da Impressão, 1000 — São Paulo, SP" [class]="fieldCls" />
                  </div>
                </div>
                <ng-container *ngTemplateOutlet="saveBtn"></ng-container>
              </div>
            }
            @case (2) {
              <div>
                <p class="mb-4 text-sm text-muted">{{ t('settings.pricingIntro') }}</p>
                <div class="grid gap-4 sm:grid-cols-3">
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.pricingMargin') }}</label>
                    <input type="number" value="35" [class]="fieldCls" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.pricingUrgent') }}</label>
                    <input type="number" value="20" [class]="fieldCls" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="block text-sm font-medium text-heading">{{ t('settings.pricingMinOrder') }}</label>
                    <input type="number" value="50" [class]="fieldCls" />
                  </div>
                </div>
                <ng-container *ngTemplateOutlet="saveBtn"></ng-container>
              </div>
            }
            @case (3) {
              <div>
                <ul class="divide-y divide-themed">
                  @for (row of notifRows; track row.key) {
                    <li class="flex items-center justify-between py-4">
                      <span class="text-sm text-body">{{ t(row.label) }}</span>
                      <app-switch-toggle [checked]="notifs()[row.key]" (changed)="setNotif(row.key, $event)" />
                    </li>
                  }
                </ul>
                <ng-container *ngTemplateOutlet="saveBtn"></ng-container>
              </div>
            }
          }
        </app-tabs>
      </div>

      <ng-template #saveBtn>
        <div class="mt-6 flex justify-end">
          <button
            type="button"
            (click)="ui.notifySuccess(transloco.translate('settings.saved'))"
            class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('common.save') }}
          </button>
        </div>
      </ng-template>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  auth = inject(AuthService);
  ui = inject(UiService);
  transloco = inject(TranslocoService);

  readonly fieldCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body';

  readonly tab = signal(0);
  readonly notifs = signal<Record<NotifKey, boolean>>({
    newOrder: true,
    newQuote: true,
    stageChange: true,
    marketing: false,
  });

  readonly notifRows: { key: NotifKey; label: string }[] = [
    { key: 'newOrder', label: 'settings.notifNewOrder' },
    { key: 'newQuote', label: 'settings.notifNewQuote' },
    { key: 'stageChange', label: 'settings.notifStageChange' },
    { key: 'marketing', label: 'settings.notifMarketing' },
  ];

  readonly tabs = (): TabItem[] => [
    { label: this.transloco.translate('settings.tabProfile'), icon: 'user' },
    { label: this.transloco.translate('settings.tabShop'), icon: 'printer' },
    { label: this.transloco.translate('settings.tabPricing'), icon: 'dollar' },
    { label: this.transloco.translate('settings.tabNotifications'), icon: 'bell' },
  ];

  constructor() {
    usePageTitle('settings.title');
  }

  setNotif(key: NotifKey, value: boolean) {
    this.notifs.update((s) => ({ ...s, [key]: value }));
  }
}
