// Photos of finished work, shown on /projects.
// Work in progress belongs in the build stages in lib/builds.ts, and drawings on the product pages.
// Photos added in the admin portal are listed after these.
export type ProjectCategory = 'Cabins' | 'Containers' | 'Interiors' | 'Furniture' | 'Outdoor';

export type Project = {
  id: string;
  src: string;
  title: string;
  category: ProjectCategory;
  /** The product page that shows how this was built. */
  product?: string;
  /** Lines traced from the photo; only for photos uploaded in the admin portal. */
  trace?: { w: number; h: number; lines: number[][] } | null;
};

export const PROJECT_CATEGORIES: ProjectCategory[] = ['Cabins', 'Containers', 'Interiors', 'Furniture', 'Outdoor'];

export const PROJECTS: Project[] = [
  { id: 's-red-corner', src: '/images/studio-red-corner.webp', title: 'Studio cabin with covered deck', category: 'Cabins', product: 'studio-cabins' },
  { id: 's-cabin-front', src: '/images/cabin-front.webp', title: 'Glass-panel cabin', category: 'Cabins', product: 'glass-panel-cabins' },
  { id: 's-red-deck', src: '/images/studio-red-deck.webp', title: 'Studio cabin veranda', category: 'Cabins', product: 'studio-cabins' },
  { id: 's-container', src: '/images/container-mural.webp', title: 'Container conversion with mural', category: 'Containers', product: 'container-conversions' },
  { id: 's-glazed', src: '/images/glazed-front.webp', title: 'Glazed entrance and ramp', category: 'Cabins', product: 'studio-cabins' },
  { id: 's-cabin-side', src: '/images/cabin-side.webp', title: 'Glass-panel cabin, side', category: 'Cabins', product: 'glass-panel-cabins' },
  { id: 's-kitchenette', src: '/images/studio-kitchenette.webp', title: 'Kitchenette and shower room', category: 'Interiors', product: 'studio-cabins' },
  { id: 's-bedroom', src: '/images/studio-bedroom.webp', title: 'Studio bedroom', category: 'Interiors', product: 'studio-cabins' },
  { id: 's-sliding', src: '/images/studio-sliding-door.webp', title: 'Bedroom with sliding doors', category: 'Interiors', product: 'studio-cabins' },
  { id: 's-raised-deck', src: '/images/studio-raised-deck.webp', title: 'Raised deck on block plinth', category: 'Cabins', product: 'studio-cabins' },
  { id: 's-deck-garden', src: '/images/studio-deck-garden.webp', title: 'Deck seating', category: 'Outdoor', product: 'studio-cabins' },
  { id: 's-garden-lounge', src: '/images/garden-lounge.webp', title: 'Garden shade lounge', category: 'Outdoor', product: 'shade-lounges' },
  { id: 's-lounge-seating', src: '/images/lounge-seating.webp', title: 'Lounge seating', category: 'Outdoor', product: 'shade-lounges' },
  { id: 's-modular', src: '/images/modular-set.webp', title: 'Modular steel furniture set', category: 'Furniture', product: 'modular-steel-furniture' },
  { id: 's-frame-pair', src: '/images/steel-frame-pair.webp', title: 'Steel seating frames', category: 'Furniture', product: 'modular-steel-furniture' },
  { id: 's-frame-single', src: '/images/steel-frame-single.webp', title: 'Steel sofa frame', category: 'Furniture', product: 'modular-steel-furniture' },
  { id: 's-two-tone', src: '/images/studio-two-tone.webp', title: 'Zero-earth pre-made studio', category: 'Cabins', product: 'studio-cabins' },
  { id: 's-railings', src: '/images/studio-railings.webp', title: 'Balcony railings on a block plinth', category: 'Cabins', product: 'studio-cabins' },
  { id: 's-green-deck', src: '/images/green-cabin-deck.webp', title: 'Green-panel cabin and deck', category: 'Cabins', product: 'glass-panel-cabins' },
  { id: 's-mural-garden', src: '/images/mural-container-garden.webp', title: 'Mural container in the garden', category: 'Containers', product: 'container-conversions' },
  { id: 's-interior', src: '/images/finished-interior.webp', title: 'Finished interior', category: 'Interiors', product: 'studio-cabins' },
  { id: 's-glass-table', src: '/images/steel-glass-table.webp', title: 'Steel and glass table', category: 'Furniture', product: 'custom-steel-work' },
  { id: 's-pergola', src: '/images/pergola-benches.webp', title: 'Steel-framed benches under a pergola', category: 'Furniture', product: 'custom-steel-work' },
  { id: 's-ladder', src: '/images/steel-step-ladder.webp', title: 'Steel step ladder', category: 'Furniture', product: 'custom-steel-work' },
  { id: 's-courtyard', src: '/images/courtyard-seating.webp', title: 'Courtyard lounge', category: 'Outdoor', product: 'shade-lounges' },
];
