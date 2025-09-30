import { Injectable, signal, TemplateRef } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly headerTemplate = signal<TemplateRef<any> | null>(null);
  readonly showUnitSelect = signal<boolean>(true);

  setHeader(template: TemplateRef<any> | null) {
    this.headerTemplate.set(template);
  }

  setShowUnitSelect(show: boolean) {
    this.showUnitSelect.set(show);
  }

}
