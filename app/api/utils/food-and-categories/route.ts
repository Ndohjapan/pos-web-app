import { NextResponse } from 'next/server'
import { foodService } from '@/lib/service/food.service'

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
    return NextResponse.json(
      {
        success: false,
        message: error.message
      },
      { status: error.code || 401 }
    )
  }
}