// src/components/Modal.tsx
'use client';

import React, { useCallback, useEffect, useRef } from 'react';

interface ModalProps {
  isOpen: boolean;         // Controls the visibility of the modal
  onClose: () => void;     // Callback function to close the modal
  title: string;           // Title to display in the modal header
  children: React.ReactNode;// Content to be rendered inside the modal body
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close modal when Escape key is pressed
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  // Close modal when clicking outside the content (backdrop)
  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      if (
        isOpen &&
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    },
    [isOpen, onClose]
  );

  // Add/remove listeners & prevent background scroll
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 0);

      document.body.style.overflow = 'hidden';

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('mousedown', handleClickOutside);
        document.body.style.overflow = '';
      };
    } else {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = '';
    }
  }, [isOpen, handleKeyDown, handleClickOutside]);

  if (!isOpen) return null;

  return (
    <div
      className="
        fixed inset-0 z-50 flex flex-col items-center 
        py-2 px-2 sm:px-4 bg-black bg-opacity-50 backdrop-blur-sm 
        transition-opacity duration-300 ease-out overflow-y-auto
      "
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="
          bg-white rounded-lg shadow-xl w-full
          max-w-xs       
          sm:max-w-md    
          md:max-w-lg 
          lg:max-w-xl 
          transform transition-all duration-300 ease-out
          border border-gray-200 flex flex-col my-auto
          max-h-[80vh]   
        "
      >
        {/* Header */}
        <div
          className="
            flex justify-between items-center 
            px-4 py-2 sm:px-5 sm:py-3 
            border-b border-gray-200 bg-gray-50 rounded-t-lg 
            flex-shrink-0
          "
        >
          <h2
            id="modal-title"
            className="text-lg sm:text-xl font-bold text-gray-900"
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="
              text-gray-400 hover:text-gray-600 
              focus:outline-none focus:ring-2 focus:ring-primary-500 
              rounded-full p-1 transition duration-150
            "
            aria-label="Close modal"
          >
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-3 sm:px-5 sm:py-4 overflow-y-auto flex-grow">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
