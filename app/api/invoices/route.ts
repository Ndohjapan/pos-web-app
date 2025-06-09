import { NextResponse } from 'next/server';
// import dbConnect from '../../../lib/mongodb'; // Import the MongoDB connection utility
import Invoice from '@/lib/models/Invoice';
import mongoose from 'mongoose';

// GET /api/invoices
// Handles fetching all invoices with optional pagination and search by name/description.
export async function GET(request: Request) {
  // await dbConnect(); // Establish database connection

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '5', 10);
    const searchQuery = searchParams.get('search') || ''; // Search query

    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = {};
    if (searchQuery) {
      // Case-insensitive search on personName or description within sections
      query.$or = [
        { personName: { $regex: searchQuery, $options: 'i' } },
        { 'sections.description': { $regex: searchQuery, $options: 'i' } },
      ];
    }

    // Fetch invoices with pagination and sort by creation date (newest first)
    const invoices = await Invoice.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Get total count of invoices matching the filter for pagination metadata
    const totalInvoices = await Invoice.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: invoices,
      pagination: {
        totalItems: totalInvoices,
        currentPage: page,
        itemsPerPage: limit,
        totalPages: Math.ceil(totalInvoices / limit),
      },
    }, { status: 200 });

  } catch (error: unknown) {
    let errorMessage = 'Failed to fetch invoices';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    console.error('Failed to fetch invoices:', error);
    return NextResponse.json({ success: false, message: errorMessage }, { status: 500 });
  }
}

// POST /api/invoices
// Handles creating a new invoice.
export async function POST(request: Request) {
  // await dbConnect(); // Establish database connection

  try {
    const body = await request.json(); // Parse the request body
    console.log("request is ", body)
    const invoice = await Invoice.create(body); // Create a new invoice document in MongoDB

    return NextResponse.json({ success: true, data: invoice }, { status: 201 });

  } catch (error: unknown) {
    console.log(error)
    if (error instanceof mongoose.Error.ValidationError) {
      const messages = Object.values(error.errors).map((err: { message?: string }) => err.message).filter(Boolean);
      return NextResponse.json({ success: false, message: messages.join(', ') || 'Validation error' }, { status: 400 });
    }
    console.error('Failed to create invoice:', error);
    return NextResponse.json({ success: false, message: 'Failed to create invoice', error: (error as Error).message }, { status: 500 });
  }
}
