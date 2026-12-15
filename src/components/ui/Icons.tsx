"use client";

import {
  Play,
  Pause,
  Square,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  CircleCheck,
  CircleX,
  CircleMinus,
  TriangleAlert,
  Volume2,
  ClipboardCheck,
  Clipboard,
  ClipboardList,
  BookOpen,
  Pencil,
  Plus,
  Shuffle,
  Calendar,
  ChartBar,
  Clock,
  RotateCw,
  Trash2,
  Search,
  ArrowUpDown,
  Home,
  Settings,
  User,
  LogOut,
  Globe,
  Gem,
  Lock,
  Library,
  BarChart3,
  TrendingUp,
  Target,
  Route,
  BookA,
  Shield,
  FileText,
  ImageIcon as LucideImageIcon,
  Upload,
  Users,
  Brain,
  BrainCircuit,
  Sparkles,
  Rocket,
  Quote,
  Zap,
  Lightbulb,
  MessageSquare,
  Layers,
  Fish,
  Twitter,
  Facebook,
  Linkedin,
  Github,
  X,
  Sun,
  Moon,
  Menu,
  ChevronUp,
  Bookmark,
  Puzzle,
  Eye,
  EyeOff,
  Award,
  CircleHelp,
  Flag,
  RefreshCw,
  ArrowRight,
  Filter,
  Compass,
  Star,
  Flame,
  Map,
  Headphones,
  Trophy,
  Loader2,
  LucideProps,
} from "lucide-react";

type IconProps = LucideProps;

/** Play icon for audio/video controls */
export function PlayIcon(props: IconProps) {
  return <Play {...props} />;
}

/** Pause icon for audio/video controls */
export function PauseIcon(props: IconProps) {
  return <Pause {...props} />;
}

/** Stop icon for audio/video controls */
export function StopIcon(props: IconProps) {
  return <Square {...props} fill="currentColor" />;
}

/** Chevron right icon for navigation */
export function ChevronRightIcon(props: IconProps) {
  return <ChevronRight {...props} />;
}

/** Chevron left icon for navigation */
export function ChevronLeftIcon(props: IconProps) {
  return <ChevronLeft {...props} />;
}

/** Chevron down icon for expandable sections */
export function ChevronDownIcon(props: IconProps) {
  return <ChevronDown {...props} />;
}

/** Check icon for success states */
export function CheckIcon(props: IconProps) {
  return <Check {...props} />;
}

/** X / close icon */
export function XIcon(props: IconProps) {
  return <X {...props} />;
}

/** Check icon (filled) for completed states */
export function CheckFilledIcon(props: IconProps) {
  return <CircleCheck {...props} />;
}

/** Check circle icon for completion */
export function CheckCircleIcon(props: IconProps) {
  return <CircleCheck {...props} />;
}

/** X icon (filled) for incorrect/error states */
export function XFilledIcon(props: IconProps) {
  return <CircleX {...props} />;
}

/** Warning triangle icon */
export function WarningIcon(props: IconProps) {
  return <TriangleAlert {...props} />;
}

/** Alert triangle icon - alias for WarningIcon */
export const AlertTriangleIcon = WarningIcon;

/** Speaker/volume icon for audio playback */
export function SpeakerIcon(props: IconProps) {
  return <Volume2 {...props} />;
}

/** Volume high icon for pronunciation */
export function VolumeHighIcon(props: IconProps) {
  return <Volume2 {...props} />;
}

/** Clipboard/checklist icon */
export function ClipboardCheckIcon(props: IconProps) {
  return <ClipboardCheck {...props} />;
}

/** Clipboard/document icon */
export function ClipboardIcon(props: IconProps) {
  return <Clipboard {...props} />;
}

/** Clipboard list icon */
export function ClipboardListIcon(props: IconProps) {
  return <ClipboardList {...props} />;
}

/** Book open icon for vocabulary/reading */
export function BookOpenIcon(props: IconProps) {
  return <BookOpen {...props} />;
}

/** Edit/pencil icon */
export function EditIcon(props: IconProps) {
  return <Pencil {...props} />;
}

/** Plus/Add icon */
export function PlusIcon(props: IconProps) {
  return <Plus {...props} />;
}

/** Calendar icon */
export function CalendarIcon(props: IconProps) {
  return <Calendar {...props} />;
}

/** Chart/Bar icon specific for word count or stats */
export function ChartBarIcon(props: IconProps) {
  return <ChartBar {...props} />;
}

/** Clock icon for time/duration */
export function ClockIcon(props: IconProps) {
  return <Clock {...props} />;
}

/** Rotate/Restart icon */
export function RotateCwIcon(props: IconProps) {
  return <RotateCw {...props} />;
}

/** Trash/Delete icon */
export function TrashIcon(props: IconProps) {
  return <Trash2 {...props} />;
}

/** Search/Magnifying glass icon */
export function SearchIcon(props: IconProps) {
  return <Search {...props} />;
}

/** Sort/Arrow down icon */
export function SortIcon(props: IconProps) {
  return <ArrowUpDown {...props} />;
}

/** Home icon for navigation */
export function HomeIcon(props: IconProps) {
  return <Home {...props} />;
}

/** Settings/Gear icon */
export function SettingsIcon(props: IconProps) {
  return <Settings {...props} />;
}

/** User icon */
export function UserIcon(props: IconProps) {
  return <User {...props} />;
}

/** Log out icon */
export function LogOutIcon(props: IconProps) {
  return <LogOut {...props} />;
}

/** Globe icon for public courses */
export function GlobeIcon(props: IconProps) {
  return <Globe {...props} />;
}

/** Gem icon for credits and point balances */
export function GemIcon(props: IconProps) {
  return <Gem {...props} />;
}

/** Lock icon for private courses */
export function LockIcon(props: IconProps) {
  return <Lock {...props} />;
}

/** Library icon for public courses */
export function LibraryIcon(props: IconProps) {
  return <Library {...props} />;
}

/** Circle minus icon for removing items */
export function CircleMinusIcon(props: IconProps) {
  return <CircleMinus {...props} />;
}

/** Bar chart icon for analytics */
export function BarChart3Icon(props: IconProps) {
  return <BarChart3 {...props} />;
}

/** Trending up icon for study trends */
export function TrendingUpIcon(props: IconProps) {
  return <TrendingUp {...props} />;
}

/** Target icon for quiz accuracy */
export function TargetIcon(props: IconProps) {
  return <Target {...props} />;
}

/** Route icon for learning paths */
export function RouteIcon(props: IconProps) {
  return <Route {...props} />;
}

/** BookA icon for vocabulary practice */
export function BookAIcon(props: IconProps) {
  return <BookA {...props} />;
}

/** Shield icon for admin panel */
export function ShieldIcon(props: IconProps) {
  return <Shield {...props} />;
}

/** FileText icon for text input */
export function FileTextIcon(props: IconProps) {
  return <FileText {...props} />;
}

/** Image icon for image input */
export function ImageIcon(props: IconProps) {
  return <LucideImageIcon {...props} />;
}

/** Upload icon for file upload */
export function UploadIcon(props: IconProps) {
  return <Upload {...props} />;
}

/** Users icon for enrollment count */
export function UsersIcon(props: IconProps) {
  return <Users {...props} />;
}

/** Brain icon for quiz/AI features */
export function BrainIcon(props: IconProps) {
  return <Brain {...props} />;
}

/** Brain circuit icon for AI features */
export function BrainCircuitIcon(props: IconProps) {
  return <BrainCircuit {...props} />;
}

/** Sparkles icon for AI generation */
export function SparklesIcon(props: IconProps) {
  return <Sparkles {...props} />;
}

/** Rocket icon for launch/start CTAs */
export function RocketIcon(props: IconProps) {
  return <Rocket {...props} />;
}

/** Quote icon for testimonial sections */
export function QuoteIcon(props: IconProps) {
  return <Quote {...props} />;
}

/** Zap icon for energy/highlight CTAs */
export function ZapIcon(props: IconProps) {
  return <Zap {...props} />;
}

/** Lightbulb icon for hints */
export function LightbulbIcon(props: IconProps) {
  return <Lightbulb {...props} />;
}

/** MessageSquare icon for sentences */
export function MessageSquareIcon(props: IconProps) {
  return <MessageSquare {...props} />;
}

/** Layers icon for card stack */
export function LayersIcon(props: IconProps) {
  return <Layers {...props} />;
}

/** Fish icon for dolphin summary */
export function FishIcon(props: IconProps) {
  return <Fish {...props} />;
}

/** Twitter social icon */
export function TwitterIcon(props: IconProps) {
  return <Twitter {...props} />;
}

/** Facebook social icon */
export function FacebookIcon(props: IconProps) {
  return <Facebook {...props} />;
}

/** LinkedIn social icon */
export function LinkedinIcon(props: IconProps) {
  return <Linkedin {...props} />;
}

/** GitHub social icon */
export function GithubIcon(props: IconProps) {
  return <Github {...props} />;
}

/** Sun icon for light mode */
export function SunIcon(props: IconProps) {
  return <Sun {...props} />;
}

/** Moon icon for dark mode */
export function MoonIcon(props: IconProps) {
  return <Moon {...props} />;
}

/** Shuffle icon for vocabulary shuffle */
export function ShuffleIcon(props: IconProps) {
  return <Shuffle {...props} />;
}

/** Menu / hamburger icon for mobile nav */
export function MenuIcon(props: IconProps) {
  return <Menu {...props} />;
}

/** Chevron up icon for dropdown collapse */
export function ChevronUpIcon(props: IconProps) {
  return <ChevronUp {...props} />;
}

/** Bookmark icon for saving/marking shaky vocabulary words */
export function BookmarkIcon(props: IconProps) {
  return <Bookmark {...props} />;
}

/** Puzzle icon for PET Cloze test module */
export function PuzzleIcon(props: IconProps) {
  return <Puzzle {...props} />;
}

/** Eye icon for showing inline highlights or revealing recall answers */
export function EyeIcon(props: IconProps) {
  return <Eye {...props} />;
}

/** Eye off icon for hiding inline highlights or hints */
export function EyeOffIcon(props: IconProps) {
  return <EyeOff {...props} />;
}

/** Award icon for mastery milestones and lesson completion */
export function AwardIcon(props: IconProps) {
  return <Award {...props} />;
}

/** Help circle icon for contextual hints and PET coaching tips */
export function HelpCircleIcon(props: IconProps) {
  return <CircleHelp {...props} />;
}

/** Flag icon for flagging shaky/easy-to-forget vocabulary */
export function FlagIcon(props: IconProps) {
  return <Flag {...props} />;
}

/** RefreshCw icon for upgrading/re-analyzing legacy courses */
export function RefreshCwIcon(props: IconProps) {
  return <RefreshCw {...props} />;
}

/** ArrowRight icon for step progression CTAs */
export function ArrowRightIcon(props: IconProps) {
  return <ArrowRight {...props} />;
}

/** Filter icon for vocabulary status filtering */
export function FilterIcon(props: IconProps) {
  return <Filter {...props} />;
}

/** Compass icon for exploring courses & quests */
export function CompassIcon(props: IconProps) {
  return <Compass {...props} />;
}

/** Star icon for achievements & highlights */
export function StarIcon(props: IconProps) {
  return <Star {...props} />;
}

/** Flame icon for streaks & energy */
export function FlameIcon(props: IconProps) {
  return <Flame {...props} />;
}

/** Map icon for adventure paths & course maps */
export function MapIcon(props: IconProps) {
  return <Map {...props} />;
}

/** Headphones icon for Guided Reading & Audio station */
export function HeadphonesIcon(props: IconProps) {
  return <Headphones {...props} />;
}

/** Trophy icon for Vocab Recall Boss & celebration */
export function TrophyIcon(props: IconProps) {
  return <Trophy {...props} />;
}

/** Loader icon for spinning button/action states */
export function LoaderIcon(props: IconProps) {
  return <Loader2 {...props} />;
}

