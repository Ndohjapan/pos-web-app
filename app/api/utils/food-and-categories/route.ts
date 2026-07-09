import { NextResponse } from 'next/server'
import { foodService } from '@/lib/service/food.service'
import { rollbar } from '@/lib/db/logging';
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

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
      getErrorMessage(error),
      {},
      { level: 'error' },
      `(Webhook Error): ${getErrorMessage(error)}`
    )
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error)
      },
      { status: toCustomError(error, 401).code }
    )
  }
}