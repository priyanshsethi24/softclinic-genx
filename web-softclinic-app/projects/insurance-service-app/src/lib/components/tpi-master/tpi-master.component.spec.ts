import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TpiMasterComponent } from './tpi-master.component';

describe('TpiMasterComponent', () => {
  let component: TpiMasterComponent;
  let fixture: ComponentFixture<TpiMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TpiMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TpiMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
