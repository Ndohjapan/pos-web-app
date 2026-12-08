"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiX } from "react-icons/hi";
import OrderDetails from "./OrderDetails";
import { CloudOrder } from "@/types/Order";

/**
 * Desktop-only order details. Slides out from the left, from behind the nav
 * sidebar (w-72, hence `left-72`), over a dimmed backdrop. Click the backdrop,
 * the close button or press Escape to dismiss. Phones use the bottom sheet in
 * the page instead.
 */
export default function OrderDetailsDrawer({
  order,
  onClose,
}: {
  order: CloudOrder | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!order) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [order, onClose]);

  return (
    <AnimatePresence>
      {order && (
        <motion.div
          key="order-drawer-backdrop"
          className="hidden md:block fixed inset-y-0 left-72 right-0 z-20 bg-black/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        />
      )}
      {order && (
        <motion.aside
          key="order-drawer"
          role="dialog"
          aria-label="Order details"
          className="hidden md:flex flex-col fixed inset-y-0 left-72 z-30 w-[26rem] max-w-[calc(100vw-18rem)] bg-white shadow-2xl border-r border-[#DCDCDC]"
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#DCDCDC]">
            <h2 className="text-lg font-bold text-secondary">Order Details</h2>
            <button
              onClick={onClose}
              aria-label="Close order details"
              className="p-1 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            >
              <HiX size={22} />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-3">
            <OrderDetails key={order._id} order={order} />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
