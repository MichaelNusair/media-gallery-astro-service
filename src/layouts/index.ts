import type { DesktopLayoutType, MobileLayoutType } from '@tolstoy/media-gallery-service-api';

// Desktop layouts
import Masonry from './desktop/Masonry.astro';
// import Thumbnails from './desktop/Thumbnails.astro';
// import Slider from './desktop/Slider.astro';
// import TwoColumns from './desktop/TwoColumns.astro';
// import Editorial from './desktop/Editorial.astro';
// import DesktopSliderWithThumbnails from './desktop/DesktopSliderWithThumbnails.astro';

// Mobile layouts
import SliderNoThumbnails from './mobile/SliderNoThumbnails.astro';
// import SliderWithThumbnails from './mobile/SliderWithThumbnails.astro';
// import SliderFullWidth from './mobile/SliderFullWidth.astro';
// import MobileTwoColumns from './mobile/MobileTwoColumns.astro';

export const desktopLayouts: Record<DesktopLayoutType, any> = {
  masonry: Masonry,
  thumbnails: Masonry, // Placeholder, replace with actual component
  slider: Masonry, // Placeholder
  'two-columns': Masonry, // Placeholder
  editorial: Masonry, // Placeholder
  'desktop-slider-with-thumbnails': Masonry, // Placeholder
};

export const mobileLayouts: Record<MobileLayoutType, any> = {
  'slider-no-thumbnails': SliderNoThumbnails,
  'slider-with-thumbnails': SliderNoThumbnails, // Placeholder
  'slider-full-width': SliderNoThumbnails, // Placeholder
  'mobile-two-columns': SliderNoThumbnails, // Placeholder
};

export function getLayoutComponent(layoutType: string, isDesktop: boolean) {
  if (isDesktop) {
    return desktopLayouts[layoutType as DesktopLayoutType];
  } else {
    return mobileLayouts[layoutType as MobileLayoutType];
  }
}
