import { NextResponse } from 'next/server'
import { orderService } from '@/lib/service/order.service'
import { authService } from '@/lib/service/auth.service'
import { orderSchema, orderDetailsSchema } from '@/lib/validations/schemas';
import Rollbar from 'rollbar'

const rollbar = new Rollbar({
  accessToken: '27bcd0e99bbd40a4a4f915e38b6f96ee',
  environment: process.env.NODE_ENV || 'development',
  captureUncaught: true,
  captureUnhandledRejections: true
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const search = searchParams.get("search");
    const summary = searchParams.get("summary");
    const food = searchParams.get("food");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "100");

    await authService.validateAuthToken(request);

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

      const orders = await orderService.getFoodOrderStats(date);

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

      const orders = await orderService.getAllOrdersByDate(date, page, limit);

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

      const orders = await orderService.searchOrders(search, page, limit);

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

      const orders = await orderService.getOrdersSummary(summary);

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
        message: error.message
      },
      { status: error.code || 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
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

    const orders = await orderService.createBatchOrders(body.orders);

    return NextResponse.json(
      {
        success: true,
        // data: orders,
      },
      { status: 201 }
    );
  } catch (error) {
    rollbar.error(error);
    return NextResponse.json(
      {
        success: false,
        message: error.message
      },
      { status: error.code || 500 }
    );
  }
}

