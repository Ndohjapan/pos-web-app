'use client'

import { IoLogOut } from "react-icons/io5";
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import Logo from '@/public/images/logo.svg'

function Nav() {
  const router = useRouter()

  const handleLogout = () => {
    // Clear the auth token and return to login. The button previously had no
    // handler at all, so logging out was impossible.
    localStorage.removeItem('pos-auth-token')
    router.replace('/login')
  }

  return (
    <>
      <div className='w-full 2xl:max-w-[2000px] 2xl:m-auto flex justify-between items-center py-1 px-8 md:px-24 shadow-md '>

        <div>
          <Image
            src={Logo}
            alt="Amala Oluyole"
            width={100}
            height={100}
            className="max-w-[50%]"
          />
        </div>

        <div>
          <button
            onClick={handleLogout}
            className='bg-[#F5F5F5] border border-[#DCDCDC] text-secondary px-4 py-1 rounded-lg focus:outline-none focus:ring-secondary focus:border-secondary cursor-pointer'
          >
            Logout
            <IoLogOut className='inline-block text-lg ml-2 text-[#FD0002]' />
          </button>
        </div>
      </div>
    </>
  )
}

export default Nav
