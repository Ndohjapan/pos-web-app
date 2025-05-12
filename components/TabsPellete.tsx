import { FaMoneyBillWave } from "react-icons/fa";
import { BsReceipt } from "react-icons/bs";
import { IoFastFood } from "react-icons/io5";
import React from 'react'
import { BsCart3 } from "react-icons/bs";
import { FiPackage } from "react-icons/fi";
import { IoMdGift } from "react-icons/io";

interface TabsPelleteProps {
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

]

function TabsPellete({ activeTab, onTabChange }: TabsPelleteProps) {
  return (
    <div className='w-full mt-3 bg-white'>
      {/* Desktop version */}
      <div className='hidden md:flex justify-between items-center m-auto'>
        <div className='w-[80%] m-auto flex gap-4 justify-around'>
          {tabs.map((tab, index) => (
            <div
              key={index}
              onClick={() => onTabChange(tab.name)}
              className={`flex items-center gap-2 cursor-pointer px-4 py-2 text-sm border border-[#DCDCDC] rounded-full ${activeTab === tab.name ? 'bg-primary-700 shadow-lg text-white' : 'text-secondary'}`}
            >
              {tab.icon}
              <p>{tab.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile version */}
      <div className='flex md:hidden'>
        <div className='w-full flex gap-2 justify-around flex-wrap'>
          {tabs.map((tab, index) => (
            <div
              key={index}
              onClick={() => onTabChange(tab.name)}
              className={`flex flex-col items-center justify-center gap-1 cursor-pointer px-3 py-2 border border-[#DCDCDC] rounded-lg ${activeTab === tab.name ? 'bg-primary-700 shadow-lg text-white' : 'text-secondary'}`}
            >
              {tab.icon}
              <p className='text-xs'>{tab.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TabsPellete
