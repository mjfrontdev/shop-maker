'use client';

import { Block } from './types';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface BlockPreviewProps {
  block: Block;
  primaryColor?: string;
}

const fontSizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl font-bold',
};

const alignmentClasses = {
  right: 'text-right',
  center: 'text-center',
  left: 'text-left',
};

export function BlockPreview({ block, primaryColor = '#3b82f6' }: BlockPreviewProps) {
  switch (block.type) {
    case 'text':
      return (
        <div
          className={cn(
            'py-2',
            fontSizeClasses[block.content.fontSize || 'md'],
            alignmentClasses[block.content.alignment || 'right'],
            block.content.fontWeight === 'bold' && 'font-bold',
            block.content.fontWeight === 'semibold' && 'font-semibold',
            block.content.fontWeight === 'medium' && 'font-medium',
          )}
        >
          {block.content.text || 'متن خود را وارد کنید...'}
        </div>
      );

    case 'image':
      if (!block.content.imageUrl) {
        return (
          <div className="w-full h-48 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-400">
            آدرس تصویر را وارد کنید
          </div>
        );
      }
      return (
        <img
          src={block.content.imageUrl}
          alt={block.content.imageAlt || ''}
          className="w-full h-auto rounded-lg"
        />
      );

    case 'button':
      const buttonClasses = {
        primary: 'text-white',
        secondary: 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white',
        outline: 'border-2 bg-transparent',
      };
      const variant = block.content.buttonVariant || 'primary';
      
      return (
        <div className="text-center py-2">
          <button
            className={cn(
              'px-6 py-2 rounded-lg font-medium transition-colors',
              buttonClasses[variant]
            )}
            style={{
              backgroundColor: variant === 'primary' ? primaryColor : undefined,
              borderColor: variant === 'outline' ? primaryColor : undefined,
              color: variant === 'outline' ? primaryColor : undefined,
            }}
          >
            {block.content.buttonText || 'کلیک کنید'}
          </button>
        </div>
      );

    case 'spacer':
      return <div style={{ height: block.content.height || 40 }} />;

    case 'divider':
      return <hr className="border-gray-200 dark:border-gray-700 my-4" />;

    case 'products':
      return (
        <div className="py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: block.content.productsCount || 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-center"
              >
                <div className="w-full aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg mb-2" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto mb-2" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-2">
            {(block.content.productsCount || 4).toLocaleString('fa-IR')} محصول نمایش داده می‌شود
          </p>
        </div>
      );

    default:
      return null;
  }
}
