import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IdentificationTypessDetailComponent } from './identification-typess-detail.component';

describe('IdentificationTypessDetailComponent', () => {
  let component: IdentificationTypessDetailComponent;
  let fixture: ComponentFixture<IdentificationTypessDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IdentificationTypessDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IdentificationTypessDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
