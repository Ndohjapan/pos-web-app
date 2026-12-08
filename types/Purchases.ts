export interface PurchaseEntry {
  name: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  /** Store this purchase is for; empty until the user picks one in the form. */
  branchId: string;
  branchName?: string;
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