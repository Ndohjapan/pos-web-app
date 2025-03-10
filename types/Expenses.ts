export interface ExpenseEntry {
  name: string;
  amount: number;
  description: string;
  paymentMethod: 'Cash' | 'Transfer' | 'Card' | 'Other';
  dateCreated: string;
}

export interface ExpensesData extends ExpenseEntry {
  isDeleted: boolean;
  _id: string;
  __v: number;
  createdAt: string;
  updatedAt: string;
}