export interface CategoryTotal {
  categoryId: number;
  name: string;
  icon?: string;
  income: number;
  expense: number;
}

export interface AccountBalance {
  id: number;
  name: string;
  currency: string;
  balance: number;
}
