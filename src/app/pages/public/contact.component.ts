import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '../../core/services/ui.service';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-heading">{{ t('contact.title') }}</h1>
        <p class="mt-2 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-10 grid gap-8 lg:grid-cols-5">
        <div class="lg:col-span-3">
          <div class="surface-card rounded-2xl border p-6">
            <form class="space-y-4" [formGroup]="form" (ngSubmit)="submit()">
              <div class="grid gap-4 sm:grid-cols-2">
                <app-form-field name="name" [label]="t('contact.name')" [control]="$any(form.controls.name)" [errorText]="t('contact.errors.name')" />
                <app-form-field name="email" type="email" [label]="t('contact.email')" [control]="$any(form.controls.email)" [errorText]="t('contact.errors.email')" />
              </div>
              <app-form-field name="subject" [label]="t('contact.subject')" [control]="$any(form.controls.subject)" />
              <app-form-field name="message" control-type="textarea" [rows]="5" [label]="t('contact.message')" [control]="$any(form.controls.message)" [errorText]="t('contact.errors.message')" />
              <button
                type="submit"
                class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <app-icon name="mail" [size]="16" /> {{ t('contact.send') }}
              </button>
            </form>
          </div>
        </div>

        <div class="lg:col-span-2">
          <div class="surface-card rounded-2xl border p-6">
            <h2 class="text-base font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
            <ul class="mt-4 space-y-4">
              @for (i of info(); track i.icon) {
                <li class="flex items-center gap-3">
                  <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <app-icon [name]="i.icon" [size]="18" />
                  </span>
                  <span class="text-sm text-body">{{ i.text }}</span>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: [''],
    message: ['', Validators.required],
  });

  readonly info = () => [
    { icon: 'map-pin', text: this.transloco.translate('contact.address') },
    { icon: 'mail', text: 'contato@graficaexpress.com' },
    { icon: 'phone', text: '(11) 4000-1000' },
    { icon: 'clock', text: this.transloco.translate('contact.hours') },
  ];

  constructor() {
    usePageTitle('contact.title');
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('contact.sent'));
    this.form.reset();
  }
}
