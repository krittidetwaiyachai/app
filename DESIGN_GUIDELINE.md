# Design Guideline: Complaint Management System
## Bento Grid + Glassmorphism + Primary Blue Theme

---

## 📋 Table of Contents

1. [Blue Palette Strategy](#1-blue-palette-strategy)
2. [Bento Grid Rules (UX Focus)](#2-bento-grid-rules-ux-focus)
3. [Glassmorphism Usage & Accessibility Rules](#3-glassmorphism-usage--accessibility-rules)
4. [Implementation Examples](#4-implementation-examples)
5. [Accessibility Checklist](#5-accessibility-checklist)

---

## 1. Blue Palette Strategy

### Primary Color Palette

#### **Primary Blue** - `#1A73E8`
- **Usage**: Main actions, primary buttons, key metrics, active states
- **Purpose**: Establishes brand identity and draws attention to critical actions
- **WCAG AA**: ✅ Passes on white/light backgrounds
- **Application**: 
  - CTA buttons
  - Primary navigation highlights
  - Key statistics and numbers
  - Active form fields
  - Progress indicators

#### **Secondary/Accent Cyan** - `#36D1F9`
- **Usage**: Highlights, accents, glass borders, hover states
- **Purpose**: Creates visual hierarchy and adds depth to glassmorphism
- **WCAG AA**: ⚠️ Use with caution on light backgrounds (ensure 4.5:1 contrast)
- **Application**:
  - Glass card borders (subtle)
  - Hover effects
  - Secondary actions
  - Gradient accents
  - Status indicators (info)

#### **Dark Blue (Text)** - `#0A2342`
- **Usage**: Primary text, headings, body content
- **Purpose**: Ensures maximum readability
- **WCAG AA**: ✅ Excellent contrast on light backgrounds
- **Application**:
  - All body text
  - Headings (H1-H6)
  - Labels and descriptions
  - Card content
  - Form labels

### Supporting Palette

| Color | Hex | Usage | Contrast Ratio |
|-------|-----|-------|----------------|
| **Blue Primary Soft** | `rgba(26, 115, 232, 0.15)` | Glass backgrounds, subtle highlights | N/A (overlay) |
| **Blue Primary Dark** | `#0056C9` | Hover states, pressed buttons | ✅ 4.5:1+ |
| **Surface Base** | `#F4F7FB` | Page background | N/A |
| **Surface Card** | `rgba(255, 255, 255, 0.82)` | Glass card base | ✅ 4.5:1+ |
| **Surface Contrast** | `rgba(10, 35, 66, 0.7)` | Dark glass overlays | ✅ 4.5:1+ |

### Color Usage Rules

#### ✅ DO:
- Use Primary Blue (`#1A73E8`) for all primary actions
- Use Dark Blue (`#0A2342`) for all text content
- Use Cyan (`#36D1F9`) sparingly for accents and highlights
- Maintain 4.5:1 contrast ratio for text on backgrounds
- Use gradient combinations (Primary → Cyan) for special emphasis

#### ❌ DON'T:
- Don't use Cyan for body text
- Don't use Primary Blue on dark backgrounds without adjustment
- Don't use transparent colors for critical information
- Don't rely solely on color to convey information (use icons/labels)

---

## 2. Bento Grid Rules (UX Focus)

### Grid Structure

**Desktop (≥1024px)**: 12-column grid system
**Mobile (<1024px)**: Single column, stacked layout

### Content Prioritization Hierarchy

#### **XL Blocks (12 columns, min-height: 320px)**
**Priority: HIGHEST**

Use for:
- **Main Dashboard Overview** - Key metrics summary
- **Primary Complaint List** - Most important content
- **Large Data Visualizations** - Charts, graphs
- **Hero Content** - Welcome messages, announcements

**UX Rationale**: Largest visual weight = most important information. Users scan top-left to bottom-right, so XL blocks should contain actionable or critical data.

**Example**: 
```
┌─────────────────────────────────────────┐
│  Dashboard Summary (XL)                │
│  - Total Complaints: 1,234             │
│  - In Progress: 45                     │
│  - Resolved Today: 12                   │
└─────────────────────────────────────────┘
```

#### **Large Blocks (6 columns, min-height: 220px)**
**Priority: HIGH**

Use for:
- **Category Breakdown** - Complaints by category
- **Department Statistics** - Performance metrics
- **Status Distribution** - Pie/bar charts
- **Recent Activity Feed** - Latest updates

**UX Rationale**: Secondary importance but still highly visible. Perfect for supporting data that complements XL blocks.

**Example**:
```
┌──────────────────────┐ ┌──────────────────────┐
│  By Category (LG)   │ │  By Status (LG)      │
│  - Electrical: 45    │ │  - Open: 23          │
│  - Plumbing: 32     │ │  - Progress: 12     │
└──────────────────────┘ └──────────────────────┘
```

#### **Medium Blocks (4 columns, min-height: 180px)**
**Priority: MEDIUM**

Use for:
- **Quick Stats** - Individual metrics
- **Status Cards** - Single complaint status
- **Action Cards** - Quick actions
- **Filter Panels** - Search/filter controls

**UX Rationale**: Supporting information. Good for quick reference without overwhelming the main content.

**Example**:
```
┌────────────┐ ┌────────────┐ ┌────────────┐
│  New (MD)  │ │ Progress   │ │ Resolved   │
│     23     │ │     12     │ │     8      │
└────────────┘ └────────────┘ └────────────┘
```

#### **Small Blocks (3 columns, min-height: 140px)**
**Priority: LOW**

Use for:
- **Quick Actions** - Single action buttons
- **Mini Metrics** - Small statistics
- **Status Indicators** - Simple badges
- **Navigation Cards** - Quick links

**UX Rationale**: Tertiary information. Use for supplementary content that doesn't require immediate attention.

**Example**:
```
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│  Urgent│ │  Today │ │  Week  │ │  Month │
│    5   │ │   12   │ │   45   │ │  123   │
└────────┘ └────────┘ └────────┘ └────────┘
```

### Bento Grid Best Practices

#### ✅ DO:
1. **Start with XL blocks** - Place most important content first
2. **Group related content** - Keep similar metrics together
3. **Maintain visual balance** - Mix sizes for visual interest
4. **Responsive first** - Ensure mobile stacking makes sense
5. **Use whitespace** - 1.5-1.75rem gaps between cards
6. **Progressive disclosure** - Show summary in small blocks, details on click

#### ❌ DON'T:
1. Don't use XL blocks for less important content
2. Don't mix unrelated metrics in adjacent blocks
3. Don't create visual clutter with too many small blocks
4. Don't ignore mobile experience (always test stacking)
5. Don't use inconsistent spacing
6. Don't hide critical actions in small blocks

### Complaint System Specific Rules

#### Dashboard Page Priority:
1. **XL**: Overall complaint summary (total, status breakdown)
2. **LG**: Complaints by category, Complaints by department
3. **MD**: Individual status cards (Open, In Progress, Resolved, Closed)
4. **SM**: Quick filters, Recent activity

#### Complaint List Page Priority:
1. **XL**: Main complaint list/table
2. **MD**: Filter panel, Search bar
3. **SM**: Sort options, View toggles

#### Complaint Detail Page Priority:
1. **XL**: Complaint details and description
2. **LG**: Activity timeline, Attachments
3. **MD**: Status update panel, Assignment info
4. **SM**: Quick actions, Related complaints

---

## 3. Glassmorphism Usage & Accessibility Rules

### Glassmorphism Definition

**Glassmorphism** = Translucent backgrounds + Backdrop blur + Subtle borders

### Implementation Standards

#### **Standard Glass** (`.glass`)
```css
background: linear-gradient(135deg, 
  rgba(26, 115, 232, 0.14), 
  rgba(255, 255, 255, 0.08)
);
backdrop-filter: blur(24px) saturate(160%);
border: 1px solid rgba(255, 255, 255, 0.3);
```

**Usage**: Standard cards, panels, containers
**Readability**: ✅ Good for most content

#### **Strong Glass** (`.glass-strong`)
```css
background: linear-gradient(165deg, 
  rgba(26, 115, 232, 0.25), 
  rgba(255, 255, 255, 0.12)
);
backdrop-filter: blur(32px) saturate(180%);
border: 1px solid rgba(255, 255, 255, 0.35);
```

**Usage**: Important cards, modals, overlays
**Readability**: ✅ Good, but test contrast

#### **Dark Glass** (`.glass-dark`)
```css
background: rgba(10, 35, 66, 0.8);
backdrop-filter: blur(24px) saturate(180%);
border: 1px solid rgba(255, 255, 255, 0.18);
color: #fff;
```

**Usage**: Dark overlays, navigation bars
**Readability**: ✅ Excellent (white text on dark)

### Critical Accessibility Rules

#### **Rule 1: Text Contrast Requirements**

| Text Size | Minimum Contrast | Background Type |
|-----------|----------------|-----------------|
| Body text (14px+) | **4.5:1** | Glass or solid |
| Large text (18px+) | **3:1** | Glass or solid |
| UI components | **3:1** | Glass or solid |

**Testing Method**:
- Use [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- Test on actual glass backgrounds (not just solid colors)
- Check in different lighting conditions

#### **Rule 2: When NOT to Use Glassmorphism**

❌ **NEVER use glass for:**
1. **Form Input Fields** - Use solid backgrounds (`panel-solid`)
   - Reason: Users need clear visual boundaries
   - Exception: Read-only fields can use subtle glass

2. **Critical Text Content** - Use solid backgrounds or high-contrast glass
   - Reason: Readability is paramount
   - Solution: Use `.glass-contrast` with dark overlay

3. **Error Messages** - Use solid red/white backgrounds
   - Reason: Errors must be immediately visible
   - Solution: Solid background with high contrast

4. **Button Text** - Buttons should have solid or gradient backgrounds
   - Reason: Buttons need clear visual hierarchy
   - Exception: Icon-only buttons can use glass

5. **Data Tables** - Use alternating row colors (solid)
   - Reason: Table data needs clear separation
   - Solution: Solid backgrounds with subtle borders

6. **Mobile Navigation** - Use solid backgrounds
   - Reason: Navigation must be clearly visible
   - Solution: Solid dark/light backgrounds

#### **Rule 3: Glass Background Requirements**

✅ **ALWAYS ensure:**
1. **Backdrop blur is supported** - Provide fallback solid background
   ```css
   background: rgba(255, 255, 255, 0.9); /* Fallback */
   backdrop-filter: blur(24px); /* Enhancement */
   ```

2. **Sufficient opacity** - Minimum 0.7 opacity for text readability
   ```css
   /* Good */
   background: rgba(255, 255, 255, 0.82);
   
   /* Too transparent */
   background: rgba(255, 255, 255, 0.3); /* ❌ */
   ```

3. **Border visibility** - Subtle but visible borders
   ```css
   border: 1px solid rgba(255, 255, 255, 0.3); /* Good */
   border: 1px solid rgba(255, 255, 255, 0.05); /* Too subtle ❌ */
   ```

#### **Rule 4: Contrast Enhancement Strategies**

**Strategy 1: Dark Overlay** (`.glass-contrast`)
```css
.glass-contrast::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(10, 35, 66, 0.7);
  opacity: 0.85;
  z-index: -1;
}
```
Use when: Text needs higher contrast on complex backgrounds

**Strategy 2: Solid Background Fallback**
```css
.glass-with-fallback {
  background: rgba(255, 255, 255, 0.95); /* Solid fallback */
  backdrop-filter: blur(24px); /* Enhancement if supported */
}
```
Use when: Maximum readability is required

**Strategy 3: Text Shadow**
```css
.glass-text {
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}
```
Use when: Subtle text enhancement needed

### Glassmorphism Best Practices

#### ✅ DO:
1. Use glass for **decorative cards** and **secondary content**
2. Always provide **solid fallback** backgrounds
3. Test **contrast ratios** on actual glass backgrounds
4. Use **stronger glass** for important content
5. Add **subtle borders** for definition
6. Use **dark glass** for navigation/overlays

#### ❌ DON'T:
1. Don't use glass for **form inputs** (use solid)
2. Don't use glass for **critical text** without contrast enhancement
3. Don't use glass on **busy backgrounds** without overlay
4. Don't rely on **backdrop-filter** alone (provide fallback)
5. Don't use **too much transparency** (< 0.7 opacity)
6. Don't use glass for **error states** or **alerts**

---

## 4. Implementation Examples

### Example 1: Dashboard Card (Bento + Glass)

```tsx
// XL Block - Main Dashboard Summary
<div className="bento-card bento-card--xl glass">
  <h2 className="bento-card__headline">Dashboard Overview</h2>
  <div className="bento-card__metric text-gradient-primary">1,234</div>
  <p className="bento-card__meta">Total Complaints</p>
  <div className="bento-card__cta">
    <button>View All</button>
  </div>
</div>
```

### Example 2: Status Card (MD Block)

```tsx
// MD Block - Status Card
<div className="bento-card bento-card--md glass card-hover">
  <h3 className="bento-card__headline">In Progress</h3>
  <div className="bento-card__metric" style={{ color: '#1A73E8' }}>45</div>
  <p className="bento-card__meta">Active complaints</p>
</div>
```

### Example 3: Form Input (Solid - NOT Glass)

```tsx
// Form Input - Use solid background
<input 
  type="text"
  className="panel-solid" // ✅ Solid, not glass
  placeholder="Search complaints..."
/>
```

### Example 4: Critical Text with Glass

```tsx
// Critical text with contrast enhancement
<div className="bento-card glass glass-contrast">
  <h2 style={{ color: '#fff' }}>Important Notice</h2>
  <p style={{ color: '#fff' }}>This complaint requires immediate attention.</p>
</div>
```

---

## 5. Accessibility Checklist

### Pre-Implementation Checklist

- [ ] **Color Contrast**: All text meets WCAG AA (4.5:1 for body, 3:1 for large)
- [ ] **Fallback Backgrounds**: Solid backgrounds provided for glass effects
- [ ] **Form Inputs**: All form fields use solid backgrounds
- [ ] **Error States**: Error messages use high-contrast solid backgrounds
- [ ] **Focus States**: All interactive elements have visible focus indicators
- [ ] **Text Alternatives**: Icons have text labels or aria-labels
- [ ] **Keyboard Navigation**: All interactive elements are keyboard accessible
- [ ] **Screen Reader**: Tested with screen reader (NVDA/JAWS/VoiceOver)

### Testing Checklist

- [ ] Test on **different backgrounds** (light/dark/busy)
- [ ] Test with **backdrop-filter disabled** (fallback works)
- [ ] Test on **mobile devices** (touch targets ≥44x44px)
- [ ] Test with **reduced motion** preferences
- [ ] Test with **high contrast mode** enabled
- [ ] Test with **zoom level 200%** (content remains readable)

### Browser Support

| Feature | Support | Fallback |
|---------|---------|----------|
| `backdrop-filter` | Chrome 76+, Safari 9+, Firefox 103+ | Solid background |
| CSS Grid | All modern browsers | Flexbox fallback |
| CSS Variables | All modern browsers | Hardcoded values |

---

## 6. Quick Reference

### Color Codes
```css
--blue-primary: #1A73E8;        /* Primary actions */
--blue-accent: #36D1F9;          /* Accents, highlights */
--blue-dark: #0A2342;            /* Text, headings */
--blue-primary-soft: rgba(26, 115, 232, 0.15); /* Glass backgrounds */
```

### Bento Grid Classes
```css
.bento-card--xl    /* 12 columns, 320px+ height */
.bento-card--lg    /* 6 columns, 220px+ height */
.bento-card--md    /* 4 columns, 180px+ height */
.bento-card--sm    /* 3 columns, 140px+ height */
```

### Glass Classes
```css
.glass            /* Standard glass effect */
.glass-strong     /* Stronger glass (modals) */
.glass-dark       /* Dark glass (overlays) */
.glass-contrast   /* Glass with contrast overlay */
.panel-solid      /* Solid background (forms) */
```

### When to Use What

| Element | Style | Reason |
|---------|-------|--------|
| Dashboard cards | Glass | Decorative, secondary |
| Form inputs | Solid | Readability, clarity |
| Navigation | Solid/Dark Glass | Visibility |
| Modals | Strong Glass | Depth, focus |
| Data tables | Solid | Readability |
| Buttons | Solid/Gradient | Clear hierarchy |
| Status cards | Glass | Visual interest |
| Error messages | Solid | Critical visibility |

---

## 7. Design Principles Summary

1. **Hierarchy First**: Use Bento Grid sizes to establish visual hierarchy
2. **Readability Always**: Never sacrifice readability for aesthetics
3. **Progressive Enhancement**: Glass effects enhance, don't replace functionality
4. **Accessibility First**: Design for all users, enhance for capable browsers
5. **Consistency**: Use the same patterns throughout the application
6. **Purpose-Driven**: Every design choice should serve a UX purpose

---

**Document Version**: 1.0  
**Last Updated**: 2025-11-29  
**Maintained By**: UI/UX Design Team

