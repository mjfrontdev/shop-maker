'use client';

import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Block, BlockType, BlockContent, PageBuilderProps } from './types';
import { BlockPalette } from './BlockPalette';
import { BlockEditor } from './BlockEditor';
import { BlockPreview } from './BlockPreview';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { GripVertical, Edit, Trash2, Eye } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface SortableBlockProps {
  block: Block;
  onEdit: () => void;
  onDelete: () => void;
  primaryColor?: string;
}

function SortableBlock({ block, onEdit, onDelete, primaryColor }: SortableBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden group"
    >
      <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <button
          {...attributes}
          {...listeners}
          className="p-1 cursor-grab hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
        >
          <GripVertical className="h-4 w-4 text-gray-400" />
        </button>
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400 flex-1">
          {block.type === 'text' && 'متن'}
          {block.type === 'image' && 'تصویر'}
          {block.type === 'button' && 'دکمه'}
          {block.type === 'spacer' && 'فاصله'}
          {block.type === 'divider' && 'خط جدا'}
          {block.type === 'products' && 'محصولات'}
        </span>
        <button
          onClick={onEdit}
          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Edit className="h-4 w-4 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={onDelete}
          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 className="h-4 w-4 text-red-600" />
        </button>
      </div>
      <div className="p-4">
        <BlockPreview block={block} primaryColor={primaryColor} />
      </div>
    </div>
  );
}

export function PageBuilder({ blocks, onBlocksChange, primaryColor }: PageBuilderProps) {
  const [editingBlock, setEditingBlock] = useState<Block | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = blocks.findIndex((block) => block.id === active.id);
      const newIndex = blocks.findIndex((block) => block.id === over.id);
      onBlocksChange(arrayMove(blocks, oldIndex, newIndex));
    }
  };

  const handleAddBlock = (type: BlockType) => {
    const newBlock: Block = {
      id: uuidv4(),
      type,
      content: getDefaultContent(type),
    };
    onBlocksChange([...blocks, newBlock]);
  };

  const handleUpdateBlock = (content: BlockContent) => {
    if (!editingBlock) return;
    onBlocksChange(
      blocks.map((block) =>
        block.id === editingBlock.id ? { ...block, content } : block
      )
    );
    setEditingBlock({ ...editingBlock, content });
  };

  const handleDeleteBlock = (id: string) => {
    if (!confirm('آیا از حذف این بلوک مطمئن هستید؟')) return;
    onBlocksChange(blocks.filter((block) => block.id !== id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar */}
      <div className="lg:col-span-1 space-y-4">
        <BlockPalette onAddBlock={handleAddBlock} />
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setShowPreview(true)}
          icon={<Eye className="h-4 w-4" />}
        >
          پیش‌نمایش
        </Button>
      </div>

      {/* Builder Area */}
      <div className="lg:col-span-3">
        {blocks.length === 0 ? (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              از منوی سمت راست بلوک اضافه کنید
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={blocks.map((b) => b.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-4">
                {blocks.map((block) => (
                  <SortableBlock
                    key={block.id}
                    block={block}
                    onEdit={() => setEditingBlock(block)}
                    onDelete={() => handleDeleteBlock(block.id)}
                    primaryColor={primaryColor}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingBlock}
        onClose={() => setEditingBlock(null)}
        title="ویرایش بلوک"
      >
        {editingBlock && (
          <div className="space-y-4">
            <BlockEditor block={editingBlock} onChange={handleUpdateBlock} />
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                پیش‌نمایش
              </h4>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <BlockPreview block={editingBlock} primaryColor={primaryColor} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setEditingBlock(null)}>تایید</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        title="پیش‌نمایش صفحه"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          {blocks.map((block) => (
            <BlockPreview key={block.id} block={block} primaryColor={primaryColor} />
          ))}
        </div>
      </Modal>
    </div>
  );
}

function getDefaultContent(type: BlockType): BlockContent {
  switch (type) {
    case 'text':
      return { text: '', alignment: 'right', fontSize: 'md' };
    case 'image':
      return { imageUrl: '', imageAlt: '' };
    case 'button':
      return { buttonText: 'کلیک کنید', buttonLink: '', buttonVariant: 'primary' };
    case 'spacer':
      return { height: 40 };
    case 'products':
      return { productsCount: 4 };
    case 'divider':
    default:
      return {};
  }
}
