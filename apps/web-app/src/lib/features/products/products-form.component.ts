import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { ProductsService } from './products.service';
import { Product } from './products.model';

@Component({
  selector: 'app-products-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
  ],
  template: `
    <div style="padding: 2rem; max-width: 600px; margin: 0 auto;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;"
      >
        <h1 style="font-size: 2rem; margin: 0;">
          {{ isEditMode ? 'Edit' : 'Create' }} Products
        </h1>
        <button
          mat-raised-button
          (click)="cancel()"
        >
          <mat-icon>arrow_back</mat-icon>
          Cancel
        </button>
      </div>

      <mat-card>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field
              appearance="outline"
              style="width: 100%; margin-bottom: 1rem;"
            >
              <mat-label>Name</mat-label>
              <input matInput formControlName="name" placeholder="Enter name" />
              @if (form.get('name')?.hasError('required') &&
              form.get('name')?.touched) {
              <mat-error>Name is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field
              appearance="outline"
              style="width: 100%; margin-bottom: 1rem;"
            >
              <mat-label>Description</mat-label>
              <textarea
                matInput
                formControlName="description"
                placeholder="Enter description"
                rows="4"
              ></textarea>
              @if (form.get('description')?.hasError('required') &&
              form.get('description')?.touched) {
              <mat-error>Description is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field
              appearance="outline"
              style="width: 100%; margin-bottom: 1rem;"
            >
              <mat-label>Price</mat-label>
              <input
                matInput
                type="number"
                formControlName="price"
                placeholder="0.00"
                step="0.01"
              />
              @if (form.get('price')?.hasError('required') &&
              form.get('price')?.touched) {
              <mat-error>Price is required</mat-error>
              }
              @if (form.get('price')?.hasError('min') &&
              form.get('price')?.touched) {
              <mat-error>Price must be greater than 0</mat-error>
              }
            </mat-form-field>

            <mat-form-field
              appearance="outline"
              style="width: 100%; margin-bottom: 1rem;"
            >
              <mat-label>Image URL</mat-label>
              <input
                matInput
                formControlName="image"
                placeholder="https://example.com/image.jpg"
              />
              @if (form.get('image')?.hasError('required') &&
              form.get('image')?.touched) {
              <mat-error>Image URL is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field
              appearance="outline"
              style="width: 100%; margin-bottom: 1rem;"
            >
              <mat-label>Category</mat-label>
              <input
                matInput
                formControlName="category"
                placeholder="Electronics, Accessories, etc."
              />
            </mat-form-field>

            <div style="display: flex; gap: 1rem; justify-content: flex-end;">
              <button
                type="button"
                mat-raised-button
                (click)="cancel()"
              >
                Cancel
              </button>
              <button
                type="submit"
                mat-raised-button
                color="primary"
                [disabled]="form.invalid || loading"
              >
                <mat-icon>save</mat-icon>
                {{ loading ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [],
})
export class ProductsFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  loading = false;
  itemId?: number;

  constructor(
    private fb: FormBuilder,
    private service: ProductsService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      image: ['', Validators.required],
      category: [''],
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.itemId = Number(id);
      this.loadItem(this.itemId);
    }
  }

  loadItem(id: number) {
    this.loading = true;
    this.service.getById(id).subscribe({
      next: (item) => {
        this.form.patchValue({
          name: item.name,
          description: item.description,
          price: item.price,
          image: item.image,
          category: item.category,
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
      },
    });
  }

  submit() {
    if (this.form.invalid) return;

    this.loading = true;
    const formValue = this.form.value;

    const operation =
      this.isEditMode && this.itemId
        ? this.service.update(this.itemId, formValue)
        : this.service.create(formValue);

    operation.subscribe({
      next: () => {
        this.router.navigate(this.isEditMode ? ['..', '..'] : ['..'], {
          relativeTo: this.route,
        });
      },
      error: (error) => {
        console.error('Error saving products:', error);
        this.loading = false;
      },
    });
  }

  cancel() {
    this.router.navigate(['/products']);
  }
}
