import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditExpenditureComponent } from './edit-expenditure.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

describe('EditExpenditureComponent', () => {
  let component: EditExpenditureComponent;
  let fixture: ComponentFixture<EditExpenditureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EditExpenditureComponent,
        FormsModule,
        ReactiveFormsModule,
      
      ],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => '1' // Simulate route param for ID
              }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EditExpenditureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
