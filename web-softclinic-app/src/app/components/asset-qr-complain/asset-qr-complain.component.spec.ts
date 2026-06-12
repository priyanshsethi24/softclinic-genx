import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetQRComplainComponent } from './asset-qr-complain.component';

describe('AssetQRComplainComponent', () => {
  let component: AssetQRComplainComponent;
  let fixture: ComponentFixture<AssetQRComplainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssetQRComplainComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssetQRComplainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
