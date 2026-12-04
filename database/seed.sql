-- ROYAL RUCHULU - Complete Catalog Seed Data (Idempotent)
-- Note: Admin users are NOT seeded here for security. Create your admin user using:
--   cd backend && npm run create-admin

USE royal_ruchulu;

-- 1. Three Main Categories
INSERT INTO categories (id, name, slug, description, display_order, is_active) VALUES
  (1, 'Non-Veg Pickles', 'non-veg-pickles', 'Authentic homemade Andhra-style non-vegetarian pickles slow-cooked in pure cold-pressed oils with sun-dried Guntur spices.', 1, 1),
  (2, 'Non-Veg Curries & Fry', 'non-veg-curries', 'Traditional Andhra non-vegetarian curries and crispy frys freshly prepared with stone-ground spices.', 2, 1),
  (3, 'Spices & Powders', 'spices-and-powders', 'Traditional stone-ground Andhra podis, spice blends, and pure Guntur chilli powders crafted in small batches.', 3, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  slug = VALUES(slug),
  description = VALUES(description),
  display_order = VALUES(display_order),
  is_active = VALUES(is_active);

-- 2. Complete 38-Product Catalog (13 Non-Veg Pickles + 11 Curries & Fry + 14 Spices & Powders)
INSERT INTO products (
  id, category_id, name, slug, short_description, description, ingredients,
  spice_level, spice_customization_enabled, is_spice_mandatory,
  spice_options_json, spice_extra_charges_json,
  promo_label, discount_percent, is_combo, is_sample_price,
  image_url, is_best_seller, is_featured, is_available, is_archived, rating, review_count
) VALUES
  -- CATEGORY 1: NON-VEG PICKLES (13 products)
  (1, 1, 'Chicken Pickle', 'chicken-pickle',
   'Classic bone-in Andhra chicken pickle (చికెన్) slow-cooked with roasted spices and garlic.',
   'Authentic homemade Andhra Chicken Pickle (చికెన్ పచ్చడి) prepared in small batches using tender bone-in chicken pieces slow-cooked with sun-dried Guntur red chillies, toasted fenugreek, mustard, garlic cloves, and pure cold-pressed groundnut oil.',
   'Fresh Chicken, Cold-Pressed Groundnut Oil, Guntur Red Chilli Powder, Garlic, Ginger, Lemon Juice, Fenugreek, Mustard Seeds, Turmeric, Curry Leaves, Rock Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Best Seller', 0.00, 0, 0,
   '/images/products/chicken-pickle.webp', 1, 1, 1, 0, 4.9, 42),

  (2, 1, 'Mutton Boneless Pickle', 'mutton-boneless-pickle',
   'Tender boneless goat mutton pickle (మటన్ బోన్లెస్) slow-braised in aromatic Andhra spices.',
   'Prepared with tender boneless goat meat slow-cooked until rich and aromatic, then steeped in a deeply spiced Andhra masala of roasted cloves, cinnamon, ginger-garlic paste, and pure cold-pressed oil.',
   'Boneless Goat Mutton, Cold-Pressed Groundnut Oil, Guntur Red Chilli Powder, Cloves, Cinnamon, Cardamom, Ginger, Garlic, Lemon Juice, Turmeric, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Royal Favourite', 0.00, 0, 0,
   '/images/products/mutton-pickle.webp', 1, 1, 1, 0, 4.9, 31),

  (3, 1, 'Prawns Small Pickle', 'prawns-small-pickle',
   'Coastal small prawns pickle (రొయ్య చిన్నది) glazed with zesty lemon, garlic, and roasted spices.',
   'Plump coastal small prawns gently crisped in pure spiced oil and folded with freshly crushed garlic, mustard temper, curry leaves, and tangy citrus for a vibrant seafood pickle.',
   'Fresh Small Coastal Prawns, Cold-Pressed Groundnut Oil, Guntur Chilli Powder, Garlic, Ginger, Mustard Seeds, Fenugreek, Lemon Juice, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Coastal Special', 0.00, 0, 0,
   '/images/products/prawn-pickle.webp', 1, 1, 1, 0, 4.9, 27),

  (4, 1, 'Rohu Fish Pickle', 'rohu-fish-pickle',
   'Homemade Rohu fish pickle (శీలావతి) tempered with mustard, fenugreek, and garlic.',
   'Firm boneless Rohu (Seelavathi) fish pieces lightly crisped in pure oil and tossed with tangy tamarind, toasted fenugreek, whole garlic pods, and traditional Andhra red chilli spice paste.',
   'Fresh Rohu Fish, Groundnut Oil, Red Chilli Powder, Tamarind Extract, Garlic, Fenugreek, Mustard Seeds, Curry Leaves, Turmeric, Salt',
   'Medium', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Value Pick', 0.00, 0, 0,
   '/images/products/fish-pickle.webp', 0, 1, 1, 0, 4.8, 19),

  (16, 1, 'Chicken Boneless Pickle', 'chicken-boneless-pickle',
   'Juicy boneless chicken pickle (చికెన్ బోన్లెస్) packed with Guntur chilli, garlic, and oil.',
   'Succulent 100% boneless chicken cubes marinated and slow-fried golden, then coated in fiery Guntur red chilli masala, toasted fenugreek, whole garlic pods, and cold-pressed oil.',
   'Boneless Chicken Cubes, Cold-Pressed Groundnut Oil, Guntur Red Chilli Powder, Garlic, Ginger, Lemon Juice, Fenugreek, Mustard Seeds, Turmeric, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Customer Favourite', 0.00, 0, 0,
   '/images/products/boneless-chicken-pickle.jpg', 1, 1, 1, 0, 4.9, 38),

  (17, 1, 'Country Chicken Pickle', 'country-chicken-pickle',
   'Authentic Natukodi country chicken pickle (నాటుకోడి) rich in village-style roasted spices.',
   'Free-range country chicken (Natukodi) slow-cooked on a low flame with stone-ground spices, crushed garlic, whole pepper, and sun-dried Guntur chillies for deep, rustic Andhra flavour.',
   'Country Chicken (Natukodi), Cold-Pressed Groundnut Oil, Guntur Red Chilli, Garlic, Ginger, Black Pepper, Fenugreek, Mustard Seeds, Curry Leaves, Lemon Juice, Salt',
   'Extra Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Village Special', 0.00, 0, 0,
   '/images/products/country-chicken-pickle.jpg', 1, 1, 1, 0, 4.9, 25),

  (18, 1, 'Prawns Large Pickle', 'prawns-large-pickle',
   'Jumbo coastal prawns pickle (రొయ్య పెద్దది) slow-simmered in aromatic garlic chilli oil.',
   'Large meaty jumbo prawns cleaned, seared in spiced cold-pressed oil, and blended with tangy lemon juice, whole garlic cloves, mustard temper, and crispy curry leaves.',
   'Large Jumbo Prawns, Cold-Pressed Groundnut Oil, Guntur Chilli Powder, Garlic, Ginger, Mustard Seeds, Fenugreek, Lemon Juice, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Jumbo Catch', 0.00, 0, 0,
   '/images/products/prawns-pickle.jpg', 1, 1, 1, 0, 4.9, 23),

  (19, 1, 'Mutton Keema Cashew Pickle', 'mutton-keema-cashew-pickle',
   'Rich minced mutton keema pickle studded with golden roasted cashews and warm spices.',
   'Finely minced goat keema slow-braised in aromatic whole spices and folded with crunchy ghee-roasted cashews, crushed garlic, and fiery Andhra chilli oil.',
   'Minced Goat Keema, Whole Cashews, Cold-Pressed Groundnut Oil, Guntur Red Chilli Powder, Garam Masala, Ginger-Garlic, Lemon Juice, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Royal Delicacy', 0.00, 0, 0,
   '/images/products/mutton-pickle.jpg', 1, 1, 1, 0, 5.0, 22),

  (20, 1, 'Mutton Keema Pickle', 'mutton-keema-pickle',
   'Traditional Andhra minced mutton keema pickle (ఖీమా) bursting with roasted spice aroma.',
   'Fine-textured goat keema cooked slowly until deeply flavourful, steeped in stone-ground Andhra spices, crushed garlic, lemon, and pure groundnut oil.',
   'Minced Goat Keema, Cold-Pressed Groundnut Oil, Guntur Red Chilli Powder, Cloves, Cinnamon, Ginger-Garlic, Fenugreek, Lemon Juice, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Chef Special', 0.00, 0, 0,
   '/images/products/mutton-pickle.jpg', 0, 1, 1, 0, 4.9, 18),

  (21, 1, 'Bass Fish Pickle', 'bass-fish-pickle',
   'Boneless sea bass / Pandugappa fish pickle (పండుగప్ప) in zesty coastal spice oil.',
   'Firm, meaty Pandugappa (Bass) fish cubes lightly fried and marinated in aromatic Andhra red chilli, toasted fenugreek, tamarind-lemon tang, and garlic pods.',
   'Fresh Bass Fish (Pandugappa), Groundnut Oil, Guntur Red Chilli Powder, Garlic, Fenugreek, Mustard Seeds, Lemon Juice, Turmeric, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Coastal Classic', 0.00, 0, 0,
   '/images/products/bass-fish-pickle.jpg', 0, 1, 1, 0, 4.8, 16),

  (22, 1, 'Koramenu Fish Pickle', 'koramenu-fish-pickle',
   'Traditional Koramenu murrel fish pickle (కొరమేను) rich in garlic and roasted spices.',
   'Prized Koramenu (murrel) boneless fish chunks crisped in cold-pressed oil and steeped in authentic Andhra pickle masala with fenugreek, mustard, and garlic.',
   'Fresh Koramenu Fish, Groundnut Oil, Guntur Red Chilli Powder, Garlic, Ginger, Fenugreek, Mustard Seeds, Lemon Juice, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Godavari Special', 0.00, 0, 0,
   '/images/products/koramenu-fish-pickle.jpg', 1, 1, 1, 0, 4.9, 20),

  (23, 1, 'Anchovies Fish Pickle', 'anchovies-fish-pickle',
   'Crispy Nethallu anchovies fish pickle (మెత్తల్లు) tossed in fiery Andhra garlic masala.',
   'Crunchy coastal anchovies (Nethallu) golden-fried and coated with pungent roasted garlic, sun-dried Guntur chillies, tamarind tang, and curry leaves.',
   'Fresh Anchovies (Nethallu), Groundnut Oil, Guntur Chilli Powder, Garlic, Tamarind, Fenugreek, Mustard Seeds, Turmeric, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Crispy Coastal', 0.00, 0, 0,
   '/images/products/fish-pickle.jpg', 0, 1, 1, 0, 4.8, 15),

  (24, 1, 'Organic Crab Pickle', 'organic-crab-pickle',
   'Rich coastal organic crab pickle (పీత) prepared with cracked pepper and Andhra masala.',
   'Fresh coastal crab meat gently cooked and steeped in a bold Andhra pickle masala of Guntur chillies, cracked black pepper, crushed garlic, and pure groundnut oil.',
   'Fresh Coastal Crab Meat, Groundnut Oil, Guntur Chilli Powder, Black Pepper, Garlic, Ginger, Fenugreek, Mustard Seeds, Curry Leaves, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Coastal Delicacy', 0.00, 0, 0,
   '/images/products/organic-crab-pickle.jpg', 0, 1, 1, 0, 4.9, 17),

  -- CATEGORY 2: NON-VEG CURRIES & FRY (5 - 15)
  (5, 2, 'Chicken Spicy Curry', 'chicken-spicy-curry',
   'Rich red spicy chicken gravy slow-simmered with Guntur chillies and aromatic whole masalas.',
   'A bold, fiery red Andhra chicken gravy crafted with freshly ground Guntur chillies, caramelized onions, ginger-garlic paste, and fragrant curry leaves.',
   'Fresh Chicken, Onions, Tomatoes, Guntur Red Chillies, Ginger-Garlic Paste, Coriander, Garam Masala, Curry Leaves, Cold-Pressed Oil, Salt',
   'Extra Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Spice Lover Pick', 0.00, 0, 1,
   '/images/products/chicken-spicy-curry.webp', 1, 1, 1, 0, 4.9, 28),

  (6, 2, 'Andhra Chicken Curry', 'andhra-chicken-curry',
   'Traditional homestyle Andhra chicken curry simmered in onion-tomato masala and coriander.',
   'Classic coastal Andhra kodi kura cooked fresh to order — tender chicken simmered in rich onion-tomato gravy with roasted poppy seeds, cashew paste, and fresh coriander.',
   'Fresh Chicken, Onions, Tomatoes, Ginger-Garlic, Green Chillies, Cashew & Poppy Seed Paste, Red Chilli Powder, Garam Masala, Curry Leaves, Fresh Coriander',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Best Value', 0.00, 0, 1,
   '/images/products/andhra-chicken-curry.webp', 1, 1, 1, 0, 4.9, 34),

  (7, 2, 'Chicken Fry', 'chicken-fry',
   'Spicy dry-roasted Andhra chicken fry tossed with crispy curry leaves and roasted cashews.',
   'Tender chicken pieces slow-roasted dry in an iron pan with caramelized onions, cracked black pepper, fennel, toasted cashews, and fragrant curry leaves.',
   'Fresh Chicken, Onions, Ginger-Garlic, Black Pepper, Fennel Seeds, Cashews, Green Chillies, Curry Leaves, Coriander Powder, Oil, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Best Seller', 0.00, 0, 1,
   '/images/products/chicken-fry.webp', 1, 1, 1, 0, 4.8, 29),

  (8, 2, 'Mutton Curry', 'mutton-curry',
   'Traditional slow-simmered Andhra mutton gravy infused with aromatic whole spices.',
   'Succulent goat mutton cuts slow-cooked with caramelized shallots, stone-ground ginger-garlic, and house-roasted whole spices for a rich Sunday-feast curry.',
   'Fresh Goat Mutton, Onions, Tomatoes, Ginger-Garlic, Cloves, Cinnamon, Cardamom, Red Chilli Powder, Coriander, Fresh Mint & Coriander Leaves',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Royal Classic', 0.00, 0, 1,
   '/images/products/mutton-curry.webp', 1, 1, 1, 0, 4.9, 26),

  (9, 2, 'Mutton Fry', 'mutton-fry',
   'Andhra-style spicy dry mutton roast cooked slowly with shallots and curry leaves.',
   'Braised tender mutton pan-roasted over low flame with sliced shallots, crushed spices, green chillies, and crisp curry leaves until deeply caramelized.',
   'Tender Goat Mutton, Shallots, Ginger-Garlic, Green Chillies, Red Chilli Powder, Garam Masala, Curry Leaves, Fennel, Ghee & Oil, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Chef Special', 0.00, 0, 1,
   '/images/products/mutton-fry.webp', 0, 1, 1, 0, 4.9, 18),

  (10, 2, 'Mutton Pepper', 'mutton-pepper',
   'Aromatic black pepper mutton preparation crusted with freshly pounded Tellicherry peppercorns.',
   'Slow-braised goat meat tossed in freshly cracked black peppercorns, roasted cumin, shallots, and curry leaves for a warming, pepper-forward delicacy.',
   'Fresh Goat Mutton, Freshly Cracked Black Pepper, Shallots, Ginger-Garlic, Cumin, Fennel, Curry Leaves, Turmeric, Pure Ghee & Oil, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Pepper Roast', 0.00, 0, 1,
   '/images/products/mutton-pepper.webp', 0, 1, 1, 0, 4.9, 21),

  (11, 2, 'Prawn Curry', 'prawn-curry',
   'Spicy Andhra coastal prawn curry simmered in thick onion-tomato masala.',
   'Plump coastal prawns cooked gently in a richly spiced onion-tomato gravy finished with roasted cumin, green chillies, and fresh coriander.',
   'Fresh Prawns, Onions, Tomatoes, Green Chillies, Ginger-Garlic, Cumin, Coriander Powder, Turmeric, Curry Leaves, Fresh Coriander',
   'Medium', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Coastal Delicacy', 0.00, 0, 1,
   '/images/products/prawn-curry.webp', 0, 1, 1, 0, 4.8, 21),

  (12, 2, 'Prawn Fry Spicy', 'prawn-fry-spicy',
   'Crispy spicy Andhra prawn fry tossed in fiery red chilli, garlic, and curry leaves.',
   'Juicy coastal prawns marinated in tangy lemon and spices, seared crisp with crushed garlic pods, Guntur chilli, and crunchy curry leaves.',
   'Fresh Prawns, Guntur Red Chilli Powder, Garlic, Ginger, Lemon Juice, Black Pepper, Turmeric, Curry Leaves, Cold-Pressed Oil, Salt',
   'Extra Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Crispy & Fiery', 0.00, 0, 1,
   '/images/products/prawn-fry-spicy.webp', 1, 1, 1, 0, 4.9, 24),

  (13, 2, 'Crab Fry', 'crab-fry',
   'Traditional spicy Andhra crab fry coated in freshly ground pepper, garlic, and masala.',
   'Fresh coastal crabs simmered and pan-fried with caramelized onions, stone-ground ginger-garlic, roasted coriander, black pepper, and curry leaves.',
   'Fresh Coastal Crabs, Onions, Ginger-Garlic, Crushed Black Pepper, Red Chilli Powder, Coriander, Fennel, Curry Leaves, Oil, Salt',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Weekend Special', 0.00, 0, 1,
   '/images/products/crab-fry.webp', 0, 1, 1, 0, 4.9, 17),

  (14, 2, 'Andhra Chepala Pulusu', 'andhra-chepala-pulusu',
   'Authentic Nellore & Godavari tangy tamarind fish curry with fenugreek and curry leaves.',
   'Traditional Andhra chepala pulusu slow-simmered in aged tamarind pulp, toasted fenugreek seeds, mustard, garlic, and aromatic red chilli spices.',
   'Fresh Fish Steaks, Aged Tamarind Pulp, Onions, Tomatoes, Garlic, Fenugreek Seeds, Mustard Seeds, Red Chilli Powder, Curry Leaves, Sesame Oil',
   'Spicy', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Signature Dish', 0.00, 0, 1,
   '/images/products/andhra-chepala-pulusu.webp', 1, 1, 1, 0, 5.0, 33),

  (15, 2, 'Fish Fry', 'fish-fry',
   'Crispy Andhra-style spiced fish fry pan-seared golden with lemon and curry leaves.',
   'Fresh fish fillets marinated in homemade ginger-garlic, Guntur chilli, turmeric, and rice-flour spice crust, pan-seared crisp with fried curry leaves.',
   'Fresh Fish Fillets, Ginger-Garlic Paste, Guntur Red Chilli, Turmeric, Coriander, Lemon Juice, Curry Leaves, Cold-Pressed Oil, Salt',
   'Medium', 1, 1,
   '["Mild","Medium","Spicy","Extra Spicy"]', '{"Mild":0,"Medium":0,"Spicy":0,"Extra Spicy":0}',
   'Budget-Friendly', 0.00, 0, 1,
   '/images/products/fish-fry.webp', 0, 1, 1, 0, 4.8, 22),

  -- CATEGORY 3: SPICES AND POWDERS (14 products)
  (25, 3, 'Redgram Powder (Kandi Podi)', 'redgram-powder',
   'Roasted toor dal lentil spice powder (కంది పొడి) crafted for hot rice and pure ghee.',
   'Traditional Andhra Kandi Podi prepared by slow-roasting toor dal (redgram), chana dal, cumin, and dried red chillies, then stone-grinding to a nutty, comforting powder.',
   'Roasted Redgram (Toor Dal), Chana Dal, Dried Red Chillies, Cumin Seeds, Asafoetida, Curry Leaves, Salt',
   'Medium', 0, 0,
   '["Medium"]', '{}',
   'Classic Podi', 0.00, 0, 0,
   '/images/products/redgram-powder.jpg', 1, 1, 1, 0, 4.9, 28),

  (26, 3, 'Karappodi', 'karappodi',
   'Authentic Andhra fiery chilli-lentil podi (కారప్పొడి) for idli, dosa, and steamed rice.',
   'Savory, spicy Andhra Karappodi made from dry-roasted lentils, sun-dried Guntur red chillies, garlic, cumin, and curry leaves ground into an everyday dining essential.',
   'Guntur Red Chillies, Urad Dal, Chana Dal, Garlic, Cumin Seeds, Tamarind, Curry Leaves, Rock Salt',
   'Spicy', 0, 0,
   '["Spicy"]', '{}',
   'Best Seller', 0.00, 0, 0,
   '/images/products/karappodi.jpg', 1, 1, 1, 0, 4.9, 34),

  (27, 3, 'Groundnut Powder', 'groundnut-powder',
   'Nutty roasted peanut spice powder (వేరుశెనగ పొడి) with garlic, cumin, and red chillies.',
   'Coarsely ground roasted groundnuts (Verusenaga Podi) blended with toasted cumin, garlic pods, and Guntur red chillies — ideal with hot rice, rotis, and snacks.',
   'Roasted Groundnuts (Peanuts), Guntur Red Chillies, Garlic, Cumin Seeds, Curry Leaves, Salt',
   'Medium', 0, 0,
   '["Medium"]', '{}',
   'Homestyle', 0.00, 0, 0,
   '/images/products/groundnut-powder.jpg', 0, 1, 1, 0, 4.8, 21),

  (28, 3, 'Sesame Powder', 'sesame-powder',
   'Aromatic roasted sesame spice powder (నువ్వుల పొడి) rich in calcium and nutty flavour.',
   'Traditional Nuvvula Podi crafted from dry-roasted white sesame seeds stone-ground with red chillies, cumin, and roasted lentils for a wholesome Andhra meal companion.',
   'Roasted Sesame Seeds, Dried Red Chillies, Cumin Seeds, Urad Dal, Salt',
   'Medium', 0, 0,
   '["Medium"]', '{}',
   'Wholesome', 0.00, 0, 0,
   '/images/products/sesame-powder.jpg', 0, 1, 1, 0, 4.9, 19),

  (29, 3, 'Curry Leaf Powder', 'curry-leaf-powder',
   'Fragrant Karivepaku curry leaf powder (కరివేపాకు పొడి) roasted with dal and spices.',
   'Sun-dried fresh curry leaves slow-roasted with urad dal, chana dal, tamarind, garlic, and red chillies for a deeply aromatic, iron-rich Andhra Karivepaku Podi.',
   'Fresh Curry Leaves, Urad Dal, Chana Dal, Dried Red Chillies, Tamarind, Garlic, Cumin, Coriander Seeds, Salt',
   'Medium', 0, 0,
   '["Medium"]', '{}',
   'Aromatic', 0.00, 0, 0,
   '/images/products/drumstick-leaves-powder.jpg', 1, 1, 1, 0, 4.9, 24),

  (30, 3, 'Black Spice Powder', 'black-spice-powder',
   'Traditional Andhra Nalla Karam podi (నల్ల కారం) with roasted urad dal and tamarind.',
   'Rich dark Nalla Karam crafted by roasting urad dal, coriander seeds, cumin, tamarind, and sun-dried chillies to a deep roasted finish.',
   'Urad Dal, Coriander Seeds, Cumin Seeds, Dried Red Chillies, Tamarind, Garlic, Curry Leaves, Salt',
   'Spicy', 0, 0,
   '["Spicy"]', '{}',
   'Traditional', 0.00, 0, 0,
   '/images/products/bitter-gourd-powder.jpg', 0, 1, 1, 0, 4.8, 18),

  (31, 3, 'Garlic Powder', 'garlic-powder',
   'Bold spicy Vellulli garlic podi (వెల్లుల్లి పొడి) packed with roasted garlic and red chilli.',
   'Pungent, flavour-packed Andhra Vellulli Karam Podi made with freshly roasted garlic cloves, Guntur chillies, cumin, and aromatic curry leaves.',
   'Fresh Garlic Cloves, Guntur Red Chillies, Cumin Seeds, Coriander Seeds, Curry Leaves, Salt',
   'Spicy', 0, 0,
   '["Spicy"]', '{}',
   'Garlic Rich', 0.00, 0, 0,
   '/images/products/garlic-powder.jpg', 1, 1, 1, 0, 4.9, 22),

  (32, 3, 'Bitter Gourd Powder', 'bitter-gourd-powder',
   'Crispy roasted bitter gourd podi (కాకరకాయ పొడి) balanced with tamarind and spices.',
   'Thinly sliced bitter gourd roasted crisp without bitterness, blended with roasted lentils, garlic, tamarind, and red chillies for a traditional healthy Andhra podi.',
   'Bitter Gourd, Chana Dal, Urad Dal, Dried Red Chillies, Garlic, Tamarind, Cumin, Curry Leaves, Oil, Salt',
   'Medium', 0, 0,
   '["Medium"]', '{}',
   'Healthy Choice', 0.00, 0, 0,
   '/images/products/bitter-gourd-powder.jpg', 0, 1, 1, 0, 4.8, 14),

  (33, 3, 'Drumstick Leaves Powder', 'drumstick-leaves-powder',
   'Nutrient-rich Munagaku drumstick leaves podi (మునగాకు పొడి) roasted with lentils.',
   'Shade-dried moringa (drumstick) leaves gently roasted with urad dal, chana dal, sesame, garlic, and mild chillies for an everyday nutrition-packed rice podi.',
   'Shade-Dried Drumstick (Moringa) Leaves, Urad Dal, Chana Dal, Red Chillies, Cumin, Garlic, Tamarind, Salt',
   'Mild', 0, 0,
   '["Mild"]', '{}',
   'Superfood Podi', 0.00, 0, 0,
   '/images/products/drumstick-leaves-powder.jpg', 0, 1, 1, 0, 4.9, 17),

  (34, 3, 'Dry Ginger Powder', 'dry-ginger-powder',
   'Pure sun-dried Sonti dry ginger powder (శొంఠి పొడి) warm, aromatic, and digestive.',
   'Traditional Andhra Sonti Podi crafted from pure sun-dried ginger roots finely ground to preserve natural warmth and digestion-supporting aroma.',
   'Pure Sun-Dried Ginger (Sonti), Rock Salt (optional traditional blend)',
   'Medium', 0, 0,
   '["Medium"]', '{}',
   'Digestive Classic', 0.00, 0, 0,
   '/images/products/redgram-powder.jpg', 0, 1, 1, 0, 4.9, 15),

  (35, 3, 'Shrimp Powder', 'shrimp-powder',
   'Savory coastal Royyala shrimp powder (రొయ్యల పొడి) roasted with chillies and garlic.',
   'Authentic coastal Andhra Royyala Podi prepared from cleaned, sun-dried baby shrimp slow-roasted with Guntur chillies, garlic, and spices for steamed rice.',
   'Sun-Dried Coastal Shrimp, Guntur Red Chillies, Garlic, Cumin, Coriander Seeds, Curry Leaves, Salt',
   'Spicy', 0, 0,
   '["Spicy"]', '{}',
   'Coastal Special', 0.00, 0, 0,
   '/images/products/karappodi.jpg', 1, 1, 1, 0, 4.9, 26),

  (36, 3, 'Masala Chilli Powder', 'masala-chilli-powder',
   'Aromatic Andhra Masala Karam (మసాలా కారం) blended with roasted whole spices.',
   'Traditional spiced red chilli powder milled with coriander, cumin, fenugreek, garlic, and warming spices — ready for curries, fries, and marinades.',
   'Guntur Red Chillies, Coriander Seeds, Cumin, Fenugreek, Mustard, Garlic, Turmeric, Whole Spices',
   'Spicy', 0, 0,
   '["Spicy"]', '{}',
   'Kitchen Essential', 0.00, 0, 0,
   '/images/products/curry-chilli-powder.jpg', 0, 1, 1, 0, 4.9, 20),

  (37, 3, 'Curry Chilli Powder', 'curry-chilli-powder',
   'Vibrant everyday Koora Karam curry chilli powder (కూర కారం) for homestyle gravies.',
   'Pure sun-dried Guntur chillies balanced with roasted coriander and cumin for rich colour, natural heat, and authentic Andhra curry flavour.',
   'Sun-Dried Guntur Red Chillies, Coriander Seeds, Cumin Seeds, Turmeric',
   'Spicy', 0, 0,
   '["Spicy"]', '{}',
   'Daily Staple', 0.00, 0, 0,
   '/images/products/curry-chilli-powder.jpg', 0, 1, 1, 0, 4.8, 19),

  (38, 3, 'Pickle Chilli Powder', 'pickle-chilli-powder',
   'Fiery deep-red Pachadi Karam pickle chilli powder (పచ్చడి కారం) milled from select chillies.',
   'Specially selected, de-seeded and sun-dried Guntur chillies coarsely milled for traditional Andhra avakaya and non-veg pickles with bright red colour and long shelf life.',
   '100% Select Sun-Dried Guntur Pickle Chillies',
   'Extra Spicy', 0, 0,
   '["Extra Spicy"]', '{}',
   'Avakaya Grade', 0.00, 0, 0,
   '/images/products/pickle-chilli-powder.jpg', 0, 1, 1, 0, 4.9, 21)
ON DUPLICATE KEY UPDATE
  category_id = VALUES(category_id),
  name = VALUES(name),
  slug = VALUES(slug),
  short_description = VALUES(short_description),
  description = VALUES(description),
  ingredients = VALUES(ingredients),
  spice_level = VALUES(spice_level),
  spice_customization_enabled = VALUES(spice_customization_enabled),
  is_spice_mandatory = VALUES(is_spice_mandatory),
  spice_options_json = VALUES(spice_options_json),
  spice_extra_charges_json = VALUES(spice_extra_charges_json),
  promo_label = VALUES(promo_label),
  is_sample_price = VALUES(is_sample_price),
  image_url = VALUES(image_url),
  is_best_seller = VALUES(is_best_seller),
  is_featured = VALUES(is_featured),
  is_available = VALUES(is_available),
  is_archived = 0;

-- 3. Product Variants (Exact Per-KG Prices & Proportional 500g / 250g Packs)
INSERT INTO product_variants (id, product_id, label, weight_grams, price, stock_qty, is_available, display_order) VALUES
  -- Chicken Pickle (₹1000 / kg)
  (1,  1, '1 kilogram', 1000, 1000.00, 25, 1, 1),
  (2,  1, '500 grams',  500,   500.00, 35, 1, 2),
  (3,  1, '250 grams',  250,   250.00, 40, 1, 3),

  -- Mutton Boneless Pickle (₹1600 / kg)
  (4,  2, '1 kilogram', 1000, 1600.00, 15, 1, 1),
  (5,  2, '500 grams',  500,   800.00, 25, 1, 2),
  (6,  2, '250 grams',  250,   400.00, 30, 1, 3),

  -- Prawns Small Pickle (₹1200 / kg)
  (7,  3, '1 kilogram', 1000, 1200.00, 15, 1, 1),
  (8,  3, '500 grams',  500,   600.00, 25, 1, 2),
  (9,  3, '250 grams',  250,   300.00, 30, 1, 3),

  -- Rohu Fish Pickle (₹800 / kg)
  (10, 4, '1 kilogram', 1000,  800.00, 15, 1, 1),
  (11, 4, '500 grams',  500,   400.00, 25, 1, 2),
  (12, 4, '250 grams',  250,   200.00, 30, 1, 3),

  -- Curries & Fry: Half Portion, Full Portion (5 - 15)
  (13, 5,  'Half Portion', NULL, 199.00, 40, 1, 1),
  (14, 5,  'Full Portion', NULL, 349.00, 40, 1, 2),
  (15, 6,  'Half Portion', NULL, 189.00, 40, 1, 1),
  (16, 6,  'Full Portion', NULL, 329.00, 40, 1, 2),
  (17, 7,  'Half Portion', NULL, 209.00, 40, 1, 1),
  (18, 7,  'Full Portion', NULL, 369.00, 40, 1, 2),
  (19, 8,  'Half Portion', NULL, 299.00, 30, 1, 1),
  (20, 8,  'Full Portion', NULL, 549.00, 30, 1, 2),
  (21, 9,  'Half Portion', NULL, 319.00, 30, 1, 1),
  (22, 9,  'Full Portion', NULL, 589.00, 30, 1, 2),
  (23, 10, 'Half Portion', NULL, 329.00, 30, 1, 1),
  (24, 10, 'Full Portion', NULL, 599.00, 30, 1, 2),
  (25, 11, 'Half Portion', NULL, 279.00, 30, 1, 1),
  (26, 11, 'Full Portion', NULL, 519.00, 30, 1, 2),
  (27, 12, 'Half Portion', NULL, 299.00, 30, 1, 1),
  (28, 12, 'Full Portion', NULL, 549.00, 30, 1, 2),
  (29, 13, 'Half Portion', NULL, 319.00, 25, 1, 1),
  (30, 13, 'Full Portion', NULL, 589.00, 25, 1, 2),
  (31, 14, 'Half Portion', NULL, 229.00, 35, 1, 1),
  (32, 14, 'Full Portion', NULL, 419.00, 35, 1, 2),
  (33, 15, 'Half Portion', NULL, 219.00, 35, 1, 1),
  (34, 15, 'Full Portion', NULL, 399.00, 35, 1, 2),

  -- Remaining Non-Veg Pickles (16 - 24)
  (35, 16, '1 kilogram', 1000, 1200.00, 25, 1, 1),
  (36, 16, '500 grams',  500,   600.00, 35, 1, 2),
  (37, 16, '250 grams',  250,   300.00, 40, 1, 3),

  (38, 17, '1 kilogram', 1000, 1400.00, 20, 1, 1),
  (39, 17, '500 grams',  500,   700.00, 30, 1, 2),
  (40, 17, '250 grams',  250,   350.00, 35, 1, 3),

  (41, 18, '1 kilogram', 1000, 1400.00, 20, 1, 1),
  (42, 18, '500 grams',  500,   700.00, 30, 1, 2),
  (43, 18, '250 grams',  250,   350.00, 35, 1, 3),

  (44, 19, '1 kilogram', 1000, 1600.00, 15, 1, 1),
  (45, 19, '500 grams',  500,   800.00, 25, 1, 2),
  (46, 19, '250 grams',  250,   400.00, 30, 1, 3),

  (47, 20, '1 kilogram', 1000, 1600.00, 15, 1, 1),
  (48, 20, '500 grams',  500,   800.00, 25, 1, 2),
  (49, 20, '250 grams',  250,   400.00, 30, 1, 3),

  (50, 21, '1 kilogram', 1000, 1200.00, 20, 1, 1),
  (51, 21, '500 grams',  500,   600.00, 30, 1, 2),
  (52, 21, '250 grams',  250,   300.00, 35, 1, 3),

  (53, 22, '1 kilogram', 1000, 1200.00, 20, 1, 1),
  (54, 22, '500 grams',  500,   600.00, 30, 1, 2),
  (55, 22, '250 grams',  250,   300.00, 35, 1, 3),

  (56, 23, '1 kilogram', 1000, 1000.00, 20, 1, 1),
  (57, 23, '500 grams',  500,   500.00, 30, 1, 2),
  (58, 23, '250 grams',  250,   250.00, 35, 1, 3),

  (59, 24, '1 kilogram', 1000, 1400.00, 15, 1, 1),
  (60, 24, '500 grams',  500,   700.00, 25, 1, 2),
  (61, 24, '250 grams',  250,   350.00, 30, 1, 3),

  -- Spices & Powders (25 - 38)
  (62,  25, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (63,  25, '500 grams',  500,   300.00, 40, 1, 2),
  (64,  25, '250 grams',  250,   150.00, 50, 1, 3),

  (65,  26, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (66,  26, '500 grams',  500,   300.00, 40, 1, 2),
  (67,  26, '250 grams',  250,   150.00, 50, 1, 3),

  (68,  27, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (69,  27, '500 grams',  500,   300.00, 40, 1, 2),
  (70,  27, '250 grams',  250,   150.00, 50, 1, 3),

  (71,  28, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (72,  28, '500 grams',  500,   300.00, 40, 1, 2),
  (73,  28, '250 grams',  250,   150.00, 50, 1, 3),

  (74,  29, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (75,  29, '500 grams',  500,   300.00, 40, 1, 2),
  (76,  29, '250 grams',  250,   150.00, 50, 1, 3),

  (77,  30, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (78,  30, '500 grams',  500,   300.00, 40, 1, 2),
  (79,  30, '250 grams',  250,   150.00, 50, 1, 3),

  (80,  31, '1 kilogram', 1000,  800.00, 25, 1, 1),
  (81,  31, '500 grams',  500,   400.00, 35, 1, 2),
  (82,  31, '250 grams',  250,   200.00, 45, 1, 3),

  (83,  32, '1 kilogram', 1000,  800.00, 25, 1, 1),
  (84,  32, '500 grams',  500,   400.00, 35, 1, 2),
  (85,  32, '250 grams',  250,   200.00, 45, 1, 3),

  (86,  33, '1 kilogram', 1000,  800.00, 25, 1, 1),
  (87,  33, '500 grams',  500,   400.00, 35, 1, 2),
  (88,  33, '250 grams',  250,   200.00, 45, 1, 3),

  (89,  34, '1 kilogram', 1000, 1000.00, 20, 1, 1),
  (90,  34, '500 grams',  500,   500.00, 30, 1, 2),
  (91,  34, '250 grams',  250,   250.00, 40, 1, 3),

  (92,  35, '1 kilogram', 1000, 1000.00, 20, 1, 1),
  (93,  35, '500 grams',  500,   500.00, 30, 1, 2),
  (94,  35, '250 grams',  250,   250.00, 40, 1, 3),

  (95,  36, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (96,  36, '500 grams',  500,   300.00, 40, 1, 2),
  (97,  36, '250 grams',  250,   150.00, 50, 1, 3),

  (98,  37, '1 kilogram', 1000,  600.00, 30, 1, 1),
  (99,  37, '500 grams',  500,   300.00, 40, 1, 2),
  (100, 37, '250 grams',  250,   150.00, 50, 1, 3),

  (101, 38, '1 kilogram', 1000,  700.00, 30, 1, 1),
  (102, 38, '500 grams',  500,   350.00, 40, 1, 2),
  (103, 38, '250 grams',  250,   175.00, 50, 1, 3)
ON DUPLICATE KEY UPDATE
  product_id = VALUES(product_id),
  label = VALUES(label),
  weight_grams = VALUES(weight_grams),
  price = VALUES(price),
  is_available = VALUES(is_available),
  display_order = VALUES(display_order);

-- Clean up any legacy variant IDs > 103 only if they are unreferenced
DELETE FROM product_variants WHERE id > 103 AND id NOT IN (SELECT DISTINCT variant_id FROM order_items WHERE variant_id IS NOT NULL);

-- Seed Inventory rows synchronized with product_variants
INSERT INTO inventory (product_id, variant_id, current_stock, reserved_stock, sold_quantity, low_stock_threshold)
SELECT pv.product_id, pv.id, pv.stock_qty, 0, 0, 5
FROM product_variants pv
ON DUPLICATE KEY UPDATE
  product_id = VALUES(product_id),
  current_stock = inventory.current_stock;

-- Coupons
INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active) VALUES
  ('ROYAL10', '10% off on orders above ₹500', 'PERCENT', 10.00, 500.00, 200.00, 1),
  ('WELCOME50', 'Flat ₹50 off on orders above ₹399', 'FLAT', 50.00, 399.00, NULL, 1)
ON DUPLICATE KEY UPDATE
  description = VALUES(description);

-- Business Settings (singleton id=1)
INSERT INTO business_settings (
  id, business_name, tagline, hero_headline, hero_subtitle, hero_image_url,
  about_story, contact_phone, whatsapp_number, contact_email, business_address,
  business_hours, instagram_url, facebook_url, youtube_url,
  delivery_charge, free_delivery_threshold, min_order_amount, store_is_open
) VALUES (
  1,
  'THE PICKLE JAR',
  'Royal Taste. Your Spice. Your Price.',
  'Experience the Royal Taste of Andhra!',
  'Authentic Pickles, Traditional Non-Veg Delights & Homemade Spice Powders, Made with Love.',
  '/images/hero-andhra-chicken-pickle.jpg',
  'At The Pickle Jar, every recipe carries the warmth of home, the richness of traditional spices and the love of homemade cooking. We bring authentic Andhra flavours straight to your dining table.',
  '',
  '918919585118',
  'orders@thepicklejar.example',
  'Kitchen Address — Update in Admin Business Settings, Andhra Pradesh',
  'Mon - Sun: 9:00 AM - 9:00 PM',
  'https://instagram.com/',
  'https://facebook.com/',
  'https://youtube.com/',
  100.00,
  999.00,
  250.00,
  1
)
ON DUPLICATE KEY UPDATE
  tagline = VALUES(tagline),
  hero_headline = VALUES(hero_headline),
  hero_subtitle = VALUES(hero_subtitle),
  whatsapp_number = IF(whatsapp_number = '', VALUES(whatsapp_number), whatsapp_number);

-- Promotional Banners
INSERT INTO banners (id, title, subtitle, badge_text, cta_text, cta_link, image_url, is_active, display_order) VALUES
  (1, 'Authentic Andhra Non-Veg Pickles & Traditional Podis!', 'Use code ROYAL10 for 10% off on orders above ₹500. Courier orders from minimum 2 kgs across India!', 'Homemade & Pure', 'Shop Pickles', '/shop/pickles', '', 1, 1),
  (2, 'Stone-Ground Spices, Podis & Fresh Non-Veg Curries', 'Traditional Kandi Podi, Karappodi, Curry Leaf Powder, Chilli Powders & freshly cooked curries.', 'Pure & Fresh', 'Explore Spices', '/shop/spices', '', 1, 2)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  subtitle = VALUES(subtitle);

-- Featured Testimonials
INSERT INTO reviews (id, product_id, customer_name, location, rating, comment, is_featured_testimonial, is_approved) VALUES
  (1, 1, 'Srinivas Rao', 'Hyderabad', 5, 'The Chicken Pickle with Extra Spicy level tastes just like homemade coastal Andhra avakaya-style chicken!', 1, 1),
  (2, 6, 'Lakshmi Narayana', 'Vijayawada', 5, 'Ordered Andhra Chicken Curry and Chicken Fry for family dinner — budget-friendly prices and unforgettable spice!', 1, 1),
  (3, 3, 'Priya Reddy', 'Bengaluru', 5, 'Prawns Pickle arrived leak-proof and super fresh. Loved choosing Medium for the whole family.', 1, 1),
  (4, 14, 'Karthik Varma', 'Visakhapatnam', 5, 'Authentic Andhra Chepala Pulusu — tangy tamarind and roasted fenugreek aroma just like home.', 1, 1)
ON DUPLICATE KEY UPDATE
  comment = VALUES(comment);
