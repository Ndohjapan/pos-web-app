import { NextResponse } from 'next/server'
import { categoryService } from '@/lib/service/category.service'
import { categorySchema } from '@/lib/validations/schemas'
import { authService } from '@/lib/service/auth.service'
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

export async function POST(request: Request) {
  try {

    await authService.validateAuthToken(request);

    const body = await request.json()

    const result = await categorySchema.safeParseAsync(body);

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

    const { name, desktopId } = body

    const category = await categoryService.createCategory(name, desktopId)


    return NextResponse.json(
      {
        success: true,
        data: category,
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error)
      },
      { status: toCustomError(error).code }
    )
  }
}

export async function GET(request: Request) {
  try {

    await authService.validateAuthToken(request);

    const categories = await categoryService.getAllCategories();
    return NextResponse.json(
      {
        success: true,
        data: categories,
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
      { status: toCustomError(error).code }
    )
  }
}
