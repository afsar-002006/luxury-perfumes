const files = import.meta.glob('./assets/*.webp', { eager: true, import: 'default' })
export const img = (name) => files[`./assets/${name}.webp`]

export const STAGES = [
  ['raw', 'Raw Ingredients', 'Gathered at their peak', 'Rose, citrus peel, woods, spice and resin. Each lot is smelled and examined before it is allowed into the house.'],
  ['prep', 'Ingredient Preparation', 'Opening the material', 'Petals are sorted by hand, woods chipped and spices cracked, then introduced into glass so their character can be released.'],
  ['blend', 'Fragrance Formulation', 'The composition', 'Top, heart and base notes meet drop by drop. The perfumer weighs, smells, rests and adjusts until the accord holds.'],
  ['distil', 'Extraction & Distillation', 'Copper and steam', 'Steam carries the volatile oils out of the botanicals. In the cooling coil the vapour returns to liquid, rich with scent.'],
  ['mature', 'Filtration & Maturation', 'Time does the rest', 'The blend rests in the dark while its notes settle into one another, then is chilled and filtered to a clear amber.'],
  ['fill', 'Bottle Filling', 'Measured to the line', 'Empty flacons travel to the filling heads and receive the same precise measure of perfume.'],
  ['cap', 'Capping & Labelling', 'The signature', 'The faceted cap is seated on its knurled gold collar, and the label is set square to the shoulders.'],
  ['qc', 'Quality Control', 'Nothing unexamined', 'Clarity, colour, fill level and seal are checked, and every bottle is tied to its batch record.'],
  ['pack', 'Packaging', 'Black and gold', 'Each flacon is cradled in a matte black case edged with fine gold lines.'],
  ['final', 'The Final Object', 'Between light and shadow', 'What began as a petal leaves the house as a presence you wear.'],
].map(([id, name, kicker, text]) => ({ id, name, kicker, text }))

export const PRODUCTS = [
  { id: 'noir', name: 'Eclipse Noir', price: 240, desc: 'The house signature: smoked woods and dark vanilla lit by a flash of bergamot.', top: 'Bergamot, black pepper', heart: 'Iris, incense', base: 'Vanilla, vetiver' },
  { id: 'aura', name: 'Golden Aura', price: 210, desc: 'A radiant floral that wears like late sunlight on warm skin.', top: 'Mandarin, neroli', heart: 'Jasmine, orange blossom', base: 'Amber, white musk' },
  { id: 'rose', name: 'Midnight Rose', price: 225, desc: 'A deep rose in bloom after dark, velvet and faintly spiced.', top: 'Pink pepper, plum', heart: 'Damask rose, violet', base: 'Patchouli, musk' },
  { id: 'oud', name: 'Velvet Oud', price: 290, desc: 'Resinous oud softened with saffron and a long suede finish.', top: 'Saffron, cardamom', heart: 'Oud, leather', base: 'Sandalwood, benzoin' },
  { id: 'amber', name: 'Amber Soul', price: 195, desc: 'Honeyed resin and spice, close and comforting.', top: 'Orange peel, cinnamon', heart: 'Labdanum, lavender', base: 'Amber, tonka' },
]
export const money = (n) => `US$ ${n}`

export const INGREDIENTS = [
  { name: 'Rose', art: 'c_rose', family: 'Floral heart', text: 'Honeyed and green at dawn, deeper and jammy as it dries.' },
  { name: 'Jasmine', family: 'Floral heart', text: 'Luminous and narcotic; a few drops give a blend its glow.' },
  { name: 'Lavender', family: 'Aromatic', text: 'Cool, herbal and clean, a bridge between citrus and woods.' },
  { name: 'Bergamot', family: 'Citrus top', text: 'Bright and slightly bitter; the first light of a composition.' },
  { name: 'Citrus peel', art: 'c_orange', family: 'Citrus top', text: 'Sparkling oils pressed or distilled from the rind.' },
  { name: 'Vanilla', art: 'vanilla', family: 'Gourmand base', text: 'Cured pods bring warmth, depth and a long soft trail.' },
  { name: 'Sandalwood', art: 'c_sandal', family: 'Woody base', text: 'Creamy and quiet, it holds lighter notes to the skin.' },
  { name: 'Amber resin', art: 'c_resin', family: 'Resinous base', text: 'Glowing, balsamic warmth that lingers for hours.' },
  { name: 'Cardamom', art: 'c_cardamom', family: 'Spice', text: 'A cool spark of spice over darker materials.' },
]
