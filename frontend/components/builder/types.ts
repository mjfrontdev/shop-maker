export type BlockType = 'text' | 'image' | 'button' | 'spacer' | 'divider' | 'products';

export interface BlockContent {
  // Text block
  text?: string;
  alignment?: 'right' | 'center' | 'left';
  fontSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold';
  
  // Image block
  imageUrl?: string;
  imageAlt?: string;
  
  // Button block
  buttonText?: string;
  buttonLink?: string;
  buttonVariant?: 'primary' | 'secondary' | 'outline';
  
  // Spacer block
  height?: number;
  
  // Products block
  productsCount?: number;
}

export interface Block {
  id: string;
  type: BlockType;
  content: BlockContent;
}

export interface PageBuilderProps {
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
  primaryColor?: string;
}
