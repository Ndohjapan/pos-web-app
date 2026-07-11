type Food = {
  _id: string;
  name: string;
  desktopId?: string;
  branchId?: string;
  category: { name: string; _id: string };
  quantity: number;
  price: number;
  inStock: boolean;
  image: string;
  isDeleted?: boolean;
};

export default Food;
