import type { GalleryContext } from '@/types';
import { liquidFor, liquidIf, liquidVariable, escapeForLiquid } from './liquid-helpers';

export interface LiquidGeneratorOptions {
  includeHydrationScript?: boolean;
  includeStyles?: boolean;
  wrapInCapture?: boolean;
}

export async function generateLiquidTemplate(
  componentHtml: string,
  context: GalleryContext,
  options: LiquidGeneratorOptions = {}
): Promise<string> {
  const { includeHydrationScript = true, includeStyles = true, wrapInCapture = false } = options;
  const { sectionId, gallery, design } = context;
  const sanitizedId = sectionId.replace(/[^a-zA-Z0-9]/g, '_');

  // Convert the HTML to liquid template
  let liquidTemplate = componentHtml;

  // Replace media iterations with liquid loops
  liquidTemplate = liquidTemplate.replace(
    /<li class="splide__slide">[\s\S]*?<\/li>/g,
    `{% for media_item in gallery_data %}
      <li class="splide__slide">
        <div class="tolstoy-media-container">
          {% if media_item.type == 'video' %}
            <video
              class="tolstoy-media splide__slide__media"
              data-index="{{ forloop.index0 }}"
              data-type="video"
              src="{{ media_item.src }}"
              {% if media_item.thumb %}poster="{{ media_item.thumb }}"{% endif %}
              {% if video_settings.muted %}muted{% endif %}
              {% if video_settings.loop %}loop{% endif %}
              playsinline
              {% if video_settings.autoPlay %}autoplay{% endif %}
              {% unless video_settings.autoPlay %}controls{% endunless %}
              style="object-fit: {{ object_fit }}; {{ orientation_style }}"
            ></video>
          {% else %}
            <img
              src="{{ media_item.src }}"
              alt="Product media {{ forloop.index }}"
              class="tolstoy-media splide__slide__media"
              data-index="{{ forloop.index0 }}"
              data-type="image"
              loading="{% if forloop.first %}eager{% else %}lazy{% endif %}"
              style="object-fit: {{ object_fit }}; {{ orientation_style }}"
            />
          {% endif %}
          {% if layout_has_zoom %}
            <button
              type="button"
              class="tolstoy-media-zoom-btn"
              data-media-index="{{ forloop.index0 }}"
              style="opacity: {% if forloop.first %}1{% else %}0{% endif %};"
              aria-label="Zoom {{ media_item.type }} {{ forloop.index }}"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" role="presentation">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
            </button>
          {% endif %}
        </div>
      </li>
    {% endfor %}`
  );

  // Add liquid variables at the top
  const liquidVariables = `
{% assign sanitized_id = section_id | replace: '-', '_' %}
{% assign object_fit = design_settings.objectFit | default: 'cover' %}
{% assign image_orientation = design_settings.imageOrientation | default: 'square' %}
{% assign video_settings = design_settings.video %}
{% assign layout_has_zoom = false %}
{% if layout_type == 'slider-no-thumbnails' or layout_type == 'slider-with-thumbnails' %}
  {% assign layout_has_zoom = true %}
{% endif %}

{% capture orientation_style %}
  {% case image_orientation %}
    {% when 'portrait' %}
      aspect-ratio: 3/4;
    {% when 'landscape' %}
      aspect-ratio: 4/3;
    {% when 'square' %}
      aspect-ratio: 1/1;
  {% endcase %}
{% endcapture %}
`;

  // Add hydration script if requested
  const hydrationScript = includeHydrationScript
    ? `
<script>
  (function() {
    window.__TOLSTOY_GALLERY_DATA__ = window.__TOLSTOY_GALLERY_DATA__ || {};
    window.__TOLSTOY_GALLERY_DATA__['{{ sanitized_id }}'] = {
      gallery: {{ gallery_data | json }},
      design: {{ design_settings | json }},
      layoutType: '{{ layout_type }}'
    };
    
    // Initialize when Splide is loaded
    function initGallery() {
      if (typeof window.Splide === 'undefined') {
        setTimeout(initGallery, 100);
        return;
      }
      
      // Layout-specific initialization
      window.TolstoyGallery.initLayout('{{ layout_type }}', '{{ sanitized_id }}');
    }
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initGallery);
    } else {
      initGallery();
    }
  })();
</script>
`
    : '';

  // Combine everything
  let finalTemplate = liquidVariables + '\n' + liquidTemplate;

  if (includeHydrationScript) {
    finalTemplate += '\n' + hydrationScript;
  }

  if (wrapInCapture) {
    finalTemplate = `{% capture gallery_output %}\n${finalTemplate}\n{% endcapture %}\n{{ gallery_output }}`;
  }

  return finalTemplate;
}
