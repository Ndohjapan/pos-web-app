export interface CloudOrderItem {
  _id?: string;
  foodName: string;
  quantity: number;
  price: number;
  foodId: string;
  amount: number;
}

export interface CloudPayment {
  amount: number;
  paymentMethod: string;
}

export interface CloudOrder {
  _id: string;
  orderId: string;
  groups: CloudOrderItem[][];
  payments: CloudPayment[];
  subTotal: number;
  specialOrder: boolean;
  serviceFee: number;
  total: number;
  isDeleted: boolean;
  datetime: string;
}

export interface PaginatedDocs<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}
