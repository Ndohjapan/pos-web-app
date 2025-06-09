// src/components/Sidebar.tsx
// This component provides the main navigation sidebar for the application.
// It is now updated to include an "Invoices" tab.

'use client';

import { FaMoneyBillWave } from "react-icons/fa";
import { BsReceipt } from "react-icons/bs";
import { IoFastFood } from "react-icons/io5";
import React, { useState } from 'react';
import { BsCart3 } from "react-icons/bs";
import { FiPackage } from "react-icons/fi";
import { IoMdGift } from "react-icons/io";
import { HiMenuAlt3, HiX } from "react-icons/hi";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tabName: string) => void;
}

const tabs = [
  {
    name: 'Products',
    icon: <BsCart3 />,
  },
  {
    name: 'Orders Analytics',
    icon: <FiPackage />,
  },
  {
    name: 'Special Orders',
    icon: <IoMdGift />,
  },
  {
    name: 'Food Analytics',
    icon: <IoFastFood />,
  },
  {
    name: 'Special Order Food Analytics',
    icon: <><IoFastFood /><IoMdGift /></>,
  },
  {
    name: 'Expenses',
    icon: <BsReceipt />,
  },
  {
    name: 'Purchases',
    icon: <FaMoneyBillWave />,
  },
  { // Added new tab for Invoices
    name: 'Invoices',
    icon: <BsReceipt />, // Reusing BsReceipt icon for now
  },
];

function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleTabClick = (tabName: string) => {
    onTabChange(tabName);
    // Close sidebar on mobile after selection
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-3 left-4 z-50 p-2 bg-primary-700 text-white rounded-lg shadow-lg"
      >
        {isOpen ? <HiX size={24} /> : <HiMenuAlt3 size={24} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full bg-white shadow-lg z-40 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:static md:shadow-none w-64 md:w-72`}
      >
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 mt-8 md:mt-0">
            Dashboard
          </h2>

          <nav className="space-y-2">
            {tabs.map((tab, index) => (
              <button
                key={index}
                onClick={() => handleTabClick(tab.name)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg transition-colors duration-200 ${
                  activeTab === tab.name
                    ? 'bg-primary-700 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
