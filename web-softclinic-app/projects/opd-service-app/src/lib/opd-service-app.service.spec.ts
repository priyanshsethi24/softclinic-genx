import { TestBed } from '@angular/core/testing';

import { OpdServiceAppService } from './opd-service-app.service';

describe('OpdServiceAppService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: OpdServiceAppService = TestBed.get(OpdServiceAppService);
    expect(service).toBeTruthy();
  });
});
