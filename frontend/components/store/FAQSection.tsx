'use client';

import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faqs: FAQ[];
  primaryColor?: string;
}

export function FAQSection({ faqs, primaryColor = '#3b82f6' }: FAQSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (faqs.length === 0) return null;

  return (
    <div className="py-12">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <HelpCircle className="h-6 w-6" style={{ color: primaryColor }} />
        سوالات متداول
      </h2>
      <div className="space-y-4">
        {faqs.map((faq) => (
          <div
            key={faq.id}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <button
              onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
              className="w-full p-4 flex items-center justify-between text-right hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <span className="font-medium text-gray-900 dark:text-white">
                {faq.question}
              </span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 text-gray-400 transition-transform',
                  expandedId === faq.id && 'rotate-180'
                )}
              />
            </button>
            {expandedId === faq.id && (
              <div className="px-4 pb-4">
                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                  {faq.answer}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
