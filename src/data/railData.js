/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — Real Indian Railways Collection & Routes
 * Categories: Vande Bharat & RRTS | Premium & Shatabdi | Mail & Express |
 *             Passenger, MEMU & EMU | Freight Trains | Locomotives
 * Note: 12-corridor train lists are a candidate game catalogue; verify exact
 *       train numbers, days and stoppages on NTES / IRCTC.
 * ========================================================================= */

export const RAIL_CATEGORIES = [
  { id: 'all',        label: 'All Trains' },
  { id: 'vande',      label: 'Vande Bharat & RRTS' },
  { id: 'premium',    label: 'Premium & Shatabdi' },
  { id: 'express',    label: 'Mail & Express' },
  { id: 'passenger',  label: 'Passenger & Local' },
  { id: 'freight',    label: 'Freight Trains' },
  { id: 'loco',       label: 'Locomotives' }
];

export const INDIAN_TRAINS = [
  // --- Vande Bharat & Rapid Rail (RRTS) ---
  { id: 'vb_express',        cat: 'vande',     style: 'vande',        name: 'Vande Bharat Express',       loco: 'EMU 16-Car',    coaches: 8, topKmh: 160, accel: 1.05, mass: 430,  color: 0xf8fafc, stripe: 0x0284c7, desc: 'Semi-high-speed aerodynamic white-blue EMU' },
  { id: 'vb_sleeper',        cat: 'vande',     style: 'vande',        name: 'Vande Bharat Sleeper',       loco: 'EMU Sleeper',   coaches: 8, topKmh: 160, accel: 0.98, mass: 460,  color: 0xf97316, stripe: 0x1e293b, desc: 'Saffron-grey overnight sleeper Vande Bharat' },
  { id: 'namo_bharat',       cat: 'vande',     style: 'namo',         name: 'Namo Bharat (RRTS)',         loco: 'RRTS 6-Car',    coaches: 6, topKmh: 160, accel: 1.18, mass: 340,  color: 0xe2e8f0, stripe: 0x0369a1, desc: 'Delhi–Meerut semi-high-speed rapid rail EMU' },

  // --- Premium, Shatabdi, Double Decker & AC Express ---
  { id: 'rajdhani',          cat: 'premium',   style: 'lhb',          name: 'Rajdhani Express',           loco: 'WAP-7',         coaches: 8, topKmh: 140, accel: 0.72, mass: 980,  color: 0xc21807, stripe: 0xd1d5db, desc: 'Premier overnight AC express • LHB rake (route-dependent)' },
  { id: 'shatabdi',          cat: 'premium',   style: 'lhb',          name: 'Shatabdi Express',           loco: 'WAP-5',         coaches: 7, topKmh: 150, accel: 0.82, mass: 820,  color: 0x1d4ed8, stripe: 0xe2e8f0, desc: 'Fast intercity day chair-car express' },
  { id: 'bhopal_shatabdi',   cat: 'premium',   style: 'lhb',          name: 'Bhopal Shatabdi',            loco: 'WAP-5',         coaches: 8, topKmh: 150, accel: 0.84, mass: 840,  color: 0x1e40af, stripe: 0xf1f5f9, desc: 'New Delhi–Agra–Rani Kamlapati high-speed Shatabdi' },
  { id: 'ajmer_shatabdi',    cat: 'premium',   style: 'lhb',          name: 'Ajmer Shatabdi',             loco: 'WAP-5',         coaches: 7, topKmh: 130, accel: 0.78, mass: 810,  color: 0x2563eb, stripe: 0xe2e8f0, desc: 'New Delhi–Jaipur–Ajmer day chair-car Shatabdi' },
  { id: 'kalka_shatabdi',    cat: 'premium',   style: 'lhb',          name: 'Kalka Shatabdi',             loco: 'WAP-5',         coaches: 7, topKmh: 130, accel: 0.80, mass: 800,  color: 0x1d4ed8, stripe: 0xcbd5e1, desc: 'New Delhi–Chandigarh–Kalka flagship Shatabdi' },
  { id: 'chd_shatabdi',      cat: 'premium',   style: 'lhb',          name: 'Chandigarh Shatabdi',        loco: 'WAP-5',         coaches: 7, topKmh: 130, accel: 0.80, mass: 800,  color: 0x0284c7, stripe: 0xf8fafc, desc: 'Delhi–Chandigarh morning/evening Shatabdi' },
  { id: 'ddn_shatabdi',      cat: 'premium',   style: 'lhb',          name: 'Dehradun Shatabdi',          loco: 'WAP-5',         coaches: 7, topKmh: 120, accel: 0.76, mass: 790,  color: 0x1e3a8a, stripe: 0x93c5fd, desc: 'New Delhi–Meerut–Haridwar–Dehradun Shatabdi' },
  { id: 'swarn_shatabdi',    cat: 'premium',   style: 'lhb',          name: 'Swarn Shatabdi',             loco: 'WAP-7',         coaches: 8, topKmh: 135, accel: 0.78, mass: 850,  color: 0x1d4ed8, stripe: 0xfacc15, desc: 'Gold-accented New Delhi–Kanpur–Lucknow Shatabdi' },
  { id: 'jan_shatabdi',      cat: 'premium',   style: 'lhb',          name: 'Jan Shatabdi Express',       loco: 'WAP-7',         coaches: 7, topKmh: 130, accel: 0.74, mass: 780,  color: 0xf8fafc, stripe: 0x1d4ed8, desc: 'Affordable AC/Non-AC chair-car Shatabdi' },
  { id: 'gatimaan',          cat: 'premium',   style: 'lhb',          name: 'Gatimaan Express',           loco: 'WAP-5',         coaches: 6, topKmh: 160, accel: 0.88, mass: 740,  color: 0x0284c7, stripe: 0xfacc15, desc: 'India high-speed corridor express' },
  { id: 'duronto',           cat: 'premium',   style: 'lhb',          name: 'Duronto Express',            loco: 'WAP-7',         coaches: 8, topKmh: 135, accel: 0.68, mass: 960,  color: 0x16a34a, stripe: 0xfacc15, desc: 'Non-stop long-distance green-yellow livery' },
  { id: 'tejas',             cat: 'premium',   style: 'lhb',          name: 'Tejas Express',              loco: 'WAP-7',         coaches: 7, topKmh: 135, accel: 0.74, mass: 860,  color: 0xea580c, stripe: 0xfde047, desc: 'Modern smart-door saffron express' },
  { id: 'double_decker',     cat: 'premium',   style: 'doubledecker', name: 'Double Decker Express',      loco: 'WAP-7',         coaches: 7, topKmh: 130, accel: 0.72, mass: 920,  color: 0xfacc15, stripe: 0xb91c1c, desc: 'High-capacity two-level AC chair-car express' },
  { id: 'amrit',             cat: 'premium',   style: 'lhb',          name: 'Amrit Bharat Express',       loco: 'WAP-5 PushPull',coaches: 8, topKmh: 130, accel: 0.76, mass: 910,  color: 0xf97316, stripe: 0x475569, desc: 'Push-pull non-AC modern express' },
  { id: 'humsafar',          cat: 'premium',   style: 'lhb',          name: 'Humsafar Express',           loco: 'WAP-7',         coaches: 7, topKmh: 130, accel: 0.68, mass: 890,  color: 0x0ea5e9, stripe: 0xf8fafc, desc: '3-AC comfort livery express' },
  { id: 'garibrath',         cat: 'premium',   style: 'icf',          name: 'Garib Rath Express',         loco: 'WAP-7',         coaches: 7, topKmh: 130, accel: 0.66, mass: 880,  color: 0x15803d, stripe: 0xfacc15, desc: 'Affordable AC green-gold classic' },
  { id: 'ac_express',        cat: 'premium',   style: 'lhb',          name: 'AC Express',                 loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.72, mass: 930,  color: 0xb91c1c, stripe: 0xe2e8f0, desc: 'All-AC overnight express • LHB rake' },
  { id: 'sampark_kranti',    cat: 'premium',   style: 'lhb',          name: 'Sampark Kranti Express',     loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 940,  color: 0x0369a1, stripe: 0xf97316, desc: 'Fast long-distance state-capital connector' },
  { id: 'uttar_sampark',     cat: 'premium',   style: 'lhb',          name: 'Uttar Sampark Kranti',       loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.70, mass: 920,  color: 0x1e40af, stripe: 0xfacc15, desc: 'North corridor fast Sampark Kranti express' },
  { id: 'deccan_queen',      cat: 'premium',   style: 'lhb',          name: 'Deccan Queen',               loco: 'WAP-7',         coaches: 8, topKmh: 110, accel: 0.74, mass: 850,  color: 0x991b1b, stripe: 0xfef3c7, desc: 'Iconic Mumbai CSMT–Pune heritage queen express' },

  // --- Mail, Express & Intercity Trains (12 Corridor Catalogue) ---
  { id: 'taj_express',       cat: 'express',   style: 'lhb',          name: 'Taj Express',                loco: 'WAP-7',         coaches: 7, topKmh: 130, accel: 0.72, mass: 840,  color: 0x1e3a8a, stripe: 0xfacc15, desc: 'Popular Delhi–Agra–Gwalior day superfast' },
  { id: 'kerala_express',    cat: 'express',   style: 'lhb',          name: 'Kerala Express',             loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.66, mass: 970,  color: 0x166534, stripe: 0xfef9c3, desc: 'New Delhi–Agra–Thiruvananthapuram long-haul' },
  { id: 'gt_express',        cat: 'express',   style: 'lhb',          name: 'Grand Trunk Express',        loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.66, mass: 960,  color: 0xb91c1c, stripe: 0xd1d5db, desc: 'Historic Delhi–Chennai trunk route express' },
  { id: 'tn_express',        cat: 'express',   style: 'lhb',          name: 'Tamil Nadu Express',         loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 965,  color: 0xc21807, stripe: 0xe2e8f0, desc: 'Premier overnight Delhi–Chennai superfast' },
  { id: 'jhelum_express',    cat: 'express',   style: 'lhb',          name: 'Jhelum Express',             loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.62, mass: 950,  color: 0x334155, stripe: 0xfbbf24, desc: 'Jammu–Delhi–Agra–Pune cross-country express' },
  { id: 'sachkhand_express', cat: 'express',   style: 'lhb',          name: 'Sachkhand Express',          loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.65, mass: 950,  color: 0xd97706, stripe: 0x1e3a8a, desc: 'Amritsar–Delhi–Agra–Nanded superfast express' },
  { id: 'punjab_mail',       cat: 'express',   style: 'lhb',          name: 'Punjab Mail',                loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.62, mass: 940,  color: 0x7f1d1d, stripe: 0xfde68a, desc: 'Heritage Firozpur–Delhi–Agra–Mumbai mail' },
  { id: 'utkal_express',     cat: 'express',   style: 'icf',          name: 'Utkal Express',              loco: 'WAP-7',         coaches: 8, topKmh: 110, accel: 0.58, mass: 940,  color: 0x1e40af, stripe: 0xcbd5e1, desc: 'Haridwar–Delhi–Agra–Puri express' },
  { id: 'ap_express',        cat: 'express',   style: 'lhb',          name: 'AP Express',                 loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 955,  color: 0x0f766e, stripe: 0xf8fafc, desc: 'New Delhi–Agra–Visakhapatnam superfast' },
  { id: 'ashram_express',    cat: 'express',   style: 'lhb',          name: 'Ashram Express',             loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 940,  color: 0x1d4ed8, stripe: 0xf59e0b, desc: 'Delhi–Jaipur–Ahmedabad superfast express' },
  { id: 'mandor_express',    cat: 'express',   style: 'lhb',          name: 'Mandor Express',             loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.64, mass: 930,  color: 0x991b1b, stripe: 0xfacc15, desc: 'Delhi–Jaipur–Jodhpur overnight superfast' },
  { id: 'ajmer_intercity',   cat: 'express',   style: 'lhb',          name: 'Ajmer Intercity',            loco: 'WAP-7',         coaches: 7, topKmh: 120, accel: 0.68, mass: 820,  color: 0x0284c7, stripe: 0xfef08a, desc: 'Delhi–Gurugram–Jaipur–Ajmer intercity' },
  { id: 'yoga_express',      cat: 'express',   style: 'icf',          name: 'Yoga Express',               loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.60, mass: 890,  color: 0x15803d, stripe: 0xe2e8f0, desc: 'Ahmedabad–Jaipur–Delhi–Haridwar express' },
  { id: 'chetak_express',    cat: 'express',   style: 'lhb',          name: 'Chetak Express',             loco: 'WAP-7',         coaches: 7, topKmh: 120, accel: 0.64, mass: 910,  color: 0x7c2d12, stripe: 0xfde047, desc: 'Delhi–Jaipur–Udaipur overnight superfast' },
  { id: 'himalayan_queen',   cat: 'express',   style: 'icf',          name: 'Himalayan Queen',            loco: 'WAP-7',         coaches: 6, topKmh: 110, accel: 0.66, mass: 760,  color: 0x0e7490, stripe: 0xfef3c7, desc: 'Heritage Delhi–Chandigarh–Kalka day express' },
  { id: 'paschim_express',   cat: 'express',   style: 'lhb',          name: 'Paschim Express',            loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.66, mass: 960,  color: 0xea580c, stripe: 0xf8fafc, desc: 'Amritsar–Chandigarh–Delhi–Mumbai superfast' },
  { id: 'unchahar_express',  cat: 'express',   style: 'icf',          name: 'Unchahar Express',           loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.58, mass: 910,  color: 0x1e3a8a, stripe: 0xe2e8f0, desc: 'Chandigarh–Delhi–Prayagraj daily express' },
  { id: 'sadbhawna_express', cat: 'express',   style: 'icf',          name: 'Sadbhawna Express',          loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.58, mass: 900,  color: 0x1d4ed8, stripe: 0x93c5fd, desc: 'Northern corridor mail/express service' },
  { id: 'shiv_ganga',        cat: 'express',   style: 'lhb',          name: 'Shiv Ganga Express',         loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.70, mass: 950,  color: 0xc21807, stripe: 0xf1f5f9, desc: 'Flagship overnight New Delhi–Banaras express' },
  { id: 'kashi_vish',        cat: 'express',   style: 'lhb',          name: 'Kashi Vishwanath Express',   loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.65, mass: 940,  color: 0xb91c1c, stripe: 0xfef3c7, desc: 'New Delhi–Varanasi classic daily express' },
  { id: 'mahamana',          cat: 'express',   style: 'lhb',          name: 'Mahamana Express',           loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 930,  color: 0xea580c, stripe: 0x1e3a8a, desc: 'Upgraded model-rake New Delhi–Varanasi express' },
  { id: 'neelachal',         cat: 'express',   style: 'lhb',          name: 'Neelachal Express',          loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.63, mass: 950,  color: 0x0f766e, stripe: 0xfde047, desc: 'New Delhi–Varanasi–Puri superfast express' },
  { id: 'swatantrata',       cat: 'express',   style: 'lhb',          name: 'Swatantrata Senani Express', loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.66, mass: 955,  color: 0x9a3412, stripe: 0xf8fafc, desc: 'New Delhi–Varanasi–Jaynagar superfast' },
  { id: 'poorva_express',    cat: 'express',   style: 'lhb',          name: 'Poorva Express',             loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 960,  color: 0xb91c1c, stripe: 0xd1d5db, desc: 'New Delhi–Varanasi–Howrah premier superfast' },
  { id: 'ganga_sutlej',      cat: 'express',   style: 'icf',          name: 'Ganga Sutlej Express',       loco: 'WAP-7',         coaches: 8, topKmh: 110, accel: 0.58, mass: 940,  color: 0x1e40af, stripe: 0xf8fafc, desc: 'Firozpur–Varanasi–Dhanbad daily express' },
  { id: 'padmavat',          cat: 'express',   style: 'lhb',          name: 'Padmavat Express',           loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.64, mass: 925,  color: 0x9f1239, stripe: 0xfde68a, desc: 'Delhi–Lucknow–Pratapgarh–Varanasi route express' },
  { id: 'shalimar_express',  cat: 'express',   style: 'icf',          name: 'Shalimar Express',           loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.60, mass: 890,  color: 0x1d4ed8, stripe: 0xcbd5e1, desc: 'Delhi–Meerut–Jammu Tawi daily express' },
  { id: 'nanda_devi',        cat: 'express',   style: 'lhb',          name: 'Nanda Devi Express',         loco: 'WAP-7',         coaches: 7, topKmh: 120, accel: 0.66, mass: 870,  color: 0x0369a1, stripe: 0xf1f5f9, desc: 'Kota–Delhi–Haridwar–Dehradun AC superfast' },
  { id: 'mussoorie_express', cat: 'express',   style: 'icf',          name: 'Mussoorie Express',          loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.60, mass: 880,  color: 0x166534, stripe: 0xfef3c7, desc: 'Classic overnight Delhi–Dehradun express' },
  { id: 'ujjaini_express',   cat: 'express',   style: 'icf',          name: 'Ujjaini Express',            loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.58, mass: 890,  color: 0x334155, stripe: 0xe2e8f0, desc: 'Ujjain–Delhi–Dehradun bi-weekly express' },
  { id: 'dehradun_express',  cat: 'express',   style: 'icf',          name: 'Dehradun Express',           loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.58, mass: 885,  color: 0x1e40af, stripe: 0x93c5fd, desc: 'Daily passenger/express connector to Dehradun' },
  { id: 'lucknow_mail',      cat: 'express',   style: 'lhb',          name: 'Lucknow Mail',               loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.70, mass: 950,  color: 0xc21807, stripe: 0xe2e8f0, desc: 'Prestigious New Delhi–Lucknow NR overnight mail' },
  { id: 'shramjeevi',        cat: 'express',   style: 'lhb',          name: 'Shramjeevi Express',         loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 945,  color: 0xb91c1c, stripe: 0xfacc15, desc: 'New Delhi–Lucknow–Rajgir daily superfast' },
  { id: 'gomti_express',     cat: 'express',   style: 'lhb',          name: 'Gomti Express',              loco: 'WAP-7',         coaches: 7, topKmh: 130, accel: 0.72, mass: 860,  color: 0x1d4ed8, stripe: 0xfacc15, desc: 'Popular New Delhi–Kanpur–Lucknow day express' },
  { id: 'pragati',           cat: 'express',   style: 'lhb',          name: 'Pragati Express',            loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.70, mass: 810,  color: 0x0284c7, stripe: 0xf8fafc, desc: 'Mumbai CSMT–Pune fast day chair-car express' },
  { id: 'intercity',         cat: 'express',   style: 'lhb',          name: 'Intercity Express',          loco: 'WAP-7',         coaches: 7, topKmh: 115, accel: 0.72, mass: 800,  color: 0x0ea5e9, stripe: 0xe2e8f0, desc: 'Fast short-haul intercity chair-car express' },
  { id: 'sinhagad',          cat: 'express',   style: 'icf',          name: 'Sinhagad Express',           loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.66, mass: 830,  color: 0x1e40af, stripe: 0xf8fafc, desc: 'Mumbai CSMT–Pune commuter favourite express' },
  { id: 'indrayani',         cat: 'express',   style: 'lhb',          name: 'Indrayani Express',          loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.68, mass: 820,  color: 0x2563eb, stripe: 0xfde047, desc: 'Morning Pune–Mumbai CSMT superfast express' },
  { id: 'deccan_express',    cat: 'express',   style: 'icf',          name: 'Deccan Express',             loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.64, mass: 840,  color: 0x1e3a8a, stripe: 0xfef3c7, desc: 'Classic Western Ghat day express' },
  { id: 'koyna_express',     cat: 'express',   style: 'icf',          name: 'Koyna Express',              loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.62, mass: 850,  color: 0x0f766e, stripe: 0xe2e8f0, desc: 'Mumbai CSMT–Pune–Kolhapur daily express' },
  { id: 'karnavati',         cat: 'express',   style: 'lhb',          name: 'Karnavati Express',          loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.72, mass: 890,  color: 0x1d4ed8, stripe: 0xfde047, desc: 'Mumbai Central–Ahmedabad day superfast' },
  { id: 'gujarat_mail',      cat: 'express',   style: 'lhb',          name: 'Gujarat Mail',               loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 930,  color: 0x1e3a8a, stripe: 0xfef3c7, desc: 'Heritage overnight Mumbai–Ahmedabad mail' },
  { id: 'saurashtra',        cat: 'express',   style: 'icf',          name: 'Saurashtra Express',         loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.60, mass: 900,  color: 0x9a3412, stripe: 0xe2e8f0, desc: 'Mumbai–Ahmedabad–Porbandar daily express' },
  { id: 'sayajinagari',      cat: 'express',   style: 'lhb',          name: 'Sayajinagari Express',       loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.66, mass: 920,  color: 0x0369a1, stripe: 0xf8fafc, desc: 'Bandra–Ahmedabad–Bhuj superfast express' },
  { id: 'gujarat_express',   cat: 'express',   style: 'lhb',          name: 'Gujarat Express',            loco: 'WAP-7',         coaches: 7, topKmh: 120, accel: 0.66, mass: 870,  color: 0x15803d, stripe: 0xfde68a, desc: 'Fast daily Mumbai–Ahmedabad day express' },
  { id: 'brindavan',         cat: 'express',   style: 'lhb',          name: 'Brindavan Express',          loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.72, mass: 880,  color: 0x15803d, stripe: 0xfacc15, desc: 'Classic Chennai–Bengaluru day superfast' },
  { id: 'lalbagh',           cat: 'express',   style: 'lhb',          name: 'Lalbagh Express',            loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.72, mass: 880,  color: 0x991b1b, stripe: 0xfef3c7, desc: 'Morning Bengaluru–Chennai superfast express' },
  { id: 'bangalore_mail',    cat: 'express',   style: 'lhb',          name: 'Bangalore Mail',             loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 940,  color: 0x1e3a8a, stripe: 0xf8fafc, desc: 'Overnight Chennai–Bengaluru heritage mail' },
  { id: 'chennai_express',   cat: 'express',   style: 'lhb',          name: 'Chennai Express',            loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 940,  color: 0xb91c1c, stripe: 0xfacc15, desc: 'Iconic southern trunk express' },
  { id: 'sanghamitra',       cat: 'express',   style: 'lhb',          name: 'Sanghamitra Express',        loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.66, mass: 960,  color: 0x0f766e, stripe: 0xfef08a, desc: 'Bengaluru–Chennai–Danapur superfast express' },
  { id: 'saraighat',         cat: 'express',   style: 'lhb',          name: 'Saraighat Express',          loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 950,  color: 0x166534, stripe: 0xfacc15, desc: 'Howrah–NJP–Guwahati superfast express' },
  { id: 'darjeeling_mail',   cat: 'express',   style: 'lhb',          name: 'Darjeeling Mail',            loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 945,  color: 0x7f1d1d, stripe: 0xfacc15, desc: 'Historic overnight Sealdah/Howrah–NJP mail' },
  { id: 'padatik',           cat: 'express',   style: 'lhb',          name: 'Padatik Express',            loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.64, mass: 930,  color: 0x1e40af, stripe: 0xe2e8f0, desc: 'Popular overnight NJP superfast express' },
  { id: 'kanchankanya',      cat: 'express',   style: 'lhb',          name: 'Kanchankanya Express',       loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.63, mass: 920,  color: 0x0e7490, stripe: 0xf8fafc, desc: 'Bengal–Dooars overnight express via NJP' },
  { id: 'teesta_torsa',      cat: 'express',   style: 'icf',          name: 'Teesta Torsa Express',       loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.58, mass: 890,  color: 0x15803d, stripe: 0xfef3c7, desc: 'North Bengal river-valley express' },
  { id: 'kamrup_express',    cat: 'express',   style: 'icf',          name: 'Kamrup Express',             loco: 'WAP-7',         coaches: 8, topKmh: 110, accel: 0.58, mass: 930,  color: 0x1e3a8a, stripe: 0xf59e0b, desc: 'Howrah–NJP–Dibrugarh long-distance express' },
  { id: 'uttar_banga',       cat: 'express',   style: 'icf',          name: 'Uttar Banga Express',        loco: 'WAP-7',         coaches: 7, topKmh: 110, accel: 0.60, mass: 900,  color: 0x334155, stripe: 0xfde047, desc: 'Fast night express to North Bengal' },
  { id: 'janmabhoomi',       cat: 'express',   style: 'lhb',          name: 'Janmabhoomi Express',        loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.70, mass: 910,  color: 0x1d4ed8, stripe: 0xfacc15, desc: 'Visakhapatnam–Vijayawada–Secunderabad day SF' },
  { id: 'godavari',          cat: 'express',   style: 'lhb',          name: 'Godavari Express',           loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 940,  color: 0x0284c7, stripe: 0xf8fafc, desc: 'Iconic Hyderabad–Visakhapatnam overnight SF' },
  { id: 'east_coast',        cat: 'express',   style: 'lhb',          name: 'East Coast Express',         loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.62, mass: 950,  color: 0x1e40af, stripe: 0xe2e8f0, desc: 'Coastal Howrah–Visakhapatnam–Hyderabad express' },
  { id: 'falaknuma',         cat: 'express',   style: 'lhb',          name: 'Falaknuma Express',          loco: 'WAP-7',         coaches: 8, topKmh: 130, accel: 0.68, mass: 950,  color: 0x991b1b, stripe: 0xfacc15, desc: 'Secunderabad–Visakhapatnam–Howrah superfast' },
  { id: 'visakha',           cat: 'express',   style: 'lhb',          name: 'Visakha Express',            loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.63, mass: 930,  color: 0x0369a1, stripe: 0xfef08a, desc: 'Secunderabad–Visakhapatnam–Bhubaneswar exp' },
  { id: 'konark',            cat: 'express',   style: 'lhb',          name: 'Konark Express',             loco: 'WAP-7',         coaches: 8, topKmh: 120, accel: 0.63, mass: 940,  color: 0x0f766e, stripe: 0xfef3c7, desc: 'Mumbai–Secunderabad–Visakhapatnam–BBS express' },

  // --- Passenger, Local, MEMU & EMU ---
  { id: 'superfast',         cat: 'passenger', style: 'icf',          name: 'Mail / Superfast',           loco: 'WAP-7',         coaches: 7, topKmh: 115, accel: 0.58, mass: 920,  color: 0x1e40af, stripe: 0xe2e8f0, desc: 'Classic blue ICF express passenger train' },
  { id: 'passenger',         cat: 'passenger', style: 'icf',          name: 'Passenger Train',            loco: 'WAP-7',         coaches: 6, topKmh: 90,  accel: 0.54, mass: 780,  color: 0x7f1d1d, stripe: 0xfef3c7, desc: 'All-stop regional maroon-cream passenger' },
  { id: 'memu',              cat: 'passenger', style: 'emu',          name: 'MEMU Passenger',             loco: 'EMU Electric',  coaches: 6, topKmh: 100, accel: 0.85, mass: 420,  color: 0x0284c7, stripe: 0xfacc15, desc: 'Mainline electric suburban commuter' },
  { id: 'emu_local',         cat: 'passenger', style: 'emu',          name: 'EMU Local',                  loco: 'EMU 9-Car',     coaches: 6, topKmh: 95,  accel: 0.92, mass: 390,  color: 0xe2e8f0, stripe: 0xf59e0b, desc: 'Suburban rapid-accel electric local train' },
  { id: 'demu',              cat: 'passenger', style: 'emu',          name: 'DEMU Passenger',             loco: 'DMU Diesel',    coaches: 6, topKmh: 95,  accel: 0.72, mass: 440,  color: 0x15803d, stripe: 0xfef08a, desc: 'Diesel multiple unit rural connector' },
  { id: 'mumbai_loc',        cat: 'passenger', style: 'emu',          name: 'Mumbai Local EMU',           loco: 'EMU 12-Car',    coaches: 6, topKmh: 100, accel: 0.94, mass: 380,  color: 0x7c3aed, stripe: 0xf8fafc, desc: 'Purple-white suburban local lifeline' },

  // --- Freight Trains ---
  { id: 'goods',             cat: 'freight',   style: 'freight',      name: 'Goods Train',                loco: 'WAG-9',         coaches: 8, topKmh: 80,  accel: 0.36, mass: 2600, color: 0x3f6212, stripe: 0xfacc15, desc: 'Heavy electric freight haulage' },
  { id: 'container',         cat: 'freight',   style: 'freight',      name: 'Container Freight',          loco: 'WAG-12',        coaches: 8, topKmh: 95,  accel: 0.42, mass: 2800, color: 0x0f766e, stripe: 0xf8fafc, desc: 'Twin-section high-power container rake' },
  { id: 'coal',              cat: 'freight',   style: 'freight',      name: 'Coal Freight BOXN',          loco: 'WAG-9',         coaches: 8, topKmh: 75,  accel: 0.32, mass: 3100, color: 0x334155, stripe: 0x94a3b8, desc: 'Heavy bulk mineral coal wagon consist' },
  { id: 'tanker',            cat: 'freight',   style: 'freight',      name: 'Oil Tanker Train',           loco: 'WDG-4',         coaches: 7, topKmh: 80,  accel: 0.34, mass: 2400, color: 0xb91c1c, stripe: 0xe2e8f0, desc: 'Petroleum fuel tanker rake' },

  // --- Standalone Locomotives ---
  { id: 'wap7',              cat: 'loco',      style: 'wap7',         name: 'WAP-7 Electric Loco',        loco: '6,350 HP AC',   coaches: 0, topKmh: 140, accel: 1.15, mass: 123,  color: 0xf1f5f9, stripe: 0xc21807, desc: 'Workhorse white-red passenger locomotive' },
  { id: 'wap5',              cat: 'loco',      style: 'wap7',         name: 'WAP-5 Electric Loco',        loco: '5,440 HP AC',   coaches: 0, topKmh: 160, accel: 1.25, mass: 78,   color: 0xe2e8f0, stripe: 0x2563eb, desc: 'High-speed lightweight electric loco' },
  { id: 'wag9',              cat: 'loco',      style: 'wap7',         name: 'WAG-9 Heavy Freight',        loco: '6,120 HP AC',   coaches: 0, topKmh: 100, accel: 1.05, mass: 123,  color: 0x15803d, stripe: 0xfacc15, desc: 'Green-yellow heavy freight electric loco' },
  { id: 'wag12',             cat: 'loco',      style: 'wap7',         name: 'WAG-12 Twin 12000HP',        loco: '12,000 HP AC',  coaches: 0, topKmh: 120, accel: 1.28, mass: 180,  color: 0x0284c7, stripe: 0xe2e8f0, desc: 'Blue twin-unit monster freight locomotive' },
  { id: 'wdp4',              cat: 'loco',      style: 'diesel',       name: 'WDP-4 Diesel Loco',          loco: '4,500 HP EMD',  coaches: 0, topKmh: 130, accel: 0.96, mass: 119,  color: 0x1d4ed8, stripe: 0xf8fafc, desc: 'Iconic blue-white diesel passenger loco' },
  { id: 'steam',             cat: 'loco',      style: 'steam',        name: 'Fairy Queen Heritage',       loco: 'Vintage Steam', coaches: 2, topKmh: 65,  accel: 0.45, mass: 160,  color: 0x1c1917, stripe: 0xb91c1c, desc: 'Classic heritage steam locomotive' }
];

// Attach optimized real 3D GLB model URLs to every single Indian Railways train!
function resolveTrainGlb(t) {
  if (t.id === 'vb_express' || t.id === 'vb_sleeper' || t.id === 'namo_bharat') return '/models/glb/trains/vande_bharat_train.glb';
  if (t.id === 'amrit') return '/models/glb/trains/amrit_bharat_v3.glb';
  if (t.id === 'mumbai_loc') return '/models/glb/trains/mumbai_local_v2.glb';
  if (t.id === 'memu') return '/models/glb/trains/memu_local_3coach.glb';
  if (t.id === 'emu_local') return '/models/glb/trains/classic_emu_local_3coach.glb';
  if (t.id === 'demu') return '/models/glb/trains/delhi_nr_local_3coach.glb';
  if (t.id === 'wap7' || t.id === 'wag9' || t.id === 'wag12') return '/models/glb/trains/wap7_locomotive.glb';
  if (t.id === 'wap5') return '/models/glb/trains/wap5_amrit_bharat_v3.glb';
  if (t.id === 'wdp4') return '/models/glb/trains/wap4_red_locomotive.glb';
  if (t.style === 'icf') return '/models/glb/trains/icf_wap4_full_rake.glb';
  return '/models/glb/trains/wap7_lhb_full_rake.glb';
}
INDIAN_TRAINS.forEach(t => { t.glbUrl = resolveTrainGlb(t); });

const mkSt = names => names.map(n => (typeof n === 'string' ? { en: n, hi: n } : n));
const ct = (name, type, trainId) => ({ name, type, trainId });

export const RAILWAY_ROUTES = [
  {
    id: 'ndls_agra', zone: 'Delhi NCR', name: 'New Delhi – Agra Cantt', distanceKm: 195, maxKmh: 160,
    featuredTrains: ['Gatimaan', 'Bhopal Shatabdi', 'Taj Express'],
    corridorTrains: [
      ct('Gatimaan', 'Premium', 'gatimaan'),
      ct('Bhopal Shatabdi', 'Premium', 'bhopal_shatabdi'),
      ct('Taj Express', 'Express', 'taj_express'),
      ct('Kerala Express', 'Express', 'kerala_express'),
      ct('Grand Trunk Express', 'Express', 'gt_express'),
      ct('Tamil Nadu Express', 'Express', 'tn_express'),
      ct('Jhelum Express', 'Express', 'jhelum_express'),
      ct('Sachkhand Express', 'Express', 'sachkhand_express'),
      ct('Punjab Mail', 'Express', 'punjab_mail'),
      ct('Utkal Express', 'Express', 'utkal_express'),
      ct('AP Express', 'Express', 'ap_express'),
      ct('Sampark Kranti', 'Premium', 'sampark_kranti'),
      ct('Passenger', 'Passenger', 'passenger'),
      ct('MEMU', 'Local', 'memu')
    ],
    stations: mkSt([
      { en: 'New Delhi', hi: 'नई दिल्ली' }, 'Shivaji Bridge', 'Tilak Bridge',
      { en: 'H. Nizamuddin', hi: 'हज़रत निज़ामुद्दीन' }, 'Okhla', 'Tughlakabad',
      { en: 'Faridabad', hi: 'फरीदाबाद' }, 'New Town Faridabad', 'Ballabgarh', 'Asaoti',
      { en: 'Palwal', hi: 'पलवल' }, 'Rundhi', 'Sholaka', 'Hodal', 'Kosi Kalan', 'Chhata',
      'Ajhai', 'Vrindavan Road', 'Bhuteshwar',
      { en: 'Mathura Jn', hi: 'मथुरा जं.' }, 'Baad', 'Farah', 'Deen Dayal Dham', 'Kitham',
      'Runkata', 'Bilochpura', 'Raja ki Mandi',
      { en: 'Agra Cantt', hi: 'आगरा कैंट' }
    ])
  },
  {
    id: 'ndls_jpr', zone: 'Delhi NCR', name: 'New Delhi – Jaipur Jn', distanceKm: 308, maxKmh: 130,
    featuredTrains: ['Ajmer Shatabdi', 'Double Decker', 'Ashram Express', 'Mandor Express'],
    corridorTrains: [
      ct('Ajmer Shatabdi', 'Premium', 'ajmer_shatabdi'),
      ct('Double Decker', 'Premium', 'double_decker'),
      ct('Ashram Express', 'Express', 'ashram_express'),
      ct('Mandor Express', 'Express', 'mandor_express'),
      ct('Ajmer Intercity', 'Intercity', 'ajmer_intercity'),
      ct('Yoga Express', 'Express', 'yoga_express'),
      ct('Chetak Express', 'Express', 'chetak_express'),
      ct('Rajdhani (route-dep.)', 'Premium', 'rajdhani'),
      ct('Garib Rath', 'Premium', 'garibrath'),
      ct('Passenger', 'Passenger', 'passenger')
    ],
    stations: mkSt([
      { en: 'New Delhi', hi: 'नई दिल्ली' }, 'Delhi Sarai Rohilla', 'Delhi Cantt', 'Palam',
      { en: 'Gurugram', hi: 'गुरुग्राम' }, 'Garhi Harsaru', 'Pataudi Road', 'Khalilpur',
      { en: 'Rewari Jn', hi: 'रेवाड़ी जं.' }, 'Bawal', 'Ajeraka', 'Harsauli', 'Khairthal',
      { en: 'Alwar', hi: 'अलवर' }, 'Malakhera', 'Rajgarh', 'Bandikui', 'Dausa',
      'Jatwara', 'Kanota', 'Gandhinagar Jaipur',
      { en: 'Jaipur Jn', hi: 'जयपुर जं.' }
    ])
  },
  {
    id: 'ndls_cdg', zone: 'Delhi NCR', name: 'New Delhi – Chandigarh', distanceKm: 245, maxKmh: 130,
    featuredTrains: ['Kalka Shatabdi', 'Himalayan Queen', 'Paschim Express'],
    corridorTrains: [
      ct('Kalka Shatabdi', 'Premium', 'kalka_shatabdi'),
      ct('Himalayan Queen', 'Express', 'himalayan_queen'),
      ct('Paschim Express', 'Express', 'paschim_express'),
      ct('Chandigarh Shatabdi', 'Premium', 'chd_shatabdi'),
      ct('Unchahar Express', 'Express', 'unchahar_express'),
      ct('Sadbhawna Express', 'Express', 'sadbhawna_express'),
      ct('Uttar Sampark Kranti', 'Premium', 'uttar_sampark'),
      ct('MEMU', 'Local', 'memu')
    ],
    stations: mkSt([
      { en: 'New Delhi', hi: 'नई दिल्ली' }, 'Sabzi Mandi', 'Adarsh Nagar', 'Narela',
      'Sonipat', 'Ganaur', 'Samalkha',
      { en: 'Panipat Jn', hi: 'पानीपत जं.' }, 'Gharaunda',
      { en: 'Karnal', hi: 'करनाल' }, 'Nilokheri',
      { en: 'Kurukshetra', hi: 'कुरुक्षेत्र' }, 'Shahabad Markanda',
      { en: 'Ambala Cantt', hi: 'अंबाला कैंट' }, 'Lalru', 'Dappar',
      { en: 'Chandigarh', hi: 'चंडीगढ़' }
    ])
  },
  {
    id: 'ndls_bsb', zone: 'Delhi NCR', name: 'New Delhi – Varanasi Jn', distanceKm: 759, maxKmh: 160,
    featuredTrains: ['Vande Bharat', 'Shiv Ganga', 'Kashi Vishwanath', 'Mahamana Express'],
    corridorTrains: [
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Shiv Ganga', 'Express', 'shiv_ganga'),
      ct('Kashi Vishwanath', 'Express', 'kashi_vish'),
      ct('Mahamana Express', 'Express', 'mahamana'),
      ct('Neelachal Express', 'Express', 'neelachal'),
      ct('Swatantrata Senani', 'Express', 'swatantrata'),
      ct('Poorva Express', 'Express', 'poorva_express'),
      ct('Ganga Sutlej Express', 'Express', 'ganga_sutlej'),
      ct('Padmavat Express', 'Express', 'padmavat')
    ],
    stations: mkSt([
      { en: 'New Delhi', hi: 'नई दिल्ली' },
      { en: 'Ghaziabad', hi: 'गाज़ियाबाद' }, 'Khurja',
      { en: 'Aligarh', hi: 'अलीगढ़' }, 'Hathras', 'Tundla', 'Firozabad', 'Shikohabad',
      'Etawah', 'Phaphund',
      { en: 'Kanpur Central', hi: 'कानपुर सेंट्रल' },
      { en: 'Fatehpur', hi: 'फतेहपुर' }, 'Sirathu',
      { en: 'Prayagraj Jn', hi: 'प्रयागराज जं.' }, 'Gyanpur Road', 'Madho Singh',
      { en: 'Varanasi Jn', hi: 'वाराणसी जं.' }
    ])
  },
  {
    id: 'ndls_mrt', zone: 'Delhi NCR', name: 'New Delhi – Meerut City', distanceKm: 72, maxKmh: 110,
    featuredTrains: ['Dehradun Shatabdi', 'Namo Bharat', 'Shalimar Express'],
    corridorTrains: [
      ct('Dehradun Shatabdi', 'Premium', 'ddn_shatabdi'),
      ct('Shalimar Express', 'Express', 'shalimar_express'),
      ct('Namo Bharat', 'RRTS', 'namo_bharat'),
      ct('MEMU', 'Local', 'memu'),
      ct('EMU', 'Local', 'emu_local'),
      ct('Passenger', 'Passenger', 'passenger')
    ],
    stations: mkSt([
      { en: 'New Delhi', hi: 'नई दिल्ली' }, 'Shivaji Bridge',
      { en: 'Anand Vihar', hi: 'आनंद विहार' }, 'Sahibabad',
      { en: 'Ghaziabad', hi: 'गाज़ियाबाद' }, 'Guldhar', 'Duhai', 'Muradnagar',
      { en: 'Modinagar', hi: 'मोदीनगर' }, 'Mohiuddinpur',
      { en: 'Meerut City', hi: 'मेरठ सिटी' }
    ])
  },
  {
    id: 'ndls_ddn', zone: 'Delhi NCR', name: 'New Delhi – Dehradun', distanceKm: 315, maxKmh: 110,
    featuredTrains: ['Vande Bharat', 'Shatabdi', 'Jan Shatabdi', 'Nanda Devi'],
    corridorTrains: [
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Shatabdi', 'Premium', 'ddn_shatabdi'),
      ct('Jan Shatabdi', 'Premium', 'jan_shatabdi'),
      ct('Nanda Devi', 'Express', 'nanda_devi'),
      ct('Mussoorie Express', 'Express', 'mussoorie_express'),
      ct('Ujjaini Express', 'Express', 'ujjaini_express'),
      ct('Dehradun Express', 'Express', 'dehradun_express')
    ],
    stations: mkSt([
      { en: 'New Delhi', hi: 'नई दिल्ली' },
      { en: 'Ghaziabad', hi: 'गाज़ियाबाद' }, 'Modinagar',
      { en: 'Meerut City', hi: 'मेरठ सिटी' }, 'Khatauli', 'Muzaffarnagar', 'Deoband',
      { en: 'Tapri / Saharanpur', hi: 'सहारनपुर / टपरी' }, 'Roorkee', 'Laksar',
      { en: 'Haridwar', hi: 'हरिद्वार' },
      { en: 'Dehradun', hi: 'देहरादून' }
    ])
  },
  {
    id: 'ndls_lko', zone: 'Delhi NCR', name: 'New Delhi – Lucknow NR', distanceKm: 512, maxKmh: 130,
    featuredTrains: ['Lucknow Mail', 'Tejas Express', 'Swarn Shatabdi', 'AC Express'],
    corridorTrains: [
      ct('Lucknow Mail', 'Express', 'lucknow_mail'),
      ct('AC Express', 'Premium', 'ac_express'),
      ct('Shramjeevi', 'Express', 'shramjeevi'),
      ct('Padmavat', 'Express', 'padmavat'),
      ct('Tejas Express', 'Premium', 'tejas'),
      ct('Swarn Shatabdi', 'Premium', 'swarn_shatabdi'),
      ct('Gomti Express', 'Express', 'gomti_express'),
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Rajdhani (route-dep.)', 'Premium', 'rajdhani')
    ],
    stations: mkSt([
      { en: 'New Delhi', hi: 'नई दिल्ली' },
      { en: 'Ghaziabad', hi: 'गाज़ियाबाद' }, 'Hapur', 'Garhmukteshwar', 'Gajraula', 'Amroha',
      { en: 'Moradabad', hi: 'मुरादाबाद' }, 'Rampur',
      { en: 'Bareilly', hi: 'बरेली' }, 'Shahjahanpur', 'Hardoi', 'Sandila',
      { en: 'Lucknow NR', hi: 'लखनऊ एनआर' }
    ])
  },
  {
    id: 'csmt_pune', zone: 'National', name: 'Mumbai CSMT – Pune Jn', distanceKm: 192, maxKmh: 110,
    featuredTrains: ['Deccan Queen', 'Pragati', 'Indrayani', 'Vande Bharat'],
    corridorTrains: [
      ct('Deccan Queen', 'Premium', 'deccan_queen'),
      ct('Pragati', 'Express', 'pragati'),
      ct('Intercity', 'Intercity', 'intercity'),
      ct('Sinhagad', 'Express', 'sinhagad'),
      ct('Indrayani', 'Express', 'indrayani'),
      ct('Deccan Express', 'Express', 'deccan_express'),
      ct('Koyna Express', 'Express', 'koyna_express'),
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Passenger', 'Passenger', 'passenger')
    ],
    stations: mkSt([
      { en: 'Mumbai CSMT', hi: 'मुंबई CSMT' }, 'Byculla', 'Dadar', 'Kurla',
      { en: 'Thane', hi: 'ठाणे' }, 'Dombivli',
      { en: 'Kalyan Jn', hi: 'कल्याण जं.' }, 'Neral', 'Karjat',
      { en: 'Lonavala', hi: 'लोनावला' }, 'Talegaon', 'Chinchwad', 'Khadki', 'Shivajinagar',
      { en: 'Pune Jn', hi: 'पुणे जं.' }
    ])
  },
  {
    id: 'mmct_adi', zone: 'National', name: 'Mumbai Central – Ahmedabad Jn', distanceKm: 492, maxKmh: 160,
    featuredTrains: ['Vande Bharat', 'Shatabdi', 'Karnavati', 'Tejas'],
    corridorTrains: [
      ct('Shatabdi', 'Premium', 'shatabdi'),
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Karnavati', 'Express', 'karnavati'),
      ct('Gujarat Mail', 'Express', 'gujarat_mail'),
      ct('Double Decker', 'Premium', 'double_decker'),
      ct('Tejas', 'Premium', 'tejas'),
      ct('Saurashtra Express', 'Express', 'saurashtra'),
      ct('Sayajinagari Express', 'Express', 'sayajinagari'),
      ct('Gujarat Express', 'Express', 'gujarat_express')
    ],
    stations: mkSt([
      { en: 'Mumbai Central', hi: 'मुंबई सेंट्रल' }, 'Dadar', 'Borivali', 'Virar', 'Palghar',
      'Dahanu Road', 'Vapi', 'Valsad', 'Navsari',
      { en: 'Surat', hi: 'सूरत' }, 'Ankleshwar', 'Bharuch',
      { en: 'Vadodara Jn', hi: 'वडोदरा जं.' }, 'Anand', 'Nadiad', 'Maninagar',
      { en: 'Ahmedabad Jn', hi: 'अहमदाबाद जं.' }
    ])
  },
  {
    id: 'mas_sbc', zone: 'National', name: 'MGR Chennai Central – Bengaluru', distanceKm: 362, maxKmh: 130,
    featuredTrains: ['Shatabdi', 'Vande Bharat', 'Brindavan', 'Lalbagh'],
    corridorTrains: [
      ct('Shatabdi', 'Premium', 'shatabdi'),
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Brindavan', 'Express', 'brindavan'),
      ct('Lalbagh', 'Express', 'lalbagh'),
      ct('Bangalore Mail', 'Express', 'bangalore_mail'),
      ct('Chennai Express', 'Express', 'chennai_express'),
      ct('Double Decker', 'Premium', 'double_decker'),
      ct('Sanghamitra Express', 'Express', 'sanghamitra')
    ],
    stations: mkSt([
      { en: 'MGR Chennai Central', hi: 'चेन्नई सेंट्रल' }, 'Perambur', 'Avadi', 'Tiruvallur',
      'Arakkonam', 'Walajah Road',
      { en: 'Katpadi Jn', hi: 'काटपाडी जं.' }, 'Gudiyattam', 'Ambur', 'Vaniyambadi',
      'Jolarpettai', 'Bangarapet', 'Krishnarajapuram', 'Bengaluru Cantt',
      { en: 'KSR Bengaluru', hi: 'बेंगलुरु' }
    ])
  },
  {
    id: 'hwh_njp', zone: 'National', name: 'Howrah Jn – New Jalpaiguri', distanceKm: 566, maxKmh: 130,
    featuredTrains: ['Vande Bharat', 'Shatabdi', 'Saraighat', 'Darjeeling Mail'],
    corridorTrains: [
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Shatabdi', 'Premium', 'shatabdi'),
      ct('Saraighat', 'Express', 'saraighat'),
      ct('Darjeeling Mail', 'Express', 'darjeeling_mail'),
      ct('Padatik Express', 'Express', 'padatik'),
      ct('Kanchankanya Express', 'Express', 'kanchankanya'),
      ct('Teesta Torsa', 'Express', 'teesta_torsa'),
      ct('Kamrup Express', 'Express', 'kamrup_express'),
      ct('Uttar Banga Express', 'Express', 'uttar_banga')
    ],
    stations: mkSt([
      { en: 'Howrah Jn', hi: 'हावड़ा जं.' }, 'Bandel', 'Barddhaman', 'Guskara',
      { en: 'Bolpur', hi: 'बोलपुर' }, 'Sainthia', 'Rampurhat', 'Pakur', 'New Farakka',
      { en: 'Malda Town', hi: 'मालदा टाउन' }, 'Barsoi', 'Kishanganj', 'Aluabari Road',
      { en: 'New Jalpaiguri', hi: 'न्यू जलपाईगुड़ी' }
    ])
  },
  {
    id: 'sc_vskp', zone: 'National', name: 'Secunderabad Jn – Visakhapatnam', distanceKm: 699, maxKmh: 130,
    featuredTrains: ['Vande Bharat', 'Duronto', 'Garib Rath', 'Godavari Express'],
    corridorTrains: [
      ct('Vande Bharat', 'Premium', 'vb_express'),
      ct('Duronto', 'Premium', 'duronto'),
      ct('Garib Rath', 'Premium', 'garibrath'),
      ct('Janmabhoomi', 'Express', 'janmabhoomi'),
      ct('Godavari Express', 'Express', 'godavari'),
      ct('East Coast Express', 'Express', 'east_coast'),
      ct('Falaknuma Express', 'Express', 'falaknuma'),
      ct('Visakha Express', 'Express', 'visakha'),
      ct('Konark Express', 'Express', 'konark')
    ],
    stations: mkSt([
      { en: 'Secunderabad Jn', hi: 'सिकंदराबाद जं.' }, 'Bhongir', 'Jangaon', 'Kazipet',
      { en: 'Warangal', hi: 'वारंगल' }, 'Mahabubabad', 'Khammam',
      { en: 'Vijayawada Jn', hi: 'विजयवाड़ा जं.' }, 'Eluru', 'Tadepalligudem',
      'Rajahmundry', 'Samalkot', 'Tuni', 'Anakapalle', 'Duvvada',
      { en: 'Visakhapatnam', hi: 'विशाखापट्टनम' }
    ])
  }
];
