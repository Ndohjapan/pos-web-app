// app/api/invoices/[id]/route.ts
// This file defines the API routes for handling specific invoice operations (GET by ID, PUT, DELETE).

import { NextResponse } from 'next/server';
// import dbConnect from '../../../../lib/mongodb'; // Import your MongoDB connection utility
import Invoice from '@/lib/models/Invoice'; // Import your Mongoose Invoice model
import mongoose from 'mongoose';

// Define an interface for route parameters to ensure type safety
interface RouteParams {
  params: Promise<{
    id: string; // The invoice ID from the URL path
  }>;
}

// GET /api/invoices/[id]
// Handles fetching a single invoice by its ID.
export async function GET(request: Request, { params }: RouteParams) {
  // await dbConnect(); // Ensure database connection is established

  try {
    const { id } = await params; // Extract the invoice ID from the URL parameters

    // Validate if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid Invoice ID' }, { status: 400 });
    }

    const invoice = await Invoice.findById(id); // Find the invoice by ID

    if (!invoice) {
      return NextResponse.json({ success: false, message: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: invoice }, { status: 200 });

  } catch (error: unknown) {
    let errorMessage = 'Failed to retrieve invoice';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    console.error('Failed to retrieve invoice:', error);
    return NextResponse.json({ success: false, message: errorMessage }, { status: 500 });
  }
}

// PUT /api/invoices/[id]
// Handles updating an existing invoice by its ID.
export async function PUT(request: Request, { params }: RouteParams) {
  // await dbConnect(); // Ensure database connection is established

  try {
    const { id } = await params; // Extract the invoice ID from the URL parameters

    // Validate if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid Invoice ID' }, { status: 400 });
    }

    const body = await request.json(); // Parse the request body containing the updated data

    // Find and update the invoice.
    // `new: true` returns the updated document.
    // `runValidators: true` ensures schema validators are run on update.
    const updatedInvoice = await Invoice.findByIdAndUpdate(id, body, { new: true, runValidators: true });

    if (!updatedInvoice) {
      return NextResponse.json({ success: false, message: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedInvoice }, { status: 200 });

  } catch (error: unknown) {
    if (error instanceof mongoose.Error.ValidationError) {
      const messages = Object.values(error.errors).map((err: { message?: string }) => err.message).filter(Boolean);
      return NextResponse.json({ success: false, message: messages.join(', ') || 'Validation error' }, { status: 400 });
    }
    let errorMessage = 'Failed to update invoice';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    console.error('Failed to update invoice:', error);
    return NextResponse.json({ success: false, message: errorMessage }, { status: 500 });
  }
}

// DELETE /api/invoices/[id]
// Handles deleting a single invoice by its ID.
export async function DELETE(request: Request, { params }: RouteParams) {
  // await dbConnect(); // Ensure database connection is established

  try {
    const { id } = await params; // Extract the invoice ID from the URL parameters

    // Validate if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid Invoice ID' }, { status: 400 });
    }

    const deletedInvoice = await Invoice.findByIdAndDelete(id); // Find and delete the invoice

    if (!deletedInvoice) {
      return NextResponse.json({ success: false, message: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Invoice deleted successfully' }, { status: 200 });

  } catch (error: unknown) {
    let errorMessage = 'Failed to delete invoice';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    console.error('Failed to delete invoice:', error);
    return NextResponse.json({ success: false, message: errorMessage }, { status: 500 });
  }
}
