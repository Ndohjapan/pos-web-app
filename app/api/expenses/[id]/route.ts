import { NextResponse } from "next/server";
import { expensesService } from "@/lib/service/expenses.service";
import { expensesUpdateSchema } from "@/lib/validations/schemas";
import { authService } from "@/lib/service/auth.service";
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";
export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const { id } = await params;
    await authService.validateAuthToken(request);

    const body = await request.json();

    const result = await expensesUpdateSchema.safeParseAsync({ ...body, id });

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

    const update = await expensesService.updateExpense(id, body);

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
        message: getErrorMessage(error),
      },
      { status: toCustomError(error, 401).code }
    );
  }
};

export const DELETE = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const { id } = await params;
    await authService.validateAuthToken(request);

    const result = await expensesUpdateSchema.safeParseAsync({ id: id });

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

    await expensesService.deleteExpense(id);

    return new Response(null, { status: 204 });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error),
      },
      { status: toCustomError(error, 400).code }
    );
  }
};