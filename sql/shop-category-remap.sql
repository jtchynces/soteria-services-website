-- Shop category remap for existing product rows.
-- Josh runs this by hand in the Supabase SQL editor. Do not apply it from CI.
-- Safe to run more than once: a row is updated only when its category differs.
-- Does not change prices, inventory, checkout flags, or enabled state.

begin;

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-bear-travelling'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-bear-working'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-bloodborne'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-confined'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-dogs-cats'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-fire'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-h2s'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-lockout'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-medical-terminology'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-opioid'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-pfa-caring'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-pfa-self-care'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-ppe'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-tdg'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-tdg-energy'
  and category is distinct from 'Online Courses';

update public.products
set category = 'Online Courses',
    updated_at = now()
where id = 'crc-online-whmis-2015'
  and category is distinct from 'Online Courses';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-11101-000021'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-11141-000165'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-8000-0807-01'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-861304-r01-w-case-and-2-sets-of-pads'
  and category is distinct from 'AEDs';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-8900-000280'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-8900-0800-01'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-8900-0810-01'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-9131'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-9146'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-989803139261'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-99512-000730'
  and category is distinct from 'AEDs';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-99512-000732'
  and category is distinct from 'AEDs';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-a0561'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Cabinets & Accessories',
    updated_at = now()
where id = 'sos-aed-a0565'
  and category is distinct from 'AED Cabinets & Accessories';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-a16m'
  and category is distinct from 'AEDs';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-dcf-200'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-dcf-2003'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-dcf-e100'
  and category is distinct from 'AEDs';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-dcf-e2310pca'
  and category is distinct from 'AEDs';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-ddp-100'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-ddp-2002'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-ddp-200p'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-g5s-90c-or-g5a-90c'
  and category is distinct from 'AEDs';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-m5066a-c01-with-case'
  and category is distinct from 'AEDs';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-aed-m5066a-r01-with-case-and-spare-pads'
  and category is distinct from 'AEDs';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-m5070a'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-m5071a'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-m5072a'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-m6098-0'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-pad-pak-01'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-pad-pak-02'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-xbtaed001a'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-xelaed001c'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-xelaed002c'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-aed-xelaed003c'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-defibtech-lifeline'
  and category is distinct from 'AEDs';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-lifeline-view'
  and category is distinct from 'AEDs';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-lifeline-view-adult-pads'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-10076-ppa-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-10077-pps'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-10138-10-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-10138-10-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-10402-10'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-10403-10'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11275'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-11276'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11393'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11394'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11395'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11396'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11397'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11398'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11399'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11400'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-11401'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-11402'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11421'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11422'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-11548'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-11621'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11643'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-11678'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-11806'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-11909'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-12735'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-12737'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-13040'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-13041'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-13042'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-13128'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-13209'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-13213'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-13214'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-13266'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-13274'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-13275'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-acshirt-4'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-100-r'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-101'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-101-m'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-102'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-102-m'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-400-r'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-401'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-401-m'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-402'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-402-m'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedt2-kit-101'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedut-101'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedut-101-d'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedut-102'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedut-102-d'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedut-401'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-aedut-402'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-afm-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-afm-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-afm-400m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-afm-400m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-afm-400m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-afs-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-alb-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-2000-1-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-2000-1-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-2000-4-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-2000-4-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-400m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-400m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-am-400m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-amask-10'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-amask-adt-10'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-de-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-de-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-amp-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-de-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-amp-400m-msds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-apfs-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-de-ds'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-de-ms'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-ds'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aphead-1-ms'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aphead-4-de-ms'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aphead-4-ds'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aphead-4-ms'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-aplb-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-cfs-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-clb-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-cm-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-cm-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-cm-400m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-cm-400m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-cm-400m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-fa-1-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-fa-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-fa-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-fa-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-300m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-300m-jtm-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-300m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-500m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-500m-jtm-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-500m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ds-02'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-ms-02'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-600m-msds-02'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-fm-601m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-fmp-300m-de-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-fmp-300m-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-fmp-300m-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-ifs-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-ilb-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-im-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-im-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-im-400m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-im-400m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-im-400m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-imask-10'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-imask-adt-10'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ds-02'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ms-02'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-ms-03'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-msds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-instrkit-1-msds-02'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-ishirt-4'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-1200m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-1200m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-1200m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-400m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-400m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-iulm-400m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-1-ds'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-1-ms'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-4-ds'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-2000-4-ms'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-400m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-400m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-jtm-400m-msds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-pp-kpad-24'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-ufs-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-ulb-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ms-02'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ms-06'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ms-11'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-ms-21'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulfm-600m-msds-02'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-100m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-1200m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400m-ds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400m-ms'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-pp-ulm-400m-msds'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-utpad-1'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-pp-utpad-4'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-prestan-pp-valb-50'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-aaok2000-1'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-aaok2000-4'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-abody-1m-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-abody-1m-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-rpp-acase2-1'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-aclick-1'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-aclick-4'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-rpp-aedt2-cable'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-rpp-aedut-cable'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-prestan-rpp-aedut-tray'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-aface-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-aface-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-rpp-aframe-1'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-afskin-2-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-afskin-2-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ahead-1-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ahead-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-rpp-amon-1'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-rpp-amon-4'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-aplate-1'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-askin-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-askin-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cbody-1m-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cbody-1m-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cclick-1'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cclick-4'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cface-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cface-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-chead-1-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-chead-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-rpp-cmon-1'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-rpp-cmon-4'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cplate-1'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cskin-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-cskin-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-iclick-1'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-iclick-4'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-iface-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-iface-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ifoam-1'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ifoam-4'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-rpp-imon-1'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-prestan-rpp-imon-4'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-iskin-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-iskin-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-jtface-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-jtface-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-1-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-4-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-jthead-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulbody-1-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulbody-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulcable-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulhead-1-ds'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulhead-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulpiston-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulpiston-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulpistonm-1-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-prestan-rpp-ulpistonm-4-ms'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-01as9500'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-01mb3200-mo-c'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-01rb2020-r'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-02sc4301'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-02sc4301-c'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-1469'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-5850'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-5979'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-6707148'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-6707180'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-6767180'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-7268'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-7322'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-80163282'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-032-84245772'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-044-021-130'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-044-022-901'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-063-03100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-097-cancpr'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-100906721'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-100c'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-1011993'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-10138-10-ms-39328674578507'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-104-1820nl'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-104-1824nl'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-107-100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-108-000-281-106'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-108-980100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-108-980300'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-108-980400'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-108-980500'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-111-1950s'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-11100-000009'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-web-11250-000075'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-116-112-212'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-12-0242-000'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-web-123-01050'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-web-129-01050'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-12e91001'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-12e93106'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-12e93201'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-12e93203'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-12g221501'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-12g22521n-33061815418955'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-web-133-01050'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-web-134-01050'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-13414'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-web-136-01050'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-1403'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-140s69131'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-140sc49132'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-141-402'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-148-1000-10-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-148-1000-11-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-148-1000-7-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-148-1000-8-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-148-1000-9-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-14gpvce'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-14rr'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-150-00-11-10-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-150-00-11-7-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-150-00-11-8-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-150-00-11-9-cn'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-1520'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-15f14494'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-15f14879'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-15f158-t-lpo'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-15r100-l-00'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-15r100-m-00'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-020-508'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-108-400'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-112-200'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-116-855'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-500-510'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-500-511'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-568-232'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-162-595-136'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-162-745-414'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-03000'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-163-04900'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-05075-005'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-11710'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-5082-12h'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-5082-23h'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-5082-45'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-52434-u'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-72200'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-163-7670-01'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-16h48103u'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-16l26506'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-171-af1800-size-7'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-171-af1800-size-9'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-17mp3065'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-1825nl'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-189-135800'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-189-4408'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-189-7708'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-189-9623-810p'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-189-ucc100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-1890'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-19pe-dc-44'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-19tm-150-11'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-1sths60'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-2030'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-web-20311'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-204-0010'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-20656'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-20gog16645'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-211-116-860'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-211-40006'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-211-40007'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-211-ctmb'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-211-ed3640tt-w'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-211-ed4060tt-w'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-211-ed4072'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-211-ed4072ttt-w'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-211-p751018'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-211-pc2130tp-w'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-22109'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-222-1820'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-232-v97-36'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-236-m5802'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-238-113-ch'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-247-31002184'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-mnsvs21b18'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-nn-1838r'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-nn-2338r'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-sg3-2516'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-sr-sfa1832a'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-sr-sfa2032a'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-sr-sfa2225a'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-ss-03l'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-ss-10l'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-ss-20l2'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-ss-20s2'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-ss-60l'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-280-sv-s21bls'
  and category is distinct from 'Training courses';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-svs21bl'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280-svs23bl'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280sg203l2-5'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-280ss03l2138'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-287-116'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-291-8102'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-3000'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-3000-p'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-3000s'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-web-30320000001130062'
  and category is distinct from 'AEDs';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-302830'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305122'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305180'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305196'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305270'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305759'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305760'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305761'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305762'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305763'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305764'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305765'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305766'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305779'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305781'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305782'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305784'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305787'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305789'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305901'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305904'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-305945'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-306575'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-309572'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-367341'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-367342'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-367344'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-367988'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-368608'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-368652'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-368653'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381123'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381134'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381144'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381154'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381244'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381444'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381708'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381823'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381834'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381854'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-308-381867'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-318-051383'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-318-314187'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-318-408724'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-318-538124'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-318-633750'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-320-mds131040'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-320-mds198416'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-320-mds9410'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-325-rb351'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-325-rk350e'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-325-scark8000e'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-325-tf6810'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-325-tm1601a'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-333-367297'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-333-381223'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-333-381244'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-345-90103'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-348-21-400'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-355-1624w'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-355-r1541'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-355-r1542'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-368-4007'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-368-403379'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-368-4812'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-382287bd'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-397-9651'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-3m16004'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-3m8577'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-4000-f'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-4010'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-402-716'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-4025'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-4050'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-414-v1415-15'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-414l8002'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-416-15310'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-430-112080075'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-430-112080080'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-430-1224100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-430-12400003'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-430-12470006'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-43040-10'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-450-30l'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-450-30r'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-451-604b'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-453-180020'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-453-sn2558'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-45i-604ph'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-461-ts700rp'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-46727-32987828191307'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-4900'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-501-00l'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-501-00r'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-504-lub035'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-510-1205'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-510-8888492041'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-531-15401552'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-533-2n8374'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-533-jb1323'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-533-jc8519'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-549-64938-009'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-553-10310483'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-553-2309'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-553-2855u'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-web-574-ecr2032bp'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-585-4887010'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-5co2'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-6100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-651-ca74020'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-651-ca74020-012'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-651-ca74020-056'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-654-450kl'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-6648-050'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Wheelchairs & Evacuation Chairs',
    updated_at = now()
where id = 'sos-web-700-855'
  and category is distinct from 'Wheelchairs & Evacuation Chairs';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-7000-mvp'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-70040'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-70041'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-70042'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-70043'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-70048'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Wheelchairs & Evacuation Chairs',
    updated_at = now()
where id = 'sos-web-700625'
  and category is distinct from 'Wheelchairs & Evacuation Chairs';

update public.products
set category = 'Wheelchairs & Evacuation Chairs',
    updated_at = now()
where id = 'sos-web-700631'
  and category is distinct from 'Wheelchairs & Evacuation Chairs';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-7091'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-711-11893467119'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-711-1203479'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-72008'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-72008-24'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-43060-10'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-43070-10'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-43080-10'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-43090-10'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-43090-50'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-43100-50'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-5110ns'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-602in'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-720'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-760-11abk'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-760-12xbk'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-760-71bk'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-728-760-9cbk'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-769002'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-773006'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-78001'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-78001-32976756146251'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-78005-32976415850571'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-78006'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-78007'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-80-0057-01'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-80-1600-15'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-80-1600-1bn'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-80-1600-2bn'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-80-1689-0'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'AED Cabinets & Accessories',
    updated_at = now()
where id = 'sos-web-8000-001251-33014945873995'
  and category is distinct from 'AED Cabinets & Accessories';

update public.products
set category = 'AED Cabinets & Accessories',
    updated_at = now()
where id = 'sos-web-8000-001280'
  and category is distinct from 'AED Cabinets & Accessories';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-web-8019-0535-01'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AED Trainers',
    updated_at = now()
where id = 'sos-web-8028-000014'
  and category is distinct from 'AED Trainers';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-81ck-0427-0'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-81csa-0002-0r'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-820-80221'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-web-8200-000100-01'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-88-07'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-8881833310'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-web-8900-000285'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-8900-0400'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-9001'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Dental Office Supplies',
    updated_at = now()
where id = 'sos-web-90520'
  and category is distinct from 'Dental Office Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-90538'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-90801'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-91001'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-95130'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-980010'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-web-989803139301'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-web-99425-000025'
  and category is distinct from 'AEDs';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-a5000'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-a5060'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-a5065'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-a610s'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-a89r010000'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-a93-24075'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-a985002'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ab1203'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ab600fr'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ab600fy'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-abe1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-abl1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-abs1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-web-actarl'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-aey1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-ahn1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-ahs1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-allerject'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-allerject-child-39557224595531'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-ami-uvg'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-amu1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-aph1100'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-apron-y'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-aps-orad-ss1'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-b2025c'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-b2025f'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-b26112'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-b370'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-bag'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bag-l'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bag-s'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-binder-2'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-binder-3'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-web-boh100'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-boson'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bp755can'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-br7-t2mdp'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-br714105'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-br7141400'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-br7171af1800'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-br7261104'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-br7451604'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-br7451t2mdp'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bs100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bs150'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bs1500'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bs200'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bstap'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-bump'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-c12-400a-9690'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-c30700'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-c5614v17'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-c5624v17'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-c5634v17'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-caution'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Wheelchairs & Evacuation Chairs',
    updated_at = now()
where id = 'sos-web-chair'
  and category is distinct from 'Wheelchairs & Evacuation Chairs';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-chcs18225'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-cm216l-6'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-cme65058'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-collar1'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Other Safety Supplies',
    updated_at = now()
where id = 'sos-web-commission'
  and category is distinct from 'Other Safety Supplies';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-cpr'
  and category is distinct from 'Training courses';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-cpr-rsq'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-csa-type-2-basic-large-kit-plastic-39385584730187'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-csku23'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-ctglove'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-d-abc20'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'Other Safety Supplies',
    updated_at = now()
where id = 'sos-web-deposit'
  and category is distinct from 'Other Safety Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-discontinued-see-s06160-32851881754699'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Other Safety Supplies',
    updated_at = now()
where id = 'sos-web-discount'
  and category is distinct from 'Other Safety Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-dura-aaaa'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-dynd75020'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-dynjgued50'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-efa'
  and category is distinct from 'Training courses';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-emr'
  and category is distinct from 'Training courses';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-epi'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-epi-jr'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-ert'
  and category is distinct from 'Training courses';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-essential'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-essential-1l'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-essential-4l'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-eye'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-f19pc1a'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-fg100rr2'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-fire'
  and category is distinct from 'Training courses';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-fl01'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-fm60'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-fn-n95-508'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-fn-n95-510'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-fn-n95-510-b'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-fr'
  and category is distinct from 'Training courses';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-fv3105'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-g100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-g301ys'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ga501'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Wheelchairs & Evacuation Chairs',
    updated_at = now()
where id = 'sos-web-glider'
  and category is distinct from 'Wheelchairs & Evacuation Chairs';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-glove'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-gown-10'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-gown100'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-gs100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-gs101'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-had-5110bf'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-hand-san'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-hand-san-1-g'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-hand-san-case'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-hls100'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ir-therm'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-jf7623p'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-kc51040'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-kc55081'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-kleenex'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-kn95'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-l500'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-l5005'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-lav06'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-led-flashlight'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-lg02104u'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-lifevac'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-web-lp1000'
  and category is distinct from 'AEDs';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-m6645'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-mb846'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-mds3001'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ncsw902-1o'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-non24335'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-on-line'
  and category is distinct from 'Training courses';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-p85c'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-pbshn'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-web-peopo3-5'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-pro100'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-r0447'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-r0448'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-r0449'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-r0450'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-r0600'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-rapidt'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-rb102'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-rn054'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-rn055'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-rn056'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-rn057'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-rnc0003i'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-rsbl-108'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s00050'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s00100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s00250'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s00956'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s00957'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01030'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01031'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01033'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01035'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01121'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01161'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01167'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01168'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01171'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01186'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01210'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01212'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01224'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01225'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01248'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01264'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01275'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01312'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01332'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01335'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01340'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01341'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01342'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01343'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01349'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01350'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01352'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01354'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01356'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01357'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01360'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01361'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s01362'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01363'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01365'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01366'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01367'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01368'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01369'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01371'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01372'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01373'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01374'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01375'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01376'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01377'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01378'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01379'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01380'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01387'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01388'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01389'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01390'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01391'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01395'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01396'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01399'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01402'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01430'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01431'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01432'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01444'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01452'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01464'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01471'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01475'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s01490'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s01491'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01500'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01512'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01552'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01720'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01759'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01761'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01791'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01796'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01797'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01801'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s01807'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02010'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02018'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02020'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02021'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02022'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02024'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02025'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02026'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02027'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02028'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02029'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02031'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02054'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02070'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02073'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02074'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02102'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02103'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02122'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02123'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02124'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02125'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02126'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02127'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02203'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02206'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02221'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02222'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02229'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02230'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02231'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02243'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02251'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02285'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02331'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02332'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02333'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02334'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s02454'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02458'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02527'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02528'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02541'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02542'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02543'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02544'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02567'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02570'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02571'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02572'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02573'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02590'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02592'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02599'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02612'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02613'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02695'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02727'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02760'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02783'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02877'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02881'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02884'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02887'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s02894'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03001'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03006'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03016'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03017'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03025'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03026'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03035'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03039'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03040'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03041'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03042'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03043'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03047'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03050'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03051'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03052'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03059'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03067'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03068'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03071'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03072'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03073'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03078'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03083'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03085'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03090'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03094'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03095'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03097'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03100'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03112'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03134'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03143'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03172'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03173'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03180'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03183'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03184'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03185'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03186'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03189'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03197'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03198'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03199'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03200'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03205'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03211'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03219'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03220'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03222'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03223'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03269'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03270'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03271'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03275'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03305'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03306'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03319'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03322'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03343'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03358'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03400'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03440'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03441'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03442'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03445'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03446'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03447'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03451'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03454'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03455'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03460'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03462'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03463'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03484'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03485'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03486'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03488'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03491'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03495'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03504'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03505'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03526'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03533'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03556'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03569'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03570'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03575'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03578'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03579'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03580'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03595'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03596'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03640'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03674'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03685'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03686'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03761'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03763'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03947'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03961'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03965'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s03994'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04066'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04067'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04069'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04074'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04075'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04076'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04077'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04087'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04099'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04102'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04103'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04105'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04166'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04210'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04227'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04228'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04229'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04230'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04263'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04270'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04273'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04447'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04451'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04452'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04528'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s04542'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04568'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04572'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04607'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04608'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04610'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04616'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04646'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04692'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04694'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04695'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04757'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04891'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04949'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s04950'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05242'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05253'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05255'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05257'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05262'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s05268'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s05273'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05274'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05565'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s05635'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s05636'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s05637'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s05638'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05639'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05796'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05797'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s05971'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06020'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06022'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06025'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06028'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06036'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06043'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06061'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06062'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06065'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06070'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06071'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06082'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06086'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06095'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06097'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06104'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06127'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06133'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06134'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06141'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06148'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06151'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06155'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06160'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s06161'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06164'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06245'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06248'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06268'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06270'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06271'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06272'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06273'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06318'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06371'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06450'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06560'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06577'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06608'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06615'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06622'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06623'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06624'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06626'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06627'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06628'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06629'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06630'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06635'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06636'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06637'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06638'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06639'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06640'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06641'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06642'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06643'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06645'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06725'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06756'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06894'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06896'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s06967'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s06973'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07037'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07045'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07046'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07251'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07263'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07271'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07274'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07275'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07294'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07311'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07392'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07432-32934484901963'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07555'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07586'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07615'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07616'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07629'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07630'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07631-32996088873035'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07634'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07677'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07678'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07716'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07793'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07799'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s07890'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08048'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08049'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08050'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08051'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08061'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08064'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08302'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08303'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08304'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08634'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08642'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s08643'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09050'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09055'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09080'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09164'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09217'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09241'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09386'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s09466'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s10023'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s10025'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s10026'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s10027'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s10029'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s11164'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s11252'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s11523'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s11974'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s11976'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s12129'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s12412'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s12414'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s12428'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s12483'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14003'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14004'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14130'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14173'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14174'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14178'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14179'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14180'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14181'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14182'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14184'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14185'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14188'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14189'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14195'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s14223'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14237'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14241'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14258'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14281'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14310'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14317'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14323'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14342'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14348'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14349'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14352'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14356'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s14358'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14359'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s14360'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14362'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14363'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14364'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14365'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14372'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s14383'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14392'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14394'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s14396'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14401'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14415'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s14423'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14426'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14428'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14436'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14437'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14438'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s14454'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14457'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14460'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s14461'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s14465'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s14470'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14491'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14505'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14508'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14510'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14515'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14517'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14518'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14522'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14525'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14528'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14530'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14532'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14535'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14536'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14545'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14547'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14548'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'Biohazard & Infection Control',
    updated_at = now()
where id = 'sos-web-s14549'
  and category is distinct from 'Biohazard & Infection Control';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14560'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14561'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14563'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s14569'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s14582'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14586'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s14587'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14590'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14591'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14598'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14601'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14604'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14606'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14610'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14611'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14612'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14614'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14618'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14630'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s14635'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14645'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14697'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14704'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14708'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14713'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14717'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14790'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14800'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14806'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14868'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14869'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s14882'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14883'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s14912'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14954'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14955'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14969'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14970'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14971'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14972'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14973'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14974'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14975'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s14976'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s16382'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s16384'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17370'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17372'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17579'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17585'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-s17738'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-s17739'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17753'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17756'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17774'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17775'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17776'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17777'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17778'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s17990'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18072'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18081'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18082'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18100'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s18110'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-s18111'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18251'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18252'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18253'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18254'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18255'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18275'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18276'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18767'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s18782'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19085'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19091'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19120'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19156'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19157'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19158'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19159'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19160'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19161'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19165'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19166'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19170'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19171'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19180'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19181'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19182'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19265'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19390'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19396'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19423'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19489'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19490'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19522'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19576'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19577'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19591'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19594'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19620'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s19627'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s19891'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s19895'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20107'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20138'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20139'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20140'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20141'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20143'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20284'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s20945'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s21246'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25120'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s25171'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25173'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25176'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25340'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25347'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25549'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25581'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25681'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s25689'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26120'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26149'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26153'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26154'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26155'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26156'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26157'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26159'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26160'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s26165'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26173'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-s26180'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26277'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26279'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26283'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26288'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26297'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s26328'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s26329'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26397'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26446'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26458'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training Supplies',
    updated_at = now()
where id = 'sos-web-s26462'
  and category is distinct from 'Training Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s26500'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s26501'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s26502'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26610'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26613'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26666'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26710'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26712'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26718'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26721'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s26735'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26879'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26880'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s26884'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s26886'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-s26887'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27195'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27197'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27202'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27221'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27226'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27591'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27592'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27594'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27596'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s27640'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s28602'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s28883'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31200'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31202'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31206'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31646'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31647'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31648'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31649'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31651'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31653'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31671'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s31938'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s36689'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50124'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50127'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50139'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50140'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50148'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50200'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50203'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50215'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50230'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50300'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50306'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s50307'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50318'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50400'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50408'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50410'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50418'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s50420'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50428'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50430'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50436'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50438'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50440'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50446'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50448'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50449'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50450'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50452'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50454'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50458'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50500'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50503'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50508'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50512'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s50606'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s50618'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50633'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50645'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50648'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50757'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s50760'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50766'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50818'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50830'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50833'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50845m'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50900'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s50933'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51203'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51209b'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51230'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51231'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51251'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51260'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51263'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51290'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s51601'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s69719'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s69727'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s72407'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s72412'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s72476'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s72486'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s77002'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s77005'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s77010'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s77025'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s77059'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s77063'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-s77100'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s97196'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s97197'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Room & Clinic Supplies',
    updated_at = now()
where id = 'sos-web-s97198'
  and category is distinct from 'First Aid Room & Clinic Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s97206'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-s97736'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-s99049'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Burn First Aid & Accessories',
    updated_at = now()
where id = 'sos-web-safeti'
  and category is distinct from 'Burn First Aid & Accessories';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-safetymate'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'CPR Manikins',
    updated_at = now()
where id = 'sos-web-sb20140u'
  and category is distinct from 'CPR Manikins';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-sb34486u'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-sb4013u'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-sb40165u'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-sb984'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-se663'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-seb770'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-sej289'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-sfa'
  and category is distinct from 'Training courses';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-sfarec'
  and category is distinct from 'Training courses';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ship'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-sign'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-sms-149-xl'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-soapop'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-sph-r11'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ss-01t2713'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ss-03l2138'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ss-03l2325'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-ss-03l2516'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-supplies'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t02612'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t03026'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t03040'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t03041'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t14130'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t14181'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t14188'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-t14190'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-t1605-5'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-t50444b'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'First Aid Kits & Refills',
    updated_at = now()
where id = 'sos-web-t50449'
  and category is distinct from 'First Aid Kits & Refills';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-t56505b'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-t61005b'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-tape-do-not'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Replacement Parts',
    updated_at = now()
where id = 'sos-web-tman1-b'
  and category is distinct from 'Replacement Parts';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-toecap'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-toecap-l'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-tourn'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-train'
  and category is distinct from 'Training courses';

update public.products
set category = 'Other Safety Supplies',
    updated_at = now()
where id = 'sos-web-travel'
  and category is distinct from 'Other Safety Supplies';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-tv600'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-tv610fr-l'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-tv610fr-xl'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Emergency Preparedness & Rescue',
    updated_at = now()
where id = 'sos-web-uk6510'
  and category is distinct from 'Emergency Preparedness & Rescue';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-vest'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-vgp1'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Gloves & PPE',
    updated_at = now()
where id = 'sos-web-vgp2'
  and category is distinct from 'Gloves & PPE';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-w2-5'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-w5070'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-wa-01692-200'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-wa-b'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'Fire Safety',
    updated_at = now()
where id = 'sos-web-wabc10'
  and category is distinct from 'Fire Safety';

update public.products
set category = 'Training courses',
    updated_at = now()
where id = 'sos-web-whmis'
  and category is distinct from 'Training courses';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-whmiskit'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-whmislab'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-z31433538'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'First Aid Supplies',
    updated_at = now()
where id = 'sos-web-zip'
  and category is distinct from 'First Aid Supplies';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-zoll-aed-3'
  and category is distinct from 'AEDs';

update public.products
set category = 'AED Pads & Batteries',
    updated_at = now()
where id = 'sos-zoll-aed-3-battery'
  and category is distinct from 'AED Pads & Batteries';

update public.products
set category = 'AEDs',
    updated_at = now()
where id = 'sos-zoll-aed-plus'
  and category is distinct from 'AEDs';

update public.products
set category = 'First Aid Training',
    updated_at = now()
where id = 'soteria-training-basic-first-aid'
  and category is distinct from 'First Aid Training';

update public.products
set category = 'First Aid Training',
    updated_at = now()
where id = 'soteria-training-basic-life-support'
  and category is distinct from 'First Aid Training';

update public.products
set category = 'First Aid Training',
    updated_at = now()
where id = 'soteria-training-blended-first-aid'
  and category is distinct from 'First Aid Training';

update public.products
set category = 'First Aid Training',
    updated_at = now()
where id = 'soteria-training-emr'
  and category is distinct from 'First Aid Training';

update public.products
set category = 'First Aid Training',
    updated_at = now()
where id = 'soteria-training-first-responder'
  and category is distinct from 'First Aid Training';

update public.products
set category = 'First Aid Training',
    updated_at = now()
where id = 'soteria-training-intermediate-first-aid'
  and category is distinct from 'First Aid Training';

update public.products
set category = 'First Aid Training',
    updated_at = now()
where id = 'soteria-training-oxygen-and-airways'
  and category is distinct from 'First Aid Training';

commit;
