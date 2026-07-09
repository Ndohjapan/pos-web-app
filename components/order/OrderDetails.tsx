import { TbWorld } from "react-icons/tb";
import { IoIosSend } from "react-icons/io";
import { HiOutlineCash } from "react-icons/hi";
import { useState } from "react";
import { FaCreditCard, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { MdStars } from "react-icons/md"; // Added for special order icon
import { CloudOrder } from "@/types/Order";

const OrderDetails = ({ order }: { order: CloudOrder }) => {
  const [openGroups, setOpenGroups] = useState(new Set<number>());

  // Toggle function for accordions
  const toggleGroup = (groupIndex: number) => {
    setOpenGroups((prev) => {
      const newOpenGroups = new Set(prev);
      if (newOpenGroups.has(groupIndex)) {
        newOpenGroups.delete(groupIndex); // Close if already open
      } else {
        newOpenGroups.add(groupIndex); // Open if closed
      }
      return newOpenGroups;
    });
  };

  return (
    <div className="w-full h-full max-h-[100vh] bg-gray-100 p-5 rounded-lg flex flex-col">
      {/* Order Header */}
      <div className="flex flex-col border-b pb-2 mb-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-secondary">
            Details{" "}
            <span className="text-secondary text-sm font-medium">
              ({order.groups.flat().length} items)
            </span>
            {/* Special Order Indicator */}
            {order.specialOrder && (
              <span className="ml-2 inline-flex items-center text-amber-500">
                <MdStars className="mr-1" />
                <span className="text-xs">Special Order</span>
              </span>
            )}
          </h2>
          <p className="text-gray-600 text-sm">Order #{order.orderId}</p>
        </div>
        <p className="text-center w-full text-secondary text-xs  mt-2">
          {new Date(order.datetime).toLocaleString("en-US", {
            month: "numeric",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })}
        </p>
      </div>

      {/* Order Groups with Accordion (Expands to Fill Space) */}
      <div className="flex-grow overflow-auto">
        {order.groups.map((group, groupIndex) => {
          const isOpen = openGroups.has(groupIndex);
          const totalItems = group.reduce(
            (acc, item) => acc + item.quantity,
            0
          );
          const totalPrice = group.reduce((acc, item) => acc + item.amount, 0);

          return (
            <div
              key={groupIndex}
              className="bg-white rounded-lg shadow-sm mb-3"
            >
              {/* Accordion Header */}
              <button
                className="w-full flex justify-between items-center px-4 py-3 bg-gray-200 rounded-lg text-gray-700 text-sm font-semibold focus:outline-none"
                onClick={() => toggleGroup(groupIndex)}
              >
                <span>
                  {totalItems} items - ₦{totalPrice.toLocaleString()}
                </span>
                {isOpen ? <FaChevronUp /> : <FaChevronDown />}
              </button>

              {/* Accordion Content (Expanded) */}
              {isOpen && (
                <div className="p-4">
                  {group.map((item) => (
                    <div
                      key={item._id}
                      className="flex justify-between items-center border-b pb-2 mb-2"
                    >
                      <div className="flex items-center space-x-3">
                        <div>
                          <p className="text-xs text-secondary">
                            {item.foodName} - ₦{item.price.toLocaleString()}
                          </p>
                          <p className="text-gray-700 text-sm font-bold">
                            - ₦{item.amount.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-sm text-gray-700">
                        {item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Payment Summary (Stays at Bottom) */}
      <div className="bg-white rounded-lg px-4 py-5 shadow-sm mt-auto">
        <h3 className="text-secondary text-xs font-semibold mb-2">
          Payment method:
        </h3>
        {order.payments.map((payment, index) => (
          <div key={index} className="mb-2 border rounded-lg p-3 flex items-center justify-between bg-[#FBFFFF] border-[#012FA9]">
            <div className="flex items-center space-x-2">
              {payment.paymentMethod.toLowerCase() === 'transfer' && (
                <IoIosSend className="text-secondary transform rotate-45 text-lg" />
              )}
              {payment.paymentMethod.toLowerCase() === 'online' && (
                <TbWorld className="text-secondary" />
              )}
              {payment.paymentMethod.toLowerCase() === 'card' && (
                <FaCreditCard className="text-secondary" />
              )}
              {payment.paymentMethod.toLowerCase() === 'cash' && (
                <HiOutlineCash className="text-secondary" />
              )}
              <span className="text-secondary text-xs">{payment.paymentMethod}</span>
            </div>
            <span className="text-secondary font-medium">₦{payment.amount.toLocaleString()}</span>
          </div>
        ))}

        <div className="mt-4 text-sm">
          {/* Added subTotal */}
          <div className="flex justify-between mt-2">
            <span className="text-gray-600">Subtotal</span>
            <span className="text-gray-700">
              ₦{order.subTotal ? order.subTotal.toLocaleString() : '0'}
            </span>
          </div>
          
          {/* Added serviceFee */}
          <div className="flex justify-between mt-2">
            <span className="text-gray-600">Service Fee</span>
            <span className="text-gray-700">
              ₦{order.serviceFee ? order.serviceFee.toLocaleString() : '0'}
            </span>
          </div>
          
          <div className="flex justify-between mt-2 border-t pt-2">
            <span className="font-bold">Total</span>
            <span className="font-bold text-primary-700">
              ₦{order.total.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
