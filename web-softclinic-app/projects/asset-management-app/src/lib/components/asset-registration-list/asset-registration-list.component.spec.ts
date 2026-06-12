import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetRegistrationListComponent } from './asset-registration-list.component';

describe('AssetRegistrationListComponent', () => {
  let component: AssetRegistrationListComponent;
  let fixture: ComponentFixture<AssetRegistrationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetRegistrationListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssetRegistrationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
