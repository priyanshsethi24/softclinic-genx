import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetTransferListComponent } from './asset-transfer-list.component';

describe('AssetTransferListComponent', () => {
  let component: AssetTransferListComponent;
  let fixture: ComponentFixture<AssetTransferListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetTransferListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssetTransferListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
