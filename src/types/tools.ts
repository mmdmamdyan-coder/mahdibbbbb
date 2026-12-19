export type ToolCategoryId =
  | 'all'
  | 'pdf-image'
  | 'calculators'
  | 'converters'
  | 'text'
  | 'ai'
  | 'favorites';

export type CoreCategoryId = Exclude<ToolCategoryId, 'all' | 'favorites'>;

export interface ToolCategoryMeta {
  id: CoreCategoryId;
  title: string;
  shortTitle: string;
  description: string;
}

export interface ToolDefinition {
  id: string;
  title: string;
  description: string;
  category: CoreCategoryId;
  modeLabel: string;
  keywords: string[];
  iconName:
    | 'FileImage'
    | 'Files'
    | 'Scissors'
    | 'FileOutput'
    | 'Minimize2'
    | 'SlidersHorizontal'
    | 'Landmark'
    | 'Percent'
    | 'HeartPulse'
    | 'Calendar'
    | 'ArrowLeftRight'
    | 'SpellCheck'
    | 'Hash'
    | 'AlignRight'
    | 'Braces'
    | 'KeyRound'
    | 'FileText'
    | 'PenLine'
    | 'Languages'
    | 'MessageSquareText';
}
