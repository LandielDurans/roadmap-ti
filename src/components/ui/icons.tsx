// Ícones SVG (lucide). Emojis nunca são usados como ícone.
import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CalendarDays,
  Check,
  ChevronDown,
  Circle,
  CircleCheck,
  CircleDashed,
  Clock,
  Copy,
  Cpu,
  Database,
  Download,
  Ellipsis,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  History,
  House,
  Info,
  Layers,
  LayoutGrid,
  Lightbulb,
  ListChecks,
  type LucideIcon,
  Map as MapIcon,
  Microchip,
  Printer,
  RotateCcw,
  Route,
  Search,
  Shield,
  Sigma,
  Sparkles,
  Table2,
  Target,
  Terminal,
  TriangleAlert,
  Upload,
  Wrench,
  X,
} from "lucide-react";

export const ICONS = {
  sigma: Sigma,
  terminal: Terminal,
  cpu: Cpu,
  microchip: Microchip,
  activity: Activity,
  shield: Shield,
  sparkles: Sparkles,
  briefcase: Briefcase,
  house: House,
  map: MapIcon,
  route: Route,
  projects: FolderKanban,
  career: GraduationCap,
  book: BookOpen,
  calendar: CalendarDays,
  info: Info,
  search: Search,
  close: X,
  check: Check,
  copy: Copy,
  download: Download,
  upload: Upload,
  todo: Circle,
  doing: CircleDashed,
  done: CircleCheck,
  chevronDown: ChevronDown,
  external: ExternalLink,
  data: Database,
  more: Ellipsis,
  reset: RotateCcw,
  print: Printer,
  alert: TriangleAlert,
  clock: Clock,
  layers: Layers,
  arrowRight: ArrowRight,
  wrench: Wrench,
  lightbulb: Lightbulb,
  target: Target,
  listChecks: ListChecks,
  grid: LayoutGrid,
  table: Table2,
  bot: Bot,
  history: History,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 1.75,
}: {
  name: IconName | string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const C = (ICONS as Record<string, LucideIcon>)[name] ?? Circle;
  return (
    <C
      aria-hidden="true"
      focusable="false"
      size={size}
      strokeWidth={strokeWidth}
      className={className}
    />
  );
}
