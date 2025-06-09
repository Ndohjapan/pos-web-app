"use client";

import { useState } from "react";
import Order from "@/components/order/Order";
import Products from "@/components/product/Products";
import Sidebar from "@/components/Sidebar";
import Food from "@/components/food/Food";
import Expenses from "@/components/expenses/Expenses";
import Purchases from "@/components/purchases/Purchases";
import SpecialOrder from "@/components/order/SpecialOrder";
import SpecialOrderFood from "@/components/food/SpecialOrderFood";
import InvoicesPage from "./invoices/page";

export default function Home() {
  const [activeTab, setActiveTab] = useState("Products");

  const renderContent = () => {
    switch (activeTab) {
      case "Products":
        return <Products />;
      case "Orders Analytics":
        return <Order />;
      case "Special Orders":
        return <SpecialOrder />;
      case "Food Analytics":
        return <Food />;
      case "Special Order Food Analytics":
        return <SpecialOrderFood />;
      case "Purchases":
        return <Purchases />;
      case "Expenses":
        return <Expenses />;
      case "Invoices":
        return <InvoicesPage />;
      default:
        return <Products />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 md:ml-0">
        <div className="p-4 md:p-6">
          <div className="ml-0 md:ml-4">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
}
