import { Component } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ChartDataset } from 'chart.js';
import { AccountService } from '../../services/account-service';
import { TransactionService } from '../../services/transaction-service';
import { CategoryTotal } from '../../models/chart-data.model';
import { ChartView, CHART_COLORS } from '../chart-view/chart-view';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, ChartView],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  totalBalance: number = 0;
  totalIncome: number = 0;
  totalExpenses: number = 0;

  summaryLabels: string[] = [];
  summaryDatasets: ChartDataset[] = [];

  expenseLabels: string[] = [];
  expenseDatasets: ChartDataset[] = [];

  constructor(
    private accountService: AccountService,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.accountService.getTotalBalance().subscribe({
      next: (data) => this.totalBalance = data,
      error: (err) => console.error("Error fetching balance", err)
    });

    this.transactionService.getTotalIncome().subscribe({
      next: (data) => {
        this.totalIncome = data;
        this.updateSummaryChart();
      },
      error: (err) => console.error("Error fetching income", err)
    });

    this.transactionService.getTotalExpenses().subscribe({
      next: (data) => {
        this.totalExpenses = data;
        this.updateSummaryChart();
      },
      error: (err) => console.error("Error fetching expenses", err)
    });

    this.transactionService.getSummaryByCategory().subscribe({
      next: (data: CategoryTotal[]) => {
        const withExpenses = data.filter(c => c.expense > 0);
        this.expenseLabels = withExpenses.map(c => `${c.icon ?? ''} ${c.name}`.trim());
        this.expenseDatasets = [{
          label: 'Expenses',
          data: withExpenses.map(c => c.expense),
          backgroundColor: CHART_COLORS
        }];
      },
      error: (err) => console.error("Error fetching category summary", err)
    });
  }

  private updateSummaryChart() {
    this.summaryLabels = ['Income', 'Expenses', 'Net cash flow'];
    this.summaryDatasets = [{
      label: 'Amount',
      data: [this.totalIncome, this.totalExpenses, this.netCashFlow],
      backgroundColor: ['#198754', '#dc3545', '#0d6efd']
    }];
  }

  get netCashFlow(): number {
    return this.totalIncome - this.totalExpenses;
  }

}
