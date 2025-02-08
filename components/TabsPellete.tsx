import React from 'react'
import { BsCart3 } from "react-icons/bs";
import { TbFileAnalytics } from "react-icons/tb";
import { FiPackage } from "react-icons/fi";


const tabs = [
  {
    name: 'Products',
    icon: <BsCart3 />,
    selected: true
  },
  {
    name: 'Orders Analytics',
    icon: <FiPackage />,
    selected: false
  },
  {
    name: 'Food Analytics',
    icon: <TbFileAnalytics />,
    selected: false
  }
]

function TabsPellete() {
  return (<>

    <div className='w-full mt-3 bg-white'>
      {/* Desktop version */}
      <div className='hidden md:flex justify-between items-center m-auto'>
        <div className='w-[33%] m-auto flex gap-4 justify-around'>
          {tabs.map((tab, index) => (
            <div key={index} className={`flex items-center gap-2 cursor-pointer px-4 py-2 text-sm border border-[#DCDCDC] rounded-full ${tab.selected ? 'bg-primary-700 shadow-lg text-white' : 'text-secondary'}`}>
              {tab.icon}
              <p className=''>{tab.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile version */}
      <div className='flex md:hidden'>
        <div className='w-full flex gap-2 justify-around'>
          {tabs.map((tab, index) => (
            <div key={index} className={`flex flex-col items-center gap-1 cursor-pointer px-3 py-2 border border-[#DCDCDC] rounded-lg ${tab.selected ? 'bg-primary-700 shadow-lg text-white' : 'text-secondary'}`}>
              {tab.icon}
              <p className='text-xs'>{tab.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>

  </>)
}

export default TabsPellete