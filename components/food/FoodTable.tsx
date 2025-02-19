import { BiChevronUp, BiChevronDown } from "react-icons/bi";
import { useState } from "react";

interface Food {
  "totalQuantity": number,
  "totalAmount": number,
  "_id": string,
  "name": string
}

type SortDirection = 'asc' | 'desc' | null;
type SortField = 'totalQuantity' | 'totalAmount' | null;

export default function FoodTable({ foods }: { foods: Food[] }) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  const handleOrderClick = (order: any) => {
    if (selectedOrderId === order._id) {
      setSelectedOrderId(null);
    } else {
      setSelectedOrderId(order._id);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : sortDirection === 'desc' ? null : 'asc');
      setSortField(sortDirection === 'desc' ? null : field);
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedFoods = [...foods].sort((a, b) => {
    if (!sortField || !sortDirection) return 0;

    const multiplier = sortDirection === 'asc' ? 1 : -1;
    return (a[sortField] - b[sortField]) * multiplier;
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ?
      <BiChevronUp className="w-4 h-4 inline-block ml-1" /> :
      <BiChevronDown className="w-4 h-4 inline-block ml-1" />;
  };

  return (
    <>
      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50 border-b shadow-sm">
                  <tr>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-secondary"
                    >
                      Name
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-secondary cursor-pointer"
                      onClick={() => handleSort('totalQuantity')}
                    >
                      Total
                      <SortIcon field="totalQuantity" />
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-secondary cursor-pointer"
                      onClick={() => handleSort('totalAmount')}
                    >
                      Amount
                      <SortIcon field="totalAmount" />
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white py-4">
                  {sortedFoods.map((food) => (
                    <tr
                      key={food._id}
                      onClick={() => handleOrderClick(food)}
                      className={`cursor-pointer ${selectedOrderId === food._id ? 'bg-gray-100' : ''}`}
                    >
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 font-bold">
                        {food.name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {food.totalQuantity}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        ₦{food.totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
