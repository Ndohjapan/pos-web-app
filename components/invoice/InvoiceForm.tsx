'use client';

import React, { useState, useEffect } from 'react';
import { IInvoice, IInvoiceSection } from '@/lib/models/Invoice'; // Import interfaces

// Define the data shape for the form submission
export interface IInvoiceFormData {
  personName: string;
  ourAccountDetails: string;
  ourAddress: string;
  sections: Omit<IInvoiceSection, 'totalPrice'>[]; // Sections without calculated totalPrice
  dueDate: string; // ISO string for date input
  serviceCharge: number;
  vatPercentage: number;
  grandTotal: number;
}

interface InvoiceFormProps {
  initialData?: IInvoice | null; // Optional: Invoice data for editing
  onSubmit: (data: IInvoiceFormData) => void; // Callback on form submission
  onCancel: () => void; // Callback to handle form cancellation
  isSubmitting: boolean; // Flag to indicate if the form is currently submitting
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  // Define default placeholder values
  const defaultAccountDetails = 'Bank Name: My Bank, Account No: 1234567890, Swift: MBANKUSXX';
  const defaultAddress = 'Amala Oluyole, 50 Foodie Street, Ibadan, Oyo, Nigeria';

  const [personName, setPersonName] = useState(initialData?.personName || '');
  const [ourAccountDetails, setOurAccountDetails] = useState(initialData?.ourAccountDetails || defaultAccountDetails);
  const [ourAddress, setOurAddress] = useState(initialData?.ourAddress || defaultAddress);
  const [sections, setSections] = useState<IInvoiceSection[]>(initialData?.sections.map(s => ({
    name: s.name,
    description: s.description,
    numberOfGuests: s.numberOfGuests,
    unitPrice: s.unitPrice,
    totalPrice: s.totalPrice,
  })) || [{ name: '', description: '', numberOfGuests: 0, unitPrice: 0, totalPrice: 0 }]);
  const [dueDate, setDueDate] = useState(initialData?.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '');
  const [serviceCharge, setServiceCharge] = useState(initialData?.serviceCharge || 0);
  const [vatPercentage, setVatPercentage] = useState(initialData?.vatPercentage || 0);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Reset form fields when initialData changes for editing
  useEffect(() => {
    if (initialData) {
      setPersonName(initialData.personName);
      setOurAccountDetails(initialData.ourAccountDetails);
      setOurAddress(initialData.ourAddress);
      setSections(initialData.sections.map(s => ({
        name: s.name,
        description: s.description,
        numberOfGuests: s.numberOfGuests,
        unitPrice: s.unitPrice,
        totalPrice: s.unitPrice * s.numberOfGuests,
      })));
      console.log("entered here --------->", initialData.sections);
      setDueDate(new Date(initialData.dueDate).toISOString().split('T')[0]);
      setServiceCharge(initialData.serviceCharge);
      setVatPercentage(initialData.vatPercentage);
    } else {
      // Reset for new invoice
      setPersonName('');
      setOurAccountDetails(defaultAccountDetails); // Use default placeholder
      setOurAddress(defaultAddress); // Use default placeholder
      setSections([{ name: '', description: '', numberOfGuests: 0, unitPrice: 0, totalPrice: 0 }]); 
      setDueDate('');
      setServiceCharge(0);
      setVatPercentage(0);
    }
    setErrors({}); // Clear errors on data change
  }, [initialData]);

  // Helper to calculate section total price
  const calculateSectionTotalPrice = (section: Omit<IInvoiceSection, 'totalPrice'>) => {
    // Ensure calculation handles potential NaN or non-numeric inputs gracefully
    const guests = typeof section.numberOfGuests === 'number' ? section.numberOfGuests : parseFloat(String(section.numberOfGuests)) || 0;
    const price = typeof section.unitPrice === 'number' ? section.unitPrice : parseFloat(String(section.unitPrice)) || 0;
    return guests * price;
  };

  // Helper to calculate subTotal
  const calculateSubTotal = () => {
    return sections.reduce((sum, section) => sum + calculateSectionTotalPrice(section), 0);
  };

  // Helper to calculate VAT amount
  const calculateVatAmount = () => {
    const sub = calculateSubTotal();
    const vat = typeof vatPercentage === 'number' ? vatPercentage : parseFloat(String(vatPercentage)) || 0;
    return sub * (vat / 100);
  };

  // Helper to calculate grandTotal
  const calculateGrandTotal = () => {
    const sub = calculateSubTotal();
    const charge = typeof serviceCharge === 'number' ? serviceCharge : parseFloat(String(serviceCharge)) || 0;
    const vat = calculateVatAmount();
    return sub + charge + vat;
  };

  const handleAddSection = () => {
    setSections([...sections, { name: '', description: '', numberOfGuests: 0, unitPrice: 0, totalPrice: 0 }]);
  };

  const handleRemoveSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const handleSectionChange = (index: number, field: keyof Omit<IInvoiceSection, 'totalPrice'>, value: string | number) => {
    const newSections = [...sections];
    // Ensure numeric values are parsed correctly, defaulting to 0 for invalid inputs
    if (field === 'numberOfGuests' || field === 'unitPrice') {
      (newSections[index][field] as unknown) = parseFloat(String(value)) || 0; // Use String(value) for safety
    } else {
      (newSections[index][field] as unknown) = value;
    }
    setSections(newSections);
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!personName.trim()) newErrors.personName = 'Person name is required.';
    if (!ourAccountDetails.trim()) newErrors.ourAccountDetails = 'Account details are required.';
    if (!ourAddress.trim()) newErrors.ourAddress = 'Our address is required.';
    if (!dueDate) newErrors.dueDate = 'Due date is required.';
    // Validate numbers after ensuring they are parsed to numbers
    const parsedServiceCharge = parseFloat(String(serviceCharge));
    const parsedVatPercentage = parseFloat(String(vatPercentage));

    if (isNaN(parsedServiceCharge) || parsedServiceCharge < 0) newErrors.serviceCharge = 'Service charge must be a non-negative number.';
    if (isNaN(parsedVatPercentage) || parsedVatPercentage < 0 || parsedVatPercentage > 100) newErrors.vatPercentage = 'VAT percentage must be between 0 and 100.';

    if (sections.length === 0) {
      newErrors.sections = 'At least one invoice section is required.';
    } else {
      sections.forEach((section, index) => {
        const parsedGuests = parseFloat(String(section.numberOfGuests));
        const parsedUnitPrice = parseFloat(String(section.unitPrice));

        if (!section.name.trim()) newErrors[`section-${index}-name`] = `Section ${index + 1}: Name is required.`;
        if (!section.description.trim()) newErrors[`section-${index}-description`] = `Section ${index + 1}: Description is required.`;
        if (isNaN(parsedGuests) || parsedGuests <= 0) newErrors[`section-${index}-guests`] = `Section ${index + 1}: Guests must be a positive number.`;
        if (isNaN(parsedUnitPrice) || parsedUnitPrice <= 0) newErrors[`section-${index}-unitPrice`] = `Section ${index + 1}: Unit price must be a positive number.`;
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        personName,
        ourAccountDetails,
        ourAddress,
        sections, 
        dueDate,
        serviceCharge,
        vatPercentage,
        grandTotal: calculateGrandTotal()
      });
    }
  };

  const subTotal = calculateSubTotal();
  const vatAmount = calculateVatAmount();
  const grandTotal = calculateGrandTotal();

  // Helper function for currency formatting
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 py-6 md:p-6 bg-white rounded-lg shadow-lg border border-gray-200">
      <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-8">
        {initialData ? 'Edit Invoice' : 'Create New Invoice'}
      </h2>

      {/* Basic Invoice Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="personName" className="block text-gray-700 text-sm font-semibold mb-2">
            Invoice For (Person&apos;s Name)
          </label>
          <input
            type="text"
            id="personName"
            className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            disabled={isSubmitting}
            required
          />
          {errors.personName && <p className="text-red-500 text-xs mt-1">{errors.personName}</p>}
        </div>

        <div>
          <label htmlFor="dueDate" className="block text-gray-700 text-sm font-semibold mb-2">
            Due Date
          </label>
          <input
            type="date"
            id="dueDate"
            className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={isSubmitting}
            required
          />
          {errors.dueDate && <p className="text-red-500 text-xs mt-1">{errors.dueDate}</p>}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="ourAccountDetails" className="block text-gray-700 text-sm font-semibold mb-2">
            Our Account Details
          </label>
          <textarea
            id="ourAccountDetails"
            rows={2}
            className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={ourAccountDetails}
            onChange={(e) => setOurAccountDetails(e.target.value)}
            disabled={isSubmitting}
            required
          ></textarea>
          {errors.ourAccountDetails && <p className="text-red-500 text-xs mt-1">{errors.ourAccountDetails}</p>}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="ourAddress" className="block text-gray-700 text-sm font-semibold mb-2">
            Our Address
          </label>
          <textarea
            id="ourAddress"
            rows={2}
            className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={ourAddress}
            onChange={(e) => setOurAddress(e.target.value)}
            disabled={isSubmitting}
            required
          ></textarea>
          {errors.ourAddress && <p className="text-red-500 text-xs mt-1">{errors.ourAddress}</p>}
        </div>
      </div>

      {/* Invoice Sections */}
      <div className="mt-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Invoice Sections</h3>
        {sections.map((section, index) => (
          <div key={index} className="bg-gray-50 p-5 rounded-lg mb-4 border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-medium text-gray-800">Section {index + 1}</h4>
              {sections.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSection(index)}
                  disabled={isSubmitting}
                  className="text-red-500 hover:text-red-700 focus:outline-none"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`section-${index}-name`} className="block text-gray-700 text-sm font-medium mb-1">
                  Name
                </label>
                <input
                  type="text"
                  id={`section-${index}-name`}
                  className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={section.name}
                  onChange={(e) => handleSectionChange(index, 'name', e.target.value)}
                  disabled={isSubmitting}
                  required
                />
                {errors[`section-${index}-name`] && <p className="text-red-500 text-xs mt-1">{errors[`section-${index}-name`]}</p>}
              </div>
              <div className="md:col-span-2">
                <label htmlFor={`section-${index}-description`} className="block text-gray-700 text-sm font-medium mb-1">
                  Description (comma separated)
                </label>
                <textarea
                  id={`section-${index}-description`}
                  rows={2}
                  className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={section.description}
                  onChange={(e) => handleSectionChange(index, 'description', e.target.value)}
                  disabled={isSubmitting}
                  required
                ></textarea>
                {errors[`section-${index}-description`] && <p className="text-red-500 text-xs mt-1">{errors[`section-${index}-description`]}</p>}
              </div>
              <div>
                <label htmlFor={`section-${index}-guests`} className="block text-gray-700 text-sm font-medium mb-1">
                  Number of Guests
                </label>
                <input
                  type="number"
                  id={`section-${index}-guests`}
                  className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={section.numberOfGuests}
                  onChange={(e) => handleSectionChange(index, 'numberOfGuests', e.target.value)}
                  disabled={isSubmitting}
                  min="0"
                  required
                />
                {errors[`section-${index}-guests`] && <p className="text-red-500 text-xs mt-1">{errors[`section-${index}-guests`]}</p>}
              </div>
              <div>
                <label htmlFor={`section-${index}-unitPrice`} className="block text-gray-700 text-sm font-medium mb-1">
                  Unit Price (₦)
                </label>
                <input
                  type="number"
                  id={`section-${index}-unitPrice`}
                  className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={section.unitPrice}
                  onChange={(e) => handleSectionChange(index, 'unitPrice', e.target.value)}
                  disabled={isSubmitting}
                  min="0"
                  step="0.01"
                  required
                />
                {errors[`section-${index}-unitPrice`] && <p className="text-red-500 text-xs mt-1">{errors[`section-${index}-unitPrice`]}</p>}
              </div>
              <div className="md:col-span-2 text-right pt-2">
                <span className="text-gray-700 font-semibold">
                  Section Total: {formatCurrency(calculateSectionTotalPrice(section))}
                </span>
              </div>
            </div>
          </div>
        ))}
        {errors.sections && <p className="text-red-500 text-xs mt-1 mb-4">{errors.sections}</p>}

        <button
          type="button"
          onClick={handleAddSection}
          disabled={isSubmitting}
          className="mt-4 px-4 py-2 bg-primary-700 hover:bg-primary-900 text-white font-semibold rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add Section
        </button>
      </div>

      {/* Summary and Calculations */}
      <div className="mt-8 bg-gray-100 p-6 rounded-lg border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="serviceCharge" className="block text-gray-700 text-sm font-semibold mb-2">
              Service Charge (₦)
            </label>
            <input
              type="number"
              id="serviceCharge"
              className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={serviceCharge}
              onChange={(e) => setServiceCharge(parseFloat(e.target.value))}
              disabled={isSubmitting}
              min="0"
              step="0.01"
            />
            {errors.serviceCharge && <p className="text-red-500 text-xs mt-1">{errors.serviceCharge}</p>}
          </div>
          <div>
            <label htmlFor="vatPercentage" className="block text-gray-700 text-sm font-semibold mb-2">
              VAT Percentage (%)
            </label>
            <input
              type="number"
              id="vatPercentage"
              className="w-full p-3 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={vatPercentage}
              onChange={(e) => setVatPercentage(parseFloat(e.target.value))}
              disabled={isSubmitting}
              min="0"
              max="100"
              step="0.01"
            />
            {errors.vatPercentage && <p className="text-red-500 text-xs mt-1">{errors.vatPercentage}</p>}
          </div>
        </div>

        <div className="flex flex-col space-y-2 mt-4 text-gray-800">
          <div className="flex justify-between font-medium">
            <span>Sub-Total:</span>
            <span>{formatCurrency(subTotal)}</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>VAT ({vatPercentage.toFixed(2)}%):</span>
            <span>{formatCurrency(vatAmount)}</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>Service Charge:</span>
            <span>{formatCurrency(serviceCharge)}</span>
          </div>
          <div className="flex justify-between font-bold text-xl pt-2 border-t border-gray-300">
            <span>Grand Total:</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 mt-8">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 transition duration-150 focus:outline-none focus:ring-2 focus:ring-gray-400"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-3 bg-primary-700 hover:bg-primary-900 text-white font-semibold rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Saving...' : initialData ? 'Update Invoice' : 'Create Invoice'}
        </button>
      </div>
    </form>
  );
};

export default InvoiceForm;
