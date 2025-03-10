export interface PurchaseEntry {
  name: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  dateCreated: string;
  paymentMethod: string;  // Add this
}

export interface PurchasesData extends PurchaseEntry {
  isDeleted: boolean;
  _id: string;
  __v: number;
  createdAt: string;
  updatedAt: string;
}