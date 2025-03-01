import { NextResponse } from 'next/server'
import { foodService } from '@/lib/service/food.service'
import { rollbar } from '@/lib/db/logging';

export async function POST(request: Request) {
  try {

    const body = await request.json();

    await foodService.bulkCreateFood(body.foods);

    return NextResponse.json(
      {
        success: true,
      },
      { status: 200 }
    );
  }
  catch (error: unknown) {
    rollbar.log(
      error,
      {},
      { level: 'error' },
      `(Webhook Error): ${error.message}`
    )
    return NextResponse.json(
      {
        success: false,
        message: error.message
      },
      { status: error.code || 401 }
    )
  }
}