// app/invoices/page.tsx
// This page displays a list of invoices with pagination, search,
// and CRUD operations (Create, View, Edit, Delete, Print).
// Now features "Create New Invoice" functionality within a modal
// and allows marking invoices as 'Paid' or 'Cancelled'.

'use client';

import React, { useState, useEffect, useCallback } from 'react';
// useRouter is still needed for other navigations if any, but not for create invoice button
// import { useRouter } from 'next/navigation';
import Modal from '@/components/Modal';
import InvoiceForm, { IInvoiceFormData } from '@/components/invoice/InvoiceForm';
import { IInvoice, InvoiceStatus } from '@/lib/models/Invoice'; // Import InvoiceStatus enum

export default function InvoicesPage() {
  // const router = useRouter(); // No longer directly used for 'create invoice' button

  // State for managing invoices data
  const [invoices, setInvoices] = useState<IInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage] = useState(5); // Fixed items per page for now
  const [searchTerm, setSearchTerm] = useState('');

  // State for modals and form management
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false); // New state for create modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<IInvoice | null>(null);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [selectedInvoiceForPreview, setSelectedInvoiceForPreview] = useState<IInvoice | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);


  // Function to fetch invoices from the API
  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `/api/invoices?page=${currentPage}&limit=${itemsPerPage}${searchTerm ? `&search=${searchTerm}` : ''}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setInvoices(data.data);
        setTotalPages(data.pagination.totalPages);
        setTotalItems(data.pagination.totalItems);
      } else {
        setError(data.message || 'Failed to fetch invoices.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error('Fetch invoices error:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, searchTerm]);

  // Fetch invoices on component mount and when pagination/search terms change
  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);


  // Handler for showing success/error messages
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000); // Clear message after 3 seconds
  };

  // --- CRUD Operations ---

  // Handle creating a new invoice
  const handleCreateInvoice = async (formData: IInvoiceFormData) => {
    setIsSubmittingForm(true);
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
        setIsCreateModalOpen(false); // Close the modal
        showMessage('success', 'Invoice created successfully!');
        fetchInvoices(); // Re-fetch invoices to update the list
      } else {
        showMessage('error', data.message || 'Failed to create invoice.');
      }
    } catch (err: unknown) {
      showMessage('error', (err instanceof Error ? err.message : 'An unexpected error occurred.'));
      console.error('Error creating invoice:', err);
    } finally {
      setIsSubmittingForm(false);
    }
  };


  // Handle updating an existing invoice
  const handleUpdateInvoice = async (updatedInvoiceData: IInvoiceFormData) => {
    if (!editingInvoice?._id) return;
    setIsSubmittingForm(true);
    try {
      const response = await fetch(`/api/invoices/${editingInvoice._id.toString()}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedInvoiceData),
      });
      const data = await response.json();
      if (data.success) {
        setIsEditModalOpen(false);
        setEditingInvoice(null);
        showMessage('success', 'Invoice updated successfully!');
        fetchInvoices(); // Re-fetch invoices to update the list
        setSelectedInvoiceForPreview(data.data); // Update preview if it was the selected one
      } else {
        showMessage('error', `Failed to update invoice: ${data.message}`);
      }
    } catch (err: unknown) {
      showMessage('error', `An error occurred while updating invoice: ${err instanceof Error ? err.message : 'Unknown error'}`);
      console.error('Update invoice error:', err);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  // NEW: Handle updating invoice status (Mark Paid / Cancelled)
  const handleUpdateStatus = async (invoiceId: string, newStatus: InvoiceStatus) => {
    // Optional: Optimistic UI update for better user experience
    const originalInvoices = [...invoices];
    setInvoices(prevInvoices => prevInvoices.map(inv =>
      inv._id.toString() === invoiceId ? { ...inv, status: newStatus } as IInvoice : inv
    ));
    setSelectedInvoiceForPreview(prev => prev?._id.toString() === invoiceId ? { ...prev, status: newStatus } as IInvoice : prev);

    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (data.success) {
        showMessage('success', `Invoice marked as ${newStatus.toUpperCase()} successfully!`);
        fetchInvoices(); // Re-fetch to ensure data consistency and full update
      } else {
        showMessage('error', `Failed to mark invoice as ${newStatus.toUpperCase()}: ${data.message}`);
        setInvoices(originalInvoices); // Revert on error
        setSelectedInvoiceForPreview(originalInvoices.find(inv => inv._id.toString() === invoiceId) || null); // Revert preview
      }
    } catch (err: unknown) {
      showMessage('error', `An error occurred: ${err instanceof Error ? err.message : 'Unknown error'}`);
      console.error('Error updating invoice status:', err);
      setInvoices(originalInvoices); // Revert on error
      setSelectedInvoiceForPreview(originalInvoices.find(inv => inv._id.toString() === invoiceId) || null); // Revert preview
    }
  };


  // Handle deleting an invoice (using a custom confirmation modal instead of browser alert)
  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!confirm('Are you sure you want to delete this invoice record?')) { // Using browser confirm for brevity here, can be replaced by custom modal
      return;
    }

    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (data.success) {
        // If the last item on a page is deleted, go back to the previous page if applicable
        if (invoices.length === 1 && currentPage > 1) {
          setCurrentPage(prevPage => prevPage - 1);
        } else {
          fetchInvoices(); // Re-fetch invoices to update the list
        }
        setSelectedInvoiceForPreview(null); // Clear preview if deleted
        showMessage('success', 'Invoice deleted successfully!');
      } else {
        showMessage('error', `Failed to delete invoice: ${data.message}`);
      }
    } catch (err: unknown) {
      showMessage('error', `An error occurred while deleting invoice: ${err instanceof Error ? err.message : 'Unknown error'}`);
      console.error('Delete invoice error:', err);
    }
  };

  // --- Search and Pagination Handlers ---

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page on new search
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchInvoices(); // Trigger fetch with current search term
  };

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // --- Print Functionality (Enhanced for professional look) ---
  const handlePrintInvoice = () => {
    if (!selectedInvoiceForPreview) {
      alert('Please select an invoice to print.');
      return;
    }
    const invoice = selectedInvoiceForPreview;
    const invoiceIdShort = invoice._id.toString().substring(0, 8).toUpperCase();
    const invoiceDate = new Date(invoice.createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const dueDateFormatted = new Date(invoice.dueDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Build the table rows for each “section” (item) in the invoice:
    const sectionsHtml = invoice.sections
      .map(
        (section, index) => `
        <tr>
          <!-- Item number -->
          <td style="padding: 8px 0; text-align: left; vertical-align: top; font-weight: 600;">
            ${index + 1}
          </td>

          <!-- Description: name + description + guest count, etc. -->
          <td style="padding: 8px 0; text-align: left; font-size: 14px; line-height: 1.4; color: #333;">
            <strong>${section.name}</strong><br/>
            ${section.description}<br/>
            <span style="font-size: 12px; color: #555;">
              Guests: ${section.numberOfGuests} &middot; Unit Price: ${formatCurrency(
          section.unitPrice
        )}
            </span>
          </td>

          <!-- Amount column -->
          <td style="padding: 8px 0; text-align: right; vertical-align: top; font-weight: 600;">
            ${formatCurrency(section.totalPrice)}
          </td>
        </tr>
      `
      )
      .join('');

    // Now construct the full HTML. Inline CSS is used to keep the printed style consistent.
    const printContent = `
    <div style="
      font-family: 'Inter', sans-serif;
      max-width: 800px;
      margin: 20px auto;
      padding: 30px;
      border: 1px solid #ddd;
      border-radius: 8px;
      color: #333;
    ">
      <!-- Import Inter font -->
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        body { margin: 0; padding: 0; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
        .company-info { text-align: left; }
        .company-info img { max-width: 150px; height: auto; margin-bottom: 10px; } /* Added logo styling */
        .company-info p { margin: 2px 0; font-size: 13px; color: #555; line-height: 1.4; }
        .invoice-meta { text-align: right; }
        .invoice-meta h2 { margin: 0 0 8px; font-size: 26px; color: #1D4ED8; }
        .invoice-meta p { margin: 2px 0; font-size: 14px; color: #444; }
        .balance-due { text-align: center; margin: 20px 0; }
        .balance-due h3 { margin: 0; font-size: 22px; color: #DC2626; /* red-600 */ }
        .balance-amount { margin-top: 8px; font-size: 24px; font-weight: 700; }
        .details { margin: 30px 0; display: flex; gap: 15px; }
        .details-block { flex: 1 1 45%; border: 1px solid #E5E7EB; border-radius: 6px; background: #F3F4F6; padding: 12px; }
        .details-block h4 { margin: 0 0 6px; font-size: 16px; color: #444; border-bottom: 1px solid #E5E7EB; padding-bottom: 4px; }
        .details-block p { margin: 4px 0; font-size: 13px; color: #555; line-height: 1.4; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .items-table th, .items-table td { padding: 10px 4px; border-bottom: 1px solid #E5E7EB; }
        .items-table th { background: #E0E7FF; /* primary-100 */ color: #1E40AF; /* primary-700 */ text-transform: uppercase; font-size: 12px; font-weight: 600; }
        .items-table td { font-size: 14px; color: #333; }
        .totals { margin-top: 20px; width: 100%; display: flex; justify-content: flex-end; }
        .totals .label { flex: 0 0 200px; font-size: 14px; color: #555; }
        .totals .value { flex: 0 0 120px; text-align: right; font-size: 14px; font-weight: 600; color: #333; }
        .grand-total .label, .grand-total .value { font-size: 16px; font-weight: 700; color: #1D4ED8; } /* primary-600 */
        .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #777; line-height: 1.5; border-top: 1px solid #E5E7EB; padding-top: 12px; }
      </style>

      <!-- HEADER: Company Info & Invoice Meta -->
      <div class="header">
        <div class="company-info">
          <div style="display: flex; align-items: center;">
            <img
              src="/images/logo.svg"
              alt="Company Logo"
              style="width: 70px; height: 70px; display: block; margin-right: 16px;"
              onerror="this.onerror=null; this.src='https://placehold.co/150x50/cccccc/333333?text=Logo+Fallback';"
            />
            <h1 style="font-size: 28px; font-weight: 700; margin: 0; color: #1D4ED8;">Amala Oluyole</h1>
          </div>
          <p>Obasanjo farm, Oluyole Industrial Estate,</p>
          <p>Oluyole, Ibadan 200273, Oyo</p>
          <p>Phone: +234 816 265 5961</p>
        </div>
        <div class="invoice-meta">
          <h2>INVOICE</h2>
          <p><strong>Invoice #:</strong> INV-${invoiceIdShort}</p>
          <p><strong>Invoice Date:</strong> ${invoiceDate}</p>
          <p><strong>Due Date:</strong> ${dueDateFormatted}</p>
          <p><strong>Status:</strong> ${invoice.status.toUpperCase()}</p>
        </div>
      </div>

      <!-- BALANCE DUE -->
      <!--  <div class="balance-due">
        <div class="balance-amount">${formatCurrency(invoice.grandTotal)}</div>
      </div> -->

      <!-- BILL TO / OUR BANK DETAILS -->
      <div class="details">
        <div class="details-block">
          <h4>Invoiced To:</h4>
          <p><strong>${invoice.personName}</strong></p>
          <!-- You can insert the client’s address/phone/email if you have it on the invoice object -->
        </div>
        <div class="details-block">
          <h4>Our Bank Details:</h4>
          ${invoice.ourAccountDetails
            .split(", ")
            .map((line) => `<p>${line}</p>`)
            .join("")}
        </div>
      </div>

      <!-- ITEMS TABLE -->
      <table class="items-table">
        <thead>
          <tr>
            <th style="width: 8%;">#</th>
            <th style="width: 60%;">ITEM & DESCRIPTION</th>
            <th style="width: 32%; text-align: right;">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${sectionsHtml}
        </tbody>
      </table>

      <!-- SUBTOTAL, SERVICE CHARGE, VAT & GRAND TOTAL -->
      <div class="totals">
        <div class="label">Sub Total:</div>
        <div class="value">${formatCurrency(invoice.subTotal)}</div>
      </div>
      <div class="totals">
        <div class="label">Service Charge:</div>
        <div class="value">${formatCurrency(invoice.serviceCharge)}</div>
      </div>
      <div class="totals">
        <div class="label">VAT (${invoice.vatPercentage.toFixed(2)}%):</div>
        <div class="value">${formatCurrency(invoice.vatAmount)}</div>
      </div>
      <div class="totals grand-total">
        <div class="label">Total:</div>
        <div class="value">${formatCurrency(invoice.grandTotal)}</div>
      </div>

      <!-- FOOTER: Thank You & Terms -->
      <div class="footer">
        <p>Thank you for your business!</p>
        <p>Terms & Conditions Apply: Valid for 2 weeks.</p>
        <p>Bank Details: Marthas Kitchen Enterprises<br/>GTB 0130069804</p>
        <p>No refund policy!</p>
      </div>
    </div>
  `;

    const printWindow = window.open('', '', 'height=800,width=900');
    if (printWindow) {
      printWindow.document.write("<!DOCTYPE html>");
      printWindow.document.write(
        `<html><head><title>Invoice #${invoiceIdShort}</title></head><body>`
      );
      printWindow.document.write(printContent);
      printWindow.document.write("</body></html>");
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 2000); // 1 second delay to ensure styles and images are loaded
    } else {
      alert('Failed to open print window. Please allow pop-ups for this site.');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getDueDateStatus = (dueDate: Date): string => {
    // Normalize “today” to midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Normalize the actual due date to midnight
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    // Compute a “grace threshold” which is 7 days after the original due date
    const graceThreshold = new Date(due);
    graceThreshold.setDate(graceThreshold.getDate() + 7);
    graceThreshold.setHours(0, 0, 0, 0);

    // 1. If today is strictly greater than (due + 7 days) → “Overdue”
    if (today > graceThreshold) {
      return 'Overdue';
    }

    // 2. If the invoice is due exactly today → “Due Today”
    if (due.getTime() === today.getTime()) {
      return 'Due Today';
    }

    // 3. Otherwise (due date is in the future, or within the 7-day grace window) → “Upcoming”
    return 'Upcoming';
  };


  // Helper to get status color
  const getStatusColorClass = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.PAID:
        return 'bg-green-100 text-green-800';
      case InvoiceStatus.CANCELLED:
        return 'bg-red-100 text-red-800';
      case InvoiceStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="w-full max-w-screen-xl mx-auto py-4 px-4 sm:px-6 lg:px-8 mt-6 overflow-x-hidden">
      {/* Title & Description */}
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">Invoices Management</h1>
      <p className="text-gray-700 leading-relaxed text-base sm:text-lg mb-6">
        Create, view, edit, and manage all your client invoices. Track due dates and generate professional printouts.
      </p>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0 sm:space-x-4 min-w-0">
        {/* Create Button */}
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2 sm:px-5 sm:py-3 bg-primary-700 hover:bg-primary-900 text-white font-semibold rounded-lg shadow-md transform hover:scale-105 transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50 text-sm sm:text-base"
        >
          Create New Invoice
        </button>

        {/* Message Alert */}
        {message && (
          <div
            className={`
              w-full sm:w-auto px-3 py-2 sm:px-4 sm:py-3 rounded-lg relative
              ${
                message.type === 'success'
                  ? 'bg-green-100 border border-green-400 text-green-700'
                  : 'bg-red-100 border border-red-400 text-red-700'
              } text-sm sm:text-base min-w-0
            `}
            role="alert"
          >
            <strong className="font-bold">{message.type === 'success' ? 'Success!' : 'Error!'}</strong>
            <span className="block sm:inline ml-2">{message.text}</span>
          </div>
        )}

        {/* Search Form */}
        <form onSubmit={handleSearchSubmit} className="flex w-full max-w-md sm:w-auto min-w-0">
          <input
            type="search"
            placeholder="Search by name or description..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="
              flex-grow px-3 py-2 sm:py-2.5 rounded-l-md border border-gray-300 bg-white text-gray-900
              focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
              text-sm sm:text-base min-w-0
            "
          />
          <button
            type="submit"
            className="
              px-3 py-2 sm:px-4 sm:py-2.5 bg-primary-600 hover:bg-primary-800 text-white rounded-r-md
              font-semibold text-sm sm:text-base transition-colors duration-150
            "
          >
            Search
          </button>
        </form>
      </div>

            {/* Invoice List Table */}
      <div className=' max-w-screen overflow-hidden w-[320px] md:w-full'> {/* This div was originally w-[320px] md:w-full, propagating as-is. */}
        <div className="bg-gray-50 p-3 sm:p-0 rounded-lg border border-gray-200 mt-4 max-w-full overflow-x-scroll"> {/* Corrected overflow-x-sc to overflow-x-scroll */}
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">All Invoices ({totalItems} total)</h3>

          {loading && <div className="text-center text-gray-600 py-6">Loading invoices…</div>}
          {error && <div className="text-center text-red-600 py-6">Error: {error}</div>}

          {!loading && !error && (
            <>
              {invoices.length === 0 ? (
                <p className="text-center text-gray-500 py-6 text-sm sm:text-base">
                  No invoices found. Use “Create New Invoice” to get started!
                </p>
              ) : (
                <div className="overflow-x-auto w-full rounded-lg shadow-sm"> {/* Added shadow-sm here */}
                  <table className="min-w-full leading-normal">
                    <thead>
                      <tr className="bg-gray-200">
                        <th className="px-2 py-2 sm:px-3 sm:py-3 border-b-2 border-gray-300 text-left text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-tl-lg">
                          Invoice ID
                        </th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 border-b-2 border-gray-300 text-left text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-normal">
                          Client Name
                        </th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 border-b-2 border-gray-300 text-left text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Grand Total
                        </th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 border-b-2 border-gray-300 text-left text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Due Date
                        </th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 border-b-2 border-gray-300 text-left text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-2 py-2 sm:px-3 sm:py-3 border-b-2 border-gray-300 text-left text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-tr-lg">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((invoice) => {
                        const dueDateStatus = getDueDateStatus(invoice.dueDate);
                        // The statusColor for due date is separate from InvoiceStatus.status
                        const dueDateTextColor =
                          dueDateStatus === 'Overdue' ? 'text-red-600' :
                          dueDateStatus === 'Due Today' ? 'text-orange-600' : 'text-green-600';

                        return (
                          <tr
                            key={invoice._id.toString()}
                            className={`
                              border-b border-gray-200 hover:bg-gray-100 cursor-pointer
                              ${
                                selectedInvoiceForPreview?._id.toString() === invoice._id.toString()
                                  ? 'bg-primary-100'
                                  : ''
                              }
                            `}
                            onClick={() => setSelectedInvoiceForPreview(invoice)}
                          >
                            <td className="px-2 py-2 sm:px-3 sm:py-3 text-[10px] sm:text-sm text-gray-900 whitespace-normal">
                              {invoice._id.toString().substring(0, 8).toUpperCase()}
                            </td>
                            <td className="px-2 py-2 sm:px-3 sm:py-3 text-[10px] sm:text-sm text-gray-900 whitespace-normal">
                              {invoice.personName}
                            </td>
                            <td className="px-2 py-2 sm:px-3 sm:py-3 text-[10px] sm:text-sm text-gray-900 whitespace-normal">
                              {formatCurrency(invoice.grandTotal)}
                            </td>
                            <td className={`px-2 py-2 sm:px-3 sm:py-3 text-[10px] sm:text-sm text-gray-900 whitespace-normal ${dueDateTextColor}`}> {/* Apply color based on dueDateStatus */}
                              {new Date(invoice.dueDate).toLocaleDateString()} ({dueDateStatus})
                            </td>
                            <td className={`px-2 py-2 sm:px-3 sm:py-3 text-[10px] sm:text-sm font-semibold whitespace-normal`}>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColorClass(invoice.status)}`}>
                                {invoice.status.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-2 py-2 sm:px-3 sm:py-3 text-[10px] sm:text-sm flex flex-row sm:flex-row space-y-1 sm:space-y-0 sm:space-x-2 min-w-0 space-x-4">

                            {/* Mark Paid Button */}
                              {invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.CANCELLED && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleUpdateStatus(invoice._id.toString(), InvoiceStatus.PAID); }}
                                  className="text-green-600 hover:text-green-900 font-medium text-xs sm:text-sm whitespace-normal"
                                >
                                  Mark Paid
                                </button>
                              )}

                              {/* Edit Button */}
                              {invoice.status !== InvoiceStatus.PAID && invoice.status !== InvoiceStatus.CANCELLED && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingInvoice(invoice);
                                    setIsEditModalOpen(true);
                                  }}
                                  className="text-primary-600 hover:text-primary-900 font-medium text-xs sm:text-sm whitespace-normal"
                                >
                                  Edit
                                </button>
                              )}

                              {/* Cancel Button */}
                              {invoice.status !== InvoiceStatus.CANCELLED && invoice.status !== InvoiceStatus.PAID && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleUpdateStatus(invoice._id.toString(), InvoiceStatus.CANCELLED); }}
                                  className="text-orange-600 hover:text-orange-900 font-medium text-xs sm:text-sm whitespace-normal"
                                >
                                  Cancel
                                </button>
                              )}

                              {/* Delete Button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteInvoice(invoice._id.toString());
                                }}
                                className="text-red-600 hover:text-red-900 font-medium text-xs sm:text-sm whitespace-normal"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row justify-between items-center mt-4 space-y-3 sm:space-y-0 min-w-0">
                  <span className="text-xs sm:text-sm text-gray-700 whitespace-normal">
                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
                  </span>
                  <div className="flex space-x-1 sm:space-x-2 mt-2 sm:mt-0">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`
                          px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm font-medium rounded-md transition duration-150
                          ${
                            currentPage === page
                              ? 'text-white bg-primary-600 hover:bg-primary-700'
                              : 'text-gray-700 bg-gray-200 hover:bg-gray-300'
                          }
                        `}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>


      {/* Invoice Preview */}
      <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200 mb-6">
        <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">Invoice Preview</h3>
        <div className="bg-white p-3 sm:p-4 rounded-md border border-gray-200 text-gray-900 min-h-[120px] flex flex-col justify-center">
          {selectedInvoiceForPreview ? (
            <div className="space-y-1 text-xs sm:text-sm md:text-base">
              <p><strong>Invoice ID:</strong> {selectedInvoiceForPreview._id.toString().substring(0, 8).toUpperCase()}</p>
              <p><strong>For:</strong> {selectedInvoiceForPreview.personName}</p>
              <p><strong>Due Date:</strong> {new Date(selectedInvoiceForPreview.dueDate).toLocaleDateString()}</p>
              <p><strong>Grand Total:</strong> {formatCurrency(selectedInvoiceForPreview.grandTotal)}</p>
              <p><strong>Status:</strong> <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColorClass(selectedInvoiceForPreview.status)}`}>{selectedInvoiceForPreview.status.toUpperCase()}</span></p> {/* Display Status */}
              <p><strong>Sections:</strong> {selectedInvoiceForPreview.sections.length} item(s)</p>
              <p className="text-xs text-gray-500">Created: {new Date(selectedInvoiceForPreview.createdAt).toLocaleString()}</p>
            </div>
          ) : (
            <p className="text-center text-gray-500 text-sm">Select an invoice to preview details here.</p>
          )}
        </div>
        <div className="mt-3 flex justify-end">
          <button
            onClick={handlePrintInvoice}
            disabled={!selectedInvoiceForPreview}
            className="
              bg-primary-600 hover:bg-primary-800 text-white font-bold py-2 px-3 sm:px-4 sm:py-2 rounded-lg shadow-md
              transform hover:scale-105 transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50
              disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base
            "
          >
            Print Invoice
          </button>
        </div>
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setIsSubmittingForm(false);
        }}
        title="Create New Invoice"
      >
        <InvoiceForm
          onSubmit={handleCreateInvoice}
          onCancel={() => {
            setIsCreateModalOpen(false);
            setIsSubmittingForm(false);
          }}
          isSubmitting={isSubmittingForm}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingInvoice(null);
          setIsSubmittingForm(false);
        }}
        title="Edit Invoice"
      >
        <InvoiceForm
          initialData={editingInvoice}
          onSubmit={handleUpdateInvoice}
          onCancel={() => {
            setIsEditModalOpen(false);
            setEditingInvoice(null);
            setIsSubmittingForm(false);
          }}
          isSubmitting={isSubmittingForm}
        />
      </Modal>
    </div>
  );
}
