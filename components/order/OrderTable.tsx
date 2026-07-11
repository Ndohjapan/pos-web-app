import { AiFillCaretDown, AiFillCaretRight } from "react-icons/ai";
import { useState } from "react";

import { CloudOrder, PaginatedDocs } from "@/types/Order";

export default function OrderTable({
  onSelectOrder,
  orders,
  fetchMoreOrders,
  isSpecialOrder = false
}: {
  onSelectOrder: (order: CloudOrder | null) => void
  orders: PaginatedDocs<CloudOrder>
  fetchMoreOrders: (page: number) => void
  isSpecialOrder?: boolean
}) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const handleOrderClick = (order: any) => {
    if (selectedOrderId === order._id) {
      setSelectedOrderId(null);
      onSelectOrder(null);
    } else {
      setSelectedOrderId(order._id);
      onSelectOrder(order);
    }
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
                      className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-secondary sm:pl-6"
                    >
                      Order ID
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-secondary"
                    >
                      Items
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-secondary"
                    >
                      Date
                    </th>
                    {isSpecialOrder && (
                      <>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-secondary"
                        >
                          SubTotal
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-secondary"
                        >
                          Service Fee
                        </th>
                      </>
                    )}
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-secondary"
                    >
                      Total
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-secondary"
                    >
                      Payment Method
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white py-4">
                  {orders.docs.map((order: CloudOrder) => (
                    <tr
                      key={order._id}
                      onClick={() => handleOrderClick(order)}
                      className={`cursor-pointer ${selectedOrderId === order._id ? 'bg-gray-100' : ''}`}
                    >
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                        <div className="flex items-center">
                          <div className="flex space-x-3 items-center justify-between">
                            {selectedOrderId === order._id ? (
                              <AiFillCaretRight className="text-secondary" />
                            ) : (
                              <AiFillCaretDown className="text-secondary" />
                            )}
                            <p className="font-bold text-base- text-secondary">
                              {order.orderId}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {order.groups.length}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {new Date(order.datetime).toLocaleString("en-US", {
                          month: "numeric",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </td>
                      {isSpecialOrder && (
                        <>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            ₦{order.subTotal?.toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            ₦{order.serviceFee?.toLocaleString()}
                          </td>
                        </>
                      )}
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        ₦{order.total.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {order.payments.map((payment: { paymentMethod: string }, index: number) => (
                          <div key={index} className="flex items-start space-x-2">
                            <span>{payment.paymentMethod}</span>
                          </div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center mt-4 gap-2">
        <button
          onClick={() => { if (orders.prevPage != null) fetchMoreOrders(orders.prevPage) }}
          disabled={!orders.hasPrevPage}
          className="px-4 py-2 border rounded-md disabled:bg-gray-100"
        >
          Previous
        </button>
        <span className="px-4 py-2">
          Page {orders.page} of {orders.totalPages}
        </span>
        <button
          onClick={() => { if (orders.nextPage != null) fetchMoreOrders(orders.nextPage) }}
          disabled={!orders.hasNextPage}
          className="px-4 py-2 border rounded-md disabled:bg-gray-100"
        >
          Next
        </button>
      </div>
    </>
  );
}