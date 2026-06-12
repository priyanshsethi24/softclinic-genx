import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IdentificationTypessComponent } from './identification-typess.component';

describe('IdentificationTypessComponent', () => {
  let component: IdentificationTypessComponent;
  let fixture: ComponentFixture<IdentificationTypessComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IdentificationTypessComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IdentificationTypessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
