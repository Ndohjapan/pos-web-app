import React from "react";
import toast from "react-hot-toast";
import { Branch } from "@/components/BranchSelect";

interface DownloadReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** `branchId` is "" for all stores. */
  onDownload: (fromDate: string, toDate: string, branchId: string) => void;
  branches: Branch[];
  /** Store pre-selected when the modal opens (the store the page is filtered to). */
  defaultBranchId?: string;
}

const DownloadReportModal: React.FC<DownloadReportModalProps> = ({
  isOpen,
  onClose,
  onDownload,
  branches,
  defaultBranchId = "",
}) => {
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");
  const [branchId, setBranchId] = React.useState(defaultBranchId);

  // Each opening starts on the store the page is currently showing.
  React.useEffect(() => {
    if (isOpen) setBranchId(defaultBranchId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleDownload = () => {
    if (fromDate && toDate) {
      onDownload(fromDate, toDate, branchId);
      setToDate("")
      setFromDate("")
      onClose();
    }
    else {
      toast.error("Please select both dates.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center">
      <div className="bg-white p-6 rounded-md shadow-md">
        <h2 className="text-lg font-bold mb-4">Download Report</h2>
        {branches.length > 1 && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Store
            </label>
            <select
              name="store"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
              <option value="">All stores</option>
              {branches.map((branch) => (
                <option key={branch.branchId} value={branch.branchId}>
                  {branch.branchName}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            From
          </label>
          <input
            type="date"
            name="from"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            To
          </label>
          <input
            type="date"
            name="to"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
          />
        </div>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md"
          >
            Cancel
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-primary-700 text-white rounded-md"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
};

export default DownloadReportModal;
