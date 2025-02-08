"use client";

import { useState } from 'react';
import Food from "@/components/food/Food";
import Order from "@/components/order/Order";
import Products from "@/components/product/Products";
import TabsPellete from "@/components/TabsPellete";

export default function Home() {
  const [activeTab, setActiveTab] = useState('Products');

  const renderContent = () => {
    switch (activeTab) {
      case 'Products':
        return <Products />;
      case 'Orders Analytics':
        return <Order />;
      case 'Food Analytics':
        return <Food />;
      default:
        return <Products />;
    }
  };

  return (
    <>
      <TabsPellete 
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      {renderContent()}
    </>
  );
}
