import crypto from 'crypto';

export interface ShopifyProxyParams {
  shop: string;
  timestamp: string;
  signature: string;
  path_prefix?: string;
  [key: string]: string | undefined;
}

export function verifyShopifyProxyRequest(queryParams: Record<string, string | undefined>, secret: string): boolean {
  const { signature, ...params } = queryParams;

  if (!signature) {
    return false;
  }

  const sortedParams = Object.keys(params)
    .filter((key) => params[key] !== undefined)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('');

  const calculatedSignature = crypto.createHmac('sha256', secret).update(sortedParams).digest('hex');

  return calculatedSignature === signature;
}

export function extractShopDomain(shop: string): string {
  if (shop.includes('.myshopify.com')) {
    return shop;
  }
  return `${shop}.myshopify.com`;
}
