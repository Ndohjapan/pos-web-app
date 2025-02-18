import { NextResponse } from 'next/server'
import { foodService } from '@/lib/service/food.service'
import { categoryService } from '@/lib/service/category.service'

export async function GET(request: Request) {
  try {

    const foods = await foodService.getAllFood();
    const categories = await categoryService.getAllCategories();
    return NextResponse.json(
      {
        success: true,
        data: {foods, categories},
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