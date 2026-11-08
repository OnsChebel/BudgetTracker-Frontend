import { Component, OnInit } from '@angular/core';
import {CurrencyPipe, DatePipe} from '@angular/common';
import {Transaction} from '../../models/transaction.model';
import {TransactionService} from '../../services/transaction-service';
import {FormsModule} from '@angular/forms';
import {Category} from '../../models/category.model';
import {Account} from '../../models/account.model';
import {CategoryService} from '../../services/category-service';
import {AccountService} from '../../services/account-service';
import { ChartDataset } from 'chart.js';
import { CategoryTotal } from '../../models/chart-data.model';
import { ChartView, CHART_COLORS } from '../chart-view/chart-view';

@Component({
  selector: 'app-transactions',
  imports: [CurrencyPipe, DatePipe, FormsModule, ChartView],
  templateUrl: './transactions.html',
  styleUrl: './transactions.css',
})
export class Transactions {

  transactions: Transaction[] = [];
  categories: Category[] = [];
  accounts: Account[] = [];

  showForm = false;
  isEditMode = false;

  currentTransaction: Transaction = {
    account: {id: 0},
    category: {id : 0},
    transactionDate: '',
    description: '',
    type: 'EXPENSE',
    amount: 0
  };

  expenseLabels: string[] = [];
  expenseDatasets: ChartDataset[] = [];
  totalExpenses = 0;

  constructor(private transactionService: TransactionService, private categoryService: CategoryService, private accountService: AccountService) {}

  ngOnInit(): void {
    this.loadTransactions();
    this.loadCategories();
    this.loadAccounts();
  }

  loadTransactions() {
    this.transactionService.getMyTransactions().subscribe({
      next: (data) => {
        this.transactions = data;
        this.loadSummary();
        console.log('Data from database:', this.transactions);
      },
      error: (err) => {
        console.error('Error fetching transactions:', err);
      }
    });
  }

  loadCategories() {
    this.categoryService.getMyCategories().subscribe({
      next: (data) => this.categories = data,
      error: (err) => console.error('Error fetching categories:', err)
    });
  }

  loadAccounts() {
    this.accountService.getMyAccounts().subscribe({
      next: (data) => this.accounts = data,
      error: (err) => console.error('Error fetching accounts:', err)
    });
  }

  openAddForm() {
    this.isEditMode = false;
    this.showForm = true;
    this.resetForm();
  }

  openEditForm(txn: Transaction) {
    this.isEditMode = true;
    this.showForm = true;
    this.currentTransaction = { ...txn };
  }

  closeForm() {
    this.showForm = false;
  }


  saveTransaction() {
    const dataToSend = {
      ...this.currentTransaction
    };

    if (this.isEditMode && this.currentTransaction.id) {
      this.transactionService.updateTransaction(this.currentTransaction.id, dataToSend).subscribe({
        next: () => { this.loadTransactions(); this.closeForm(); },
        error: (err) => console.error('Update Error:', err)
      });
    } else {
      this.transactionService.createTransaction(dataToSend).subscribe({
        next: () => { this.loadTransactions(); this.closeForm(); },
        error: (err) => console.error('Save Error:', err)
      });
    }
  }

  deleteTransaction(id: number | undefined) {
    if (id && confirm('Are you sure you want to delete this transaction?')) {
      this.transactionService.deleteTransaction(id).subscribe({
        next: () => this.loadTransactions()
      });
    }
  }

  resetForm() {
    this.currentTransaction = {
      account: {id: 0},
      category: {id : 0},
      transactionDate: '',
      description: '',
      type:'EXPENSE',
      amount: 0
    };
  }

  loadSummary() {
    this.transactionService.getSummaryByCategory().subscribe({
      next: (data: CategoryTotal[]) => {
        const withExpenses = data.filter(c => c.expense > 0);
        this.expenseLabels = withExpenses.map(c => `${c.icon ?? ''} ${c.name}`.trim());
        this.expenseDatasets = [{
          label: 'Expenses',
          data: withExpenses.map(c => c.expense),
          backgroundColor: CHART_COLORS
        }];
        this.totalExpenses = Math.round(withExpenses.reduce((s, c) => s + c.expense, 0) * 100) / 100;
      },
      error: (err) => console.error('Error fetching summary:', err)
    });
  }
}
