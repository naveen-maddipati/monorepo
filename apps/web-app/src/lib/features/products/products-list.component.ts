import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProductsService } from './products.service';
import { Product } from './products.model';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div style="padding: 2rem;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;"
      >
        <h1 style="font-size: 2rem; margin: 0;">Products List</h1>
        <button mat-raised-button color="primary" [routerLink]="['new']">
          <mat-icon>add</mat-icon>
          Add Products
        </button>
      </div>

      @if (loading) {
      <p>Loading...</p>
      } @else if (items.length === 0) {
      <p style="text-align: center; padding: 2rem; color: #666;">
        No products found. Click "Add Products" to create one.
      </p>
      } @else {
      <table mat-table [dataSource]="items" style="width: 100%;">
        <!-- Image Column -->
        <ng-container matColumnDef="image">
          <th mat-header-cell *matHeaderCellDef>Image</th>
          <td mat-cell *matCellDef="let item">
            <img [src]="item.image" [alt]="item.name" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px;" />
          </td>
        </ng-container>

        <!-- Name Column -->
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let item">
            <div>
              <strong>{{ item.name }}</strong>
              <div style="font-size: 0.875rem; color: #666;">{{ item.description }}</div>
            </div>
          </td>
        </ng-container>

        <!-- Price Column -->
        <ng-container matColumnDef="price">
          <th mat-header-cell *matHeaderCellDef>Price</th>
          <td mat-cell *matCellDef="let item">
            <strong style="color: #1976d2;">\${{ item.price.toFixed(2) }}</strong>
          </td>
        </ng-container>

        <!-- Category Column -->
        <ng-container matColumnDef="category">
          <th mat-header-cell *matHeaderCellDef>Category</th>
          <td mat-cell *matCellDef="let item">{{ item.category || 'N/A' }}</td>
        </ng-container>

        <!-- Actions Column -->
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let item">
            <button
              mat-icon-button
              [routerLink]="[item.id]"
              matTooltip="View Details"
            >
              <mat-icon>visibility</mat-icon>
            </button>
            <button
              mat-icon-button
              [routerLink]="[item.id, 'edit']"
              matTooltip="Edit"
            >
              <mat-icon>edit</mat-icon>
            </button>
            <button
              mat-icon-button
              color="warn"
              (click)="delete(item.id)"
              matTooltip="Delete"
            >
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
      </table>
      }
    </div>
  `,
  styles: [
    `
      table {
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
    `,
  ],
})
export class ProductsListComponent implements OnInit {
  items: Product[] = [];
  loading = true;
  displayedColumns: string[] = ['image', 'name', 'price', 'category', 'actions'];

  constructor(private service: ProductsService) {}

  ngOnInit() {
    this.loadItems();
  }

  loadItems() {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
      },
    });
  }

  delete(id: number) {
    if (confirm('Are you sure you want to delete this products?')) {
      this.service.delete(id).subscribe({
        next: () => {
          this.loadItems();
        },
        error: (error) => {
          console.error('Error deleting products:', error);
        },
      });
    }
  }
}
