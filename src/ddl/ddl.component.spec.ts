import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DdlComponent } from './ddl.component';

describe('DdlComponent', () => {
  let component: DdlComponent;
  let fixture: ComponentFixture<DdlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DdlComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DdlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
