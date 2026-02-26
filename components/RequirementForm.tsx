"use client";

import { useState } from "react";

interface RequirementFormProps {
  onSubmit: (requirements: string) => void;
  isLoading: boolean;
}

const EXAMPLE_REQUIREMENTS = `Build an e-commerce platform with the following features:
- User registration and authentication (email, social login)
- Product catalog with categories, search, and filtering
- Shopping cart and wishlist functionality
- Checkout with multiple payment gateways (Stripe, PayPal)
- Order management and tracking
- Admin dashboard for product/order management
- Email notifications for order updates
- Review and rating system
- Inventory management
- Analytics dashboard for sales metrics
- Mobile-responsive design
- REST API for potential mobile app integration`;

export default function RequirementForm({ onSubmit, isLoading }: RequirementFormProps) {
  const [requirements, setRequirements] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requirements.trim()) {
      onSubmit(requirements.trim());
    }
  };

  const loadExample = () => {
    setRequirements(EXAMPLE_REQUIREMENTS);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Project Requirements
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Describe your project in detail for the best analysis
            </p>
          </div>
          <button
            type="button"
            onClick={loadExample}
            disabled={isLoading}
            className="text-sm text-brand-600 hover:text-brand-700 font-medium 
                       px-3 py-1.5 rounded-lg hover:bg-brand-50 transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Load Example
          </button>
        </div>

        <textarea
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Describe your project requirements here...&#10;&#10;Include features, integrations, user types, technical constraints, and any other relevant details."
          className="w-full h-64 px-4 py-3 rounded-xl border border-gray-200 
                     bg-gray-50 text-gray-900 placeholder-gray-400
                     focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400
                     resize-none transition-all text-sm leading-relaxed"
          disabled={isLoading}
        />

        <div className="flex items-center justify-between mt-6">
          <div className="text-xs text-gray-400">
            {requirements.length > 0 && (
              <span>{requirements.split(/\s+/).filter(Boolean).length} words</span>
            )}
          </div>
          <button
            type="submit"
            disabled={!requirements.trim() || isLoading}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl
                       bg-brand-600 text-white font-semibold text-sm
                       hover:bg-brand-700 active:bg-brand-800
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all shadow-lg shadow-brand-600/25
                       hover:shadow-xl hover:shadow-brand-600/30"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
                </svg>
                Analyze Project
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
