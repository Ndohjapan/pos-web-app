import { NextResponse } from "next/server";
import { foodService } from "@/lib/service/food.service";
import { foodUpdateSchema } from "@/lib/validations/schemas";
import { authService } from "@/lib/service/auth.service";
export const PATCH = async (
  request: Request,
  { params }: { params: { id: string } }
) => {
  try {
    await authService.validateAuthToken(request);

    const body = await request.json();

    const result = await foodUpdateSchema.safeParseAsync({ ...body, id: params.id });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.errors,
        },
        { status: 400 }
      );
    }

    const update = await foodService.updateFood(params.id, body);

    return NextResponse.json(
      {
        success: true,
        data: update,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: error.code || 401 }
    );
  }
};

export const DELETE = async (
  request: Request,
  { params }: { params: { id: string } }
) => {
  try {
    await authService.validateAuthToken(request);

    const result = await foodUpdateSchema.safeParseAsync({ id: params.id });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: result.error.errors,
        },
        { status: 400 }
      );
    }

    await foodService.deleteFood(params.id);

    return new Response(null, { status: 204 });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: error.code || 400 }
    );
  }
};