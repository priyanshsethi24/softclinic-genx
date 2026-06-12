import { TestBed } from '@angular/core/testing';

import { ComplaintServiceAppService } from './complaint-service-app.service';

describe('ComplaintServiceAppService', () => {
  let service: ComplaintServiceAppService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ComplaintServiceAppService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
