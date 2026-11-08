import { Component } from '@angular/core';
import {Account} from '../../models/account.model';
import {AccountService} from '../../services/account-service';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { ChartDataset } from 'chart.js';
import { AccountBalance } from '../../models/chart-data.model';
import { ChartView, CHART_COLORS } from '../chart-view/chart-view';

@Component({
  selector: 'app-accounts',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    ChartView,
  ],
  templateUrl: './accounts.html',
  styleUrl: './accounts.css',
})
export class Accounts {
  accounts: Account[] = [];

  showForm: boolean = false;
  isEditMode : boolean = false;

  currentAccount: Account = {
    user:{id : 1},
    name: '',
    accountType: '',
    currency: 'TND',
    initialBalance: 0
  };

  balanceLabels: string[] = [];
  balanceDatasets: ChartDataset[] = [];

  constructor(private accountService: AccountService) {
  }

  ngOnInit() : void {
    this.loadAccounts();
  }

  loadAccounts() : void {
    this.accountService.getMyAccounts().subscribe({
      next: (data: Account[]) => {
        this.accounts = data;
        this.loadBalances();
        console.log('Data from database', this.accounts);
      },
      error: (err) => {
        console.error("Error fetching accounts: " + err);
      }
    })
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.showForm = true;
    this.resetForm();
  }

  openEditForm(acc: Account): void {
    this.isEditMode = true;
    this.showForm = true;
    this.currentAccount= {...acc};
  }

  closeForm(): void {
    this.showForm = false;
  }

  saveAccount(){
    const dataToSend={...this.currentAccount};

    if(this.isEditMode && this.currentAccount.id) {
      this.accountService.updateAccount(dataToSend).subscribe({
        next: ()=>{ this.loadAccounts(); this.closeForm();},
        error: (err)=>console.error('Update Error:', err)
      });
    } else {
      this.accountService.createAccount(dataToSend).subscribe({
        next: ()=>{ this.loadAccounts(); this.closeForm();},
        error: (err)=>console.error('Save Error:', err)
      })
    }
  }

  deleteAccount(id: number | undefined) {
    if (id && confirm('Are you sure you want to delete this account?')) {
      this.accountService.deleteAccount(id).subscribe({
        next: () => this.loadAccounts(),
        error: (err) => alert(err.status === 409
          ? 'This account still has transactions. Delete them first.'
          : 'Could not delete the account.')
      });
    }
  }

  resetForm(){
    this.currentAccount = {
      user: {id : 1},
      name: '',
      accountType: '',
      currency: 'TND',
      initialBalance: 0
    }
  }

  loadBalances() {
    this.accountService.getBalances().subscribe({
      next: (data: AccountBalance[]) => {
        this.balanceLabels = data.map(a => `${a.name} (${a.currency})`);
        this.balanceDatasets = [{
          label: 'Current balance',
          data: data.map(a => a.balance),
          backgroundColor: CHART_COLORS
        }];
      },
      error: (err) => console.error('Error fetching balances:', err)
    });
  }
}
