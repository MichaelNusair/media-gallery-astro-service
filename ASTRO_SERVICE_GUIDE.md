# Tolstoy Media Gallery Astro Service

## Overview

This Astro service provides a better developer experience for creating and maintaining all media gallery layouts with full TypeScript support.

## Why Astro?

1. **Type Safety**: Full TypeScript support for components and layouts
2. **Component-Based**: Reusable components for media items, containers, etc.
3. **Hot Reload**: Fast development with instant preview
4. **SSR Support**: Generate liquid templates server-side
5. **Better DX**: Modern tooling and component architecture

## Architecture

```
src/
├── components/          # Reusable components
│   ├── BaseGalleryLayout.astro
│   └── MediaItem.astro
├── layouts/            # All layout implementations
│   ├── desktop/
│   │   ├── Masonry.astro
│   │   ├── Slider.astro
│   │   ├── Thumbnails.astro
│   │   ├── TwoColumns.astro
│   │   ├── Editorial.astro
│   │   └── DesktopSliderWithThumbnails.astro
│   └── mobile/
│       ├── MobileTwoColumns.astro
│       ├── SliderNoThumbnails.astro
│       ├── SliderWithThumbnails.astro
│       └── SliderFullWidth.astro
├── pages/
│   └── api/
│       └── gallery/
│           └── [layout].ts    # API endpoint
└── utils/
    ├── liquid-generator.ts    # Converts HTML to liquid
    ├── liquid-helpers.ts      # Liquid template utilities
    └── shopify-auth.ts        # App proxy authentication
```

## Available Endpoints

### Base URL: `http://localhost:3010`

### API Endpoints:

- `/api/gallery/[layout]` - Returns liquid template for specified layout

### Desktop Layouts:

- `/api/gallery/thumbnails`
- `/api/gallery/slider`
- `/api/gallery/two-columns`
- `/api/gallery/masonry`
- `/api/gallery/editorial`
- `/api/gallery/desktop-slider-with-thumbnails`

### Mobile Layouts:

- `/api/gallery/mobile-two-columns`
- `/api/gallery/slider-no-thumbnails`
- `/api/gallery/slider-with-thumbnails`
- `/api/gallery/slider-full-width`

## Query Parameters

### Required (for production):

- `shop`: Shopify shop domain
- `timestamp`: Unix timestamp
- `signature`: HMAC signature

### Optional:

- `device`: 'desktop' or 'mobile' (default: desktop)
- `product_id`: Product ID
- `section_id`: Section ID
- `design_settings`: URL-encoded JSON with:
  ```json
  {
    "video": {
      "autoPlay": false,
      "muted": true,
      "loop": true
    },
    "desktopSettings": {
      "desktopLayoutType": "masonry",
      "objectFit": "cover",
      "imageOrientation": "square"
    },
    "mobileSettings": {
      "mobileLayoutType": "slider-no-thumbnails",
      "objectFit": "cover",
      "imageOrientation": "square"
    }
  }
  ```

## Development

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## Creating New Layouts

1. Create component in `src/layouts/[desktop|mobile]/YourLayout.astro`
2. Use `BaseGalleryLayout` and `MediaItem` components
3. Export from `src/layouts/index.ts`
4. Layout is automatically available at `/api/gallery/your-layout`

## Example Layout Component

```astro
---
import BaseGalleryLayout from '@/components/BaseGalleryLayout.astro';
import MediaItem from '@/components/MediaItem.astro';
import type { LayoutProps } from '@/types';

export interface Props extends LayoutProps {}

const { context } = Astro.props;
const { gallery, design } = context;
---

<BaseGalleryLayout context={context} className="my-layout">
  {gallery.map((media, index) => (
    <MediaItem
      media={media}
      index={index}
      design={design}
      isDesktop={true}
    />
  ))}
</BaseGalleryLayout>

<style>
  .my-layout {
    /* Your styles here */
  }
</style>
```

## Integration with Shopify

The service generates liquid templates that can be:

1. Served via app proxy
2. Copied to theme files
3. Dynamically loaded

The generated templates include:

- Liquid variables and loops
- Proper escaping
- Splide.js integration
- Responsive styles
- Video settings

## Benefits

1. **Maintainability**: All layouts in one place with TypeScript
2. **Consistency**: Shared components ensure consistent behavior
3. **Performance**: SSR liquid generation is fast
4. **Developer Experience**: Modern tooling and hot reload
5. **Type Safety**: Catch errors at compile time
