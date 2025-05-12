"use client";

import { useState } from "react";
import Order from "@/components/order/Order";
import Products from "@/components/product/Products";
import TabsPellete from "@/components/TabsPellete";
import Food from "@/components/food/Food";
import Expenses from "@/components/expenses/Expenses";
import Purchases from "@/components/purchases/Purchases";
import SpecialOrder from "@/components/order/SpecialOrder";
import SpecialOrderFood from "@/components/food/SpecialOrderFood";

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
        return <Food />
      case "Special Order Food Analytics":
        return <SpecialOrderFood />
      case "Purchases":
        return <Purchases />
      case "Expenses":
        return <Expenses />
      default:
        return <Products />;
    }
  };

  return (
    <>
      <div>
        <TabsPellete activeTab={activeTab} onTabChange={setActiveTab} />
        {renderContent()}
      </div>
    </>
  );
}
