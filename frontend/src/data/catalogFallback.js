export const FALLBACK_CATEGORIES = [
  {
    id: 1,
    name: 'Non-Veg Pickles',
    slug: 'non-veg-pickles',
    description:
      'Authentic homemade Andhra-style non-vegetarian pickles prepared in small batches with roasted spices and pure cold-pressed oils.',
    display_order: 1,
    is_active: 1,
  },
  {
    id: 2,
    name: 'Curries & Fry',
    slug: 'non-veg-curries',
    description:
      'Traditional Andhra non-vegetarian curries and crispy frys freshly prepared with stone-ground spices.',
    display_order: 2,
    is_active: 1,
  },
  {
    id: 3,
    name: 'Spices & Powders',
    slug: 'spices-and-powders',
    description:
      'Traditional stone-ground Andhra podis, spice blends, and sun-dried Guntur chilli powders crafted without artificial preservatives.',
    display_order: 3,
    is_active: 1,
  },
];

const DEFAULT_SPICE_OPTIONS = ['Mild', 'Medium', 'Spicy', 'Extra Spicy'];
const DEFAULT_SPICE_CHARGES = {
  Mild: 0,
  Medium: 0,
  Spicy: 0,
  'Extra Spicy': 0,
};

function makeWeightVariants(baseId, perKgPrice) {
  const p1000 = Number(perKgPrice);
  const p500 = Number((p1000 * 0.5).toFixed(0));
  const p250 = Number((p1000 * 0.25).toFixed(0));
  return [
    {
      id: baseId,
      label: '1 kilogram',
      weight_grams: 1000,
      price: p1000,
      stock_qty: 25,
      current_stock: 25,
      reserved_stock: 0,
      available_stock: 25,
      low_stock_threshold: 5,
      is_available: 1,
    },
    {
      id: baseId + 1,
      label: '500 grams',
      weight_grams: 500,
      price: p500,
      stock_qty: 35,
      current_stock: 35,
      reserved_stock: 0,
      available_stock: 35,
      low_stock_threshold: 5,
      is_available: 1,
    },
    {
      id: baseId + 2,
      label: '250 grams',
      weight_grams: 250,
      price: p250,
      stock_qty: 40,
      current_stock: 40,
      reserved_stock: 0,
      available_stock: 40,
      low_stock_threshold: 5,
      is_available: 1,
    },
  ];
}

function makeCurryVariants(baseId, halfPrice, fullPrice) {
  return [
    {
      id: baseId,
      label: 'Half Portion',
      weight_grams: null,
      price: halfPrice,
      stock_qty: 40,
      current_stock: 40,
      reserved_stock: 0,
      available_stock: 40,
      low_stock_threshold: 5,
      is_available: 1,
    },
    {
      id: baseId + 1,
      label: 'Full Portion',
      weight_grams: null,
      price: fullPrice,
      stock_qty: 35,
      current_stock: 35,
      reserved_stock: 0,
      available_stock: 35,
      low_stock_threshold: 5,
      is_available: 1,
    },
  ];
}

function makePickle(data) {
  return {
    category_id: 1,
    category_name: 'Non-Veg Pickles',
    category_slug: 'non-veg-pickles',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 0,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    ...data,
  };
}

function makePowder(data) {
  return {
    category_id: 3,
    category_name: 'Spices & Powders',
    category_slug: 'spices-and-powders',
    spice_level: 'Medium',
    spice_customization_enabled: 0,
    is_spice_mandatory: 0,
    spiceOptions: [data.spice_level || 'Medium'],
    spiceExtraCharges: {},
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 0,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    ...data,
  };
}

export const FALLBACK_PRODUCTS = [
  // CATEGORY 1: NON-VEG PICKLES (13 products)
  makePickle({
    id: 1,
    name: 'Chicken Pickle',
    slug: 'chicken-pickle',
    short_description:
      'Classic bone-in Andhra chicken pickle (చికెన్) slow-cooked with roasted spices and garlic.',
    description:
      'Authentic homemade Andhra Chicken Pickle (చికెన్ పచ్చడి) slow-cooked in small batches with tender bone-in chicken pieces, sun-dried Guntur chillies, roasted spices, and garlic.',
    ingredients:
      'Fresh Chicken, Groundnut Oil, Guntur Red Chilli Powder, Garlic, Ginger, Lemon Juice, Fenugreek, Mustard Seeds, Turmeric, Curry Leaves, Salt',
    promo_label: 'Best Seller',
    image_url: '/images/products/chicken-pickle.webp',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 42,
    variants: makeWeightVariants(1, 1000),
  }),
  makePickle({
    id: 16,
    name: 'Chicken Boneless Pickle',
    slug: 'chicken-boneless-pickle',
    short_description:
      'Juicy boneless chicken pickle (చికెన్ బోన్లెస్) packed with Guntur chilli, garlic, and oil.',
    description:
      'Succulent 100% boneless chicken cubes marinated and slow-fried golden, then coated in fiery Guntur red chilli masala, toasted fenugreek, whole garlic pods, and cold-pressed oil.',
    ingredients:
      'Boneless Chicken Cubes, Groundnut Oil, Guntur Red Chilli Powder, Garlic, Ginger, Lemon Juice, Fenugreek, Mustard Seeds, Turmeric, Curry Leaves, Salt',
    promo_label: 'Customer Favourite',
    image_url: '/images/products/boneless-chicken-pickle.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 38,
    variants: makeWeightVariants(35, 1200),
  }),
  makePickle({
    id: 17,
    name: 'Country Chicken Pickle',
    slug: 'country-chicken-pickle',
    short_description:
      'Authentic Natukodi country chicken pickle (నాటుకోడి) rich in village-style roasted spices.',
    description:
      'Free-range country chicken (Natukodi) slow-cooked on a low flame with stone-ground spices, crushed garlic, whole pepper, and sun-dried Guntur chillies for deep, rustic Andhra flavour.',
    ingredients:
      'Country Chicken (Natukodi), Groundnut Oil, Guntur Red Chilli, Garlic, Ginger, Black Pepper, Fenugreek, Mustard Seeds, Curry Leaves, Lemon Juice, Salt',
    spice_level: 'Extra Spicy',
    promo_label: 'Village Special',
    image_url: '/images/products/country-chicken-pickle.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 25,
    variants: makeWeightVariants(38, 1400),
  }),
  makePickle({
    id: 3,
    name: 'Prawns Small Pickle',
    slug: 'prawns-small-pickle',
    short_description:
      'Coastal small prawns pickle (రొయ్య చిన్నది) glazed with zesty lemon, garlic, and roasted spices.',
    description:
      'Plump coastal small prawns cooked slowly in spiced oil and blended with freshly crushed garlic, mustard temper, curry leaves, and tangy lemon.',
    ingredients:
      'Fresh Small Prawns, Groundnut Oil, Red Chilli Powder, Garlic, Ginger, Mustard Seeds, Fenugreek, Lemon Juice, Curry Leaves, Salt',
    promo_label: 'Coastal Special',
    image_url: '/images/products/prawn-pickle.webp',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 27,
    variants: makeWeightVariants(7, 1200),
  }),
  makePickle({
    id: 18,
    name: 'Prawns Large Pickle',
    slug: 'prawns-large-pickle',
    short_description:
      'Jumbo coastal prawns pickle (రొయ్య పెద్దది) slow-simmered in aromatic garlic chilli oil.',
    description:
      'Large meaty jumbo prawns cleaned, seared in spiced cold-pressed oil, and blended with tangy lemon juice, whole garlic cloves, mustard temper, and crispy curry leaves.',
    ingredients:
      'Large Jumbo Prawns, Groundnut Oil, Guntur Chilli Powder, Garlic, Ginger, Mustard Seeds, Fenugreek, Lemon Juice, Curry Leaves, Salt',
    promo_label: 'Jumbo Catch',
    image_url: '/images/products/prawns-pickle.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 23,
    variants: makeWeightVariants(41, 1400),
  }),
  makePickle({
    id: 2,
    name: 'Mutton Boneless Pickle',
    slug: 'mutton-boneless-pickle',
    short_description:
      'Tender boneless goat mutton pickle (మటన్ బోన్లెస్) slow-braised in aromatic Andhra spices.',
    description:
      'Slow-braised tender boneless goat mutton pieces infused with traditional Andhra spices, freshly pounded ginger-garlic, and pure cold-pressed oil.',
    ingredients:
      'Boneless Goat Mutton, Groundnut Oil, Red Chilli Powder, Cloves, Cinnamon, Cardamom, Ginger, Garlic, Lemon Juice, Turmeric, Salt',
    promo_label: 'Royal Favourite',
    image_url: '/images/products/mutton-pickle.webp',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 31,
    variants: makeWeightVariants(4, 1600),
  }),
  makePickle({
    id: 19,
    name: 'Mutton Keema Cashew Pickle',
    slug: 'mutton-keema-cashew-pickle',
    short_description:
      'Rich minced mutton keema pickle studded with golden roasted cashews and warm spices.',
    description:
      'Finely minced goat keema slow-braised in aromatic whole spices and folded with crunchy ghee-roasted cashews, crushed garlic, and fiery Andhra chilli oil.',
    ingredients:
      'Minced Goat Keema, Whole Cashews, Groundnut Oil, Guntur Red Chilli Powder, Garam Masala, Ginger-Garlic, Lemon Juice, Curry Leaves, Salt',
    promo_label: 'Royal Delicacy',
    image_url: '/images/products/mutton-pickle.jpg',
    is_best_seller: 1,
    rating: 5.0,
    review_count: 22,
    variants: makeWeightVariants(44, 1600),
  }),
  makePickle({
    id: 20,
    name: 'Mutton Keema Pickle',
    slug: 'mutton-keema-pickle',
    short_description:
      'Traditional Andhra minced mutton keema pickle (ఖీమా) bursting with roasted spice aroma.',
    description:
      'Fine-textured goat keema cooked slowly until deeply flavourful, steeped in stone-ground Andhra spices, crushed garlic, lemon, and pure groundnut oil.',
    ingredients:
      'Minced Goat Keema, Groundnut Oil, Guntur Red Chilli Powder, Cloves, Cinnamon, Ginger-Garlic, Fenugreek, Lemon Juice, Curry Leaves, Salt',
    promo_label: 'Chef Special',
    image_url: '/images/products/mutton-pickle.jpg',
    is_best_seller: 0,
    rating: 4.9,
    review_count: 18,
    variants: makeWeightVariants(47, 1600),
  }),
  makePickle({
    id: 4,
    name: 'Rohu Fish Pickle',
    slug: 'rohu-fish-pickle',
    short_description:
      'Homemade Rohu fish pickle (శీలావతి) tempered with mustard, fenugreek, and garlic.',
    description:
      'Firm boneless Rohu (Seelavathi) fish pieces lightly crisped and tossed with toasted fenugreek, mustard seeds, whole garlic, and rich Andhra chilli masala.',
    ingredients:
      'Fresh Rohu Fish, Groundnut Oil, Red Chilli Powder, Tamarind Extract, Garlic, Fenugreek, Mustard Seeds, Curry Leaves, Turmeric, Salt',
    spice_level: 'Medium',
    promo_label: 'Value Pick',
    image_url: '/images/products/fish-pickle.webp',
    is_best_seller: 0,
    rating: 4.8,
    review_count: 19,
    variants: makeWeightVariants(10, 800),
  }),
  makePickle({
    id: 21,
    name: 'Bass Fish Pickle',
    slug: 'bass-fish-pickle',
    short_description:
      'Boneless sea bass / Pandugappa fish pickle (పండుగప్ప) in zesty coastal spice oil.',
    description:
      'Firm, meaty Pandugappa (Bass) fish cubes lightly fried and marinated in aromatic Andhra red chilli, toasted fenugreek, tamarind-lemon tang, and garlic pods.',
    ingredients:
      'Fresh Bass Fish (Pandugappa), Groundnut Oil, Guntur Red Chilli Powder, Garlic, Fenugreek, Mustard Seeds, Lemon Juice, Turmeric, Curry Leaves, Salt',
    promo_label: 'Coastal Classic',
    image_url: '/images/products/bass-fish-pickle.jpg',
    is_best_seller: 0,
    rating: 4.8,
    review_count: 16,
    variants: makeWeightVariants(50, 1200),
  }),
  makePickle({
    id: 22,
    name: 'Koramenu Fish Pickle',
    slug: 'koramenu-fish-pickle',
    short_description:
      'Traditional Koramenu murrel fish pickle (కొరమేను) rich in garlic and roasted spices.',
    description:
      'Prized Koramenu (murrel) boneless fish chunks crisped in cold-pressed oil and steeped in authentic Andhra pickle masala with fenugreek, mustard, and garlic.',
    ingredients:
      'Fresh Koramenu Fish, Groundnut Oil, Guntur Red Chilli Powder, Garlic, Ginger, Fenugreek, Mustard Seeds, Lemon Juice, Curry Leaves, Salt',
    promo_label: 'Godavari Special',
    image_url: '/images/products/koramenu-fish-pickle.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 20,
    variants: makeWeightVariants(53, 1200),
  }),
  makePickle({
    id: 23,
    name: 'Anchovies Fish Pickle',
    slug: 'anchovies-fish-pickle',
    short_description:
      'Crispy Nethallu anchovies fish pickle (మెత్తల్లు) tossed in fiery Andhra garlic masala.',
    description:
      'Crunchy coastal anchovies (Nethallu) golden-fried and coated with pungent roasted garlic, sun-dried Guntur chillies, tamarind tang, and curry leaves.',
    ingredients:
      'Fresh Anchovies (Nethallu), Groundnut Oil, Guntur Chilli Powder, Garlic, Tamarind, Fenugreek, Mustard Seeds, Turmeric, Curry Leaves, Salt',
    promo_label: 'Crispy Coastal',
    image_url: '/images/products/fish-pickle.jpg',
    is_best_seller: 0,
    rating: 4.8,
    review_count: 15,
    variants: makeWeightVariants(56, 1000),
  }),
  makePickle({
    id: 24,
    name: 'Organic Crab Pickle',
    slug: 'organic-crab-pickle',
    short_description:
      'Rich coastal organic crab pickle (పీత) prepared with cracked pepper and Andhra masala.',
    description:
      'Fresh coastal crab meat gently cooked and steeped in a bold Andhra pickle masala of Guntur chillies, cracked black pepper, crushed garlic, and pure groundnut oil.',
    ingredients:
      'Fresh Coastal Crab Meat, Groundnut Oil, Guntur Chilli Powder, Black Pepper, Garlic, Ginger, Fenugreek, Mustard Seeds, Curry Leaves, Salt',
    promo_label: 'Coastal Delicacy',
    image_url: '/images/products/organic-crab-pickle.jpg',
    is_best_seller: 0,
    rating: 4.9,
    review_count: 17,
    variants: makeWeightVariants(59, 1400),
  }),

  // CATEGORY 2: CURRIES & FRY (11 products)
  {
    id: 5,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Chicken Spicy Curry',
    slug: 'chicken-spicy-curry',
    short_description:
      'Rich red spicy chicken gravy simmered with Guntur chillies and roasted spices.',
    description:
      'Bold, fiery red Andhra chicken gravy crafted with freshly ground Guntur chillies, caramelized onions, ginger-garlic paste, and curry leaves.',
    ingredients:
      'Chicken, Onions, Tomatoes, Guntur Red Chillies, Ginger-Garlic, Coriander, Garam Masala, Curry Leaves, Oil, Salt',
    spice_level: 'Extra Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Spice Lover Pick',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/chicken-spicy-curry.webp',
    is_best_seller: 1,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.9,
    review_count: 28,
    variants: makeCurryVariants(13, 199, 349),
  },
  {
    id: 6,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Andhra Chicken Curry',
    slug: 'andhra-chicken-curry',
    short_description:
      'Traditional homestyle Andhra chicken curry simmered in onion-tomato masala.',
    description:
      'Classic coastal Andhra kodi kura cooked fresh with tender chicken, caramelized onions, cashew-poppy spice paste, and fresh coriander.',
    ingredients:
      'Chicken, Onions, Tomatoes, Ginger-Garlic, Green Chillies, Cashew & Poppy Seed Paste, Red Chilli Powder, Garam Masala, Curry Leaves, Coriander',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Best Value',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/andhra-chicken-curry.webp',
    is_best_seller: 1,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.9,
    review_count: 34,
    variants: makeCurryVariants(15, 189, 329),
  },
  {
    id: 7,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Chicken Fry',
    slug: 'chicken-fry',
    short_description:
      'Spicy dry-roasted Andhra chicken fry tossed with roasted cashews and curry leaves.',
    description:
      'Dry-roasted chicken pieces slow-fried with caramelized onions, cracked black pepper, fennel, toasted cashews, and crispy curry leaves.',
    ingredients:
      'Chicken, Onions, Ginger-Garlic, Black Pepper, Fennel Seeds, Cashews, Green Chillies, Curry Leaves, Coriander Powder, Oil, Salt',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Best Seller',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/chicken-fry.webp',
    is_best_seller: 1,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.8,
    review_count: 29,
    variants: makeCurryVariants(17, 209, 369),
  },
  {
    id: 8,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Mutton Curry',
    slug: 'mutton-curry',
    short_description:
      'Traditional slow-simmered mutton gravy infused with aromatic whole spices.',
    description:
      'Succulent goat mutton slow-cooked with caramelized shallots, stone-ground ginger-garlic, and house-roasted whole spices.',
    ingredients:
      'Goat Mutton, Onions, Tomatoes, Ginger-Garlic, Cloves, Cinnamon, Cardamom, Red Chilli Powder, Coriander, Fresh Mint & Coriander Leaves',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Royal Classic',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/mutton-curry.webp',
    is_best_seller: 1,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.9,
    review_count: 26,
    variants: makeCurryVariants(19, 299, 549),
  },
  {
    id: 9,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Mutton Fry',
    slug: 'mutton-fry',
    short_description:
      'Andhra-style spicy mutton roast slow-fried with shallots and curry leaves.',
    description:
      'Braised tender mutton pan-roasted over low flame with sliced shallots, house spices, green chillies, and crisp curry leaves.',
    ingredients:
      'Goat Mutton, Shallots, Ginger-Garlic, Green Chillies, Red Chilli Powder, Garam Masala, Curry Leaves, Fennel, Ghee & Oil, Salt',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Chef Special',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/mutton-fry.webp',
    is_best_seller: 0,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.9,
    review_count: 18,
    variants: makeCurryVariants(21, 319, 589),
  },
  {
    id: 10,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Mutton Pepper',
    slug: 'mutton-pepper',
    short_description:
      'Black pepper mutton preparation crusted with freshly pounded peppercorns.',
    description:
      'Slow-braised goat meat tossed in freshly cracked black peppercorns, roasted cumin, shallots, and fragrant curry leaves.',
    ingredients:
      'Goat Mutton, Crushed Black Pepper, Shallots, Ginger-Garlic, Cumin, Fennel, Curry Leaves, Turmeric, Ghee & Oil, Salt',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Pepper Roast',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/mutton-pepper.webp',
    is_best_seller: 0,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.9,
    review_count: 21,
    variants: makeCurryVariants(23, 329, 599),
  },
  {
    id: 11,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Prawn Curry',
    slug: 'prawn-curry',
    short_description:
      'Spicy Andhra prawn curry simmered in rich onion-tomato coastal masala.',
    description:
      'Plump coastal prawns cooked gently in a spiced onion-tomato gravy finished with roasted cumin, green chillies, and fresh coriander.',
    ingredients:
      'Fresh Prawns, Onions, Tomatoes, Green Chillies, Ginger-Garlic, Cumin, Coriander Powder, Turmeric, Curry Leaves, Fresh Coriander',
    spice_level: 'Medium',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Coastal Delicacy',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/prawn-curry.webp',
    is_best_seller: 0,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.8,
    review_count: 21,
    variants: makeCurryVariants(25, 279, 519),
  },
  {
    id: 12,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Prawn Fry Spicy',
    slug: 'prawn-fry-spicy',
    short_description:
      'Crispy spicy prawn fry tossed in fiery red chilli, crushed garlic, and curry leaves.',
    description:
      'Juicy coastal prawns marinated in lemon and spices, seared crisp with crushed garlic pods, Guntur chilli, and crunchy curry leaves.',
    ingredients:
      'Fresh Prawns, Red Chilli Powder, Garlic, Ginger, Lemon Juice, Black Pepper, Turmeric, Curry Leaves, Oil, Salt',
    spice_level: 'Extra Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Crispy & Fiery',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/prawn-fry-spicy.webp',
    is_best_seller: 1,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.9,
    review_count: 24,
    variants: makeCurryVariants(27, 299, 549),
  },
  {
    id: 13,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Crab Fry',
    slug: 'crab-fry',
    short_description:
      'Traditional spicy Andhra crab fry coated in roasted pepper, garlic, and masala.',
    description:
      'Fresh coastal crabs simmered and pan-fried with caramelized onions, stone-ground ginger-garlic, roasted coriander, black pepper, and curry leaves.',
    ingredients:
      'Fresh Crabs, Onions, Ginger-Garlic, Crushed Black Pepper, Red Chilli Powder, Coriander, Fennel, Curry Leaves, Oil, Salt',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Weekend Special',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/crab-fry.webp',
    is_best_seller: 0,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.9,
    review_count: 17,
    variants: makeCurryVariants(29, 319, 589),
  },
  {
    id: 14,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Andhra Chepala Pulusu',
    slug: 'andhra-chepala-pulusu',
    short_description:
      'Authentic Andhra tangy tamarind fish curry simmered with fenugreek and curry leaves.',
    description:
      'Traditional Nellore & Godavari chepala pulusu slow-simmered in aged tamarind pulp, toasted fenugreek seeds, mustard, garlic, and aromatic red chillies.',
    ingredients:
      'Fish Steaks, Tamarind Pulp, Onions, Tomatoes, Garlic, Fenugreek Seeds, Mustard Seeds, Red Chilli Powder, Curry Leaves, Sesame Oil',
    spice_level: 'Spicy',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Signature Dish',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/andhra-chepala-pulusu.webp',
    is_best_seller: 1,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 5.0,
    review_count: 33,
    variants: makeCurryVariants(31, 229, 419),
  },
  {
    id: 15,
    category_id: 2,
    category_name: 'Curries & Fry',
    category_slug: 'non-veg-curries',
    name: 'Fish Fry',
    slug: 'fish-fry',
    short_description:
      'Crispy Andhra-style fish fry pan-seared golden with lemon and curry leaves.',
    description:
      'Fresh fish fillets marinated in homemade ginger-garlic, Guntur chilli, turmeric, and coriander spice crust, pan-seared crisp with fried curry leaves.',
    ingredients:
      'Fish Fillets, Ginger-Garlic, Red Chilli Powder, Turmeric, Coriander, Lemon Juice, Curry Leaves, Oil, Salt',
    spice_level: 'Medium',
    spice_customization_enabled: 1,
    is_spice_mandatory: 1,
    spiceOptions: DEFAULT_SPICE_OPTIONS,
    spiceExtraCharges: DEFAULT_SPICE_CHARGES,
    promo_label: 'Budget-Friendly',
    discount_percent: 0,
    is_combo: 0,
    is_sample_price: 1,
    image_url: '/images/products/fish-fry.webp',
    is_best_seller: 0,
    is_featured: 1,
    is_available: 1,
    hasStock: true,
    rating: 4.8,
    review_count: 22,
    variants: makeCurryVariants(33, 219, 399),
  },

  // CATEGORY 3: SPICES & POWDERS (14 products)
  makePowder({
    id: 25,
    name: 'Redgram Powder (Kandi Podi)',
    slug: 'redgram-powder',
    short_description:
      'Roasted toor dal lentil spice powder (కంది పొడి) crafted for hot rice and pure ghee.',
    description:
      'Traditional Andhra Kandi Podi prepared by slow-roasting toor dal (redgram), chana dal, cumin, and dried red chillies, then stone-grinding to a nutty, comforting powder.',
    ingredients:
      'Roasted Redgram (Toor Dal), Chana Dal, Dried Red Chillies, Cumin Seeds, Asafoetida, Curry Leaves, Salt',
    spice_level: 'Medium',
    promo_label: 'Classic Podi',
    image_url: '/images/products/redgram-powder.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 28,
    variants: makeWeightVariants(62, 600),
  }),
  makePowder({
    id: 26,
    name: 'Karappodi',
    slug: 'karappodi',
    short_description:
      'Authentic Andhra fiery chilli-lentil podi (కారప్పొడి) for idli, dosa, and steamed rice.',
    description:
      'Savory, spicy Andhra Karappodi made from dry-roasted lentils, sun-dried Guntur red chillies, garlic, cumin, and curry leaves ground into an everyday dining essential.',
    ingredients:
      'Guntur Red Chillies, Urad Dal, Chana Dal, Garlic, Cumin Seeds, Tamarind, Curry Leaves, Rock Salt',
    spice_level: 'Spicy',
    promo_label: 'Best Seller',
    image_url: '/images/products/karappodi.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 34,
    variants: makeWeightVariants(65, 600),
  }),
  makePowder({
    id: 27,
    name: 'Groundnut Powder',
    slug: 'groundnut-powder',
    short_description:
      'Nutty roasted peanut spice powder (వేరుశెనగ పొడి) with garlic, cumin, and red chillies.',
    description:
      'Coarsely ground roasted groundnuts (Verusenaga Podi) blended with toasted cumin, garlic pods, and Guntur red chillies — ideal with hot rice, rotis, and snacks.',
    ingredients:
      'Roasted Groundnuts (Peanuts), Guntur Red Chillies, Garlic, Cumin Seeds, Curry Leaves, Salt',
    spice_level: 'Medium',
    promo_label: 'Homestyle',
    image_url: '/images/products/groundnut-powder.jpg',
    is_best_seller: 0,
    rating: 4.8,
    review_count: 21,
    variants: makeWeightVariants(68, 600),
  }),
  makePowder({
    id: 28,
    name: 'Sesame Powder',
    slug: 'sesame-powder',
    short_description:
      'Aromatic roasted sesame spice powder (నువ్వుల పొడి) rich in calcium and nutty flavour.',
    description:
      'Traditional Nuvvula Podi crafted from dry-roasted white sesame seeds stone-ground with red chillies, cumin, and roasted lentils for a wholesome Andhra meal companion.',
    ingredients:
      'Roasted Sesame Seeds, Dried Red Chillies, Cumin Seeds, Urad Dal, Salt',
    spice_level: 'Medium',
    promo_label: 'Wholesome',
    image_url: '/images/products/sesame-powder.jpg',
    is_best_seller: 0,
    rating: 4.9,
    review_count: 19,
    variants: makeWeightVariants(71, 600),
  }),
  makePowder({
    id: 29,
    name: 'Curry Leaf Powder',
    slug: 'curry-leaf-powder',
    short_description:
      'Fragrant Karivepaku curry leaf powder (కరివేపాకు పొడి) roasted with dal and spices.',
    description:
      'Sun-dried fresh curry leaves slow-roasted with urad dal, chana dal, tamarind, garlic, and red chillies for a deeply aromatic, iron-rich Andhra Karivepaku Podi.',
    ingredients:
      'Fresh Curry Leaves, Urad Dal, Chana Dal, Dried Red Chillies, Tamarind, Garlic, Cumin, Coriander Seeds, Salt',
    spice_level: 'Medium',
    promo_label: 'Aromatic',
    image_url: '/images/products/drumstick-leaves-powder.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 24,
    variants: makeWeightVariants(74, 600),
  }),
  makePowder({
    id: 30,
    name: 'Black Spice Powder',
    slug: 'black-spice-powder',
    short_description:
      'Traditional Andhra Nalla Karam podi (నల్ల కారం) with roasted urad dal and tamarind.',
    description:
      'Rich dark Nalla Karam crafted by roasting urad dal, coriander seeds, cumin, tamarind, and sun-dried chillies to a deep roasted finish.',
    ingredients:
      'Urad Dal, Coriander Seeds, Cumin Seeds, Dried Red Chillies, Tamarind, Garlic, Curry Leaves, Salt',
    spice_level: 'Spicy',
    promo_label: 'Traditional',
    image_url: '/images/products/bitter-gourd-powder.jpg',
    is_best_seller: 0,
    rating: 4.8,
    review_count: 18,
    variants: makeWeightVariants(77, 600),
  }),
  makePowder({
    id: 31,
    name: 'Garlic Powder',
    slug: 'garlic-powder',
    short_description:
      'Bold spicy Vellulli garlic podi (వెల్లుల్లి పొడి) packed with roasted garlic and red chilli.',
    description:
      'Pungent, flavour-packed Andhra Vellulli Karam Podi made with freshly roasted garlic cloves, Guntur chillies, cumin, and aromatic curry leaves.',
    ingredients:
      'Fresh Garlic Cloves, Guntur Red Chillies, Cumin Seeds, Coriander Seeds, Curry Leaves, Salt',
    spice_level: 'Spicy',
    promo_label: 'Garlic Rich',
    image_url: '/images/products/garlic-powder.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 22,
    variants: makeWeightVariants(80, 800),
  }),
  makePowder({
    id: 32,
    name: 'Bitter Gourd Powder',
    slug: 'bitter-gourd-powder',
    short_description:
      'Crispy roasted bitter gourd podi (కాకరకాయ పొడి) balanced with tamarind and spices.',
    description:
      'Thinly sliced bitter gourd roasted crisp without bitterness, blended with roasted lentils, garlic, tamarind, and red chillies for a traditional healthy Andhra podi.',
    ingredients:
      'Bitter Gourd, Chana Dal, Urad Dal, Dried Red Chillies, Garlic, Tamarind, Cumin, Curry Leaves, Oil, Salt',
    spice_level: 'Medium',
    promo_label: 'Healthy Choice',
    image_url: '/images/products/bitter-gourd-powder.jpg',
    is_best_seller: 0,
    rating: 4.8,
    review_count: 14,
    variants: makeWeightVariants(83, 800),
  }),
  makePowder({
    id: 33,
    name: 'Drumstick Leaves Powder',
    slug: 'drumstick-leaves-powder',
    short_description:
      'Nutrient-rich Munagaku drumstick leaves podi (మునగాకు పొడి) roasted with lentils.',
    description:
      'Shade-dried moringa (drumstick) leaves gently roasted with urad dal, chana dal, sesame, garlic, and mild chillies for an everyday nutrition-packed rice podi.',
    ingredients:
      'Shade-Dried Drumstick (Moringa) Leaves, Urad Dal, Chana Dal, Red Chillies, Cumin, Garlic, Tamarind, Salt',
    spice_level: 'Mild',
    promo_label: 'Superfood Podi',
    image_url: '/images/products/drumstick-leaves-powder.jpg',
    is_best_seller: 0,
    rating: 4.9,
    review_count: 17,
    variants: makeWeightVariants(86, 800),
  }),
  makePowder({
    id: 34,
    name: 'Dry Ginger Powder',
    slug: 'dry-ginger-powder',
    short_description:
      'Pure sun-dried Sonti dry ginger powder (శొంఠి పొడి) warm, aromatic, and digestive.',
    description:
      'Traditional Andhra Sonti Podi crafted from pure sun-dried ginger roots finely ground to preserve natural warmth and digestion-supporting aroma.',
    ingredients: 'Pure Sun-Dried Ginger (Sonti), Rock Salt (optional traditional blend)',
    spice_level: 'Medium',
    promo_label: 'Digestive Classic',
    image_url: '/images/products/redgram-powder.jpg',
    is_best_seller: 0,
    rating: 4.9,
    review_count: 15,
    variants: makeWeightVariants(89, 1000),
  }),
  makePowder({
    id: 35,
    name: 'Shrimp Powder',
    slug: 'shrimp-powder',
    short_description:
      'Savory coastal Royyala shrimp powder (రొయ్యల పొడి) roasted with chillies and garlic.',
    description:
      'Authentic coastal Andhra Royyala Podi prepared from cleaned, sun-dried baby shrimp slow-roasted with Guntur chillies, garlic, and spices for steamed rice.',
    ingredients:
      'Sun-Dried Coastal Shrimp, Guntur Red Chillies, Garlic, Cumin, Coriander Seeds, Curry Leaves, Salt',
    spice_level: 'Spicy',
    promo_label: 'Coastal Special',
    image_url: '/images/products/karappodi.jpg',
    is_best_seller: 1,
    rating: 4.9,
    review_count: 26,
    variants: makeWeightVariants(92, 1000),
  }),
  makePowder({
    id: 36,
    name: 'Masala Chilli Powder',
    slug: 'masala-chilli-powder',
    short_description:
      'Aromatic Andhra Masala Karam (మసాలా కారం) blended with roasted whole spices.',
    description:
      'Traditional spiced red chilli powder milled with coriander, cumin, fenugreek, garlic, and warming spices — ready for curries, fries, and marinades.',
    ingredients:
      'Guntur Red Chillies, Coriander Seeds, Cumin, Fenugreek, Mustard, Garlic, Turmeric, Whole Spices',
    spice_level: 'Spicy',
    promo_label: 'Kitchen Essential',
    image_url: '/images/products/curry-chilli-powder.jpg',
    is_best_seller: 0,
    rating: 4.9,
    review_count: 20,
    variants: makeWeightVariants(95, 600),
  }),
  makePowder({
    id: 37,
    name: 'Curry Chilli Powder',
    slug: 'curry-chilli-powder',
    short_description:
      'Vibrant everyday Koora Karam curry chilli powder (కూర కారం) for homestyle gravies.',
    description:
      'Pure sun-dried Guntur chillies balanced with roasted coriander and cumin for rich colour, natural heat, and authentic Andhra curry flavour.',
    ingredients: 'Sun-Dried Guntur Red Chillies, Coriander Seeds, Cumin Seeds, Turmeric',
    spice_level: 'Spicy',
    promo_label: 'Daily Staple',
    image_url: '/images/products/curry-chilli-powder.jpg',
    is_best_seller: 0,
    rating: 4.8,
    review_count: 19,
    variants: makeWeightVariants(98, 600),
  }),
  makePowder({
    id: 38,
    name: 'Pickle Chilli Powder',
    slug: 'pickle-chilli-powder',
    short_description:
      'Fiery deep-red Pachadi Karam pickle chilli powder (పచ్చడి కారం) milled from select chillies.',
    description:
      'Specially selected, de-seeded and sun-dried Guntur chillies coarsely milled for traditional Andhra avakaya and non-veg pickles with bright red colour and long shelf life.',
    ingredients: '100% Select Sun-Dried Guntur Pickle Chillies',
    spice_level: 'Extra Spicy',
    promo_label: 'Avakaya Grade',
    image_url: '/images/products/pickle-chilli-powder.jpg',
    is_best_seller: 0,
    rating: 4.9,
    review_count: 21,
    variants: makeWeightVariants(101, 700),
  }),
];

export function filterFallbackProducts(params = {}) {
  let list = [...FALLBACK_PRODUCTS];
  const {
    category,
    search,
    bestSeller,
    featured,
    spiceLevel,
    availability,
    minPrice,
    maxPrice,
    sort,
  } = params;

  if (category) {
    list = list.filter((p) => p.category_slug === category);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.ingredients.toLowerCase().includes(q)
    );
  }
  if (bestSeller === 'true' || bestSeller === '1') {
    list = list.filter((p) => Boolean(p.is_best_seller));
  }
  if (featured === 'true' || featured === '1') {
    list = list.filter((p) => Boolean(p.is_featured));
  }
  if (spiceLevel) {
    list = list.filter((p) => p.spice_level === spiceLevel);
  }
  if (availability === 'out_of_stock') {
    list = list.filter((p) => !p.is_available || !p.hasStock);
  }
  if (minPrice !== undefined && minPrice !== '') {
    const minP = Number(minPrice);
    list = list.filter((p) => p.variants.some((v) => Number(v.price) >= minP));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    const maxP = Number(maxPrice);
    list = list.filter((p) => p.variants.some((v) => Number(v.price) <= maxP));
  }
  if (sort === 'price_asc') {
    list.sort((a, b) => (a.variants[0]?.price || 0) - (b.variants[0]?.price || 0));
  } else if (sort === 'price_desc') {
    list.sort((a, b) => (b.variants[0]?.price || 0) - (a.variants[0]?.price || 0));
  } else if (sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'name') {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }
  return list;
}
