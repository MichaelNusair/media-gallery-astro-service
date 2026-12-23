import type { APIRoute } from 'astro';
import { verifyShopifyProxyRequest } from '@/utils/shopify-auth';
import { generateLiquidTemplate } from '@/utils/liquid-generator';
import { getLayoutComponent } from '@/layouts';
import type { DesignSettings, ProductMetafield } from '@tolstoy/media-gallery-service-api';
import type { GalleryContext } from '@/types';

function generateSimpleLiquidTemplate(layout: string, context: GalleryContext): string {
  const { sectionId, design } = context;
  const isSlider = layout.includes('slider');

  if (isSlider) {
    return generateSliderLiquid(layout, context);
  }

  return generateGridLiquid(layout, context);
}

function generateSliderLiquid(layout: string, context: GalleryContext): string {
  const { sectionId, design } = context;
  const sanitizedId = sectionId.replace(/[^a-zA-Z0-9]/g, '_');
  const hasZoom = layout === 'slider-no-thumbnails';

  return `
<div id="tolstoy-gallery-${sanitizedId}" class="tolstoy-gallery tolstoy-${layout}">
  <style>
    #tolstoy-gallery-${sanitizedId} { position: relative; width: 100%; overflow-x: hidden; }
    #tolstoy-gallery-${sanitizedId} .splide__slide { display: flex; align-items: center; justify-content: center; }
    #tolstoy-gallery-${sanitizedId} .tolstoy-media { width: 100%; height: 100%; object-fit: {{ object_fit }}; }
    ${
      hasZoom
        ? `
    #tolstoy-gallery-${sanitizedId} .tolstoy-media-zoom-btn {
      position: absolute; bottom: 10px; right: 10px; width: 40px; height: 40px;
      background: rgba(255, 255, 255, 0.9); border: none; border-radius: 50%;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      z-index: 10; transition: opacity 0.3s ease;
    }
    #tolstoy-gallery-${sanitizedId} .tolstoy-media-zoom-btn svg {
      width: 20px; height: 20px; fill: none; stroke: #000; stroke-width: 2;
    }`
        : ''
    }
  </style>
  
  <div id="main-slider-${sanitizedId}" class="splide">
    <div class="splide__track">
      <ul class="splide__list">
        {% for media_item in gallery_data %}
          <li class="splide__slide">
            <div class="tolstoy-media-container" style="position: relative; width: 100%; height: 100%;">
              {% if media_item.type == 'video' %}
                <video
                  class="tolstoy-media splide__slide__media"
                  data-index="{{ forloop.index0 }}"
                  src="{{ media_item.src }}"
                  {% if media_item.thumb %}poster="{{ media_item.thumb }}"{% endif %}
                  {% if video_settings.muted %}muted{% endif %}
                  {% if video_settings.loop %}loop{% endif %}
                  playsinline
                  {% if video_settings.autoPlay %}autoplay{% endif %}
                  {% unless video_settings.autoPlay %}controls{% endunless %}
                ></video>
              {% else %}
                <img
                  src="{{ media_item.src }}"
                  alt="Product media {{ forloop.index }}"
                  class="tolstoy-media splide__slide__media"
                  data-index="{{ forloop.index0 }}"
                  loading="{% if forloop.first %}eager{% else %}lazy{% endif %}"
                />
              {% endif %}
              ${
                hasZoom
                  ? `
              <button
                type="button"
                class="tolstoy-media-zoom-btn"
                data-media-index="{{ forloop.index0 }}"
                style="opacity: {% if forloop.first %}1{% else %}0{% endif %};"
                aria-label="Zoom {{ forloop.index }}"
              >
                <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              </button>`
                  : ''
              }
            </div>
          </li>
        {% endfor %}
      </ul>
    </div>
    <ul class="splide__pagination"></ul>
  </div>
</div>
`;
}

function generateGridLiquid(layout: string, context: GalleryContext): string {
  const { sectionId } = context;
  const sanitizedId = sectionId.replace(/[^a-zA-Z0-9]/g, '_');

  return `
<div id="tolstoy-gallery-${sanitizedId}" class="tolstoy-gallery tolstoy-${layout}">
  <style>
    #tolstoy-gallery-${sanitizedId} { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    #tolstoy-gallery-${sanitizedId} .tolstoy-media { width: 100%; height: 100%; object-fit: {{ object_fit }}; }
  </style>
  
  {% for media_item in gallery_data %}
    <div class="tolstoy-media-container">
      {% if media_item.type == 'video' %}
        <video
          class="tolstoy-media"
          src="{{ media_item.src }}"
          {% if media_item.thumb %}poster="{{ media_item.thumb }}"{% endif %}
          {% if video_settings.muted %}muted{% endif %}
          {% if video_settings.loop %}loop{% endif %}
          playsinline
          {% if video_settings.autoPlay %}autoplay{% endif %}
          {% unless video_settings.autoPlay %}controls{% endunless %}
        ></video>
      {% else %}
        <img
          src="{{ media_item.src }}"
          alt="Product media {{ forloop.index }}"
          class="tolstoy-media"
          loading="{% if forloop.first %}eager{% else %}lazy{% endif %}"
        />
      {% endif %}
    </div>
  {% endfor %}
</div>
`;
}

export const GET: APIRoute = async ({ params, request, url }) => {
  const layout = params.layout;
  const searchParams = new URL(request.url).searchParams;
  const queryParams: Record<string, string | undefined> = {};

  searchParams.forEach((value, key) => {
    queryParams[key] = value;
  });

  // Verify Shopify proxy request (skip in development)
  if (import.meta.env.PROD) {
    const appSecret = import.meta.env.SHOPIFY_APP_SECRET || process.env.SHOPIFY_APP_SECRET;

    if (!appSecret) {
      return new Response('Server configuration error', { status: 500 });
    }

    const isValidRequest = verifyShopifyProxyRequest(queryParams, appSecret);

    if (!isValidRequest) {
      return new Response('Unauthorized', { status: 401 });
    }
  }

  // Extract parameters
  const shop = queryParams.shop;
  const productId = queryParams.product_id || 'default';
  const sectionId = queryParams.section_id || `gallery_${Date.now()}`;
  const isDesktop = queryParams.device !== 'mobile';

  // Parse design settings
  const designSettingsParam = queryParams.design_settings;
  let designSettings: DesignSettings;

  try {
    designSettings = designSettingsParam
      ? JSON.parse(decodeURIComponent(designSettingsParam))
      : getDefaultDesignSettings();
  } catch (error) {
    designSettings = getDefaultDesignSettings();
  }

  // Get the appropriate layout component
  const LayoutComponent = getLayoutComponent(layout || 'masonry', isDesktop);

  if (!LayoutComponent) {
    return new Response('Invalid layout', { status: 400 });
  }

  // Create mock gallery data for now (in production, this would come from the request)
  const mockGallery: ProductMetafield['gallery'] = [
    { type: 'image', src: 'https://via.placeholder.com/600x600/FF0000/FFFFFF?text=1' },
    { type: 'image', src: 'https://via.placeholder.com/600x600/00FF00/FFFFFF?text=2' },
    {
      type: 'video',
      src: 'https://www.w3schools.com/html/mov_bbb.mp4',
      thumb: 'https://via.placeholder.com/600x600/0000FF/FFFFFF?text=Video',
    },
    { type: 'image', src: 'https://via.placeholder.com/600x600/FFFF00/FFFFFF?text=4' },
  ];

  // Create context
  const context: GalleryContext = {
    sectionId,
    gallery: mockGallery,
    design: designSettings,
    productId,
  };

  // For now, return a simple liquid template
  // TODO: Properly render Astro component to HTML
  const liquidTemplate = generateSimpleLiquidTemplate(layout || 'masonry', context);

  // Add wrapper with liquid variables
  const settings = isDesktop ? designSettings.desktopSettings : designSettings.mobileSettings;
  const finalTemplate = `
{% comment %} Tolstoy Media Gallery - ${layout} {% endcomment %}
{% comment %} 
  This template expects the following liquid variables:
  - gallery_data: array of media items
  - product_id: product ID
  - section_id: unique section identifier
{% endcomment %}

{% assign object_fit = '${settings.objectFit || 'cover'}' %}
{% assign image_orientation = '${settings.imageOrientation || 'square'}' %}
{% assign video_settings = ${JSON.stringify(designSettings.video)} %}

${liquidTemplate}

{% comment %} Initialize gallery {% endcomment %}
<script>
  (function() {
    function initGallery() {
      if (typeof window.Splide === 'undefined') {
        setTimeout(initGallery, 100);
        return;
      }
      
      const splide = new Splide('#main-slider-${sectionId.replace(/[^a-zA-Z0-9]/g, '_')}', {
        type: 'slide',
        perPage: 1,
        perMove: 1,
        gap: '1rem',
        pagination: true,
        arrows: false,
        drag: true,
        keyboard: true
      });
      
      splide.mount();
    }
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initGallery);
    } else {
      initGallery();
    }
  })();
</script>

{% comment %} Load Splide if needed {% endcomment %}
{% unless tolstoy_splide_loaded %}
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/dist/css/splide.min.css">
  <script src="https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/dist/js/splide.min.js" defer></script>
  {% assign tolstoy_splide_loaded = true %}
{% endunless %}
`;

  return new Response(finalTemplate, {
    status: 200,
    headers: {
      'Content-Type': 'application/liquid',
      'Cache-Control': 'public, max-age=3600',
      'X-Shopify-Shop': shop || '',
    },
  });
};

function getDefaultDesignSettings(): DesignSettings {
  return {
    video: {
      autoPlay: false,
      muted: true,
      loop: true,
    },
    mobileSettings: {
      mobileLayoutType: 'slider-no-thumbnails',
      objectFit: 'cover',
      imageOrientation: 'square',
    },
    desktopSettings: {
      desktopLayoutType: 'masonry',
      objectFit: 'cover',
      imageOrientation: 'square',
    },
  } as DesignSettings;
}
