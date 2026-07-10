import { NextResponse } from 'next/server'
import { CANONICAL_BRANCHES } from '@/lib/constants/branches'

// The list of stores the desktop offers at setup. Deliberately open (just store
// names, nothing sensitive) so a till can read it during first-time setup
// before it has any credentials.
export async function GET() {
  return NextResponse.json({ success: true, data: CANONICAL_BRANCHES }, { status: 200 })
}
