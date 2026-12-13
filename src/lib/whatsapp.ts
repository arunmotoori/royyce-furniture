import { Product } from '../types/royyce';

export function buildGeneralWhatsAppUrl(whatsappNumber: string, customNote?: string): string {
  const digits = whatsappNumber.replace(/\D/g, '') || '919959933339';
  const text =
    customNote ||
    `Hello Royyce Furniture,\n\nI would like to enquire about your furniture collections and showroom availability.\n\nThank you.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildProductWhatsAppUrl(
  whatsappNumber: string,
  product: Pick<Product, 'productName' | 'productCode' | 'categoryName'>,
  selectedOption?: { colour?: string; variant?: string }
): string {
  const digits = whatsappNumber.replace(/\D/g, '') || '919959933339';

  const lines = [
    'Hello Royyce Furniture,',
    '',
    'I am interested in the following furniture product.',
    '',
    `Product Name: ${product.productName}`,
    `Product Code: ${product.productCode}`,
    `Category: ${product.categoryName}`,
  ];

  if (selectedOption?.colour) {
    lines.push(`Preferred Colour: ${selectedOption.colour}`);
  }
  if (selectedOption?.variant) {
    lines.push(`Preferred Variant: ${selectedOption.variant}`);
  }

  lines.push('', 'Please share more details and pricing information.', '', 'Thank you.');

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildDirectionsUrl(query: string, lat?: number, lng?: number, placeId?: string): string {
  const params = new URLSearchParams({ api: '1' });
  if (typeof lat === 'number' && typeof lng === 'number') {
    params.set('destination', `${lat},${lng}`);
  } else {
    params.set('destination', query);
  }
  if (placeId) {
    params.set('destination_place_id', placeId);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
