import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CvaPivotTableComponent } from './cva-pivot-table.component';

describe('CvaPivotTableComponent', () => {
  let component: CvaPivotTableComponent;
  let fixture: ComponentFixture<CvaPivotTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvaPivotTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CvaPivotTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
