import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WardWiseBedInformationListComponent } from './ward-wise-bed-information-list.component';

describe('WardWiseBedInformationListComponent', () => {
  let component: WardWiseBedInformationListComponent;
  let fixture: ComponentFixture<WardWiseBedInformationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WardWiseBedInformationListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WardWiseBedInformationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
