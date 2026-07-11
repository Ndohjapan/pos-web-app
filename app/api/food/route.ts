import { NextResponse } from 'next/server'
import { foodService } from '@/lib/service/food.service'
import { foodSchema } from '@/lib/validations/schemas'
import { authService } from '@/lib/service/auth.service'
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

export async function POST(request: Request) {
  try {

    await authService.validateAuthToken(request);

    const body = await request.json()

    const result = await foodSchema.safeParseAsync(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed',
          errors: result.error.errors
        },
        { status: 400 }
      );
    }

    const food = await foodService.createFood(body)


    return NextResponse.json(
      {
        success: true,
        data: food,
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error)
      },
      { status: toCustomError(error, 401).code }
    )
  }
}

export async function GET(request: Request) {
  try {

    await authService.validateAuthToken(request);

    const foods = await foodService.getAllFood();
    return NextResponse.json(
      {
        success: true,
        data: foods,
      },
      { status: 200 }
    );
  }
  catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error)
      },
      { status: toCustomError(error, 401).code }
    )
  }
}
