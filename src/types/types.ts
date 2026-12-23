import type { DesignSettings, ProductMetafield, AnalyticsData } from '@tolstoy/media-gallery-service-api';

export interface GalleryContext {
  sectionId: string;
  gallery: ProductMetafield['gallery'];
  design: DesignSettings;
  analytics?: AnalyticsData;
  productId?: string;
  variantId?: string;
}

export interface MediaItem {
  src: string;
  type: 'image' | 'video';
  thumb?: string;
  id?: any;
}

export interface LayoutProps {
  context: GalleryContext;
  isPreview?: boolean;
}

export interface LiquidTemplateResponse {
  liquid: string;
  scripts?: string[];
  styles?: string[];
}
