import {
  AlignRight,
  ArrowLeftRight,
  Braces,
  Calendar,
  FileImage,
  FileOutput,
  Files,
  FileText,
  Hash,
  HeartPulse,
  KeyRound,
  Landmark,
  Languages,
  MessageSquareText,
  Minimize2,
  PenLine,
  Percent,
  Scissors,
  SlidersHorizontal,
  SpellCheck,
} from 'lucide-react';
import type { ToolDefinition } from '../types/tools';

const ICON_MAP = {
  FileImage,
  Files,
  Scissors,
  FileOutput,
  Minimize2,
  SlidersHorizontal,
  Landmark,
  Percent,
  HeartPulse,
  Calendar,
  ArrowLeftRight,
  SpellCheck,
  Hash,
  AlignRight,
  Braces,
  KeyRound,
  FileText,
  PenLine,
  Languages,
  MessageSquareText,
} as const;

export function ToolIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: ToolDefinition['iconName'];
  className?: string;
}) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}
