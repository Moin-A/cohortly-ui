import * as React from 'react';

// Button
/**
 * Rectangular 8px-radius button. Purple `primary` is the one dominant CTA per view.
 */
export interface ButtonProps {
  /** primary = signature purple CTA; dark = black on light; secondary = hairline outline; onDark / secondaryOnDark for navy bands; ghost = quiet; link = inline blue text. */
  variant?: 'primary' | 'dark' | 'secondary' | 'onDark' | 'secondaryOnDark' | 'ghost' | 'link';
  /** md = 10px/18px (default). lg for hero CTAs, sm for dense toolbars. */
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  /** Lucide icon name rendered beside the label. */
  icon?: string;
  iconPosition?: 'left' | 'right';
  /** Renders an <a> instead of a <button>. */
  href?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export function Button(props: ButtonProps): React.ReactElement;

// Logo
/**
 * The Cohortly lockup — the people mark (blue, teal, mint) plus the wordmark in Inter Semibold navy.
 */
export interface LogoProps {
  /** lockup = mark + wordmark (default). mark = icon only, for tight chrome and favicons. */
  variant?: 'lockup' | 'mark';
  /** Wordmark font size in px; the mark scales with it. 28 in nav, 20 in footers, 48+ for large lockups. */
  size?: number;
  /** Show "learn together, at your pace". Large lockups only — never in nav or footer chrome. */
  tagline?: boolean;
  /** Wordmark colour. Pass `var(--on-dark)` on navy bands; omit for the default ink. */
  color?: string;
  /** Path prefix to reach the project root, e.g. "../../" from a nested page. */
  base?: string;
  style?: React.CSSProperties;
}
export function Logo(props: LogoProps): React.ReactElement;
export interface LogoMarkProps extends React.SVGProps<SVGSVGElement> { height?: number; }
export function LogoMark(props: LogoMarkProps): React.ReactElement;

// ComparisonTable
/**
 * Dense feature-comparison table that runs below a pricing row.
 */
export interface ComparisonRow {
  label?: string;
  /** One entry per column. `true` renders a check, `false`/null a muted dash, a string renders verbatim. */
  values?: Array<boolean | string | null>;
}
export interface ComparisonGroup {
  /** Uppercase section label spanning the full width. */
  title?: string;
  rows?: ComparisonRow[];
}
export interface ComparisonTableProps {
  /** Tier names, in order. */
  columns?: string[];
  groups?: ComparisonGroup[];
  /** Column name to render in purple. */
  featuredColumn?: string;
  style?: React.CSSProperties;
}
export function ComparisonTable(props: ComparisonTableProps): React.ReactElement;

// FaqAccordion
/**
 * Stacked FAQ list — 18px/600 questions on hairline-divided rows, one open at a time.
 */
export interface FaqItem {
  q?: string;
  a?: React.ReactNode;
}
export interface FaqAccordionProps {
  items?: FaqItem[];
  /** Index open on mount; -1 for all closed. */
  defaultOpen?: number;
  style?: React.CSSProperties;
}
export function FaqAccordion(props: FaqAccordionProps): React.ReactElement;

// LogoWall
/**
 * Customer proof strip. Renders wordmarks as plain type — no logo files ship with this system.
 */
export interface LogoWallProps {
  /** Quiet line above the grid, e.g. "Trusted by teams at". */
  caption?: string;
  names?: string[];
  columns?: number;
  style?: React.CSSProperties;
}
export function LogoWall(props: LogoWallProps): React.ReactElement;

// Badge
/**
 * Solid pill status badge — the one place `--radius-full` is correct. Teal carries an ink label; navy carries white.
 */
export interface BadgeProps {
  tone?: 'teal' | 'pink' | 'orange' | 'green' | 'navy';
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export function Badge(props: BadgeProps): React.ReactElement;

// PromoBanner
/**
 * Full-width announcement strip that sits ABOVE the top nav.
 */
export interface PromoBannerProps {
  children?: React.ReactNode;
  /** Trailing blue text link, e.g. "Learn more". */
  linkLabel?: string;
  href?: string;
  onDismiss?: () => void;
  style?: React.CSSProperties;
}
export function PromoBanner(props: PromoBannerProps): React.ReactElement;

// Tag
/**
 * Soft tinted chip, 6px radius — feature labels and property-style metadata.
 */
export interface TagProps {
  tone?: 'teal' | 'blue' | 'purple' | 'orange' | 'green' | 'gray';
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export function Tag(props: TagProps): React.ReactElement;

// SearchPill
/**
 * Search field on a sunken surface with a leading glyph and optional shortcut hint.
 */
export interface SearchPillProps {
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Keyboard hint rendered in a mono key cap, e.g. "⌘K". */
  shortcut?: string;
  style?: React.CSSProperties;
}
export function SearchPill(props: SearchPillProps): React.ReactElement;

// TextInput
/**
 * 44px-tall text field. Hairline-strong at rest, 2px purple on focus.
 */
export interface TextInputProps {
  label?: string;
  /** Quiet helper line below the field. */
  hint?: string;
  /** Error message; also switches the border to `--semantic-error`. */
  error?: string;
  disabled?: boolean;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  style?: React.CSSProperties;
}
export function TextInput(props: TextInputProps): React.ReactElement;

// Icon
/**
 * Lucide glyph inlined as SVG; strokes use currentColor so it inherits any token colour.
 */
export interface IconProps {
  /** Lucide icon name, kebab-case (e.g. "chevron-down", "check", "sparkles"). */
  name?: string;
  /** Square size in px. 16 inline, 20 default, 24 in nav. */
  size?: number;
  /** Any CSS colour or token var; defaults to currentColor. */
  color?: string;
  /** Stroke width in the 24px viewBox. Lucide default is 2. */
  strokeWidth?: number;
  style?: React.CSSProperties;
}
export function Icon(props: IconProps): React.ReactElement;

// HeroBand
/**
 * The signature deep-navy hero band: centred display headline, button row, scattered brand dots.
 */
export interface HeroBandProps {
  /** Uppercase 11px label above the headline. */
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  /** Button row — typically primary + secondaryOnDark. */
  actions?: React.ReactNode;
  /** Scattered brand-coloured dots. Only drawn on dark tones. */
  decoration?: boolean;
  align?: 'center' | 'left';
  tone?: 'navy' | 'navyDeep' | 'light';
  /** Content below the buttons — usually a MockupFrame. */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export function HeroBand(props: HeroBandProps): React.ReactElement;

// FooterRegion
/**
 * Multi-column light footer — white, hairline top rule, steel links.
 */
export interface FooterColumn {
  title?: string;
  links?: string[];
}
export interface FooterRegionProps {
  /** Path prefix to the project root so the logo mark resolves, e.g. "../../". */
  logoBase?: string;
  /** Up to six link columns. */
  columns?: FooterColumn[];
  legal?: React.ReactNode;
  style?: React.CSSProperties;
}
export function FooterRegion(props: FooterRegionProps): React.ReactElement;

// PillTabs
/**
 * Top-level filter row — fully rounded outlines, active tab fills solid black.
 */
export interface PillTabsProps {
  tabs?: string[];
  /** Controlled active tab. */
  value?: string;
  defaultValue?: string;
  onChange?: (tab: string) => void;
  style?: React.CSSProperties;
}
export function PillTabs(props: PillTabsProps): React.ReactElement;

// SegmentedTabs
/**
 * Underline tab bar for switching views within a page section.
 */
export interface SegmentedTabsProps {
  tabs?: string[];
  value?: string;
  defaultValue?: string;
  onChange?: (tab: string) => void;
  style?: React.CSSProperties;
}
export function SegmentedTabs(props: SegmentedTabsProps): React.ReactElement;

// TopNav
/**
 * Sticky 64px marketing nav — Cohortly lockup left, text links centre, navy CTA right.
 */
export interface TopNavProps {
  /** Path prefix to the project root so the logo mark resolves, e.g. "../../". */
  logoBase?: string;
  links?: string[];
  activeLink?: string;
  onNavigate?: (link: string) => void;
  ctaLabel?: string;
  onCta?: () => void;
  /** Quiet text link left of the CTA; pass "" to hide. */
  secondaryLabel?: string;
  onSecondary?: () => void;
  sticky?: boolean;
  /** Hairline under the bar. Off by default — the nav sits on the page background. */
  bordered?: boolean;
  style?: React.CSSProperties;
}
export function TopNav(props: TopNavProps): React.ReactElement;

// Card
/**
 * 12px-radius container. White + hairline by default, or one of the ten pastel tints.
 */
export interface CardProps {
  /** base = 24px padding; feature = 32px; template = 20px. */
  variant?: 'base' | 'feature' | 'template';
  /** Pastel background. Tinted cards drop the border and use charcoal text. */
  tint?: 'none' | 'teal' | 'peach' | 'rose' | 'mint' | 'lavender' | 'sky' | 'yellow' | 'yellowBold' | 'cream' | 'gray';
  /** 0 = flat (default). 1 hover, 2 feature card, 3 mockup, 4 overlay. */
  elevation?: 0 | 1 | 2 | 3 | 4;
  /** Uppercase 11px label above the title. */
  eyebrow?: string;
  title?: string;
  body?: string;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export function Card(props: CardProps): React.ReactElement;

// CtaBanner
/**
 * Closing conversion band — rounded 12px block on a sunken surface with 64px padding.
 */
export interface CtaBannerProps {
  title?: string;
  body?: string;
  /** Button row. */
  actions?: React.ReactNode;
  align?: 'center' | 'left';
  tint?: 'surface' | 'navy' | 'yellowBold';
  style?: React.CSSProperties;
}
export function CtaBanner(props: CtaBannerProps): React.ReactElement;

// MockupFrame
/**
 * Empty product-screenshot shell for hero bands — window chrome, hairline, deep level-3 shadow.
 * Supply your own screenshot or content as children; this component draws no product UI.
 */
export interface MockupFrameProps {
  /** Small caption in the window chrome, e.g. a file or workspace name. */
  label?: string;
  chrome?: boolean;
  /** Defaults to 3 (the deep hero shadow). */
  elevation?: 1 | 2 | 3 | 4;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export function MockupFrame(props: MockupFrameProps): React.ReactElement;

// PricingCard
/**
 * One tier in the four-up pricing row. Exactly one card per row should be `featured`.
 */
export interface PricingCardProps {
  name?: string;
  /** Formatted price string, e.g. "$12" or "Free". */
  price?: string;
  /** Cadence line beside the price. Pass "" to hide. */
  period?: string;
  description?: string;
  /** Checklist of included features. */
  features?: string[];
  ctaLabel?: string;
  ctaVariant?: 'primary' | 'dark' | 'secondary' | 'ghost';
  /** Purple 2px border, sunken surface, and a "Most popular" badge. */
  featured?: boolean;
  badgeLabel?: string;
  onCta?: () => void;
  style?: React.CSSProperties;
}
export function PricingCard(props: PricingCardProps): React.ReactElement;

// StatRow
/**
 * Metrics strip on a sunken surface — display-size numerals with optional proportion bars.
 */
export interface StatRowStat {
  value?: string;
  label?: string;
  /** 0-100; draws a proportion bar under the label. */
  bar?: number;
  /** Token colour for the numeral and bar. */
  color?: string;
}
export interface StatRowProps {
  title?: string;
  stats?: StatRowStat[];
  style?: React.CSSProperties;
}
export function StatRow(props: StatRowProps): React.ReactElement;

// TestimonialCard
/**
 * Customer quote card — 22px/600 pull quote over an attribution line.
 */
export interface TestimonialCardProps {
  quote?: string;
  name?: string;
  role?: string;
  company?: string;
  /** Customer wordmark rendered as plain type at the top of the card. */
  logoText?: string;
  tint?: 'none' | 'cream' | 'sky' | 'gray';
  style?: React.CSSProperties;
}
export function TestimonialCard(props: TestimonialCardProps): React.ReactElement;
