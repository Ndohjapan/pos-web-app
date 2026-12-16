import { NextResponse } from 'next/server';
import { orderService } from '@/lib/service/order.service';
import { rollbar } from '@/lib/db/logging';
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const specialOrder = searchParams.get("isSpecialOrder")
    const endDate = searchParams.get("endDate");
    const foodStats = searchParams.get("foodStats");
    const paymentMethod = searchParams.get("paymentMethod");
    const branch = searchParams.get("branch") || undefined;

    const isSpecialOrders = !specialOrder ? false : Boolean(specialOrder) ? specialOrder == "true" ? true : false : false;

    if (!startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: 'Start date and end date are required' },
        { status: 400 }
      );
    }

    if (foodStats && foodStats === 'false') {
      const csvContent = await orderService.generateOrdersCsv(startDate, endDate, isSpecialOrders, branch);

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="orders-${startDate}-to-${endDate}.csv"`
        }
      });
    }

    if (foodStats && foodStats === 'true') {
      const csvContent = await orderService.generateFoodStatsCsv(startDate, endDate, isSpecialOrders, branch);

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="foods-${startDate}-to-${endDate}.csv"`
        }
      });
    }

    if (paymentMethod && paymentMethod === 'true') {
      const csvContent = await orderService.generatePaymentMethodsCsv(startDate, endDate, isSpecialOrders, branch);

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="payment-methods-${startDate}-to-${endDate}.csv"`
        }
      });
    }

  } catch (error) {
    rollbar.log(
      getErrorMessage(error),
      {},
      { level: 'error' },
      `(Webhook Error): ${getErrorMessage(error)}`
    )
    return NextResponse.json(
      { success: false, message: getErrorMessage(error) },
      { status: toCustomError(error).code }
    );
  }
}
