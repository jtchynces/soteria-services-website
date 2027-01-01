-- 2027 Prestan Canadian MAP selling prices.
-- Josh runs this by hand in the Supabase SQL editor. Do not apply it from CI.
-- This file updates public selling prices only. It does not write distributor cost.
-- It does not insert products, and it does not change inventory, checkout flags, or stock labels.
-- PRESTAN TAKE2 Kit PP-FM-601M-MS stays unavailable and quote-only.
-- Safe to run more than once: a row is updated only when its amount differs.
-- Covers every store Prestan SKU whose 2027 CAN MAP differs from the previous catalogue price.

begin;

-- 10076-PPA-50  Rescue Mask Adaptors (individually wrapped), 50-Pack
update public.products
set amount = 4990,
    updated_at = now()
where id = 'sos-prestan-10076-ppa-50'
  and amount is distinct from 4990;

-- 10138-10-DS  Ear Pin Replacement for PRESTAN Professional Adult Manikin, 10-Pack (Dark Skin)
update public.products
set amount = 2633,
    updated_at = now()
where id = 'sos-prestan-10138-10-ds'
  and amount is distinct from 2633;

-- 10138-10-MS  Ear Pin Replacement for PRESTAN Professional Adult Manikin, 10-Pack (Medium Skin)
update public.products
set amount = 2633,
    updated_at = now()
where id = 'sos-prestan-10138-10-ms'
  and amount is distinct from 2633;

-- 10402-10  Rate Monitor Diaper Cover Replacement for PRESTAN Professional Infant Manikin, 10-Pack
update public.products
set amount = 3604,
    updated_at = now()
where id = 'sos-prestan-10402-10'
  and amount is distinct from 3604;

-- 10403-10  Diaper Cover Replacement without Rate Monitor for PRESTAN Professional Infant Manikin, 10-Pack
update public.products
set amount = 3604,
    updated_at = now()
where id = 'sos-prestan-10403-10'
  and amount is distinct from 3604;

-- 11275  Blue Carry Bag for PRESTAN Ultralite Manikin, 4-Pack
update public.products
set amount = 8177,
    updated_at = now()
where id = 'sos-prestan-11275'
  and amount is distinct from 8177;

-- 11276  Blue Carry Bag for PRESTAN Ultralite Piston without CPR Feedback, 4-Pack
update public.products
set amount = 2218,
    updated_at = now()
where id = 'sos-prestan-11276'
  and amount is distinct from 2218;

-- 11393  Blue Carry Bag for PRESTAN Professional Adult Manikin, Single
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-11393'
  and amount is distinct from 6098;

-- 11394  Blue Carry Bag for PRESTAN Professional Adult Manikin, 4-Pack
update public.products
set amount = 9148,
    updated_at = now()
where id = 'sos-prestan-11394'
  and amount is distinct from 9148;

-- 11395  Blue Carry Bag for PRESTAN Professional Child Manikin, Single
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-11395'
  and amount is distinct from 6098;

-- 11396  Blue Carry Bag for PRESTAN Professional Child Manikin, 4-Pack
update public.products
set amount = 9148,
    updated_at = now()
where id = 'sos-prestan-11396'
  and amount is distinct from 9148;

-- 11397  Blue Carry Bag for PRESTAN Professional Infant Manikin, Single
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-11397'
  and amount is distinct from 6098;

-- 11398  Blue Carry Bag for PRESTAN Professional Infant Manikin, 4-Pack
update public.products
set amount = 9148,
    updated_at = now()
where id = 'sos-prestan-11398'
  and amount is distinct from 9148;

-- 11399  Blue Carry Bag for PRESTAN Professional Manikin Family Pack
update public.products
set amount = 9148,
    updated_at = now()
where id = 'sos-prestan-11399'
  and amount is distinct from 9148;

-- 11400  Blue Carry Bag for PRESTAN Professional Manikin Collection
update public.products
set amount = 8177,
    updated_at = now()
where id = 'sos-prestan-11400'
  and amount is distinct from 8177;

-- 11401  Blue Carry Bag for PRESTAN Professional AED Trainer, Single
update public.products
set amount = 4712,
    updated_at = now()
where id = 'sos-prestan-11401'
  and amount is distinct from 4712;

-- 11402  Blue Carry Bag for PRESTAN Professional AED Trainer, 4-Pack
update public.products
set amount = 7138,
    updated_at = now()
where id = 'sos-prestan-11402'
  and amount is distinct from 7138;

-- 11421  Blue Carry Bag for PRESTAN Professional Adult Jaw Thrust Manikin, Single
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-11421'
  and amount is distinct from 6098;

-- 11422  Blue Carry Bag for PRESTAN Professional Adult Jaw Thrust Manikin, 4-Pack
update public.products
set amount = 9148,
    updated_at = now()
where id = 'sos-prestan-11422'
  and amount is distinct from 9148;

-- 11548  Pro+ Series 2000 Adult Single Carry Bag
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-11548'
  and amount is distinct from 6098;

-- 11621  Pro+ Series 2000 Adult 4-Pack Carry Bag
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-11621'
  and amount is distinct from 6098;

-- 11643  Blue Deluxe Carry Bag on Wheels with Retractable Pull Handle for PRESTAN Ultralite Manikin, 12-Pack
update public.products
set amount = 24394,
    updated_at = now()
where id = 'sos-prestan-11643'
  and amount is distinct from 24394;

-- 11678  Blue Carry Bag for PRESTAN UltraTrainer Single Bag
update public.products
set amount = 4068,
    updated_at = now()
where id = 'sos-prestan-11678'
  and amount is distinct from 4068;

-- 11806  Blue Carry Bag for PRESTAN UltraTrainer 4-Pack Bag
update public.products
set amount = 5662,
    updated_at = now()
where id = 'sos-prestan-11806'
  and amount is distinct from 5662;

-- 11909  Blue Carry Bag for PRESTAN Ultralite Manikin, Single
update public.products
set amount = 2356,
    updated_at = now()
where id = 'sos-prestan-11909'
  and amount is distinct from 2356;

-- 12735  Blue Carry Bag for PRESTAN Professional Adult Series 2000 Manikin, Single
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-12735'
  and amount is distinct from 6098;

-- 12737  Blue Carry Bag for PRESTAN Professional Adult Series 2000 Manikin, 4-Pack
update public.products
set amount = 9148,
    updated_at = now()
where id = 'sos-prestan-12737'
  and amount is distinct from 9148;

-- 13040  Blue Carry Bag for the PRESTAN Infant Ultralite 4-Pack
update public.products
set amount = 2772,
    updated_at = now()
where id = 'sos-prestan-13040'
  and amount is distinct from 2772;

-- 13041  Blue Carry Bag for the PRESTAN Infant Ultralite 12-Pack
update public.products
set amount = 4019,
    updated_at = now()
where id = 'sos-prestan-13041'
  and amount is distinct from 4019;

-- 13042  Blue Carry Bag for the PRESTAN Infant Ultralite Single
update public.products
set amount = 901,
    updated_at = now()
where id = 'sos-prestan-13042'
  and amount is distinct from 901;

-- 13128  Blue Carry Bag for the PRESTAN Professional TAKE2
update public.products
set amount = 8177,
    updated_at = now()
where id = 'sos-prestan-13128'
  and amount is distinct from 8177;

-- 13209  Blue Carry Bag for the PRESTAN PRO PLUS Adult Manikin Single
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-13209'
  and amount is distinct from 6098;

-- 13213  Blue Carry Bag for the PRESTAN PRO PLUS Adult Manikin 4-Pack
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-13213'
  and amount is distinct from 6098;

-- 13214  Blue Carry Bag for the PRESTAN PRO PLUS Adult Manikin Collection
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-13214'
  and amount is distinct from 6098;

-- 13266  Blue Carry Bag for the PRESTAN Instructor Kit - Trolley Bag
update public.products
set amount = 10395,
    updated_at = now()
where id = 'sos-prestan-13266'
  and amount is distinct from 10395;

-- 13274  Blue Carry Bag for PRESTAN Professional Female Adult Manikin, Single
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-13274'
  and amount is distinct from 6098;

-- 13275  Blue Carry Bag for the PRESTAN Professional Female Manikin 4-Pack
update public.products
set amount = 9148,
    updated_at = now()
where id = 'sos-prestan-13275'
  and amount is distinct from 9148;

-- PP-AEDT2-100-R  Remote Control for PRESTAN Professional AED Trainer PLUS, Single
update public.products
set amount = 5617,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-100-r'
  and amount is distinct from 5617;

-- PP-AEDT2-101  PRESTAN Professional AED Trainer PLUS with English/Spanish Module, Single
update public.products
set amount = 28544,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-101'
  and amount is distinct from 28544;

-- PP-AEDT2-101-M  Language Module for PRESTAN Professional AED Trainer PLUS – English/Spanish
update public.products
set amount = 6366,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-101-m'
  and amount is distinct from 6366;

-- PP-AEDT2-102  PRESTAN Professional AED Trainer PLUS with English/French Module, Single
update public.products
set amount = 28544,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-102'
  and amount is distinct from 28544;

-- PP-AEDT2-102-M  Language Module for PRESTAN Professional AED Trainer PLUS – English/French
update public.products
set amount = 6366,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-102-m'
  and amount is distinct from 6366;

-- PP-AEDT2-400-R  Remote Control for PRESTAN Professional AED Trainer PLUS, 4-Pack
update public.products
set amount = 19449,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-400-r'
  and amount is distinct from 19449;

-- PP-AEDT2-401  PRESTAN Professional AED Trainer PLUS with English/Spanish Module, 4-Pack
update public.products
set amount = 110817,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-401'
  and amount is distinct from 110817;

-- PP-AEDT2-401-M  Language Module for PRESTAN Professional AED Trainer PLUS. 4-Pack – English/Spanish
update public.products
set amount = 24486,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-401-m'
  and amount is distinct from 24486;

-- PP-AEDT2-402  PRESTAN Professional AED Trainer PLUS with English/French Module, 4-Pack
update public.products
set amount = 110817,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-402'
  and amount is distinct from 110817;

-- PP-AEDT2-402-M  Language Module for PRESTAN Professional AED Trainer PLUS, 4-Pack – English/French
update public.products
set amount = 24486,
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-402-m'
  and amount is distinct from 24486;

-- PP-AEDUT-101  PRESTAN AED UltraTrainer with English/Spanish Languages, Single
update public.products
set amount = 17350,
    updated_at = now()
where id = 'sos-prestan-pp-aedut-101'
  and amount is distinct from 17350;

-- PP-AEDUT-101-D  Programming Dongle for PRESTAN AED UltraTrainer with English/Spanish Languages
update public.products
set amount = 5830,
    updated_at = now()
where id = 'sos-prestan-pp-aedut-101-d'
  and amount is distinct from 5830;

-- PP-AEDUT-102  PRESTAN AED UltraTrainer with English/French Languages, Single
update public.products
set amount = 17350,
    updated_at = now()
where id = 'sos-prestan-pp-aedut-102'
  and amount is distinct from 17350;

-- PP-AEDUT-102-D  Programming Dongle for PRESTAN AED UltraTrainer with English/French Languages
update public.products
set amount = 5830,
    updated_at = now()
where id = 'sos-prestan-pp-aedut-102-d'
  and amount is distinct from 5830;

-- PP-AEDUT-401  PRESTAN AED UltraTrainer with English/Spanish Languages, 4-Pack
update public.products
set amount = 67371,
    updated_at = now()
where id = 'sos-prestan-pp-aedut-401'
  and amount is distinct from 67371;

-- PP-AEDUT-402  PRESTAN AED UltraTrainer with English/French Languages, 4-Pack
update public.products
set amount = 67371,
    updated_at = now()
where id = 'sos-prestan-pp-aedut-402'
  and amount is distinct from 67371;

-- PP-AFM-100M-DS  PRESTAN Professional Adult Female Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 27542,
    updated_at = now()
where id = 'sos-prestan-pp-afm-100m-ds'
  and amount is distinct from 27542;

-- PP-AFM-100M-MS  PRESTAN Professional Adult Female Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 27542,
    updated_at = now()
where id = 'sos-prestan-pp-afm-100m-ms'
  and amount is distinct from 27542;

-- PP-AFM-400M-DS  PRESTAN Professional Adult Female Manikin with CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 107060,
    updated_at = now()
where id = 'sos-prestan-pp-afm-400m-ds'
  and amount is distinct from 107060;

-- PP-AFM-400M-MS  PRESTAN Professional Adult Female Manikin with CPR Feedback, 4-Pack (Medium Skin)
update public.products
set amount = 107060,
    updated_at = now()
where id = 'sos-prestan-pp-afm-400m-ms'
  and amount is distinct from 107060;

-- PP-AFM-400M-MSDS  PRESTAN Professional Adult Female Manikin Diversity Kit with CPR Feedback, 4-Pack (2 Medium Skin & 2 Dark Skin)
update public.products
set amount = 107060,
    updated_at = now()
where id = 'sos-prestan-pp-afm-400m-msds'
  and amount is distinct from 107060;

-- PP-AFS-50  PRESTAN Professional Adult Face Shields, 50-Pack
update public.products
set amount = 2232,
    updated_at = now()
where id = 'sos-prestan-pp-afs-50'
  and amount is distinct from 2232;

-- PP-AM-100M-DS  PRESTAN Professional Adult Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 27542,
    updated_at = now()
where id = 'sos-prestan-pp-am-100m-ds'
  and amount is distinct from 27542;

-- PP-AM-100M-MS  PRESTAN Professional Adult Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 27542,
    updated_at = now()
where id = 'sos-prestan-pp-am-100m-ms'
  and amount is distinct from 27542;

-- PP-AM-400M-DS  PRESTAN Professional Adult Manikin with CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 107060,
    updated_at = now()
where id = 'sos-prestan-pp-am-400m-ds'
  and amount is distinct from 107060;

-- PP-AM-400M-MS  PRESTAN Professional Adult Manikin with CPR Feedback, 4-Pack (Medium Skin)
update public.products
set amount = 107060,
    updated_at = now()
where id = 'sos-prestan-pp-am-400m-ms'
  and amount is distinct from 107060;

-- PP-AM-400M-MSDS  PRESTAN Professional Adult Manikin Diversity Kit with CPR Feedback, 4-Pack (2 Medium Skin & 2 Dark Skin)
update public.products
set amount = 107060,
    updated_at = now()
where id = 'sos-prestan-pp-am-400m-msds'
  and amount is distinct from 107060;

-- PP-AMASK-10  PRESTAN CPR Training Face Mask Adult, 10-Pack
update public.products
set amount = 4322,
    updated_at = now()
where id = 'sos-prestan-pp-amask-10'
  and amount is distinct from 4322;

-- PP-AMASK-ADT-10  PRESTAN CPR Training Face Mask Adult, 10-Pack with Rescue Mask Adaptors (individually wrapped), 10-Pack
update public.products
set amount = 4767,
    updated_at = now()
where id = 'sos-prestan-pp-amask-adt-10'
  and amount is distinct from 4767;

-- PP-AMP-100M-DE-DS  Prestan Professional Plus Adult CPR Training Manikin with Rate Monitor. Includes 10 Pro+ Face Shields, Pro-Plus Adult Lu
update public.products
set amount = 28940,
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-de-ds'
  and amount is distinct from 28940;

-- PP-AMP-100M-DE-MS  Prestan Professional Plus Adult CPR Training Manikin with Rate Monitor. Includes 10 Pro-Plus Face Shields, Lung-Bags, Qu
update public.products
set amount = 28940,
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-de-ms'
  and amount is distinct from 28940;

-- PP-AMP-100M-DS  Prestan Professional Plus Adult CPR Training Manikin with Rate Monitor. Includes 10 Pro-Plus Adult Lung-Bags, Face Shiel
update public.products
set amount = 28940,
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-ds'
  and amount is distinct from 28940;

-- PP-AMP-100M-MS  Prestan Professional Plus Adult CPR Training Manikin with Rate Monitor. Includes 10 Pro-Plus Adult Lung-Bags, Face Shiel
update public.products
set amount = 28940,
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-ms'
  and amount is distinct from 28940;

-- PP-AMP-400M-DE-MS  Prestan Professional Plus Adult CPR Training Manikins 4-Pack (installed with Rate Monitor and Depth Clicker. Includes 50
update public.products
set amount = 111580,
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-de-ms'
  and amount is distinct from 111580;

-- PP-AMP-400M-DS  Prestan Professional Plus Adult CPR Training Manikins 4-Pack, with Rate Monitor and Depth Clicker. Includes 50 Adult Fac
update public.products
set amount = 111580,
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-ds'
  and amount is distinct from 111580;

-- PP-AMP-400M-MS  Prestan Professional Plus Adult CPR Training Manikins 4-Pack (installed with Rate Monitor and Depth Clicker. Includes 50
update public.products
set amount = 111580,
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-ms'
  and amount is distinct from 111580;

-- PP-AMP-400M-MSDS  Prestan Professional Plus Adult CPR Training Manikin Diversity 4-Pack, with Rate Monitor and Depth Clicker. Includes 50 
update public.products
set amount = 111580,
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-msds'
  and amount is distinct from 111580;

-- PP-APFS-50  PRESTAN Professional Plus+ Adult Face Shields, 50-pack
update public.products
set amount = 7415,
    updated_at = now()
where id = 'sos-prestan-pp-apfs-50'
  and amount is distinct from 7415;

-- PP-APHEAD-1-DE-DS  PRESTAN Professional Plus Adult Head with 10 Lung Bags and Large Face Shields, Dark Skin Tone, Single, DE
update public.products
set amount = 10593,
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-de-ds'
  and amount is distinct from 10593;

-- PP-APHEAD-1-DE-MS  PRESTAN Professional Plus Adult Head with 10 Lung Bags and Large Face Shields, Medium Skin Tone, Single, DE
update public.products
set amount = 10593,
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-de-ms'
  and amount is distinct from 10593;

-- PP-APHEAD-1-DS  PRESTAN Professional Plus Adult Head with 10 Lung Bags and Face Shields, Dark Skin Tone, Single
update public.products
set amount = 10593,
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-ds'
  and amount is distinct from 10593;

-- PP-APHEAD-1-MS  PRESTAN Professional Plus Adult Head with 10 Lung Bags and Face Shields, Medium Skin Tone, Single
update public.products
set amount = 10593,
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-ms'
  and amount is distinct from 10593;

-- PP-APHEAD-4-DE-MS  PRESTAN Profesisional Plus Adult Head with 50 Lung Bags and Large Face Shields, Medium Skin Tone, 4-Pack, DE
update public.products
set amount = 41666,
    updated_at = now()
where id = 'sos-prestan-pp-aphead-4-de-ms'
  and amount is distinct from 41666;

-- PP-APHEAD-4-DS  PRESTAN Profesisional Plus Adult Head with 50 Lung Bags and Face Shields, Dark Skin Tone, 4-Pack
update public.products
set amount = 41666,
    updated_at = now()
where id = 'sos-prestan-pp-aphead-4-ds'
  and amount is distinct from 41666;

-- PP-APHEAD-4-MS  PRESTAN Profesisional Plus Adult Head with 50 Lung Bags and Face Shields, Medium Skin Tone, 4-Pack
update public.products
set amount = 41666,
    updated_at = now()
where id = 'sos-prestan-pp-aphead-4-ms'
  and amount is distinct from 41666;

-- PP-APLB-50  PRESTAN Professional Plus Adult Lung-Bags, 50-pack
update public.products
set amount = 9702,
    updated_at = now()
where id = 'sos-prestan-pp-aplb-50'
  and amount is distinct from 9702;

-- PP-CFS-50  PRESTAN Professional Child Face Shields, 50-Pack
update public.products
set amount = 2260,
    updated_at = now()
where id = 'sos-prestan-pp-cfs-50'
  and amount is distinct from 2260;

-- PP-CLB-50  PRESTAN Professional Child Face-Shield/Lung-Bags, 50-Pack
update public.products
set amount = 4308,
    updated_at = now()
where id = 'sos-prestan-pp-clb-50'
  and amount is distinct from 4308;

-- PP-CM-100M-DS  PRESTAN Professional Child Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 22485,
    updated_at = now()
where id = 'sos-prestan-pp-cm-100m-ds'
  and amount is distinct from 22485;

-- PP-CM-100M-MS  PRESTAN Professional Child Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 22485,
    updated_at = now()
where id = 'sos-prestan-pp-cm-100m-ms'
  and amount is distinct from 22485;

-- PP-CM-400M-DS  PRESTAN Professional Child Manikin with CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 86863,
    updated_at = now()
where id = 'sos-prestan-pp-cm-400m-ds'
  and amount is distinct from 86863;

-- PP-CM-400M-MS  PRESTAN Professional Child Manikin with CPR Feedback, 4-Pack (Medium Skin)
update public.products
set amount = 86863,
    updated_at = now()
where id = 'sos-prestan-pp-cm-400m-ms'
  and amount is distinct from 86863;

-- PP-CM-400M-MSDS  PRESTAN Professional Child Manikin Diversity Kit with CPR Feedback, 4-Pack (2 Medium Skin & 2 Dark Skin)
update public.products
set amount = 86863,
    updated_at = now()
where id = 'sos-prestan-pp-cm-400m-msds'
  and amount is distinct from 86863;

-- PP-FA-1-DS  PRESTAN Female Accessory, Medium Skin, Single
update public.products
set amount = 1977,
    updated_at = now()
where id = 'sos-prestan-pp-fa-1-ds'
  and amount is distinct from 1977;

-- PP-FA-1-MS  PRESTAN Female Accessory, Dark Skin, Single
update public.products
set amount = 1977,
    updated_at = now()
where id = 'sos-prestan-pp-fa-1-ms'
  and amount is distinct from 1977;

-- PP-FA-4-DS  PRESTAN Female Accessory, Medium Skin, 4-Pack
update public.products
set amount = 6780,
    updated_at = now()
where id = 'sos-prestan-pp-fa-4-ds'
  and amount is distinct from 6780;

-- PP-FA-4-MS  PRESTAN Female Accessory, Dark Skin, 4-Pack
update public.products
set amount = 6780,
    updated_at = now()
where id = 'sos-prestan-pp-fa-4-ms'
  and amount is distinct from 6780;

-- PP-FM-300M-DS  PRESTAN Professional Manikin Collection with CPR Feedback (Dark Skin)
update public.products
set amount = 65535,
    updated_at = now()
where id = 'sos-prestan-pp-fm-300m-ds'
  and amount is distinct from 65535;

-- PP-FM-300M-JTM-MS  PP FAMILY PACK JT TRN MANIKINS 3-PK, MD SKIN W/ MON
update public.products
set amount = 66383,
    updated_at = now()
where id = 'sos-prestan-pp-fm-300m-jtm-ms'
  and amount is distinct from 66383;

-- PP-FM-300M-MS  PRESTAN Professional Manikin Collection with CPR Feedback (Medium Skin)
update public.products
set amount = 65535,
    updated_at = now()
where id = 'sos-prestan-pp-fm-300m-ms'
  and amount is distinct from 65535;

-- PP-FM-500M-DS  PRESTAN Professional Manikin Family Pack with CPR Feedback (Dark Skin)
update public.products
set amount = 103821,
    updated_at = now()
where id = 'sos-prestan-pp-fm-500m-ds'
  and amount is distinct from 103821;

-- PP-FM-500M-JTM-MS  PRESTAN Professional Manikin Jaw Thrust Family Pack with CPR Feedback (Medium Skin)
update public.products
set amount = 120191,
    updated_at = now()
where id = 'sos-prestan-pp-fm-500m-jtm-ms'
  and amount is distinct from 120191;

-- PP-FM-500M-MS  PRESTAN Professional Manikin Family Pack with CPR Feedback (Medium Skin)
update public.products
set amount = 103821,
    updated_at = now()
where id = 'sos-prestan-pp-fm-500m-ms'
  and amount is distinct from 103821;

-- PP-FM-600M-DS  PRESTAN TAKE2 Kit with CPR Feedback (Dark Skin)
update public.products
set amount = 131945,
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ds'
  and amount is distinct from 131945;

-- PP-FM-600M-DS-02  PRESTAN TAKE2 Kit with CPR Feedback (Dark Skin)
update public.products
set amount = 131945,
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ds-02'
  and amount is distinct from 131945;

-- PP-FM-600M-MS  PRESTAN TAKE2 Kit with CPR Feedback (Medium Skin)
update public.products
set amount = 131945,
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ms'
  and amount is distinct from 131945;

-- PP-FM-600M-MS-02  PRESTAN TAKE2 Kit with CPR Feedback (Medium Skin)
update public.products
set amount = 131945,
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ms-02'
  and amount is distinct from 131945;

-- PP-FM-600M-MSDS  PRESTAN TAKE2 Diversity Kit with CPR Feedback
update public.products
set amount = 131945,
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-msds'
  and amount is distinct from 131945;

-- PP-FM-600M-MSDS-02  PRESTAN TAKE2 Diversity Kit with CPR Feedback
update public.products
set amount = 131945,
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-msds-02'
  and amount is distinct from 131945;

-- PP-FM-601M-MS  PRESTAN TAKE2 Kit with CPR Feedback
update public.products
set amount = 131945,
    updated_at = now()
where id = 'sos-prestan-pp-fm-601m-ms'
  and amount is distinct from 131945;

-- PP-FMP-300M-DE-MS  The PRESTAN Professional PLUS Collection consists of one (1) Pro PLUS Adult Manikin, one (1) Pro Child Manikin, and one 
update public.products
set amount = 66665,
    updated_at = now()
where id = 'sos-prestan-pp-fmp-300m-de-ms'
  and amount is distinct from 66665;

-- PP-FMP-300M-DS  The PRESTAN Professional PLUS Collection consists of one (1) Pro PLUS Adult Manikin, one (1) Pro Child Manikin, and one 
update public.products
set amount = 66665,
    updated_at = now()
where id = 'sos-prestan-pp-fmp-300m-ds'
  and amount is distinct from 66665;

-- PP-FMP-300M-MS  The PRESTAN Professional PLUS Collection consists of one (1) Pro PLUS Adult Manikin, one (1) Pro Child Manikin, and one 
update public.products
set amount = 66665,
    updated_at = now()
where id = 'sos-prestan-pp-fmp-300m-ms'
  and amount is distinct from 66665;

-- PP-IFS-50  PRESTAN Professional Infant Face Shields, 50-Pack
update public.products
set amount = 2386,
    updated_at = now()
where id = 'sos-prestan-pp-ifs-50'
  and amount is distinct from 2386;

-- PP-IM-100M-DS  PRESTAN Professional Infant Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 24520,
    updated_at = now()
where id = 'sos-prestan-pp-im-100m-ds'
  and amount is distinct from 24520;

-- PP-IM-100M-MS  PRESTAN Professional Infant Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 24520,
    updated_at = now()
where id = 'sos-prestan-pp-im-100m-ms'
  and amount is distinct from 24520;

-- PP-IM-400M-DS  PRESTAN Professional Infant Manikin with CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 93077,
    updated_at = now()
where id = 'sos-prestan-pp-im-400m-ds'
  and amount is distinct from 93077;

-- PP-IM-400M-MS  PRESTAN Professional Infant Manikin with CPR Feedback, 4-Pack (Medium Skin)
update public.products
set amount = 93077,
    updated_at = now()
where id = 'sos-prestan-pp-im-400m-ms'
  and amount is distinct from 93077;

-- PP-IM-400M-MSDS  PRESTAN Professional Infant Manikin Diversity Kit, 4-Pack (2 Medium Skin & Dark Skin)
update public.products
set amount = 93077,
    updated_at = now()
where id = 'sos-prestan-pp-im-400m-msds'
  and amount is distinct from 93077;

-- PP-IMASK-10  PRESTAN CPR Training Face Masks Infant, 10-Pack
update public.products
set amount = 4227,
    updated_at = now()
where id = 'sos-prestan-pp-imask-10'
  and amount is distinct from 4227;

-- PP-IMASK-ADT-10  PRESTAN CPR Training Face Mask Infant, 10-Pack with Rescue Mask Adaptors (individually wrapped), 10-Pack
update public.products
set amount = 4685,
    updated_at = now()
where id = 'sos-prestan-pp-imask-adt-10'
  and amount is distinct from 4685;

-- PP-INSTRKIT-1-DS  PRESTAN Professional Instructor Kit. Includes 2 Professional Adult Manikins, Dark Skin with CPR Feedback, 2 Professional
update public.products
set amount = 148995,
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ds'
  and amount is distinct from 148995;

-- PP-INSTRKIT-1-DS-02  PRESTAN Professional Instructor Kit. Includes 2 Professional Adult Manikins, Dark Skin with CPR Feedback, 2 Professional
update public.products
set amount = 148995,
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ds-02'
  and amount is distinct from 148995;

-- PP-INSTRKIT-1-MS  PRESTAN Professional Instructor Kit. Includes 2 Professional Adult Manikins, Medium Skin with CPR Feedback, 2 Profession
update public.products
set amount = 148995,
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ms'
  and amount is distinct from 148995;

-- PP-INSTRKIT-1-MS-02  PRESTAN Professional Instructor Kit. Includes 2 Professional Adult Manikins, Medium Skin with CPR Feedback, 2 Profession
update public.products
set amount = 148995,
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ms-02'
  and amount is distinct from 148995;

-- PP-INSTRKIT-1-MSDS  PRESTAN Professional Instructor Kit. Includes 2 Professional Adult Manikins, (1 Medium Skin/ 1 Dark Skin) with CPR Feedb
update public.products
set amount = 148995,
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-msds'
  and amount is distinct from 148995;

-- PP-INSTRKIT-1-MSDS-02  PRESTAN Professional Instructor Kit. Includes 2 Professional Adult Manikins, (1 Medium Skin/ 1 Dark Skin) with CPR Feedb
update public.products
set amount = 148995,
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-msds-02'
  and amount is distinct from 148995;

-- PP-IULM-100M-DS  PRESTAN Infant Ultralite Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 19774,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-100m-ds'
  and amount is distinct from 19774;

-- PP-IULM-100M-MS  PRESTAN Infant Ultralite Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 19774,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-100m-ms'
  and amount is distinct from 19774;

-- PP-IULM-1200M-DS  PRESTAN Infant Ultralite Manikin with CPR Feedback, 12-Pack (Dark Skin)
update public.products
set amount = 203809,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-1200m-ds'
  and amount is distinct from 203809;

-- PP-IULM-1200M-MS  PRESTAN Infant Ultralite Manikin with CPR Feedback, 12-Pack (Medium Skin)
update public.products
set amount = 203809,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-1200m-ms'
  and amount is distinct from 203809;

-- PP-IULM-1200M-MSDS  PRESTAN Infant Ultralite Manikin with CPR Feedback Diversity Kit, 12-Pack (6 Medium Skin & 6 Dark Skin)
update public.products
set amount = 203809,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-1200m-msds'
  and amount is distinct from 203809;

-- PP-IULM-400M-DS  PRESTAN Infant Ultralite Manikin with CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 70068,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-400m-ds'
  and amount is distinct from 70068;

-- PP-IULM-400M-MS  PRESTAN Infant Ultralite Manikin with CPR Feedback, 4-Pack (Medium Skin)
update public.products
set amount = 70068,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-400m-ms'
  and amount is distinct from 70068;

-- PP-IULM-400M-MSDS  PRESTAN Infant Ultralite Manikin with CPR Feedback Diversity Kit, 4-Pack (2 Medium Skin & 2 Dark Skin)
update public.products
set amount = 70068,
    updated_at = now()
where id = 'sos-prestan-pp-iulm-400m-msds'
  and amount is distinct from 70068;

-- PP-JTM-100M-DS  PRESTAN Professional Adult Jaw Thrust Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 31850,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-100m-ds'
  and amount is distinct from 31850;

-- PP-JTM-100M-MS  PRESTAN Professional Adult Jaw Thrust Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 31850,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-100m-ms'
  and amount is distinct from 31850;

-- PP-JTM-2000-1-DS  PRESTAN Professional Jaw Thrust Adult Series 2000 CPR Training Manikins Dark Skin (Includes Professional Adult Series 20
update public.products
set amount = 39123,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-1-ds'
  and amount is distinct from 39123;

-- PP-JTM-2000-1-MS  PRESTAN Professional Jaw Thrust Adult Series 2000 CPR Training Manikins (Includes Professional Adult Series 2000 Manikin
update public.products
set amount = 39123,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-1-ms'
  and amount is distinct from 39123;

-- PP-JTM-2000-4-DS  PRESTAN Professional Jaw Thrust Adult Series 2000 CPR Training Manikins Dark Skin (Includes 4 Professional Adult Series 
update public.products
set amount = 149574,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-4-ds'
  and amount is distinct from 149574;

-- PP-JTM-2000-4-MS  PRESTAN Professional Jaw Thrust Adult Series 2000 CPR Training Manikins Medium Skin (Includes 4 Professional Adult Serie
update public.products
set amount = 149574,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-4-ms'
  and amount is distinct from 149574;

-- PP-JTM-400M-DS  PRESTAN Professional Adult Jaw Thrust Manikin with CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 120532,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-400m-ds'
  and amount is distinct from 120532;

-- PP-JTM-400M-MS  PRESTAN Professional Adult Jaw Thrust Manikin with CPR Feedback, 4-Pack (Medium Skin)
update public.products
set amount = 120532,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-400m-ms'
  and amount is distinct from 120532;

-- PP-JTM-400M-MSDS  PRESTAN Professional Adult Jaw Thrust Diversity Kit CPR-AED Training Manikins 4-Pack (installed with Rate Monitor and De
update public.products
set amount = 120532,
    updated_at = now()
where id = 'sos-prestan-pp-jtm-400m-msds'
  and amount is distinct from 120532;

-- PP-KPAD-24  PRESTAN CPR Kneeling Pads, 24-Pack - Only configuration available from PRESTAN
update public.products
set amount = 12218,
    updated_at = now()
where id = 'sos-prestan-pp-kpad-24'
  and amount is distinct from 12218;

-- PP-UFS-50  PRESTAN Ultralite Face Shields, 50-Pack
update public.products
set amount = 2172,
    updated_at = now()
where id = 'sos-prestan-pp-ufs-50'
  and amount is distinct from 2172;

-- PP-ULFM-600M-DS  PRESTAN TAKE2 Ultralite Kit with CPR Feedback (Dark Skin)
update public.products
set amount = 111623,
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ds'
  and amount is distinct from 111623;

-- PP-ULFM-600M-MS  PRESTAN TAKE2 Ultralite Kit with CPR Feedback (Medium Skin)
update public.products
set amount = 111623,
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ms'
  and amount is distinct from 111623;

-- PP-ULFM-600M-MS-02  PRESTAN TAKE2 Ultralite Kit with CPR Feedback (Medium Skin)
update public.products
set amount = 111623,
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ms-02'
  and amount is distinct from 111623;

-- PP-ULFM-600M-MSDS  PRESTAN TAKE2 Ultralite Diversity Kit with CPR Feedback
update public.products
set amount = 111623,
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-msds'
  and amount is distinct from 111623;

-- PP-ULFM-600M-MSDS-02  PRESTAN TAKE2 Ultralite Diversity Kit with CPR Feedback
update public.products
set amount = 111623,
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-msds-02'
  and amount is distinct from 111623;

-- PP-ULM-100-DS  PRESTAN Ultralite Manikin without CPR Feedback, Single (Dark Skin)
update public.products
set amount = 17936,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100-ds'
  and amount is distinct from 17936;

-- PP-ULM-100-MS  PRESTAN Ultralite Manikin without CPR Feedback, Single (Medium Skin)
update public.products
set amount = 17936,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100-ms'
  and amount is distinct from 17936;

-- PP-ULM-100M-DS  PRESTAN Ultralite Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 20735,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100m-ds'
  and amount is distinct from 20735;

-- PP-ULM-100M-MS  PRESTAN Ultralite Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 20735,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100m-ms'
  and amount is distinct from 20735;

-- PP-ULM-1200-DS  PRESTAN Ultralite Manikin without CPR Feedback, 12-Pack (Dark Skin)
update public.products
set amount = 211702,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200-ds'
  and amount is distinct from 211702;

-- PP-ULM-1200-MS  PRESTAN Ultralite Manikin without CPR Feedback, 12-Pack (Medium Skin)
update public.products
set amount = 211702,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200-ms'
  and amount is distinct from 211702;

-- PP-ULM-1200-MSDS  PRESTAN Ultralite Manikin without CPR Feedback Diversity Kit, 12-Pack (6 Medium Skin & 6 Dark Skin)
update public.products
set amount = 211702,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200-msds'
  and amount is distinct from 211702;

-- PP-ULM-1200M-DS  PRESTAN Ultralite Manikin with CPR Feedback, 12-Pack (Dark Skin)
update public.products
set amount = 216636,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200m-ds'
  and amount is distinct from 216636;

-- PP-ULM-1200M-MS  PRESTAN Ultralite Manikin with CPR Feedback, 12-Pack (Medium Skin)
update public.products
set amount = 216636,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200m-ms'
  and amount is distinct from 216636;

-- PP-ULM-1200M-MSDS  PRESTAN Ultralite Manikin with CPR Feedback Diversity Kit, 12-Pack (6 Medium Skin & 6 Dark Skin)
update public.products
set amount = 216636,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200m-msds'
  and amount is distinct from 216636;

-- PP-ULM-400-DS  PRESTAN Ultralite Manikin without CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 70567,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400-ds'
  and amount is distinct from 70567;

-- PP-ULM-400-MS  PRESTAN Ultralite Manikin without CPR Feedback, 4-pack (Medium Skin)
update public.products
set amount = 72492,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400-ms'
  and amount is distinct from 72492;

-- PP-ULM-400-MSDS  PRESTAN Ultralite Manikin without CPR Feedback Diversity Kit, 4-Pack (2 Medium Skin & 2 Dark Skin)
update public.products
set amount = 72492,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400-msds'
  and amount is distinct from 72492;

-- PP-ULM-400M-DS  PRESTAN Ultralite Manikin with CPR Feedback, 4-Pack (Dark Skin)
update public.products
set amount = 73783,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400m-ds'
  and amount is distinct from 73783;

-- PP-ULM-400M-MS  PRESTAN Ultralite Manikin with CPR Feedback, 4-Pack (Medium Skin)
update public.products
set amount = 73783,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400m-ms'
  and amount is distinct from 73783;

-- PP-ULM-400M-MSDS  PRESTAN Ultralite Manikin with CPR Feedback Diversity Kit, 4-Pack (2 Medium Skin & 2 Dark Skin)
update public.products
set amount = 73783,
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400m-msds'
  and amount is distinct from 73783;

-- PP-UTPAD-1  AED Universal Adult/Child Replacement Training Pad Set (2 pads total)
update public.products
set amount = 3465,
    updated_at = now()
where id = 'sos-prestan-pp-utpad-1'
  and amount is distinct from 3465;

-- PP-UTPAD-4  AED Universal Adult/Child Replacement Training Pad Set, 4-Pack (8 pads total)
update public.products
set amount = 13184,
    updated_at = now()
where id = 'sos-prestan-pp-utpad-4'
  and amount is distinct from 13184;

-- PP-VALB-50  PRESTAN Professional Adult Series 2000 Manikin Ventilation Lung Bag, 50-Pack
update public.products
set amount = 11158,
    updated_at = now()
where id = 'sos-prestan-pp-valb-50'
  and amount is distinct from 11158;

-- RPP-ABODY-1M-DS  Torso Assembly for PRESTAN Professional Adult Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 26730,
    updated_at = now()
where id = 'sos-prestan-rpp-abody-1m-ds'
  and amount is distinct from 26730;

-- RPP-ABODY-1M-MS  Torso Assembly for PRESTAN Professional Adult Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 26730,
    updated_at = now()
where id = 'sos-prestan-rpp-abody-1m-ms'
  and amount is distinct from 26730;

-- RPP-ACASE2-1  Dual-Graphic Training Pads Storage Case for use with the PRESTAN Professional AED Trainer PLUS
update public.products
set amount = 1104,
    updated_at = now()
where id = 'sos-prestan-rpp-acase2-1'
  and amount is distinct from 1104;

-- RPP-ACLICK-1  Clicker for the PRESTAN Professional Adult Manikin, Single
update public.products
set amount = 2033,
    updated_at = now()
where id = 'sos-prestan-rpp-aclick-1'
  and amount is distinct from 2033;

-- RPP-ACLICK-4  Clicker for the PRESTAN Professional Adult Manikin, 4-Pack
update public.products
set amount = 8712,
    updated_at = now()
where id = 'sos-prestan-rpp-aclick-4'
  and amount is distinct from 8712;

-- RPP-AEDT2-CABLE  Replacement Cable Assembly for PRESTAN Professional AED Trainer PLUS
update public.products
set amount = 1238,
    updated_at = now()
where id = 'sos-prestan-rpp-aedt2-cable'
  and amount is distinct from 1238;

-- RPP-AEDUT-CABLE  Replacement Cable Assembly for the PRESTAN AED UltraTrainer
update public.products
set amount = 1238,
    updated_at = now()
where id = 'sos-prestan-rpp-aedut-cable'
  and amount is distinct from 1238;

-- RPP-AEDUT-TRAY  Replacement Pad Storage Tray for the PRESTAN AED UltraTrainer
update public.products
set amount = 1238,
    updated_at = now()
where id = 'sos-prestan-rpp-aedut-tray'
  and amount is distinct from 1238;

-- RPP-AFACE-4-DS  Face Skin Replacement for PRESTAN Professional Adult Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 8514,
    updated_at = now()
where id = 'sos-prestan-rpp-aface-4-ds'
  and amount is distinct from 8514;

-- RPP-AFACE-4-MS  Face Skin Replacement for PRESTAN Professional Adult Manikin
update public.products
set amount = 8514,
    updated_at = now()
where id = 'sos-prestan-rpp-aface-4-ms'
  and amount is distinct from 8514;

-- RPP-AFRAME-1  Frame for PRESTAN Professional Adult Manikin
update public.products
set amount = 4554,
    updated_at = now()
where id = 'sos-prestan-rpp-aframe-1'
  and amount is distinct from 4554;

-- RPP-AFSKIN-2-DS  Replacement Adult Female Dark Skin for the PRESTAN Professional Adult Female Manikin, 2-Pack
update public.products
set amount = 14269,
    updated_at = now()
where id = 'sos-prestan-rpp-afskin-2-ds'
  and amount is distinct from 14269;

-- RPP-AFSKIN-2-MS  Replacement Adult Female Medium Skin for the PRESTAN Professional Adult Female Manikin, 2-Pack
update public.products
set amount = 14269,
    updated_at = now()
where id = 'sos-prestan-rpp-afskin-2-ms'
  and amount is distinct from 14269;

-- RPP-AHEAD-1-DS  Head Assembly for PRESTAN Professional Adult Manikin, Single (Dark Skin)
update public.products
set amount = 13266,
    updated_at = now()
where id = 'sos-prestan-rpp-ahead-1-ds'
  and amount is distinct from 13266;

-- RPP-AHEAD-1-MS  Head Assembly for PRESTAN Professional Adult Manikin, Single (Medium Skin)
update public.products
set amount = 13266,
    updated_at = now()
where id = 'sos-prestan-rpp-ahead-1-ms'
  and amount is distinct from 13266;

-- RPP-AMON-1  Monitor for PRESTAN Professional Adult Manikin, Single
update public.products
set amount = 7022,
    updated_at = now()
where id = 'sos-prestan-rpp-amon-1'
  and amount is distinct from 7022;

-- RPP-AMON-4  Monitor for the PRESTAN Professional Adult Manikin, 4-Pack
update public.products
set amount = 28090,
    updated_at = now()
where id = 'sos-prestan-rpp-amon-4'
  and amount is distinct from 28090;

-- RPP-APLATE-1  Compression Assembly for PRESTAN Professional Adult Manikin
update public.products
set amount = 3643,
    updated_at = now()
where id = 'sos-prestan-rpp-aplate-1'
  and amount is distinct from 3643;

-- RPP-ASKIN-4-DS  Torso Skin Replacement for PRESTAN Professional Adult Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 31020,
    updated_at = now()
where id = 'sos-prestan-rpp-askin-4-ds'
  and amount is distinct from 31020;

-- RPP-ASKIN-4-MS  Torso Skin Replacement for PRESTAN Professional Adult Manikin, 4-Pack (Medium Skin)
update public.products
set amount = 31020,
    updated_at = now()
where id = 'sos-prestan-rpp-askin-4-ms'
  and amount is distinct from 31020;

-- RPP-CBODY-1M-DS  Torso Assembly for PRESTAN Professional Child Manikin with CPR Feedback, Single (Dark Skin)
update public.products
set amount = 26730,
    updated_at = now()
where id = 'sos-prestan-rpp-cbody-1m-ds'
  and amount is distinct from 26730;

-- RPP-CBODY-1M-MS  Torso Assembly for PRESTAN Professional Child Manikin with CPR Feedback, Single (Medium Skin)
update public.products
set amount = 26730,
    updated_at = now()
where id = 'sos-prestan-rpp-cbody-1m-ms'
  and amount is distinct from 26730;

-- RPP-CCLICK-1  Clicker for PRESTAN Professional Child Manikin, Single
update public.products
set amount = 2033,
    updated_at = now()
where id = 'sos-prestan-rpp-cclick-1'
  and amount is distinct from 2033;

-- RPP-CCLICK-4  Clicker for PRESTAN Professional Child Manikin, 4-Pack
update public.products
set amount = 10890,
    updated_at = now()
where id = 'sos-prestan-rpp-cclick-4'
  and amount is distinct from 10890;

-- RPP-CFACE-4-DS  Face Skin Replacement for PRESTAN Professional Child Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 8514,
    updated_at = now()
where id = 'sos-prestan-rpp-cface-4-ds'
  and amount is distinct from 8514;

-- RPP-CFACE-4-MS  Face Skin Replacement for PRESTAN Professional Child Manikin, 4-Pack (Medium Skin)
update public.products
set amount = 8514,
    updated_at = now()
where id = 'sos-prestan-rpp-cface-4-ms'
  and amount is distinct from 8514;

-- RPP-CHEAD-1-DS  Head Assembly for PRESTAN Professional Child Manikin, Single (Dark Skin)
update public.products
set amount = 12566,
    updated_at = now()
where id = 'sos-prestan-rpp-chead-1-ds'
  and amount is distinct from 12566;

-- RPP-CHEAD-1-MS  Head Assembly for PRESTAN Professional Child Manikin, Single (Medium Skin)
update public.products
set amount = 12566,
    updated_at = now()
where id = 'sos-prestan-rpp-chead-1-ms'
  and amount is distinct from 12566;

-- RPP-CMON-1  Monitor for PRESTAN Professional Child Manikin, Single
update public.products
set amount = 7022,
    updated_at = now()
where id = 'sos-prestan-rpp-cmon-1'
  and amount is distinct from 7022;

-- RPP-CMON-4  Monitor for the PRESTAN Professional Child Manikin, 4-Pack
update public.products
set amount = 25080,
    updated_at = now()
where id = 'sos-prestan-rpp-cmon-4'
  and amount is distinct from 25080;

-- RPP-CPLATE-1  Compression Assembly for PRESTAN Professional Child Manikin
update public.products
set amount = 3795,
    updated_at = now()
where id = 'sos-prestan-rpp-cplate-1'
  and amount is distinct from 3795;

-- RPP-CSKIN-4-DS  Torso Skin Replacement for PRESTAN Professional Child Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 14190,
    updated_at = now()
where id = 'sos-prestan-rpp-cskin-4-ds'
  and amount is distinct from 14190;

-- RPP-CSKIN-4-MS  Torso Skin Replacement for PRESTAN Professional Child Manikin, 4-Pack (Medium Skin)
update public.products
set amount = 14190,
    updated_at = now()
where id = 'sos-prestan-rpp-cskin-4-ms'
  and amount is distinct from 14190;

-- RPP-ICLICK-1  Clicker for PRESTAN Professional Infant Manikin, Single
update public.products
set amount = 2218,
    updated_at = now()
where id = 'sos-prestan-rpp-iclick-1'
  and amount is distinct from 2218;

-- RPP-ICLICK-4  Clicker for PRESTAN Professional Infant Manikin, 4-Pack
update public.products
set amount = 8712,
    updated_at = now()
where id = 'sos-prestan-rpp-iclick-4'
  and amount is distinct from 8712;

-- RPP-IFACE-4-DS  Face Skin Replacement for PRESTAN Professional Infant Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-rpp-iface-4-ds'
  and amount is distinct from 6098;

-- RPP-IFACE-4-MS  Face Skin Replacement for PRESTAN Professional Infant Manikin, 4-Pack (Medium Skin)
update public.products
set amount = 6098,
    updated_at = now()
where id = 'sos-prestan-rpp-iface-4-ms'
  and amount is distinct from 6098;

-- RPP-IFOAM-1  Chest Foam Replacement for PRESTAN Professional Infant Manikin, Single
update public.products
set amount = 2393,
    updated_at = now()
where id = 'sos-prestan-rpp-ifoam-1'
  and amount is distinct from 2393;

-- RPP-IFOAM-4  Chest Foam Replacement for PRESTAN Professional Infant Manikin, 4-Pack
update public.products
set amount = 9570,
    updated_at = now()
where id = 'sos-prestan-rpp-ifoam-4'
  and amount is distinct from 9570;

-- RPP-IMON-1  Monitor for the PRESTAN Professional Infant Manikin, Single
update public.products
set amount = 6521,
    updated_at = now()
where id = 'sos-prestan-rpp-imon-1'
  and amount is distinct from 6521;

-- RPP-IMON-4  Monitor for the PRESTAN Professional Infant Manikin, 4-Pack
update public.products
set amount = 26083,
    updated_at = now()
where id = 'sos-prestan-rpp-imon-4'
  and amount is distinct from 26083;

-- RPP-ISKIN-4-DS  Torso Skin Replacement for PRESTAN Professional Infant Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 16830,
    updated_at = now()
where id = 'sos-prestan-rpp-iskin-4-ds'
  and amount is distinct from 16830;

-- RPP-ISKIN-4-MS  Torso Skin Replacement for PRESTAN Professional Infant Manikin, 4-Pack (Medium Skin)
update public.products
set amount = 16830,
    updated_at = now()
where id = 'sos-prestan-rpp-iskin-4-ms'
  and amount is distinct from 16830;

-- RPP-JTFACE-4-DS  Face Skin Replacement for PRESTAN Professional Adult Jaw Thrust Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 8316,
    updated_at = now()
where id = 'sos-prestan-rpp-jtface-4-ds'
  and amount is distinct from 8316;

-- RPP-JTFACE-4-MS  Face Skin Replacement for PRESTAN Professional Adult Jaw Thrust Manikin, 4-Pack (Medium Skin)
update public.products
set amount = 8316,
    updated_at = now()
where id = 'sos-prestan-rpp-jtface-4-ms'
  and amount is distinct from 8316;

-- RPP-JTHEAD-1-DS  Jaw Thrust Head Assembly for PRESTAN Professional Adult Manikin, Single (Dark Skin)
update public.products
set amount = 19404,
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-1-ds'
  and amount is distinct from 19404;

-- RPP-JTHEAD-1-MS  Jaw Thrust Head Assembly for PRESTAN Professional Adult Manikin, Single (Medium Skin)
update public.products
set amount = 19404,
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-1-ms'
  and amount is distinct from 19404;

-- RPP-JTHEAD-4-DS  Jaw Thrust Head Assembly for PRESTAN Professional Adult Manikin, 4-Pack (Dark Skin)
update public.products
set amount = 66924,
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-4-ds'
  and amount is distinct from 66924;

-- RPP-JTHEAD-4-MS  Jaw Thrust Head Assembly for PRESTAN Professional Adult Manikin, 4-Pack (Medium Skin)
update public.products
set amount = 66924,
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-4-ms'
  and amount is distinct from 66924;

-- RPP-ULBODY-1-DS  Torso Assembly for PRESTAN Ultralite Manikin, Single (Dark Skin)
update public.products
set amount = 8723,
    updated_at = now()
where id = 'sos-prestan-rpp-ulbody-1-ds'
  and amount is distinct from 8723;

-- RPP-ULBODY-1-MS  Torso Assembly for PRESTAN Ultralite Manikin, Single (Medium Skin)
update public.products
set amount = 8723,
    updated_at = now()
where id = 'sos-prestan-rpp-ulbody-1-ms'
  and amount is distinct from 8723;

-- RPP-ULCABLE-1-MS  Replacement Cable Assembly for PRESTAN Ultralite Manikin with CPR Feedback
update public.products
set amount = 2970,
    updated_at = now()
where id = 'sos-prestan-rpp-ulcable-1-ms'
  and amount is distinct from 2970;

-- RPP-ULHEAD-1-DS  Head Assembly for PRESTAN Ultralite Manikin, Single (Dark Skin)
update public.products
set amount = 6105,
    updated_at = now()
where id = 'sos-prestan-rpp-ulhead-1-ds'
  and amount is distinct from 6105;

-- RPP-ULHEAD-1-MS  Head Assembly for PRESTAN Ultralite Manikin, Single (Medium Skin)
update public.products
set amount = 6105,
    updated_at = now()
where id = 'sos-prestan-rpp-ulhead-1-ms'
  and amount is distinct from 6105;

-- RPP-ULPISTON-1-MS  Piston Replacement without CPR Feedback for PRESTAN Ultralite Manikin, Single
update public.products
set amount = 2574,
    updated_at = now()
where id = 'sos-prestan-rpp-ulpiston-1-ms'
  and amount is distinct from 2574;

-- RPP-ULPISTON-4-MS  Piston Replacement without CPR Feedback for PRESTAN Ultralite Manikin, 4-Pack
update public.products
set amount = 12276,
    updated_at = now()
where id = 'sos-prestan-rpp-ulpiston-4-ms'
  and amount is distinct from 12276;

-- RPP-ULPISTONM-1-MS  Piston Replacement with CPR Feedback for PRESTAN Ultralite Manikin, Single
update public.products
set amount = 12276,
    updated_at = now()
where id = 'sos-prestan-rpp-ulpistonm-1-ms'
  and amount is distinct from 12276;

-- RPP-ULPISTONM-4-MS  Piston Replacement with CPR Feedback for PRESTAN Ultralite Manikin, 4-Pack
update public.products
set amount = 45540,
    updated_at = now()
where id = 'sos-prestan-rpp-ulpistonm-4-ms'
  and amount is distinct from 45540;

commit;
