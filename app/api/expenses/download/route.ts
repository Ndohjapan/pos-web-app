import { NextResponse } from 'next/server';
import { expensesService } from '@/lib/service/expenses.service';
import { rollbar } from '@/lib/db/logging';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: 'Start date and end date are required' },
        { status: 400 }
      );
    }

    const csvContent = await expensesService.generateExpensesCsv(startDate, endDate);

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="expenses-${startDate}-to-${endDate}.csv"`
      }
    });
  } catch (error) {
    rollbar.log(
      error,
      {},
      { level: 'error' },
      `(Webhook Error): ${error.message}`
    )
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.code || 500 }
    );
  }
}
