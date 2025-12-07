# Design Guidelines: Goal-Focused Calendar App

## Design Approach
**System-Based Approach** drawing from Linear's clean productivity aesthetic, Notion's hierarchical organization, and Material Design principles for component consistency. This is a utility-focused application where efficiency and information clarity take precedence over decorative elements.

## Typography System

**Font Family:** Inter or SF Pro Display via Google Fonts CDN

**Hierarchy:**
- Page titles: text-2xl font-semibold (sidebar section headers)
- Section headers: text-xl font-semibold (project names, goal titles)
- Subsection headers: text-lg font-medium (goal names in lists)
- Body text: text-base font-normal (descriptions, event details)
- Supporting text: text-sm font-normal (dates, metadata)
- Micro text: text-xs font-medium (labels, badges, progress percentages)

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 3, 4, 6, and 8 consistently
- Tight spacing: p-2, gap-2 (within compact components)
- Standard spacing: p-4, gap-4 (between related elements)
- Section spacing: p-6, py-8 (major section padding)
- Large gaps: gap-8 (between distinct content blocks)

**Grid Structure:**
- Sidebar: Fixed w-64 (256px), full height, left-aligned
- Main content: flex-1 with max-w-7xl container
- Calendar grid: 7-column CSS grid for days
- Project cards: Single column list, no multi-column grids
- Goal/Aim lists: Single column with clear hierarchy

## Component Library

### Navigation Components

**Sidebar:**
- Fixed left position, h-screen, border-r
- Navigation items: Full-width buttons with text-base, px-4 py-3, rounded-lg
- Active state: Distinguished with font-semibold and subtle background
- Icons: Use Heroicons (outline style) at size-5, positioned left of text

**Top Bar (within main content):**
- Sticky positioning with backdrop-blur
- Contains page title (text-2xl), breadcrumbs when needed
- Action buttons aligned right (Add Project, Add Event)

### Calendar Components

**Month View:**
- Header: Month/year display (text-xl font-semibold) centered
- Navigation: Previous/Next month arrows (icon buttons) flanking header
- Today button: Positioned right, text-sm with subtle border
- Day grid: 7 columns, equal width cells
- Day headers: text-xs font-semibold uppercase, centered
- Day cells: min-h-24, border, p-2
- Day number: text-sm in top-right of cell
- Event indicators: Small rounded badges (text-xs) with truncated text, stacked vertically with gap-1
- Goal/aim markers: Thin horizontal bars or small dots below events

**Day Detail Panel:**
- Slide-in panel from right, w-96 (fixed width)
- Header: Selected date (text-lg font-semibold), close button
- Sections: Events, Goals, Aims separated by dividers with section labels (text-sm font-medium)
- List items: py-3 px-4, hover-able rows
- Time display: text-sm tabular-nums for event times

### Projects Section Components

**Project List:**
- Card-based layout, single column
- Each card: border, rounded-lg, p-6, hover shadow transition
- Card header: Project name (text-lg font-semibold)
- Description: text-sm, line-clamp-2 (truncate long text)
- Progress bar: h-2 rounded-full, with completion percentage text-xs above
- Metadata row: Start/end dates, text-xs, flex justify-between

**Project Detail View:**
- Breadcrumb: Projects > [Project Name], text-sm
- Header section: mb-8 with name (text-2xl), description, dates, overall progress (h-3 progress bar)
- Goals section: Header "Goals" (text-xl font-semibold mb-4)
- Goal cards: border-l-4 (accent line), pl-4, py-4, mb-3
- Each goal shows: Name (text-lg), countdown (text-sm font-medium), progress circle or bar

**Goal Detail View:**
- Similar breadcrumb pattern: Projects > [Project] > [Goal]
- Goal header: Name (text-2xl), description block, date range, countdown display (text-lg font-semibold)
- Progress visualization: Large circular progress indicator or horizontal bar with percentage (text-xl)
- Aims section: "Tasks" header (text-lg font-semibold mb-4)
- Aim checklist: Each item has checkbox (size-5), aim name, optional due date (text-xs), edit/delete icons
- Checkbox styling: Rounded-md, checked state shows checkmark icon

### Form Components

**Input Fields:**
- Standard height: h-10
- Padding: px-3
- Border: border with rounded-md
- Label: text-sm font-medium mb-1, displayed above input
- Focus states: Ring effect with ring-2

**Buttons:**
- Primary: px-4 py-2, rounded-lg, font-medium
- Secondary: Similar sizing with border variant
- Icon buttons: p-2, rounded-md
- Use Heroicons at size-5 for button icons

**Date/Time Pickers:**
- Inline calendar dropdown for date selection
- Time inputs: Use native HTML time input with consistent styling
- Combined into unified "Add Event" modal

### Data Display Components

**Progress Indicators:**
- Linear bars: h-2 for small, h-3 for prominent, rounded-full
- Percentage text: Always visible, positioned above or beside bar
- Circular progress: For goal details, size-16 or size-20 with centered percentage

**Countdown Displays:**
- Format: "X days left" or "Overdue by X days"
- Typography: font-medium for emphasis
- Position: Near goal dates, right-aligned in cards

**Badges/Tags:**
- Event type indicators: text-xs px-2 py-1 rounded-full
- Due date badges: Similar styling, positioned inline with aim names

## Interaction Patterns

**Modal/Panel Behavior:**
- Day detail: Slide from right with backdrop
- Add/Edit forms: Centered modal with max-w-md
- Close mechanisms: X button top-right, ESC key, backdrop click

**List Interactions:**
- Hover states: Subtle background change on all clickable rows/cards
- Click areas: Full card/row clickable, not just text
- Loading states: Skeleton screens matching content structure

**Navigation Flow:**
- Sidebar clicks: Instant view switching with fade transition
- Calendar to Projects: Click goal/aim badge → Navigate to Projects section with goal expanded
- Breadcrumbs: Clickable navigation path

## Images

**No Hero Images:** This is a productivity application - no decorative hero sections needed.

**Icon Usage:**
- Heroicons CDN for all interface icons
- Consistent outline style throughout
- size-5 (20px) for navigation and inline icons
- size-6 (24px) for prominent actions

## Accessibility

- All form inputs have visible labels
- Keyboard navigation: Tab order follows logical reading flow
- Focus indicators: Clear ring-2 on all interactive elements
- ARIA labels on icon-only buttons
- Color-independent status indicators (use icons + text, not just colors)

## Layout Constraints

- Sidebar always visible on desktop (collapsible hamburger on mobile)
- Main content scrollable independently
- Calendar maintains aspect ratio, responsive on smaller screens
- Forms use max-w-md to prevent over-wide inputs
- All list views: Single column for clarity and mobile compatibility