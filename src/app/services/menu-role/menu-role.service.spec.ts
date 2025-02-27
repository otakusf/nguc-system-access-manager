import { TestBed } from '@angular/core/testing';

import { MenuRoleService } from './menu-role.service';

describe('MenuRoleService', () => {
  let service: MenuRoleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MenuRoleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
