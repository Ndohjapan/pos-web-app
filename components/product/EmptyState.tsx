"use client";

import React, { useState } from "react";
import Image from "next/image";
import ShoppingBags from "@/public/images/shopping-bags.svg";
import AddProductModal from "@/components/product/AddProductModal";
import Category from "@/types/Category";
import Food from "@/types/Food";

function EmptyState({
  onProductAdded,
  onCategoryAdded,
}: {
  onProductAdded: (food: Food) => void;
  onCategoryAdded: (category: Category) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="w-full mt-44 md:mt-32 flex items-center justify-center">
        <div className="flex justify-center items-center flex-col gap-3">
          <div className="bg-[#F5F5F5] border-[#7474748F] rounded-2xl flex items-center justify-center flex-col py-20 px-28  border-dashed border-2 space-y-4">
            <Image
              src={ShoppingBags}
              alt="Shopping bags"
              width={100}
              height={100}
            />
            <h1 className="text-center text-secondary">No products yet!</h1>
          </div>
          <div className="w-full">
            <button
              onClick={() => setModalOpen(true)}
              className="bg-primary-700 w-full text-white px-4 py-4 rounded-lg font-bold text-sm"
            >
              Add Products
            </button>
          </div>
        </div>

        <AddProductModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onProductAdded={onProductAdded}
          onCategoryAdded={onCategoryAdded}
        />
      </div>
    </>
  );
}

export default EmptyState;
