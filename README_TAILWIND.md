# Tailwind CSS v4 Usage Guide

## Overview
This project uses **Tailwind CSS v4** which has a different configuration approach than v3.

## How to Use Tailwind CSS

### 1. Using Utility Classes
Just use Tailwind classes directly in your JSX:

```tsx
<div className="bg-primary text-white p-4 rounded-lg">
  <h1 className="text-2xl font-bold">Hello World</h1>
</div>
```

### 2. Customizing Theme
Edit `app/globals.css` to customize colors and other design tokens:

```css
:root {
  --primary: 160 40% 25%;  /* HSL color values */
  --radius: 0.5rem;
}

.dark {
  --primary: 160 40% 40%;
}
```

### 3. Adding Custom Styles
Use the `@layer` directive in `globals.css`:

```css
@layer utilities {
  .custom-gradient {
    background: linear-gradient(to right, var(--primary), var(--secondary));
  }
}
```

### 4. Responsive Design
Use Tailwind's responsive prefixes:

```tsx
<div className="w-full md:w-1/2 lg:w-1/3">
  Responsive width
</div>
```

### 5. Dark Mode
The project uses class-based dark mode:

```tsx
<div className="bg-white dark:bg-gray-900">
  Adapts to dark mode
</div>
```

## Important Notes

- ✅ **No `tailwind.config.ts` needed** - Configuration is done in CSS
- ✅ **PostCSS configured** - Uses `@tailwindcss/postcss`
- ✅ **Typography plugin** - Available via `@tailwindcss/typography` package
- ✅ **Custom properties** - Use CSS variables for theming

## Troubleshooting

If Tailwind classes don't work:

1. **Check if dev server is running**:
   ```bash
   npm run dev
   ```

2. **Clear Next.js cache**:
   ```bash
   rm -rf .next
   npm run dev
   ```

3. **Verify PostCSS config** exists at `postcss.config.mjs`

4. **Check globals.css** has `@import "tailwindcss"`

## Resources

- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs)
- [Next.js + Tailwind Guide](https://nextjs.org/docs/app/building-your-application/styling/tailwind-css)
