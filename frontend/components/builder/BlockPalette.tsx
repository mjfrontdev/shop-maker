'use client';

import { BlockType } from './types';
import {
  Type,
  Image,
  MousePointer2,
  Minus,
  ArrowUpDown,
  Grid,
} from 'lucide-react';

interface BlockPaletteProps {
  onAddBlock: (type: BlockType) => void;
}

const blockTypes: { type: BlockType; label: string; icon: any; description: string }[] = [
  { type: 'text', label: 'متن', icon: Type, description: 'بلوک متنی' },
  { type: 'image', label: 'تصویر', icon: Image, description: 'بلوک تصویری' },
  { type: 'button', label: 'دکمه', icon: MousePointer2, description: 'دکمه با لینک' },
  { type: 'spacer', label: 'فاصله', icon: ArrowUpDown, description: 'فاصله خالی' },
  { type: 'divider', label: 'خط جدا', icon: Minus, description: 'خط جداکننده' },
  { type: 'products', label: 'محصولات', icon: Grid, description: 'نمایش محصولات' },
];

export function BlockPalette({ onAddBlock }: BlockPaletteProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <h3 className="font-bold text-gray-900 dark:text-white mb-4">افزودن بلوک</h3>
      <div className="grid grid-cols-2 gap-2">
        {blockTypes.map((block) => (
          <button
            key={block.type}
            onClick={() => onAddBlock(block.type)}
            className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-primary-500 transition-colors"
          >
            <block.icon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {block.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
