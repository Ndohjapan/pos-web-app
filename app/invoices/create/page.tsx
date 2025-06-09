// app/invoices/create/page.tsx
// This page provides the interface for creating new invoices using the InvoiceForm component.
// It handles form submission, API interaction, and basic loading/error states.

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation'; // For navigation after creation
import InvoiceForm, {IInvoiceFormData} from '@/components/invoice/InvoiceForm';
// import { IInvoiceFormData } from '../../../src/components/InvoiceForm'; // Import the form data interface

export default function CreateInvoicePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Handle form submission: Send data to the API
  const handleCreateInvoice = async (formData: IInvoiceFormData) => {
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    console.log("form data is  ", formData)

    try {
      const response = await fetch('/api/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccessMessage('Invoice created successfully!');
        // Optionally redirect to the invoice list or detail page after a short delay
        setTimeout(() => {
          router.push('/invoices'); // Assuming a /invoices page for listing
        }, 1500);
      } else {
        setError(data.message || 'Failed to create invoice.');
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      console.error('Error creating invoice:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle form cancellation: Redirect to the invoice list page
  const handleCancel = () => {
    router.push('/invoices'); // Redirect to invoice list page
  };

  return (
    <div className="w-full 2xl:max-w-[1500px] py-1 px-8 md:px-24 mt-7">
      <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">Create New Invoice</h1>

      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Success!</strong>
          <span className="block sm:inline ml-2">{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline ml-2">{error}</span>
        </div>
      )}

      <InvoiceForm
        onSubmit={handleCreateInvoice}
        onCancel={handleCancel}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
