import { IoLogOut } from "react-icons/io5";
import React from 'react'
import Image from 'next/image'
import Logo from '@/public/images/logo.svg'

function Nav() {
  return (
    <>
      <div className='w-full 2xl:max-w-[2000px] 2xl:m-auto flex justify-between items-center py-2 px-8 md:px-24 shadow-md '>

        <div>
          <Image
            src={Logo}
            alt="Amala Oluyole"
            width={100}
            height={100}
            className="max-w-[60%]"
          />
        </div>

        <div>
          <button className='bg-[#F5F5F5] border border-[#DCDCDC] text-secondary px-4 py-1 rounded-lg focus:outline-none focus:ring-secondary focus:border-secondary'>


            Logout
            <IoLogOut className='inline-block text-lg ml-2 text-[#FD0002]' />
          </button>
        </div>
      </div>
    </>
  )
}

export default Nav