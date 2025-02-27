import { TestBed } from '@angular/core/testing';

import { MenuRoleIconService } from './menu-role-icon.service';

describe('MenuRoleIconService', () => {
  let service: MenuRoleIconService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MenuRoleIconService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
