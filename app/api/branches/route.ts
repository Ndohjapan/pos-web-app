import { NextResponse } from 'next/server'
import { connectToDB } from '@/lib/db/connection'
import { Order } from '@/lib/models/index'
import { authService } from '@/lib/service/auth.service'
import { getErrorMessage, toCustomError } from '@/lib/utils/errors'

// Distinct branches seen in the order stream — powers the dashboard filter.
export async function GET(request: Request) {
  try {
    await authService.validateAuthToken(request)
    await connectToDB()

    const branches = await Order.aggregate([
      {
        $group: {
          _id: '$branchId',
          branchName: { $last: '$branchName' }
        }
      },
      { $sort: { _id: 1 } }
    ])

    return NextResponse.json(
      {
        success: true,
        data: branches.map((b) => ({
          branchId: b._id ?? 'main',
          branchName: b.branchName || b._id || 'Main'
        }))
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, message: getErrorMessage(error) },
      { status: toCustomError(error).code }
    )
  }
}
