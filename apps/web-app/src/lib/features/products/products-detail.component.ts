import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProductsService } from './products.service';
import { Product } from './products.model';

@Component({
  selector: 'app-products-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div style="padding: 2rem; max-width: 800px; margin: 0 auto;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;"
      >
        <h1 style="font-size: 2rem; margin: 0;">Products Details</h1>
        <div style="display: flex; gap: 1rem;">
          <button mat-raised-button [routerLink]="['..']">
            <mat-icon>arrow_back</mat-icon>
            Back to List
          </button>
          <button mat-raised-button color="primary" [routerLink]="['edit']">
            <mat-icon>edit</mat-icon>
            Edit
          </button>
          <button mat-raised-button color="warn" (click)="delete()">
            <mat-icon>delete</mat-icon>
            Delete
          </button>
        </div>
      </div>

      @if (loading) {
      <p>Loading...</p>
      } @else if (item) {
      <mat-card>
        <mat-card-content>
          <div style="text-align: center; margin-bottom: 2rem;">
            <img [src]="item.image" [alt]="item.name" style="max-width: 400px; border-radius: 8px;" />
          </div>
          <div style="margin-bottom: 1rem;">
            <strong>ID:</strong> {{ item.id }}
          </div>
          <div style="margin-bottom: 1rem;">
            <strong>Name:</strong> {{ item.name }}
          </div>
          <div style="margin-bottom: 1rem;">
            <strong>Description:</strong> {{ item.description }}
          </div>
          <div style="margin-bottom: 1rem;">
            <strong>Price:</strong> <span style="color: #1976d2; font-size: 1.5rem; font-weight: bold;">\${{ item.price.toFixed(2) }}</span>
          </div>
          <div style="margin-bottom: 1rem;">
            <strong>Category:</strong> {{ item.category || 'N/A' }}
          </div>
          <div style="margin-bottom: 1rem;">
            <strong>In Stock:</strong> {{ item.inStock ? 'Yes' : 'No' }}
          </div>
          <div style="margin-bottom: 1rem;">
            <strong>Created:</strong> {{ item.createdAt | date : 'medium' }}
          </div>
          <div>
            <strong>Updated:</strong> {{ item.updatedAt | date : 'medium' }}
          </div>
        </mat-card-content>
      </mat-card>
      } @else {
      <p style="text-align: center; padding: 2rem; color: #666;">
        Product not found.
      </p>
      }
    </div>
  `,
  styles: [],
})
export class ProductsDetailComponent implements OnInit {
  item: Product | null = null;
  loading = true;

  constructor(
    private service: ProductsService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadItem(id);
    }
  }

  loadItem(id: number) {
    this.loading = true;
    this.service.getById(id).subscribe({
      next: (item) => {
        this.item = item;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
      },
    });
  }

  delete() {
    if (
      this.item &&
      confirm('Are you sure you want to delete this products?')
    ) {
      this.service.delete(this.item.id).subscribe({
        next: () => {
          this.router.navigate(['..'], { relativeTo: this.route });
        },
        error: (error) => {
          console.error('Error deleting products:', error);
        },
      });
    }
  }
}
