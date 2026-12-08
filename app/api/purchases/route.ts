import { NextResponse } from 'next/server'
import { purchasesService } from '@/lib/service/purchases.service'
import { purchasesSchema, purchasesGetSchema, totalsPeriodSchema } from '@/lib/validations/schemas'
import { authService } from '@/lib/service/auth.service'
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

export async function POST(request: Request) {
  try {

    await authService.validateAuthToken(request);

    const body = await request.json()

    const result = await purchasesSchema.safeParseAsync(body.purchases);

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

    const purchases = await purchasesService.createPurchases(body.purchases)


    return NextResponse.json(
      {
        success: true,
        data: purchases,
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
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const search = searchParams.get("search");
    const summary = searchParams.get("summary");
    const branch = searchParams.get("branch") || undefined;
    const totals = searchParams.get("totals");

    await authService.validateAuthToken(request);


    // Total for all time ("all") or a month ("YYYY-MM")
    if (totals) {
      const result = await totalsPeriodSchema.safeParseAsync(totals);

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

      const data = await purchasesService.getPurchasesTotals(totals, branch);

      return NextResponse.json({ success: true, data }, { status: 200 })
    }

    // Get order summary by date
    if (summary) {
      const result = await purchasesGetSchema.safeParseAsync({ summary });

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

      const purchases = await purchasesService.getPurchasesSummary(summary, branch);

      return NextResponse.json(
        {
          success: true,
          data: purchases,
        },
        { status: 200 }
      )
    }

    // Get orders by date
    if (date) {
      const result = await purchasesGetSchema.safeParseAsync({ date });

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

      const purchases = await purchasesService.getAllPurchasesByDate(date, branch);

      return NextResponse.json(
        {
          success: true,
          data: purchases,
        },
        { status: 200 }
      )
    }

    // Search orders
    if (search) {
      const result = await purchasesGetSchema.safeParseAsync({ search });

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

      const purchases = await purchasesService.searchPurchases(search, branch);

      return NextResponse.json(
        {
          success: true,
          data: purchases,
        },
        { status: 200 }
      )
    }

    const defaultDate = new Date().toISOString().slice(0, 16);
    const purchases = await purchasesService.getAllPurchasesByDate(defaultDate, branch);

    return NextResponse.json(
      {
        success: true,
        data: purchases,
      },
      { status: 200 }
    )


  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error)
      },
      { status: toCustomError(error).code }
    )
  }
}