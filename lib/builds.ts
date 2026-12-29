import { STEEL_METRES } from '@/lib/drawings';
import { OVERHEAD, RATES, STEEL_KG, STEEL_WASTE, type RateKey } from '@/lib/rates';

// The full breakdown of each product: reference size, structure, materials, work and stages.
// Steel lengths come from the drawings (lib/drawings.ts). Prices come from lib/rates.ts.

type Line = [rate: RateKey, qty: number, note?: string];
type Group = { title: string; lines: Line[] };
export type Stage = { title: string; days: string; text: string; check: string; photo?: { src: string; alt: string } };
export type Build = {
  /** What the drawings and costs are for. */
  reference: string;
  size: string;
  time: string;
  drawings: { src: string; title: string; note: string }[];
  structure: [part: string, need: string][];
  site: string[];
  groups: Group[];
  work: { skilled: number; helper: number; truck: number };
  excluded: string[];
  stages: Stage[];
};

const sheets = (slug: string, notes: Partial<Record<'plan' | 'elevation' | 'section' | 'frame', [string, string]>>) =>
  Object.entries(notes).map(([k, [title, note]]) => ({ src: `/images/drawings/${slug}-${k}.svg`, title, note }));

const NOT_IN_UNIT = ['VAT', 'Delivery beyond the Entebbe and Kampala area', 'Bringing water, power and sewer lines to the plot', 'Loose furniture and curtains', 'Permits and engineer’s fees'];
const NOT_IN_SMALL = ['VAT', 'Delivery beyond the Entebbe and Kampala area'];
const CUTTING = { src: '/images/workshop-cutting.webp', alt: 'Cutting timber beside red-primed steel frames' };
const PAINTING = { src: '/images/finishing-paint.webp', alt: 'Painter checking a finished wall inside a cabin' };

export const BUILDS: Record<string, Build> = {
  'studio-cabins': {
    reference: 'One-room studio with kitchenette, shower room and covered deck',
    size: '4.1 × 6.0 m room + 1.5 m deck',
    time: '6 to 8 weeks',
    drawings: sheets('studio-cabins', {
      plan: ['Floor plan', 'Bed, sofa, table, kitchenette, shower room and store, with sliding doors onto the deck.'],
      elevation: ['Front elevation', 'Sliding glass doors, louvres above, railing and steps.'],
      section: ['Section', 'Roof falls 700 mm from the deck to the back, over blocks that keep the floor off the ground.'],
      frame: ['Steel frame', 'Base, posts, roof beams and purlins, coloured by steel size.'],
    }),
    structure: [
      ['Ground', 'Firm, level ground. 18 block piers in three rows, two courses high, on compacted soil. No slab.'],
      ['Base frame', '100 × 50 × 3 mm edge beams and centre beam, with 50 × 50 × 3 mm joists every 600 mm.'],
      ['Walls', '50 × 50 × 3 mm posts at up to 1,370 mm, with two rows of 40 × 40 × 2 mm rails.'],
      ['Roof', 'Three 100 × 50 × 3 mm beams running front to back, purlins every 1,010 mm, box-profile sheets.'],
      ['Joints', 'Welded all round, ground smooth and primed. Cladding boards help stiffen the walls.'],
      ['Tie-down', 'Base strapped or bolted to the piers so wind cannot lift or shift the unit.'],
      ['Damp and rust', 'Red-oxide primer and two coats of enamel on all steel. Floor kept 600 mm above the ground.'],
      ['Railing', '1,100 mm high, with gaps under 100 mm.'],
    ],
    site: ['Truck access to within lifting distance', 'Plot of at least 6 × 10 m', 'Water, power and waste points near the back wall'],
    groups: [
      { title: 'Base', lines: [['block', 72, '18 piers of 4'], ['cement', 3], ['sandStone', 150]] },
      { title: 'Floor, walls and ceiling', lines: [['marine18', 12, 'Room and deck floor'], ['cementBoard', 19, 'Outside walls'], ['ply9', 25, 'Inside walls and shower-room partition'], ['ply6', 12, 'Ceiling, room and deck'], ['foam50', 73, 'Walls and roof'], ['timber', 20, 'Battens and trims'], ['vinyl', 25]] },
      { title: 'Roof', lines: [['roofSheet', 49.2, '6 runs of 8.2 m'], ['flashing', 350]] },
      { title: 'Doors and windows', lines: [['glazing', 7.7, 'Sliding doors, 2 windows, shower-room window'], ['innerDoor', 1]] },
      { title: 'Kitchenette and shower room', lines: [['cabinet', 1.7], ['sink', 1], ['toilet', 1], ['basin', 1], ['shower', 1], ['heater', 1], ['tiling', 16], ['pipework', 450]] },
      { title: 'Electrical', lines: [['electrics', 16, '8 lights, 7 sockets, breaker box']] },
      { title: 'Paint', lines: [['primer', 5], ['gloss', 6], ['wallPaint', 3]] },
      { title: 'Consumables', lines: [['welding', 450]] },
    ],
    work: { skilled: 65, helper: 50, truck: 1500 },
    excluded: NOT_IN_UNIT,
    stages: [
      { title: 'Brief and site visit', days: '1 day', text: 'We agree who will use the studio, your budget and the layout. On the plot we check levels, soil, truck access and where water, power and waste will connect.', check: 'Site is reachable and firm enough for piers.' },
      { title: 'Drawings and quote', days: '3 to 5 days', text: 'We draw the plan, elevations, section and steel frame to scale, then price the materials list line by line.', check: 'You approve the drawings and the price before any steel is cut.' },
      { title: 'Buy and cut materials', days: '3 to 4 days', text: 'Steel is bought in 6 m lengths, checked for thickness and straightness, then marked and cut from the cutting list. Boards, sheets and glazing are ordered.', check: 'Cut lengths match the drawing within 2 mm.', photo: CUTTING },
      { title: 'Weld the base frame', days: '3 days', text: 'Edge beams and the centre beam are clamped flat and square, tacked, then fully welded. Joists go in every 600 mm.', check: 'Both diagonals measure the same, so the base is square.', photo: { src: '/images/zero-earth-base-frame.webp', alt: 'Steel base frame set level on concrete blocks' } },
      { title: 'Raise walls and roof frame', days: '4 to 5 days', text: 'Posts, wall rails, roof beams and purlins are welded in place. Extra steel goes around the doors, windows and shower room.', check: 'Posts are plumb and every weld is inspected.' },
      { title: 'Grind, prime and paint the steel', days: '2 to 3 days', text: 'Welds are ground smooth, the steel is cleaned to bare metal, primed with red oxide and given its first enamel coat.', check: 'No bare steel, especially at joints and undersides.' },
      { title: 'Roof, walls and insulation', days: '5 to 6 days', text: 'Roofing sheets, flashings and gutter go on first so the rest is done in the dry. Then outside boards, insulation and window frames.', check: 'Water test on the roof and around every opening.' },
      { title: 'Pipes and wiring', days: '3 to 4 days', text: 'Water, waste and electrical lines are run inside the walls before they are closed.', check: 'Pipes hold pressure and circuits are tested before lining.' },
      { title: 'Lining, floor and fittings', days: '6 to 8 days', text: 'Inside boards, ceiling, floor covering, wet-area tiles, kitchenette, toilet, basin, shower, lights and sockets.', check: 'Doors slide freely, drains run clear, every light and socket works.' },
      { title: 'Final paint', days: '3 days', text: 'Inside and outside walls are filled, sanded and painted in your colours. The steel gets its last coat.', check: 'Finish checked in daylight, room by room.', photo: PAINTING },
      { title: 'Prepare piers and deliver', days: '1 to 2 days', text: 'Block piers are set out and levelled on your plot. The unit is trucked in, lifted onto the piers and tied down.', check: 'Floor is level in both directions and strapped to the piers.' },
      { title: 'Connect, finish and hand over', days: '2 to 3 days', text: 'Water, power and waste are connected. We fit the deck railing and steps, touch up paint and walk through everything with you.', check: 'You test it all, sign the snag list and get the keys and care notes.' },
    ],
  },

  'glass-panel-cabins': {
    reference: 'Site office with a full glazed front',
    size: '6.0 × 3.0 m',
    time: '4 to 5 weeks',
    drawings: sheets('glass-panel-cabins', {
      plan: ['Floor plan', 'Two desks, a meeting table and shelving, with a raised deck at the door.'],
      elevation: ['Front elevation', 'Four glazed bays, each with a top-hung window above.'],
      section: ['Section', 'Roof falls 500 mm to the back and overhangs the glazing by 600 mm for shade.'],
      frame: ['Steel frame', 'Base, posts, rafters and purlins, coloured by steel size.'],
    }),
    structure: [
      ['Ground', 'Firm, level ground. 10 block piers in two rows, two courses high. No slab.'],
      ['Base frame', '100 × 50 × 3 mm edge beams and one centre cross beam, with 50 × 50 × 3 mm joists every 600 mm.'],
      ['Walls', '50 × 50 × 3 mm posts every 1,200 mm, which also carry the glazing.'],
      ['Wall panels', '50 mm insulated panels, screwed to the posts and one 40 × 40 × 2 mm rail.'],
      ['Roof', 'Five 50 × 50 × 3 mm rafters every 1,500 mm, five 40 × 40 × 2 mm purlins, box-profile sheets.'],
      ['Joints', 'Welded all round, ground smooth and primed.'],
      ['Tie-down', 'Base strapped or bolted to the piers so wind cannot lift or shift the unit.'],
      ['Glass', 'Safety glass for panes that reach the floor.'],
    ],
    site: ['Truck access to within lifting distance', 'Plot of at least 8 × 5 m', 'Power point near the cabin'],
    groups: [
      { title: 'Base and deck', lines: [['block', 60, '10 piers of 4, deck edge'], ['cement', 5, 'Deck and piers'], ['sandStone', 220]] },
      { title: 'Floor, walls and ceiling', lines: [['marine18', 7, 'Floor'], ['panel50', 36, 'Walls'], ['ply6', 7, 'Ceiling'], ['foam50', 18, 'Roof'], ['timber', 8, 'Ceiling battens'], ['vinyl', 18]] },
      { title: 'Roof', lines: [['roofSheet', 32, '8 runs of 4 m'], ['flashing', 280]] },
      { title: 'Doors and windows', lines: [['glazing', 9.3, '4 bays with top-hung windows'], ['door', 1]] },
      { title: 'Electrical', lines: [['electrics', 11, '4 lights, 6 sockets, breaker box']] },
      { title: 'Paint', lines: [['primer', 3], ['gloss', 4]] },
      { title: 'Consumables', lines: [['welding', 300]] },
    ],
    work: { skilled: 36, helper: 28, truck: 1200 },
    excluded: NOT_IN_UNIT,
    stages: [
      { title: 'Brief and site visit', days: '1 day', text: 'We agree the number of desks, how much glass you want and which way it faces. On site we check levels, access and the power point.', check: 'Glazing faces away from the harshest sun where the plot allows.' },
      { title: 'Drawings and quote', days: '2 to 4 days', text: 'Plan, elevation, section and steel frame are drawn to scale, and the materials list is priced.', check: 'You approve the drawings and the price before any steel is cut.' },
      { title: 'Buy and cut materials', days: '2 to 3 days', text: 'Steel, insulated panels, roofing and glazing are ordered. Steel is marked and cut from the cutting list.', check: 'Cut lengths match the drawing within 2 mm.', photo: CUTTING },
      { title: 'Weld the base and frame', days: '4 to 5 days', text: 'The base is welded flat and square, then the posts, rafters and purlins go up.', check: 'Equal diagonals, plumb posts, every weld inspected.' },
      { title: 'Grind, prime and paint the steel', days: '2 days', text: 'Welds are ground smooth, then the frame is primed and painted.', check: 'No bare steel, especially at joints and undersides.' },
      { title: 'Roof and wall panels', days: '3 days', text: 'Roofing and flashings go on first, followed by the insulated panels and their sealant joints.', check: 'Water test on the roof and panel joints.' },
      { title: 'Glazing and door', days: '2 to 3 days', text: 'Frames and glass are fitted bay by bay, with the top-hung windows on stays.', check: 'Windows open, close and seal, and the door locks.' },
      { title: 'Wiring, floor and ceiling', days: '3 to 4 days', text: 'Cables are run, then the ceiling, floor board, floor covering, lights and sockets are fitted.', check: 'Every circuit tested.' },
      { title: 'Prepare piers and deliver', days: '1 to 2 days', text: 'Piers are levelled, and the unit is lifted into place and tied down.', check: 'Floor is level in both directions.', photo: { src: '/images/on-site-fitting.webp', alt: 'Measuring plywood beside a glass-panel cabin on site' } },
      { title: 'Deck, connection and handover', days: '2 days', text: 'The raised deck is built at the door, power is connected, and we walk through the cabin with you.', check: 'You test it all and sign the snag list.' },
    ],
  },

  'container-conversions': {
    reference: '20 ft container shop with serving hatch, glazed door and window',
    size: '6.06 × 2.44 × 2.59 m',
    time: '3 to 4 weeks',
    drawings: sheets('container-conversions', {
      plan: ['Floor plan', 'Serving counter, glazed door, back window and two runs of shelving.'],
      elevation: ['Front elevation', 'The cut-out panel becomes a lifting hatch that shades customers.'],
      section: ['Section', 'Awning and counter brackets, with insulated and lined walls.'],
      frame: ['Added steel', 'New steel in colour. The existing container is in grey.'],
    }),
    structure: [
      ['Container', 'Sound corner posts, rails and floor, with no holes or deep rust.'],
      ['Ground', 'Six block piers: one under each corner casting and two at mid-length.'],
      ['Openings', 'Corrugated walls carry load, so every opening is framed in 50 × 50 × 3 mm steel. Corner posts and top and bottom rails are never cut.'],
      ['Hatch', '40 × 40 × 2 mm frame on heavy hinges, with two locking props.'],
      ['Counter', '40 × 40 × 2 mm top rail on welded brackets.'],
      ['Inside', 'Timber battens, 50 mm insulation and 9 mm plywood lining to control heat and condensation.'],
      ['Weatherproofing', 'Continuous weld and sealant around each frame, with a drip strip above.'],
      ['Security', 'Steel bars across the hatch opening and a lockable door.'],
    ],
    site: ['Crane-truck access', 'Level ground of at least 8 × 5 m', 'Power point near the container'],
    groups: [
      { title: 'Container and base', lines: [['container', 1], ['block', 24, '6 piers of 4'], ['cement', 2], ['sandStone', 80]] },
      { title: 'Lining and floor', lines: [['timber', 14, 'Battens, ripped to 50 × 50 mm'], ['foam50', 50, 'Walls and ceiling'], ['ply9', 13, 'Walls'], ['ply6', 6, 'Ceiling'], ['marine18', 1, 'Counter top'], ['vinyl', 14]] },
      { title: 'Door, window and hatch', lines: [['glazing', 3.1, 'Glazed door and back window'], ['fittings', 220, 'Hatch hinges, props and locks'], ['flashing', 120, 'Drip strips and sealant']] },
      { title: 'Electrical', lines: [['electrics', 10, '3 lights, 2 outside lights, 4 sockets, breaker box']] },
      { title: 'Paint', lines: [['primer', 4], ['gloss', 7, 'Two coats outside'], ['wallPaint', 1, 'Inside']] },
      { title: 'Consumables', lines: [['welding', 220]] },
    ],
    work: { skilled: 26, helper: 20, truck: 1500 },
    excluded: [...NOT_IN_UNIT, 'Hand-painted mural, priced by the artwork'],
    stages: [
      { title: 'Brief and site visit', days: '1 day', text: 'We agree what you will sell or do inside, where customers will stand, and how a crane truck can reach the spot.', check: 'Access, overhead wires and ground checked for the lift.' },
      { title: 'Choose and inspect the container', days: '2 to 4 days', text: 'We check the floor, roof, doors, corner posts and rails before buying.', check: 'No structural rust, and no light showing through when the doors are shut.' },
      { title: 'Drawings and quote', days: '2 to 3 days', text: 'Openings, counter, layout and added steel are drawn to scale and priced.', check: 'You approve the drawings and price before anything is cut.' },
      { title: 'Mark and cut the openings', days: '1 to 2 days', text: 'Openings are marked from the drawing and cut with a grinder. The hatch panel is kept to reuse.', check: 'Corner posts and rails left untouched.' },
      { title: 'Frame the openings', days: '2 to 3 days', text: 'Steel frames are welded into each opening at once, so the wall keeps its strength. Hatch, props, counter brackets and bars follow.', check: 'Frames are square and the hatch lifts and locks.' },
      { title: 'Grind, prime and seal', days: '1 to 2 days', text: 'Welds are ground, rust is treated, and joints are sealed and primed.', check: 'Hose test around every opening.' },
      { title: 'Wiring, insulation and lining', days: '4 to 5 days', text: 'Battens and cables go in, then insulation, plywood walls and ceiling, and floor covering.', check: 'Circuits tested before the walls are closed.' },
      { title: 'Door, window and counter', days: '1 to 2 days', text: 'The glazed door, back window, counter top, lights and sockets are fitted.', check: 'Everything opens, locks and lights.' },
      { title: 'Paint and branding', days: '2 to 4 days', text: 'Two outside coats in your colours. A mural or logo is added if you ordered one.', check: 'Finish checked in daylight.' },
      { title: 'Deliver, connect and hand over', days: '1 day', text: 'Piers are set, the container is lifted on and levelled, and power is connected.', check: 'Doors swing freely, which shows the container is level. You sign the snag list.' },
    ],
  },

  'modular-steel-furniture': {
    reference: 'Two sofa-bed frames with cushions and one cube table',
    size: '2.0 × 1.0 m each, 0.6 m table',
    time: '1 to 2 weeks',
    drawings: sheets('modular-steel-furniture', {
      plan: ['Ways to arrange it', 'Push the frames together for a bed, or apart for two sofas.'],
      elevation: ['Front view', 'Seat, back and lower rail.'],
      section: ['Side view', 'Armrest, seat and cushion heights, with the cube table.'],
      frame: ['Steel frame', 'The full set, coloured by steel size.'],
    }),
    structure: [
      ['Main frame', '40 × 40 × 2 mm legs, seat rails, lower rails, arms and back rail.'],
      ['Slats', '25 × 25 × 1.5 mm bars about every 170 mm to carry the cushion.'],
      ['Back', 'Seven upright 25 × 25 × 1.5 mm bars.'],
      ['Table', '600 mm cube frame in 25 × 25 × 1.5 mm with an 18 mm board top.'],
      ['Stiffness', 'The lower rail stops the legs spreading. All joints fully welded.'],
      ['Feet', 'Rubber feet to protect floors and keep water out of the legs.'],
      ['Finish', 'Primer and two coats of enamel. Powder coating on request.'],
    ],
    site: ['Room size and door width, so the set fits through', 'Level floor'],
    groups: [
      { title: 'Cushions and top', lines: [['foamCushion', 2], ['marine18', 1, 'Table top']] },
      { title: 'Paint and fittings', lines: [['primer', 1], ['gloss', 1], ['fittings', 60, 'Rubber feet and joining bolts']] },
      { title: 'Consumables', lines: [['welding', 70]] },
    ],
    work: { skilled: 7, helper: 4, truck: 120 },
    excluded: NOT_IN_SMALL,
    stages: [
      { title: 'Measure the room', days: '1 day', text: 'We take the room size, door width and how you want to use the set: bed, sofa, bench or shelving.', check: 'The frames fit through the door.' },
      { title: 'Drawing and quote', days: '1 day', text: 'Sizes, arrangement and colour are drawn and priced.', check: 'You approve before we cut.' },
      { title: 'Cut the steel', days: '1 day', text: 'All legs, rails and slats are cut from the list in one run, so matching parts are identical.', check: 'Pairs are laid side by side and compared.', photo: CUTTING },
      { title: 'Weld the frames', days: '2 days', text: 'Seat and lower rails are welded flat first, then legs, arms, back and slats.', check: 'Frames stand flat without rocking, and the two match exactly.' },
      { title: 'Grind and paint', days: '2 days', text: 'Welds are ground smooth to the touch, then primed and painted.', check: 'No sharp edges anywhere a hand or fabric touches.' },
      { title: 'Cushions and table top', days: '1 to 2 days', text: 'Cushions are cut and covered. The table top is sealed and fixed.', check: 'Cushions sit inside the arms without gaps.' },
      { title: 'Deliver and set up', days: '1 day', text: 'We place the set, bolt the frames and show you each arrangement.', check: 'You try it as a bed and as a sofa.' },
    ],
  },

  'shade-lounges': {
    reference: 'Garden or café lounge with half its floor raised',
    size: '6.0 × 4.0 m',
    time: '2 to 3 weeks',
    drawings: sheets('shade-lounges', {
      plan: ['Floor plan', 'Seating for 16, half on a raised deck.'],
      elevation: ['Front elevation', 'Open front, with posts on concrete pads.'],
      section: ['Section', 'Roof falls 500 mm to the back, with shade net from deck level to 2.2 m.'],
      frame: ['Steel frame', 'Posts, beams, rafters, purlins and net rails, coloured by steel size.'],
    }),
    structure: [
      ['Footings', 'Six concrete pads, 400 × 400 × 500 mm deep, one under each post.'],
      ['Posts', '50 × 50 × 3 mm on 150 × 150 × 6 mm base plates, each with four anchor bolts.'],
      ['Beams', '100 × 50 × 3 mm front and back, spanning 3,000 mm between posts.'],
      ['Roof', '50 × 50 × 3 mm rafters every 1,500 mm, 40 × 40 × 2 mm purlins every 920 mm.'],
      ['Wind', 'An open roof can be lifted by wind, so pads, bolts and roofing screws matter as much as the steel.'],
      ['Net walls', 'Two rows of 40 × 40 × 2 mm rails on three sides, with the net tied every 200 mm.'],
      ['Deck', '18 mm marine board on 4 × 2 inch treated timber joists every 450 mm.'],
      ['Drainage', 'Roof water falls to the back, away from the seating.'],
    ],
    site: ['Clear area of at least 7 × 5 m', 'No pipes or cables where the pads go', 'Power point if you want lights'],
    groups: [
      { title: 'Footings', lines: [['basePlate', 6], ['cement', 4], ['sandStone', 120]] },
      { title: 'Roof', lines: [['roofSheet', 37.6, '8 runs of 4.7 m'], ['flashing', 250]] },
      { title: 'Deck and net', lines: [['marine18', 5, '12 m² of deck'], ['timber', 11, 'Joists and edge'], ['shadeNet', 31, 'Three sides']] },
      { title: 'Electrical', lines: [['electrics', 5, '4 lights and 1 socket']] },
      { title: 'Paint', lines: [['primer', 3], ['gloss', 4, 'Steel and deck']] },
      { title: 'Consumables', lines: [['welding', 200]] },
    ],
    work: { skilled: 18, helper: 16, truck: 400 },
    excluded: [...NOT_IN_SMALL, 'Tables, chairs and paving'],
    stages: [
      { title: 'Brief and site visit', days: '1 day', text: 'We agree the number of seats, sun direction and which sides need netting, then check for buried pipes and cables.', check: 'Pad positions are clear to dig.' },
      { title: 'Drawings and quote', days: '2 days', text: 'Layout, roof fall and steel frame are drawn to scale and priced.', check: 'You approve the drawings and price before we start.' },
      { title: 'Dig and cast the pads', days: '1 day + 3 days to cure', text: 'Six holes are dug, levelled with a line and filled with concrete.', check: 'Pads are level and the diagonals match.' },
      { title: 'Cut and weld in the workshop', days: '3 to 4 days', text: 'Posts with base plates, beams and rafters are made up in the yard while the concrete cures.', check: 'Parts are trial-fitted before leaving the yard.', photo: CUTTING },
      { title: 'Grind, prime and paint', days: '2 days', text: 'Welds are ground smooth, then steel is primed and painted.', check: 'Inside corners and base plates fully covered.' },
      { title: 'Raise the frame', days: '1 to 2 days', text: 'Posts are bolted down, then beams, rafters and purlins are fixed and welded.', check: 'Posts plumb, bolts tight.' },
      { title: 'Roof, net and lights', days: '2 days', text: 'Sheets are screwed down, the net is stretched and tied, and lights are fitted.', check: 'Net is tight and the roof drains to the back.' },
      { title: 'Deck', days: '1 to 2 days', text: 'Joists are levelled, then deck boards are screwed down and sealed.', check: 'No bounce and no raised screws.' },
      { title: 'Clean up and hand over', days: '1 day', text: 'Paint is touched up, the site is cleared, and we walk through it with you.', check: 'You sign the snag list.' },
    ],
  },

  'balcony-canopies': {
    reference: 'Canopy and matching railing for a balcony',
    size: '6.0 × 2.0 m, 3 bays',
    time: '2 to 3 weeks',
    drawings: sheets('balcony-canopies', {
      plan: ['Roof plan', 'Rafters and purlins, with sheets lifted off the left bay.'],
      elevation: ['Front elevation', 'Three equal bays with the railing welded between the posts.'],
      section: ['Section', 'Roof falls 400 mm away from the wall, with a 400 mm overhang.'],
      frame: ['Steel frame', 'Posts, beams, rafters, purlins and railing, coloured by steel size.'],
    }),
    structure: [
      ['Balcony slab', 'Must be sound concrete that can carry the posts. An engineer should check it first.'],
      ['Posts', 'Four 50 × 50 × 3 mm posts on 150 × 150 × 6 mm base plates with anchor bolts.'],
      ['Wall fixing', '50 × 50 × 3 mm wall beam held by M12 anchors every 500 mm.'],
      ['Roof', '50 × 50 × 3 mm rafters every 2,000 mm, 40 × 40 × 2 mm purlins every 800 mm.'],
      ['Sheets', 'Translucent sheets screwed through the ridges with rubber washers, sealed at the wall.'],
      ['Wind', 'Canopies on upper floors catch more wind. Base bolts, wall anchors and sheet screws all resist uplift.'],
      ['Railing', '1,100 mm high with gaps of 100 mm or less. 40 × 40 × 2 mm rails, 25 × 25 × 1.5 mm bars.'],
      ['Finish', 'All cuts and site welds are ground, primed and painted.'],
    ],
    site: ['Owner’s permission to drill the wall and slab', 'Safe access and a protected area below', 'Power for welding on site'],
    groups: [
      { title: 'Fixings', lines: [['basePlate', 4], ['wallAnchor', 13]] },
      { title: 'Roof', lines: [['clearSheet', 9, 'Cut to 2.5 m'], ['flashing', 180]] },
      { title: 'Paint', lines: [['primer', 2], ['gloss', 3]] },
      { title: 'Consumables', lines: [['welding', 180]] },
    ],
    work: { skilled: 16, helper: 12, truck: 250 },
    excluded: [...NOT_IN_SMALL, 'Repairs to the slab or wall', 'Scaffolding above the first floor', 'Engineer’s fees'],
    stages: [
      { title: 'Site visit and measuring', days: '1 day', text: 'We measure the balcony, check the slab and wall, and agree the sheet colour and railing pattern.', check: 'Slab and wall are sound enough to fix to.' },
      { title: 'Drawings and quote', days: '2 to 3 days', text: 'Roof plan, elevation, section and railing are drawn to your balcony and priced.', check: 'You approve the drawings and price before we cut.' },
      { title: 'Cut and weld in the workshop', days: '3 to 4 days', text: 'Posts, beams, rafters and railing panels are made up in sizes that can be carried up.', check: 'Each railing panel is measured against its bay.', photo: CUTTING },
      { title: 'Grind, prime and first coat', days: '2 days', text: 'Welds are ground smooth, then steel is primed and painted before it leaves the yard.', check: 'No sharp edges on the handrail.' },
      { title: 'Fix posts and wall beam', days: '1 to 2 days', text: 'The area below is closed off. Base plates are bolted to the slab and the wall beam is anchored.', check: 'Posts plumb, anchors tight.' },
      { title: 'Fit rafters and purlins', days: '1 day', text: 'Rafters are welded to the front and wall beams, with purlins across them.', check: 'Fall runs away from the wall.' },
      { title: 'Weld in the railing', days: '1 to 2 days', text: 'Railing panels are welded between the posts and the joints ground smooth.', check: 'Railing is firm when pushed, with no gap over 100 mm.', photo: { src: '/images/balcony-railing-welding.webp', alt: 'Working on the steel railing on site' } },
      { title: 'Fit the translucent sheets', days: '1 day', text: 'Sheets are cut, lapped and screwed down, then sealed against the wall.', check: 'Water test at the wall joint.', photo: { src: '/images/balcony-canopy-fitting.webp', alt: 'Working under the translucent canopy sheets' } },
      { title: 'Final coat and handover', days: '1 day', text: 'Site welds are primed and painted, the balcony is cleaned, and we walk through it with you.', check: 'You sign the snag list.', photo: { src: '/images/balcony-railing-detail.webp', alt: 'Close-up of the railing bars' } },
    ],
  },

  'custom-steel-work': {
    reference: 'Example: A-frame step ladder',
    size: '2.1 m high, 6 rungs',
    time: '3 to 5 days',
    drawings: sheets('custom-steel-work', {
      elevation: ['Front view', 'Six rungs, 300 mm apart, wider at the foot than the top.'],
      section: ['Side view', 'Open position, held by the safety chain.'],
      frame: ['Steel frame', 'Legs and rungs, coloured by steel size.'],
    }),
    structure: [
      ['Legs', 'Four 40 × 40 × 2 mm legs, 650 mm apart at the foot and 400 mm at the top.'],
      ['Rungs', '25 × 25 × 1.5 mm, 300 mm apart, welded on all sides.'],
      ['Back legs', 'Three cross bars to stop twisting.'],
      ['Hinge', 'Two heavy hinges at the top.'],
      ['Safety chain', 'Welded to both legs so the ladder cannot spread.'],
      ['Feet', 'Rubber feet on all four legs.'],
      ['Load test', 'Tested on the workshop floor before delivery.'],
    ],
    site: ['The height you need to reach', 'For railings and grilles: exact opening sizes'],
    groups: [
      { title: 'Paint and fittings', lines: [['primer', 0.5], ['gloss', 0.5], ['fittings', 45, 'Hinges, chain and rubber feet']] },
      { title: 'Consumables', lines: [['welding', 25]] },
    ],
    work: { skilled: 2, helper: 1, truck: 40 },
    excluded: NOT_IN_SMALL,
    stages: [
      { title: 'Brief and measurements', days: '1 day', text: 'Tell us what the piece must do and where it goes. We measure, or work from your sizes.', check: 'Sizes confirmed in writing.' },
      { title: 'Sketch and quote', days: 'Same day', text: 'We sketch the piece with sizes and price the steel and work.', check: 'You approve before we cut.' },
      { title: 'Cut the steel', days: 'Half a day', text: 'Legs, rungs and bars are marked and cut.', check: 'Matching parts are the same length.', photo: CUTTING },
      { title: 'Weld', days: 'Half a day', text: 'Parts are tacked, checked square, then fully welded. Hinges and chain are added.', check: 'Stands level, opens and closes freely.' },
      { title: 'Grind and paint', days: '1 day', text: 'Welds are ground smooth, then primed and painted.', check: 'No sharp edges.' },
      { title: 'Test and hand over', days: '1 day', text: 'The piece is load-tested, given rubber feet and delivered.', check: 'You try it before you accept it.' },
    ],
  },
};

export type CostLine = { name: string; note?: string; qty: string; unit: string; rate: number; total: number };
export type CostGroup = { title: string; lines: CostLine[]; total: number };

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 });
function price([key, qty, note]: Line): CostLine {
  const r = RATES[key];
  const total = Math.round(qty * r.ugx);
  // An allowance is a lump sum, held in thousands of shillings
  return r.unit === 'allowance'
    ? { name: r.name, note, qty: '1', unit: 'lump sum', rate: total, total }
    : { name: r.name, note, qty: fmt(qty), unit: r.unit, rate: r.ugx, total };
}

/** Materials, work and total for a product's reference design. */
export function costOf(slug: string) {
  const b = BUILDS[slug];
  const metres = Object.entries(STEEL_METRES[slug]) as [RateKey, number][];
  const order: RateKey[] = ['rhs100', 'shs50', 'shs40', 'shs25'];
  metres.sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0]));
  const steel: Line[] = metres.map(([k, m]) => [k, Math.ceil((m * (1 + STEEL_WASTE)) / 6), `${fmt(m)} m in the frame`]);
  const group = (title: string, lines: Line[]): CostGroup => {
    const priced = lines.map(price);
    return { title, lines: priced, total: priced.reduce((t, l) => t + l.total, 0) };
  };
  const groups = [group('Steel', steel), ...b.groups.map((g) => group(g.title, g.lines))];
  const labour = group('Labour', [['skilled', b.work.skilled], ['helper', b.work.helper]]);
  const delivery = group('Delivery', [['truck', b.work.truck]]);
  const materials = groups.reduce((t, g) => t + g.total, 0);
  const overhead = Math.round((materials + labour.total + delivery.total) * OVERHEAD);
  const total = materials + labour.total + delivery.total + overhead;
  const step = total > 5_000_000 ? 100_000 : 10_000;
  return {
    groups, labour, delivery, materials, overhead, total,
    /** Rounded for headlines. */
    guide: Math.round(total / step) * step,
    steelKg: Math.round(metres.reduce((t, [k, m]) => t + m * STEEL_KG[k as keyof typeof STEEL_KG], 0)),
  };
}

export const ugx = (n: number) => `UGX ${n.toLocaleString('en-US')}`;
