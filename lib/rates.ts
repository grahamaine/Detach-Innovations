// Prices used for the guide costs on the product pages, in Uganda shillings.
// Change a number here and every cost on the site follows.
//
// The workshop buys from Doshi Hardware (U) and Roofings Uganda. Neither publishes a full price list,
// so replace these with their quotation when it comes.
//
// basis: 'doshi'    = Doshi's online price per kilo x the weight of the section (see DOSHI_PER_KG)
//        'roofings' = price a Kampala dealer advertises for the Roofings-made product, Dec 2026
//        'listed'   = taken from a price published by another Ugandan seller or price guide, Dec 2026
//        'estimate' = our estimate, to be replaced with the workshop's own buying price
export type Rate = { name: string; unit: string; ugx: number; basis: 'doshi' | 'roofings' | 'listed' | 'estimate' };
const listed = (name: string, unit: string, ugx: number): Rate => ({ name, unit, ugx, basis: 'listed' });
const estimate = (name: string, unit: string, ugx: number): Rate => ({ name, unit, ugx, basis: 'estimate' });

const doshi = (name: string, unit: string, ugx: number): Rate => ({ name, unit, ugx, basis: 'doshi' });
const roofings = (name: string, unit: string, ugx: number): Rate => ({ name, unit, ugx, basis: 'roofings' });

/** Steel weight in kg per metre. */
export const STEEL_KG = { rhs100: 6.71, shs50: 4.35, shs40: 2.31, shs25: 1.06 };
/**
 * Average of three undated prices on Doshi Hardware (U)'s SASBUZ shop pages, 6 m lengths:
 * 40x40x4 mm at 181,500 (26.3 kg), 100x100x6 at 669,000 (102 kg), 150x150x6 at 1,113,000 (158.4 kg).
 * Check: an undated Roofings quotation for mixed steel came to 2,026,300 with VAT for 495 kg, about 4,100 per kg,
 * so Roofings may be cheaper. It did not show which products, so it is not used here.
 */
const DOSHI_PER_KG = 6_830;
/** Price of a 6 m length at Doshi's rate, to the nearest 1,000. */
const length6m = (kgPerMetre: number) => Math.round((kgPerMetre * 6 * DOSHI_PER_KG) / 1000) * 1000;

export const RATES = {
  // Steel, 6 m lengths
  rhs100: doshi('Hollow section 100 × 50 × 3 mm', '6 m length', length6m(STEEL_KG.rhs100)),
  shs50: doshi('Hollow section 50 × 50 × 3 mm', '6 m length', length6m(STEEL_KG.shs50)),
  shs40: doshi('Hollow section 40 × 40 × 2 mm', '6 m length', length6m(STEEL_KG.shs40)),
  shs25: doshi('Hollow section 25 × 25 × 1.5 mm', '6 m length', length6m(STEEL_KG.shs25)),
  basePlate: estimate('Base plate 150 × 150 × 6 mm with 4 anchor bolts', 'set', 35_000),
  wallAnchor: estimate('M12 wall anchor', 'piece', 6_000),
  welding: estimate('Welding rods, cutting and grinding discs', 'allowance', 1_000),
  // Base
  block: listed('Hollow concrete block, 6 inch', 'piece', 2_000),
  cement: listed('Cement, 50 kg', 'bag', 36_000),
  sandStone: estimate('Sand and crushed stone', 'allowance', 1_000),
  // Boards, walls, roof
  marine18: listed('Marine board 18 mm, 8 × 4 ft', 'sheet', 70_000),
  ply9: estimate('Plywood 9 mm, 8 × 4 ft', 'sheet', 50_000),
  ply6: listed('Plywood 6 mm, 8 × 4 ft', 'sheet', 38_000),
  cementBoard: estimate('Fibre-cement board 9 mm, 8 × 4 ft', 'sheet', 75_000),
  foam50: estimate('Insulation board 50 mm', 'm²', 12_000),
  panel50: estimate('Insulated sandwich panel 50 mm', 'm²', 85_000),
  timber: listed('Timber 4 × 2 inch, 12 ft', 'piece', 12_000),
  vinyl: estimate('Vinyl floor covering', 'm²', 30_000),
  // Super Eco gauge 28: 65,000 for a 10 ft (3.05 m) sheet
  roofSheet: roofings('Pre-painted box-profile roofing sheet, gauge 28', 'metre', 21_300),
  clearSheet: listed('Translucent roofing sheet, 3 m', 'sheet', 45_000),
  flashing: estimate('Flashings, gutter, roofing screws and sealant', 'allowance', 1_000),
  shadeNet: estimate('Shade net with ties', 'm²', 6_000),
  // Openings
  glazing: listed('Aluminium windows and sliding doors, glazed', 'm²', 400_000),
  door: estimate('Steel door with lock, 900 × 2,100 mm', 'piece', 450_000),
  innerDoor: listed('Aluminium shower-room door', 'piece', 400_000),
  // Services
  electrics: estimate('Lights, sockets, cable and breaker box', 'point', 45_000),
  toilet: listed('Toilet suite', 'set', 380_000),
  basin: listed('Hand basin', 'set', 130_000),
  shower: listed('Shower mixer set', 'set', 190_000),
  heater: listed('Instant water heater', 'piece', 320_000),
  sink: listed('Kitchen sink with fittings', 'set', 195_000),
  pipework: estimate('Water and waste pipes, valves and traps', 'allowance', 1_000),
  cabinet: estimate('Kitchenette cabinet and worktop', 'metre', 350_000),
  tiling: estimate('Wet-area lining and tiles', 'm²', 55_000),
  // Finishes
  primer: estimate('Red-oxide primer, 4 litres', 'tin', 45_000),
  gloss: estimate('Gloss enamel, 4 litres', 'tin', 60_000),
  wallPaint: listed('Wall paint, 20 litres', 'tin', 120_000),
  foamCushion: estimate('Cushion 2,000 × 1,000 × 100 mm with cover', 'piece', 180_000),
  fittings: estimate('Hinges, bolts, chain and rubber feet', 'allowance', 1_000),
  container: listed('Used 20 ft shipping container', 'piece', 8_500_000),
  // Work
  skilled: listed('Welder, carpenter, electrician or plumber', 'day', 55_000),
  helper: listed('Helper', 'day', 25_000),
  truck: estimate('Truck and lifting, Entebbe to Kampala area', 'allowance', 1_000),
} as const satisfies Record<string, Rate>;

export type RateKey = keyof typeof RATES;

/** Extra steel bought to cover cutting waste. */
export const STEEL_WASTE = 0.07;
/** Workshop running costs, tools, supervision and margin, added to materials, labour and delivery. */
export const OVERHEAD = 0.15;
export const PRICED_ON = 'December 2026';
