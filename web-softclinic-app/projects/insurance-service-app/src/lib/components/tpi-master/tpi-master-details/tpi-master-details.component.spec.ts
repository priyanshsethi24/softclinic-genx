import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TpiMasterDetailsComponent } from './tpi-master-details.component';

describe('TpiMasterDetailsComponent', () => {
  let component: TpiMasterDetailsComponent;
  let fixture: ComponentFixture<TpiMasterDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TpiMasterDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TpiMasterDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
