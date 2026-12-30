-- =============================================================================
-- AgriConnect — Idempotent Demo Catalog Seed Script (Fresh Installation)
-- Run AFTER microservices have started once (so Hibernate creates the tables):
--   mysql -u agriconnect_app -p < Backend/infra/mysql/seed-demo-data.sql
--
-- Contains non-personal sample farm collectives, 6 categories, 36 products, and
-- initial inventory. Contains NO passwords, tokens, or personal information.
-- =============================================================================

-- 1. Sample Verified Farm Profiles (agri_farmers)
INSERT IGNORE INTO agri_farmers.farmer_profiles
(address, bio, created_at, district, email, farm_name, owner_name, phone, state, updated_at, user_id, verification_status, verified_at)
VALUES
('Guntur Agricultural Belt', 'Natural spice, chili, and heirloom paddy grower collective.', NOW(6), 'Guntur', 'lakshmi.farms@demo.agriconnect.local', 'Lakshmi Organic Farms', 'Lakshmi Collective', '9000000001', 'Andhra Pradesh', NOW(6), 9001, 'VERIFIED', NOW(6)),
('Nizamabad & Telangana Plains', 'Rain-fed pulses, turmeric, and millet grower collective.', NOW(6), 'Nizamabad', 'deccan.harvest@demo.agriconnect.local', 'Deccan Harvest Collective', 'Deccan Growers', '9000000002', 'Telangana', NOW(6), 9002, 'VERIFIED', NOW(6)),
('Sahyadri Foothills & Malwa', 'Orchard fruits, wheat, and oilseeds direct-trade collective.', NOW(6), 'Ratnagiri', 'sahyadri.grains@demo.agriconnect.local', 'Sahyadri Orchard & Grains', 'Sahyadri Collective', '9000000003', 'Maharashtra', NOW(6), 9003, 'VERIFIED', NOW(6));

-- 2. Core Six Product Categories (agri_products)
INSERT IGNORE INTO agri_products.categories (active, created_at, description, image_url, name, slug) VALUES
(b'1', NOW(6), 'Fresh farm-picked vegetables and leafy greens', '/images/produce-editorial.webp', 'Vegetables', 'vegetables'),
(b'1', NOW(6), 'Paddy, wheat, ragi, bajra, jowar, and heirloom rice', '/images/produce-editorial.webp', 'Grains & Millets', 'grains-millets'),
(b'1', NOW(6), 'Toor dal, chickpeas, green gram, and cleaned lentils', '/images/produce-editorial.webp', 'Pulses & Legumes', 'pulses-legumes'),
(b'1', NOW(6), 'Raw turmeric, chilies, coriander, ginger, and seasonings', '/images/produce-editorial.webp', 'Spices & Herbs', 'spices-herbs'),
(b'1', NOW(6), 'Orchard-harvested mangoes, bananas, and citrus', '/images/produce-editorial.webp', 'Seasonal Fruits', 'seasonal-fruits'),
(b'1', NOW(6), 'Groundnuts, sesame, mustard seeds, and wholesale lots', '/images/produce-editorial.webp', 'Oilseeds & Natural Inputs', 'oilseeds');

-- 3. 36 Demo Products Across All 6 Categories (agri_products)
INSERT IGNORE INTO agri_products.products
(active, created_at, currency, description, farmer_id, farmer_name, harvest_date, image_url, name, organic, origin_district, origin_state, sku, unit, unit_price, updated_at, category_id)
SELECT b'1', NOW(6), 'INR', v.description, f.id, f.farm_name, v.harvest_date, v.image_url, v.name, v.organic, v.origin_district, v.origin_state, v.sku, v.unit, v.unit_price, NOW(6), c.id
FROM (
  SELECT 'VEG-TOM-101' AS sku, 'vegetables' AS cat_slug, 'lakshmi.farms@demo.agriconnect.local' AS f_email, 'Heirloom Vine Tomatoes' AS name, 'Vine-ripened red country tomatoes, hand-picked at peak color for rich culinary flavor.' AS description, 'KG' AS unit, 48.00 AS unit_price, 'Andhra Pradesh' AS origin_state, 'Madanapalle' AS origin_district, '2026-12-26' AS harvest_date, '/images/products/tomatoes.webp' AS image_url, b'1' AS organic
  UNION ALL SELECT 'VEG-ONI-102', 'vegetables', 'sahyadri.grains@demo.agriconnect.local', 'Red Nashik Onions', 'Firm, pungent red Nashik onions cured naturally for extended shelf life.', 'KG', 42.00, 'Maharashtra', 'Nashik', '2026-12-24', '/images/products/red-onions.webp', b'0'
  UNION ALL SELECT 'VEG-POT-103', 'vegetables', 'deccan.harvest@demo.agriconnect.local', 'Desi Baby Potatoes', 'Thin-skinned golden baby potatoes harvested from loamy riverbeds.', 'KG', 36.00, 'Telangana', 'Medak', '2026-12-25', '/images/products/baby-potatoes.webp', b'0'
  UNION ALL SELECT 'VEG-OKR-104', 'vegetables', 'lakshmi.farms@demo.agriconnect.local', 'Tender Green Okra (Bhindi)', 'Crisp, tender green bhindi pods harvested early morning before heat.', 'KG', 55.00, 'Andhra Pradesh', 'Guntur', '2026-12-27', '/images/products/green-okra.webp', b'1'
  UNION ALL SELECT 'VEG-SPN-105', 'vegetables', 'deccan.harvest@demo.agriconnect.local', 'Fresh Palak Spinach', 'Freshly cut iron-rich palak spinach leaves, washed and bundled.', 'KG', 64.00, 'Telangana', 'Rangareddy', '2026-12-28', '/images/products/palak-spinach.webp', b'1'
  UNION ALL SELECT 'VEG-BRJ-106', 'vegetables', 'sahyadri.grains@demo.agriconnect.local', 'Purple Glossy Brinjal', 'Glossy purple brinjals with tender flesh ideal for curries and roasting.', 'KG', 44.00, 'Maharashtra', 'Pune', '2026-12-26', '/images/products/purple-brinjal.webp', b'0'

  UNION ALL SELECT 'HEIR-05F023D5', 'grains-millets', 'lakshmi.farms@demo.agriconnect.local', 'Heirloom Sona Masoori Rice', 'Aged single-origin Sona Masoori paddy milled cleanly for daily household cooking.', 'QUINTAL', 4800.00, 'Andhra Pradesh', 'East Godavari', '2026-12-10', '/images/products/sona-masoori-rice.webp', b'1'
  UNION ALL SELECT 'GRN-RAG-202', 'grains-millets', 'lakshmi.farms@demo.agriconnect.local', 'Finger Millet (Ragi) Grain', 'Nutrient-dense red finger millet (ragi), stone-cleaned and sun-dried.', 'KG', 62.00, 'Andhra Pradesh', 'Anantapur', '2026-12-15', '/images/products/ragi-millet.webp', b'1'
  UNION ALL SELECT 'GRN-WHT-203', 'grains-millets', 'sahyadri.grains@demo.agriconnect.local', 'Sharbati Whole Wheat', 'Golden Sharbati whole wheat kernels from rain-fed Malwa plateau farms.', 'KG', 46.00, 'Madhya Pradesh', 'Sehore', '2026-12-10', '/images/products/sharbati-wheat.webp', b'0'
  UNION ALL SELECT 'GRN-BAJ-204', 'grains-millets', 'deccan.harvest@demo.agriconnect.local', 'Pearl Millet (Bajra)', 'Whole pearl millet (bajra) harvested from dryland smallholder plots.', 'KG', 52.00, 'Telangana', 'Nalgonda', '2026-12-12', '/images/products/bajra-millet.webp', b'1'
  UNION ALL SELECT 'GRN-JOW-205', 'grains-millets', 'deccan.harvest@demo.agriconnect.local', 'Sorghum (Jowar) Grain', 'Ivory white jowar (sorghum) grains, naturally gluten-free and milled-ready.', 'KG', 58.00, 'Maharashtra', 'Solapur', '2026-12-14', '/images/products/jowar-sorghum.webp', b'0'
  UNION ALL SELECT 'GRN-BAS-206', 'grains-millets', 'sahyadri.grains@demo.agriconnect.local', 'Aged Basmati Rice', 'Extra-long slender aged basmati rice with delicate natural aroma.', 'KG', 118.00, 'Haryana', 'Karnal', '2026-11-30', '/images/products/basmati-rice.webp', b'0'

  UNION ALL SELECT 'PLS-TOR-301', 'pulses-legumes', 'deccan.harvest@demo.agriconnect.local', 'Unpolished Toor Dal', 'Farm-milled unpolished yellow toor dal with natural protein retention.', 'KG', 145.00, 'Karnataka', 'Kalaburagi', '2026-12-18', '/images/products/toor-dal.webp', b'1'
  UNION ALL SELECT 'PLS-MNG-302', 'pulses-legumes', 'lakshmi.farms@demo.agriconnect.local', 'Green Moong Whole', 'Whole green moong beans, graded and cleaned for sprouting or dals.', 'KG', 128.00, 'Andhra Pradesh', 'Krishna', '2026-12-20', '/images/products/green-moong.webp', b'1'
  UNION ALL SELECT 'PLS-KAB-303', 'pulses-legumes', 'sahyadri.grains@demo.agriconnect.local', 'Desi Kabuli Chana', 'Bold cream Kabuli chana chickpeas with uniform cooking texture.', 'KG', 132.00, 'Madhya Pradesh', 'Indore', '2026-12-11', '/images/products/kabuli-chana.webp', b'0'
  UNION ALL SELECT 'PLS-URD-304', 'pulses-legumes', 'deccan.harvest@demo.agriconnect.local', 'Black Urad Dal Whole', 'Whole black urad dal lentils ideal for traditional slow-cooked dals and batters.', 'KG', 138.00, 'Telangana', 'Adilabad', '2026-12-16', '/images/products/black-urad.webp', b'0'
  UNION ALL SELECT 'PLS-MAS-305', 'pulses-legumes', 'sahyadri.grains@demo.agriconnect.local', 'Red Masoor Lentils', 'Bright split red masoor lentils, quick-cooking and machine-cleaned.', 'KG', 112.00, 'Madhya Pradesh', 'Vidisha', '2026-12-14', '/images/products/red-masoor.webp', b'0'
  UNION ALL SELECT 'PLS-RAJ-306', 'pulses-legumes', 'lakshmi.farms@demo.agriconnect.local', 'Himalayan Rajma Chitra', 'Speckled Himalayan Rajma Chitra kidney beans grown in mountain terraces.', 'KG', 154.00, 'Uttarakhand', 'Dehradun', '2026-12-08', '/images/products/rajma-chitra.webp', b'1'

  UNION ALL SELECT 'ORGA-68370AC4', 'spices-herbs', 'lakshmi.farms@demo.agriconnect.local', 'Organic Guntur Red Chilies', 'Sun-dried Teja red chilies harvested in Guntur with rich natural color.', 'KG', 240.00, 'Andhra Pradesh', 'Guntur', '2026-12-15', '/images/products/red-chilies.webp', b'1'
  UNION ALL SELECT 'TURM-710403AE', 'spices-herbs', 'deccan.harvest@demo.agriconnect.local', 'Turmeric Fingers', 'Fresh Nizamabad turmeric fingers, sun-dried and graded.', 'KG', 180.00, 'Telangana', 'Nizamabad', '2026-12-18', '/images/products/turmeric-fingers.webp', b'0'
  UNION ALL SELECT 'SPC-COR-403', 'spices-herbs', 'sahyadri.grains@demo.agriconnect.local', 'Whole Coriander Seeds', 'Aromatic whole coriander seeds harvested in cool dry winter air.', 'KG', 165.00, 'Rajasthan', 'Kota', '2026-12-19', '/images/products/coriander-seeds.webp', b'1'
  UNION ALL SELECT 'SPC-CUM-404', 'spices-herbs', 'sahyadri.grains@demo.agriconnect.local', 'Cumin Seeds (Jeera)', 'High-oil Unjha cumin seeds (jeera) with warm earthy fragrance.', 'KG', 320.00, 'Gujarat', 'Mehsana', '2026-12-17', '/images/products/cumin-seeds.webp', b'0'
  UNION ALL SELECT 'SPC-PEP-405', 'spices-herbs', 'lakshmi.farms@demo.agriconnect.local', 'Malabar Black Pepper', 'Bold sun-dried Malabar black peppercorns from shade-grown vines.', 'KG', 590.00, 'Kerala', 'Wayanad', '2026-12-05', '/images/products/black-pepper.webp', b'1'
  UNION ALL SELECT 'SPC-GNG-406', 'spices-herbs', 'deccan.harvest@demo.agriconnect.local', 'Fresh Farm Ginger', 'Plump, fibrous fresh farm ginger rhizomes with bright citrusy heat.', 'KG', 110.00, 'Telangana', 'Vikarabad', '2026-12-25', '/images/products/farm-ginger.webp', b'1'

  UNION ALL SELECT 'FRT-MNG-501', 'seasonal-fruits', 'sahyadri.grains@demo.agriconnect.local', 'Alphonso Ratnagiri Mangoes', 'Naturally ripened Ratnagiri Alphonso mangoes, hay-cured without carbide.', 'DOZEN', 680.00, 'Maharashtra', 'Ratnagiri', '2026-12-26', '/images/products/alphonso-mango.webp', b'1'
  UNION ALL SELECT 'FRT-BAN-502', 'seasonal-fruits', 'lakshmi.farms@demo.agriconnect.local', 'Yelakki Farm Bananas', 'Sweet, thin-skinned Yelakki farm bananas harvested fresh in bunches.', 'DOZEN', 75.00, 'Andhra Pradesh', 'Chittoor', '2026-12-27', '/images/products/yelakki-banana.webp', b'1'
  UNION ALL SELECT 'FRT-ORG-503', 'seasonal-fruits', 'sahyadri.grains@demo.agriconnect.local', 'Nagpur Sweet Oranges', 'Juicy Nagpur mandarin oranges picked directly from family orchards.', 'KG', 95.00, 'Maharashtra', 'Nagpur', '2026-12-24', '/images/products/nagpur-orange.webp', b'0'
  UNION ALL SELECT 'FRT-POM-504', 'seasonal-fruits', 'deccan.harvest@demo.agriconnect.local', 'Pomegranate Bhagwa', 'Ruby-seeded Bhagwa pomegranates with sweet juice and soft seeds.', 'KG', 160.00, 'Maharashtra', 'Solapur', '2026-12-23', '/images/products/bhagwa-pomegranate.webp', b'1'
  UNION ALL SELECT 'FRT-GUV-505', 'seasonal-fruits', 'deccan.harvest@demo.agriconnect.local', 'Pink Guava Harvest', 'Fragrant pink-fleshed Allahabad guavas harvested at crisp ripeness.', 'KG', 85.00, 'Telangana', 'Sangareddy', '2026-12-26', '/images/products/pink-guava.webp', b'0'
  UNION ALL SELECT 'FRT-PAP-506', 'seasonal-fruits', 'lakshmi.farms@demo.agriconnect.local', 'Sweet Papaya Whole', 'Tree-ripened golden papaya with sweet, tender orange flesh.', 'KG', 54.00, 'Andhra Pradesh', 'Kadapa', '2026-12-27', '/images/products/ripe-papaya.webp', b'1'

  UNION ALL SELECT 'OIL-GRD-601', 'oilseeds', 'sahyadri.grains@demo.agriconnect.local', 'Raw Gujarat Groundnuts', 'Raw red-skin Gujarat groundnuts rich in natural oil for cold pressing or roasting.', 'KG', 135.00, 'Gujarat', 'Junagadh', '2026-12-12', '/images/products/raw-groundnuts.webp', b'0'
  UNION ALL SELECT 'OIL-SES-602', 'oilseeds', 'deccan.harvest@demo.agriconnect.local', 'White Sesame Seeds (Til)', 'Hulled white sesame seeds (til) cleaned and graded for oil or sweets.', 'KG', 195.00, 'Telangana', 'Karimnagar', '2026-12-15', '/images/products/white-sesame.webp', b'1'
  UNION ALL SELECT 'OIL-MUS-603', 'oilseeds', 'sahyadri.grains@demo.agriconnect.local', 'Yellow Mustard Seeds', 'Bold yellow mustard seeds ideal for cold-pressed mustard oil and tempering.', 'KG', 125.00, 'Rajasthan', 'Bharatpur', '2026-12-13', '/images/products/yellow-mustard.webp', b'0'
  UNION ALL SELECT 'OIL-FLX-604', 'oilseeds', 'deccan.harvest@demo.agriconnect.local', 'Brown Flaxseeds (Alsi)', 'Glossy brown flaxseeds (alsi) rich in omega-3 from dryland farms.', 'KG', 148.00, 'Maharashtra', 'Latur', '2026-12-14', '/images/products/brown-flaxseed.webp', b'1'
  UNION ALL SELECT 'OIL-SUN-605', 'oilseeds', 'lakshmi.farms@demo.agriconnect.local', 'Sunflower Oilseeds', 'Striped black-and-white sunflower oilseeds harvested and sun-cured.', 'KG', 118.00, 'Andhra Pradesh', 'Kurnool', '2026-12-16', '/images/products/sunflower-seeds.webp', b'0'
  UNION ALL SELECT 'OIL-CAS-606', 'oilseeds', 'sahyadri.grains@demo.agriconnect.local', 'Organic Castor Seeds', 'Mottled organic castor oilseeds for cold-pressed agricultural and industrial use.', 'KG', 105.00, 'Gujarat', 'Banaskantha', '2026-12-11', '/images/products/castor-seeds.webp', b'1'
) v
JOIN agri_products.categories c ON c.slug = v.cat_slug
JOIN agri_farmers.farmer_profiles f ON f.email = v.f_email;

-- 4. Initial Stock Records (agri_inventory)
INSERT IGNORE INTO agri_inventory.inventory_items
(available_qty, farmer_id, low_stock_threshold, product_id, product_name, reserved_qty, updated_at, version)
SELECT 45 + (p.id % 5) * 15, p.farmer_id, 10, p.id, p.name, 0, NOW(6), 0
FROM agri_products.products p
WHERE p.active = b'1';
