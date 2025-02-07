
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Logo from '@/public/images/logo.svg'
import Background from '@/public/images/background.png'
import toast from 'react-hot-toast'
import { apiClient } from '@/lib/api/client'

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const phone = formData.get('phone') as string
    const password = formData.get('password') as string

    try {
      const data = await apiClient.auth.login({ phone, password })
      localStorage.setItem('pos-auth-token', data.data.token)
      toast.success('Login successful')
      router.push('/')
      router.refresh()
    } catch (error) {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-screen bg-primary-700">
      <div className='w-full h-full bg-cover bg-no-repeat bg-center flex items-center justify-center' style={{ backgroundImage: `url(${Background.src})` }}>
        <div className='max-w-[520px] w-full p-4 bg-[#F5F5F533] rounded-[36px]'>
          <div className="max-w-[500px] w-full p-7 bg-white rounded-[20px] ">
            <div>
              <Image
                src={Logo}
                alt="Amala Oluyole"
                width={100}
                height={100}
                className=""
              />
            </div>
            <div>
              <h2 className='font-bold text-xl'>Login to your account</h2>
            </div>
            <form className="mt-7 space-y-6" onSubmit={handleSubmit}>
              <div className="rounded-md shadow-sm space-y-4">
                <div className='space-y-2'>
                  <label htmlFor="phone" className="font-medium text-xs text-secondary">Phone Number</label>
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    placeholder="Phone Number"
                    required
                    className="appearance-none text-xs rounded-lg relative block w-full px-3 py-3 border border-[#DCDCDC] placeholder-[#828080] text-[#828080] focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div className='space-y-2'>
                  <label htmlFor="password" className="font-medium text-xs text-secondary">Password</label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Password"
                    required
                    className="appearance-none text-xs rounded-lg relative block w-full p-3 border border-[#DCDCDC] placeholder-[#828080] text-[#828080] focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative w-full flex justify-center p-3 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-700 hover:bg-primary-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Logging in...' : 'Login in'}
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  )
}
