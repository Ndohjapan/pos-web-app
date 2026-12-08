import { NextResponse } from 'next/server';
import { purchasesService } from '@/lib/service/purchases.service';
import { rollbar } from '@/lib/db/logging';
import { getErrorMessage, toCustomError } from "@/lib/utils/errors";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const branch = searchParams.get("branch") || undefined;

    if (!startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: 'Start date and end date are required' },
        { status: 400 }
      );
    }

    const csvContent = await purchasesService.generatePurchasesCsv(startDate, endDate, branch);

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="purchases-${startDate}-to-${endDate}.csv"`
      }
    });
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
