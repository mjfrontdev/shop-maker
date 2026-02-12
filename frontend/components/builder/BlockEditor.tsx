'use client';

import { Block, BlockContent } from './types';
import { Input } from '@/components/ui/Input';

interface BlockEditorProps {
  block: Block;
  onChange: (content: BlockContent) => void;
}

export function BlockEditor({ block, onChange }: BlockEditorProps) {
  const updateContent = (updates: Partial<BlockContent>) => {
    onChange({ ...block.content, ...updates });
  };

  switch (block.type) {
    case 'text':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              متن
            </label>
            <textarea
              value={block.content.text || ''}
              onChange={(e) => updateContent({ text: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                تراز
              </label>
              <select
                value={block.content.alignment || 'right'}
                onChange={(e) => updateContent({ alignment: e.target.value as any })}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
              >
                <option value="right">راست</option>
                <option value="center">وسط</option>
                <option value="left">چپ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                اندازه فونت
              </label>
              <select
                value={block.content.fontSize || 'md'}
                onChange={(e) => updateContent({ fontSize: e.target.value as any })}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
              >
                <option value="sm">کوچک</option>
                <option value="md">متوسط</option>
                <option value="lg">بزرگ</option>
                <option value="xl">خیلی بزرگ</option>
                <option value="2xl">عنوان</option>
              </select>
            </div>
          </div>
        </div>
      );

    case 'image':
      return (
        <div className="space-y-4">
          <Input
            label="آدرس تصویر (URL)"
            value={block.content.imageUrl || ''}
            onChange={(e) => updateContent({ imageUrl: e.target.value })}
            dir="ltr"
          />
          <Input
            label="متن جایگزین"
            value={block.content.imageAlt || ''}
            onChange={(e) => updateContent({ imageAlt: e.target.value })}
          />
          {block.content.imageUrl && (
            <img
              src={block.content.imageUrl}
              alt={block.content.imageAlt || ''}
              className="w-full h-32 object-cover rounded-lg"
            />
          )}
        </div>
      );

    case 'button':
      return (
        <div className="space-y-4">
          <Input
            label="متن دکمه"
            value={block.content.buttonText || ''}
            onChange={(e) => updateContent({ buttonText: e.target.value })}
          />
          <Input
            label="لینک"
            value={block.content.buttonLink || ''}
            onChange={(e) => updateContent({ buttonLink: e.target.value })}
            dir="ltr"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              نوع دکمه
            </label>
            <select
              value={block.content.buttonVariant || 'primary'}
              onChange={(e) => updateContent({ buttonVariant: e.target.value as any })}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            >
              <option value="primary">اصلی</option>
              <option value="secondary">ثانویه</option>
              <option value="outline">خط دار</option>
            </select>
          </div>
        </div>
      );

    case 'spacer':
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            ارتفاع (پیکسل)
          </label>
          <input
            type="number"
            value={block.content.height || 40}
            onChange={(e) => updateContent({ height: Number(e.target.value) })}
            min={10}
            max={200}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          />
        </div>
      );

    case 'products':
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            تعداد محصولات
          </label>
          <input
            type="number"
            value={block.content.productsCount || 4}
            onChange={(e) => updateContent({ productsCount: Number(e.target.value) })}
            min={1}
            max={12}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          />
        </div>
      );

    case 'divider':
      return (
        <p className="text-sm text-gray-500">
          این بلوک تنظیمات خاصی ندارد.
        </p>
      );

    default:
      return null;
  }
}
