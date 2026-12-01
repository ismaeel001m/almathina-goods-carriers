-- 0003_seed.sql
-- Business facts as data. Everything here is editable from /admin/business later;
-- the seed exists so the site is never blank on a fresh database.

insert into public.business_profile (
  id, tamil_name, english_name, proprietor_ta, proprietor_en, phone1, phone2, whatsapp,
  email, address_ta, address_en, pincode, city, map_url, hours_ta, hours_en,
  tagline_ta, tagline_en, legal_entity_name, grievance_officer_name,
  grievance_officer_phone, published
) values (
  'primary',
  'அல்மதினா குட்ஸ் கேரியர்ஸ்',
  'Almathina Goods Carriers',
  'எம். முகமது செய்யது அனீஸ்',
  'Mohammed Syed Anees M',
  '9790051777', '9159708500', '9790051777',
  'almathinatransportation@gmail.com',
  'அன்சாரி நகர் 7வது தெரு, மகாபூப்பாளையம், மதுரை 625016',
  'Ansari Nagar 7th Street, Mahaboobpalayam, Madurai 625016',
  '625016', 'Madurai',
  'https://maps.google.com/?q=W4C3%2BWM3+Madurai',
  'திங்கள் முதல் சனி, காலை 7 மணி முதல் இரவு 9 மணி',
  'Monday to Saturday, 7 am to 9 pm',
  'எட்டு வாகனங்கள். ஒரு தொலைபேசி எண்.',
  'Eight vehicles. One phone number.',
  'Almathina Goods Carriers',
  'Mohammed Syed Anees M',
  '9790051777',
  true
) on conflict (id) do nothing;

insert into public.rate_cards (id, rate_class, min_charge, per_km, labour_charge, sort, active) values
  ('rate-ace', 'Super Carry / Ace', 800, 16, 600, 1, true),
  ('rate-dost', 'Dost', 1200, 20, 800, 2, true),
  ('rate-407', '407', 1800, 26, 1200, 3, true),
  ('rate-14ft', '14 ft', 3000, 32, 1800, 4, true)
on conflict (id) do nothing;

insert into public.vehicles (
  id, "class", model, plate, body, capacity_kg, length_ft, capacity_cbm, rate_class,
  suits_ta, suits_en, allowed_categories, published, active, sort
) values
  ('veh-supercarry', 'Super Carry', 'Maruti Super Carry (CNG)', 'TN 57 W 4805', 'high_side', 750, 7, 6,
   'Super Carry / Ace',
   'ஒரு அறை சாமான்கள், வீட்டு உபகரணங்கள், சிறிய கடை சரக்கு',
   'One room of furniture, appliances, small shop stock',
   array['household','office','shop_stock','other'], true, true, 1),
  ('veh-ace', 'Ace', 'Tata Ace', 'TN 46 J 7070', 'open', 1000, 8, 8,
   'Super Carry / Ace',
   'ஒரு அறை, பெட்டிகள், பிரிட்ஜ், வாஷிங் மெஷின்',
   'Single room, boxes, fridge and washing machine',
   array['household','office','shop_stock','machinery','other'], true, true, 2),
  ('veh-dost', 'Dost', 'Ashok Leyland Dost', 'TN 63 U 6157', 'covered', 1500, 9, 11,
   'Dost',
   'இரண்டு அறை வீடு, அலுவலக மரச்சாமான்கள்',
   'Two bedroom house, office furniture',
   array['household','office','gym','godown','shop_stock','other'], true, true, 3),
  ('veh-407-covered', '407', 'Tata 407', 'TN 31 CY 9250', 'covered', 2500, 12, 18,
   '407',
   'இரண்டு அல்லது மூன்று அறை வீடு, முழு அலுவலகம்',
   'Two or three bedroom house, a full office',
   array['household','office','gym','godown','shop_stock','machinery','e_waste','other'], true, true, 4),
  ('veh-407-open', '407', 'Tata 407', 'TN 64 T 4311', 'high_side', 2500, 12, 20,
   '407',
   'குடோன் சரக்கு, பெரிய பெட்டிகள், பங்கு இடமாற்றம்',
   'Godown stock, bulk cartons, branch shifting',
   array['godown','shop_stock','industrial','machinery','other'], true, true, 5),
  ('veh-lcv', 'LCV', 'LCV truck (model to confirm)', 'TN 31 CV 9250', 'covered', 4000, null, null,
   null,
   'உள்ளூர் முழு சரக்கு',
   'Local full loads',
   array['godown','shop_stock','industrial','machinery','other'], true, true, 6)
on conflict (id) do nothing;

insert into public.services (id, slug, sort, published, title_ta, title_en) values
  ('svc-house', 'house-shifting', 1, true, 'வீடு இடமாற்றம்', 'House shifting'),
  ('svc-office', 'office-shifting', 2, true, 'அலுவலக இடமாற்றம்', 'Office shifting'),
  ('svc-gym', 'gym-shifting', 3, true, 'ஜிம் இடமாற்றம்', 'Gym shifting'),
  ('svc-godown', 'godown-shifting', 4, true, 'குடோன் இடமாற்றம்', 'Godown shifting'),
  ('svc-part-load', 'part-load', 5, true, 'பார்ட் லோடு', 'Part load'),
  ('svc-mini-truck', 'mini-truck', 6, true, 'மினி டிரக்', 'Mini truck'),
  ('svc-long-distance', 'long-distance', 7, true, 'நீண்ட தூரம்', 'Long distance'),
  ('svc-ecommerce', 'ecommerce-distribution', 8, true, 'மின்னணு வணிக விநியோகம்', 'E-commerce distribution')
on conflict (id) do nothing;

-- Owner bootstrap. Create the account first in Supabase Auth (email OTP), then run
-- this once with that user's id and email. Only this row may promote anyone.
--
--   insert into public.profiles (id, email, full_name, role)
--   values ('<auth user uuid>', 'almathinatransportation@gmail.com', 'Mohammed Syed Anees M', 'owner')
--   on conflict (id) do update set role = 'owner';
