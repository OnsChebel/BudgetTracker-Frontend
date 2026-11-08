import { Component, OnInit } from '@angular/core';
import {CategoryService} from '../../services/category-service';
import {Category} from '../../models/category.model';
import {FormsModule} from '@angular/forms';
import { ChartDataset } from 'chart.js';
import { TransactionService } from '../../services/transaction-service';
import { CategoryTotal } from '../../models/chart-data.model';
import { ChartView } from '../chart-view/chart-view';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, ChartView],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories {
  categories: Category[] = [];

  showForm = false;
  isEditMode = false;

  currentCategory: Category = {
    name: '',
    icon: ''
};

  categoryLabels: string[] = [];
  categoryDatasets: ChartDataset[] = [];


  constructor(private categoryService: CategoryService, private transactionService: TransactionService) {}

  ngOnInit():void {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getMyCategories().subscribe({
      next: (data: Category[]) => {
        this.categories = data;
        this.loadSummary();
        console.log('Data from database:', this.categories);
      },
      error: (err) => {
        console.error("Error fetching categories: " + err);
      }
    });
  }

  openAddForm(){
    this.isEditMode = false;
    this.showForm = true;
    this.resetForm();
  }

  openEditForm(cat: Category){
    this.isEditMode = true;
    this.showForm = true;
    this.currentCategory= {...cat};
  }

  closeForm(){
    this.showForm = false;
  }

  saveCategory(){
    const dataToSend = {...this.currentCategory};

    if (this.isEditMode && this.currentCategory.id) {
      this.categoryService.updateCategory(dataToSend).subscribe({
        next: () => { this.loadCategories(); this.closeForm(); },
        error: (err) => console.error('Update Error:', err)
      });
    } else {
      this.categoryService.createCategory(dataToSend).subscribe({
        next: () => { this.loadCategories(); this.closeForm(); },
        error: (err) => console.error('Save Error:', err)
      });
    }
  }

  deleteCategory(id: number | undefined) {
    if (id && confirm('Are you sure you want to delete this category?')) {
      this.categoryService.deleteCategory(id).subscribe({
        next: () => this.loadCategories(),
        error: (err) => alert(err.status === 409
          ? 'This category is still used by transactions or budgets.'
          : 'Could not delete the category.')
      });
    }
  }

  resetForm(){
    this.currentCategory = {
      name: '',
      icon: ''
    };
  }

  loadSummary() {
    this.transactionService.getSummaryByCategory().subscribe({
      next: (data: CategoryTotal[]) => {
        this.categoryLabels = data.map(c => `${c.icon ?? ''} ${c.name}`.trim());
        this.categoryDatasets = [
          { label: 'Income', data: data.map(c => c.income), backgroundColor: '#198754' },
          { label: 'Expenses', data: data.map(c => c.expense), backgroundColor: '#dc3545' }
        ];
      },
      error: (err) => console.error('Error fetching summary:', err)
    });
  }



}
