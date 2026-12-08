import { NextResponse } from 'next/server'
import { orderService } from '@/lib/service/order.service'
import { authService } from '@/lib/service/auth.service'
import { orderSchema, orderTotalsPeriodSchema } from '@/lib/validations/schemas';
import { rollbar } from '@/lib/db/logging';
import { validateIngestKey } from '@/lib/service/ingestAuth';
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const specialOrder = searchParams.get("isSpecialOrder")
    const search = searchParams.get("search");
    const summary = searchParams.get("summary");
    const branch = searchParams.get("branch") || undefined;
    const food = searchParams.get("food");
    const totals = searchParams.get("totals");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "100");

    const isSpecialOrders = !specialOrder ? false : Boolean(specialOrder) ? specialOrder == "true" ? true : false : false;

    await authService.validateAuthToken(request);

    // Sales total for all time ("all") or a month ("YYYY-MM")
    if (totals) {
      const result = await orderTotalsPeriodSchema.safeParseAsync(totals);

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

      const data = await orderService.getOrdersTotals(totals, isSpecialOrders, branch);

      return NextResponse.json({ success: true, data }, { status: 200 })
    }

    // get all food analytics by date
    if (food) {
      const result = await orderSchema.safeParseAsync({ food });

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

      if (!date) {
        return NextResponse.json(
          { success: false, message: 'date is required for food stats' },
          { status: 400 }
        );
      }

      const orders = await orderService.getFoodOrderStats(date, isSpecialOrders, branch);

      return NextResponse.json(
        {
          success: true,
          data: orders,
        },
        { status: 200 }
      )
    }

    // Get orders by date
    if (date) {
      const result = await orderSchema.safeParseAsync({ date, page, limit });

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

      const orders = await orderService.getAllOrdersByDate(date, page, limit, isSpecialOrders, branch);

      return NextResponse.json(
        {
          success: true,
          data: orders,
        },
        { status: 200 }
      )
    }

    // Search orders
    if (search) {
      const result = await orderSchema.safeParseAsync({ search });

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

      const orders = await orderService.searchOrders(search, page, limit, isSpecialOrders, branch);

      return NextResponse.json(
        {
          success: true,
          data: orders,
        },
        { status: 200 }
      )
    }

    // Get order summary by date
    if (summary) {
      const result = await orderSchema.safeParseAsync({ summary });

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

      const orders = await orderService.getOrdersSummary(summary, isSpecialOrders, branch);

      return NextResponse.json(
        {
          success: true,
          data: orders,
        },
        { status: 200 }
      )
    }

    // Default: Get all orders
    const result = await orderSchema.safeParseAsync({ page, limit });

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

    const orders = await orderService.getAllOrders(page, limit);

    return NextResponse.json(
      {
        success: true,
        data: orders,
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

export async function POST(request: Request) {
  try {
    validateIngestKey(request);
    const body = await request.json();

    // const result = await orderDetailsSchema.safeParseAsync(body.orders);

    // if (!result.success) {
    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message: 'Validation failed',
    //       errors: result.error.errors
    //     },
    //     { status: 400 }
    //   );
    // }

    await orderService.createBatchOrders(body.orders, body.branch);

    return NextResponse.json(
      {
        success: true,
        // data: orders,
      },
      { status: 201 }
    );
  } catch (error) {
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
      { status: toCustomError(error).code }
    );
  }
}

