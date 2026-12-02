# Price verification

Generated 2026-11-27T18:18:52.231Z.

Sheet prices are the imported amounts in `config/sos-catalogue.json` for `catalogue` `aed` (SOS AED MAP, June 2026) and `prestan` (Prestan Canadian MSRP/MAP, 2025). The Excel workbooks are not in this repository; those imported amounts are the sheet record. sostor.com prices are the current `products.json` variant price when one SKU matches, otherwise the stored comparison in `data/catalogue/import-report.json` for sheet items only.

## Counts

- Confirmed: 1435
- Mismatched: 0
- Unverifiable: 142
- Supply items that exist only on sostor.com (not on the AED or Prestan sheets): 1294

A price is confirmed when the sheet amount and the sostor.com amount are the same integer number of cents, when a supply item's current sostor.com SKU price equals the stored amount, or when `config/price-overrides.json` names the part. An owner override stays confirmed if sostor.com later differs. If sostor.com rises above the override, this report says so and the override price stays.

## Mismatches

None. The nine former mismatches are owner overrides below.

## Owner overrides

On Nov 27, 2026 the owner decided to use the higher price. Each row keeps the chosen price and stays confirmed. `scripts/verify-sostor-prices.js` reads `config/price-overrides.json` and does not return these parts to the mismatch list. If a later sostor.com price is above the override, it is reported in the next section and the override price is left in place.

- `A0561` Mediana Pads: old $84.99, new $84.99, source sheet. The other price was sostor.com $84.00.
- `PAD-PAK-01` HeartSine Adult Pad/Battery Pack: old $297.00, new $297.00, source sheet. The other price was sostor.com $272.00.
- `PAD-PAK-02` HeartSine Child Pad/Battery Pack: old $316.00, new $316.00, source sheet. The other price was sostor.com $297.00.
- `PP-FM-300M-MS` PRESTAN Professional Manikin Collection with CPR Feedback (Medium Skin): old $612.48, new $612.48, source sheet. The other price was sostor.com $612.46.
- `PP-IFS-50` PRESTAN Professional Infant Face Shields, 50-Pack: old $22.30, new $22.30, source sheet. The other price was sostor.com $22.29.
- `PP-ULM-100-DS` PRESTAN Ultralite Manikin without CPR Feedback, Single (Dark Skin): old $158.73, new $158.73, source sheet. The other price was sostor.com $148.50.
- `S04891` Irrigation Solution/Sodium Chloride/0.9% 500m: old $6.50, new $9.95, source sostor.com. The other price was the stored catalogue amount $6.50.
- `S08304` Coban, Self-Adherent Wrap, 4": old $6.25, new $8.25, source sostor.com. The other price was the stored catalogue amount $6.25.
- `S03200` Fabric Detectable Bandages, Large Patch: old $10.95, new $11.50, source sostor.com. The other price was the stored catalogue amount $10.95.

## sostor.com above an owner override

None.

## Unverifiable

142 items. The first 40 are listed. The rest are the same kind of gap: no unique sostor.com price, or no sheet price.

- `99512-000730` Stryker CR2, Semi-Auto, Eng/French  WIFI. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `M5066A R01 (with case & spare pads)` Philips OnSite. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `10077-PPS` CPR Practice Shields on Roll (boxed), 36-Count. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `10138-10-DS` Ear Pin Replacement for PRESTAN Professional Adult Manikin, 10-Pack (Dark Skin). The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `10138-10-MS` Ear Pin Replacement for PRESTAN Professional Adult Manikin, 10-Pack (Medium Skin). The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `10402-10` Rate Monitor Diaper Cover Replacement for PRESTAN Professional Infant Manikin, 10-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `10403-10` Diaper Cover Replacement without Rate Monitor for PRESTAN Professional Infant Manikin, 10-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11276` Blue Carry Bag for PRESTAN Ultralite Piston without CPR Feedback, 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11395` Blue Carry Bag for PRESTAN Professional Child Manikin, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11399` Blue Carry Bag for PRESTAN Professional Manikin Family Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11400` Blue Carry Bag for PRESTAN Professional Manikin Collection. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11401` Blue Carry Bag for PRESTAN Professional AED Trainer, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11422` Blue Carry Bag for PRESTAN Professional Adult Jaw Thrust Manikin, 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11678` Blue Carry Bag for PRESTAN UltraTrainer Single Bag. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11806` Blue Carry Bag for PRESTAN UltraTrainer 4-Pack Bag. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11548` Pro+ Series 2000 Adult Single Carry Bag. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11621` Pro+ Series 2000 Adult 4-Pack Carry Bag. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `11909` Blue Carry Bag for PRESTAN Ultralite Manikin, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `12735` Blue Carry Bag for PRESTAN Professional Adult Series 2000 Manikin, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `12737` Blue Carry Bag for PRESTAN Professional Adult Series 2000 Manikin, 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13040` Blue Carry Bag for the PRESTAN Infant Ultralite 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13041` Blue Carry Bag for the PRESTAN Infant Ultralite 12-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13042` Blue Carry Bag for the PRESTAN Infant Ultralite Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13128` Blue Carry Bag for the PRESTAN Professional TAKE2. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13209` Blue Carry Bag for the PRESTAN PRO PLUS Adult Manikin Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13213` Blue Carry Bag for the PRESTAN PRO PLUS Adult Manikin 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13214` Blue Carry Bag for the PRESTAN PRO PLUS Adult Manikin Collection. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13266` Blue Carry Bag for the PRESTAN Instructor Kit - Trolley Bag. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13274` Blue Carry Bag for PRESTAN Professional Female Adult Manikin, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `13275` Blue Carry Bag for the PRESTAN Professional Female Manikin 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDT2-101` PRESTAN Professional AED Trainer PLUS with English/Spanish Module, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDT2-101-M` Language Module for PRESTAN Professional AED Trainer PLUS – English/Spanish. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDT2-102-M` Language Module for PRESTAN Professional AED Trainer PLUS – English/French. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDT2-401` PRESTAN Professional AED Trainer PLUS with English/Spanish Module, 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDT2-401-M` Language Module for PRESTAN Professional AED Trainer PLUS. 4-Pack – English/Spanish. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDT2-KIT-101` PRESTAN Professional AED Trainer PLUS Kit with English/Spanish Module, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDUT-101` PRESTAN AED UltraTrainer with English/Spanish Languages, Single. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDUT-101-D` Programming Dongle for PRESTAN AED UltraTrainer with English/Spanish Languages. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDUT-102-D` Programming Dongle for PRESTAN AED UltraTrainer with English/French Languages. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
- `PP-AEDUT-401` PRESTAN AED UltraTrainer with English/Spanish Languages, 4-Pack. The item is on the SOS sheet in config/sos-catalogue.json, but neither the current sostor.com catalogue nor the stored sostor comparison has a unique price for this part.
