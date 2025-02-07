'use client'

import { usePathname } from 'next/navigation'
import TabsPellete from '@/components/TabsPellete'

export default function TabsPelleteWrapper() {
  const pathname = usePathname()
  return !pathname.includes('login') ? <TabsPellete /> : null
}
