/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — Official DMRC & NCR Metro Database
 * Operational corridors separated cleanly by operator (DMRC vs NMRC / Rapid)
 * Source: DMRC Official Network (delhimetrorail.com)
 * ========================================================================= */

export const METRO_LINES = [
  {
    id: 'red', operator: 'DMRC', name: 'Line 1 · Red Line', color: '#e11d48',
    from: 'Rithala', to: 'Shaheed Sthal', distanceKm: 34.6, status: 'Operational',
    hasPSD: false, maxKmh: 80,
    stations: [
      { en: 'Rithala', hi: 'रिठाला' },
      { en: 'Rohini West', hi: 'रोहिणी पश्चिम' },
      { en: 'Netaji Subhash Place', hi: 'नेताजी सुभाष प्लेस', interchange: ['Pink'] },
      { en: 'Inderlok', hi: 'इंद्रलोक', interchange: ['Green'] },
      { en: 'Tis Hazari', hi: 'तीस हजारी' },
      { en: 'Kashmere Gate', hi: 'कश्मीरी गेट', interchange: ['Yellow', 'Violet'] },
      { en: 'Shastri Park', hi: 'शास्त्री पार्क' },
      { en: 'Welcome', hi: 'वेलकम', interchange: ['Pink'] },
      { en: 'Shahdara', hi: 'शाहदरा' },
      { en: 'Dilshad Garden', hi: 'दिलशाद गार्डन' },
      { en: 'Mohan Nagar', hi: 'मोहन नगर' },
      { en: 'Shaheed Sthal', hi: 'शहीद स्थल (न्यू बस अड्डा)' }
    ]
  },
  {
    id: 'yellow', operator: 'DMRC', name: 'Line 2 · Yellow Line', color: '#eab308',
    from: 'Samaypur Badli', to: 'Millennium City Centre Gurugram', distanceKm: 49.0, status: 'Operational',
    hasPSD: true, maxKmh: 80,
    stations: [
      { en: 'Samaypur Badli', hi: 'समयपुर बादली' },
      { en: 'Azadpur', hi: 'आज़ादपुर', interchange: ['Pink'] },
      { en: 'Vishwavidyalaya', hi: 'विश्वविद्यालय' },
      { en: 'Kashmere Gate', hi: 'कश्मीरी गेट', interchange: ['Red', 'Violet'] },
      { en: 'Chandni Chowk', hi: 'चाँदनी चौक' },
      { en: 'New Delhi', hi: 'नई दिल्ली', interchange: ['Orange Airport'] },
      { en: 'Rajiv Chowk', hi: 'राजीव चौक', interchange: ['Blue'] },
      { en: 'Central Secretariat', hi: 'केंद्रीय सचिवालय', interchange: ['Violet'] },
      { en: 'AIIMS', hi: 'एम्स' },
      { en: 'Hauz Khas', hi: 'हौज़ खास', interchange: ['Magenta'] },
      { en: 'Qutab Minar', hi: 'क़ुतुब मीनार' },
      { en: 'Sikanderpur', hi: 'सिकंदरपुर', interchange: ['Rapid Metro'] },
      { en: 'Millennium City Centre Gurugram', hi: 'मिलेनियम सिटी सेंटर गुरुग्राम' }
    ]
  },
  {
    id: 'blue', operator: 'DMRC', name: 'Line 3 · Blue Line', color: '#2563eb',
    from: 'Dwarka Sector 21', to: 'Noida Electronic City', distanceKm: 56.6, status: 'Operational',
    hasPSD: false, maxKmh: 80,
    stations: [
      { en: 'Dwarka Sector 21', hi: 'द्वारका सेक्टर 21', interchange: ['Orange Airport'] },
      { en: 'Dwarka', hi: 'द्वारका', interchange: ['Grey'] },
      { en: 'Janakpuri West', hi: 'जनकपुरी पश्चिम', interchange: ['Magenta'] },
      { en: 'Rajouri Garden', hi: 'राजौरी गार्डन', interchange: ['Pink'] },
      { en: 'Kirti Nagar', hi: 'कीर्ति नगर', interchange: ['Green'] },
      { en: 'Karol Bagh', hi: 'करोल बाग' },
      { en: 'Rajiv Chowk', hi: 'राजीव चौक', interchange: ['Yellow'] },
      { en: 'Mandi House', hi: 'मंडी हाउस', interchange: ['Violet'] },
      { en: 'Yamuna Bank', hi: 'यमुना बैंक', interchange: ['Blue Branch'] },
      { en: 'Mayur Vihar Phase-I', hi: 'मयूर विहार फेज-1', interchange: ['Pink'] },
      { en: 'Noida Sector 18', hi: 'नोएडा सेक्टर 18' },
      { en: 'Botanical Garden', hi: 'बोटैनिकल गार्डन', interchange: ['Magenta'] },
      { en: 'Noida Electronic City', hi: 'नोएडा इलेक्ट्रॉनिक सिटी' }
    ]
  },
  {
    id: 'blue_branch', operator: 'DMRC', name: 'Line 4 · Blue Line Branch', color: '#3b82f6',
    from: 'Yamuna Bank', to: 'Vaishali', distanceKm: 8.7, status: 'Operational',
    hasPSD: false, maxKmh: 75,
    stations: [
      { en: 'Yamuna Bank', hi: 'यमुना बैंक', interchange: ['Blue'] },
      { en: 'Laxmi Nagar', hi: 'लक्ष्मी नगर' },
      { en: 'Nirman Vihar', hi: 'निर्माण विहार' },
      { en: 'Preet Vihar', hi: 'प्रीत विहार' },
      { en: 'Karkarduma', hi: 'कड़कड़डूमा', interchange: ['Pink'] },
      { en: 'Anand Vihar', hi: 'आनंद विहार', interchange: ['Pink'] },
      { en: 'Kaushambi', hi: 'कौशाम्बी' },
      { en: 'Vaishali', hi: 'वैशाली' }
    ]
  },
  {
    id: 'green', operator: 'DMRC', name: 'Line 5 · Green Line', color: '#16a34a',
    from: 'Inderlok / Kirti Nagar', to: 'Brig. Hoshiar Singh', distanceKm: 28.8, status: 'Operational',
    hasPSD: false, maxKmh: 75,
    stations: [
      { en: 'Inderlok', hi: 'इंद्रलोक', interchange: ['Red'] },
      { en: 'Punjabi Bagh', hi: 'पंजाबी बाग', interchange: ['Pink'] },
      { en: 'Paschim Vihar East', hi: 'पश्चिम विहार पूर्व' },
      { en: 'Peeragarhi', hi: 'पीरागढ़ी' },
      { en: 'Nangloi', hi: 'नांगलोई' },
      { en: 'Mundka', hi: 'मुंडका' },
      { en: 'Tikri Border', hi: 'टीकरी बॉर्डर' },
      { en: 'Brig. Hoshiar Singh', hi: 'ब्रिगेडियर होशियार सिंह' }
    ]
  },
  {
    id: 'violet', operator: 'DMRC', name: 'Line 6 · Violet Line', color: '#7c3aed',
    from: 'Kashmere Gate', to: 'Raja Nahar Singh', distanceKm: 46.3, status: 'Operational',
    hasPSD: false, maxKmh: 80,
    stations: [
      { en: 'Kashmere Gate', hi: 'कश्मीरी गेट', interchange: ['Red', 'Yellow'] },
      { en: 'Lal Quila', hi: 'लाल किला' },
      { en: 'Mandi House', hi: 'मंडी हाउस', interchange: ['Blue'] },
      { en: 'Central Secretariat', hi: 'केंद्रीय सचिवालय', interchange: ['Yellow'] },
      { en: 'Lajpat Nagar', hi: 'लाजपत नगर', interchange: ['Pink'] },
      { en: 'Kalkaji Mandir', hi: 'कालकाजी मंदिर', interchange: ['Magenta'] },
      { en: 'Badarpur Border', hi: 'बदरपुर बॉर्डर' },
      { en: 'Bata Chowk', hi: 'बाटा चौक' },
      { en: 'Raja Nahar Singh', hi: 'राजा नाहर सिंह (बल्लभगढ़)' }
    ]
  },
  {
    id: 'pink', operator: 'DMRC', name: 'Line 7 · Pink Line', color: '#ec4899',
    from: 'Majlis Park', to: 'Shiv Vihar', distanceKm: 59.2, status: 'Operational',
    hasPSD: true, maxKmh: 80,
    stations: [
      { en: 'Majlis Park', hi: 'मजलिस पार्क' },
      { en: 'Azadpur', hi: 'आज़ादपुर', interchange: ['Yellow'] },
      { en: 'Netaji Subhash Place', hi: 'नेताजी सुभाष प्लेस', interchange: ['Red'] },
      { en: 'Rajouri Garden', hi: 'राजौरी गार्डन', interchange: ['Blue'] },
      { en: 'Dhaula Kuan', hi: 'धौला कुआँ', interchange: ['Orange Airport'] },
      { en: 'INA', hi: 'आईएनए', interchange: ['Yellow'] },
      { en: 'Lajpat Nagar', hi: 'लाजपत नगर', interchange: ['Violet'] },
      { en: 'Mayur Vihar Phase-I', hi: 'मयूर विहार फेज-1', interchange: ['Blue'] },
      { en: 'Anand Vihar', hi: 'आनंद विहार', interchange: ['Blue Branch'] },
      { en: 'Welcome', hi: 'वेलकम', interchange: ['Red'] },
      { en: 'Shiv Vihar', hi: 'शिव विहार' }
    ]
  },
  {
    id: 'magenta', operator: 'DMRC', name: 'Line 8 · Magenta Line', color: '#d946ef',
    from: 'Janakpuri West', to: 'Botanical Garden', distanceKm: 37.5, status: 'Operational',
    hasPSD: true, maxKmh: 85,
    stations: [
      { en: 'Janakpuri West', hi: 'जनकपुरी पश्चिम', interchange: ['Blue'] },
      { en: 'Palam', hi: 'पालम' },
      { en: 'Terminal 1 IGI Airport', hi: 'टर्मिनल 1 आईजीआई एयरपोर्ट' },
      { en: 'Munirka', hi: 'मुनीरका' },
      { en: 'Hauz Khas', hi: 'हौज़ खास', interchange: ['Yellow'] },
      { en: 'Kalkaji Mandir', hi: 'कालकाजी मंदिर', interchange: ['Violet'] },
      { en: 'Okhla Bird Sanctuary', hi: 'ओखला बर्ड सैंक्चुअरी' },
      { en: 'Botanical Garden', hi: 'बोटैनिकल गार्डन', interchange: ['Blue'] }
    ]
  },
  {
    id: 'grey', operator: 'DMRC', name: 'Line 9 · Grey Line', color: '#64748b',
    from: 'Dwarka', to: 'Dhansa Bus Stand', distanceKm: 5.2, status: 'Operational',
    hasPSD: false, maxKmh: 70,
    stations: [
      { en: 'Dwarka', hi: 'द्वारका', interchange: ['Blue'] },
      { en: 'Nangli', hi: 'नंगली' },
      { en: 'Najafgarh', hi: 'नजफगढ़' },
      { en: 'Dhansa Bus Stand', hi: 'ढांसा बस स्टैंड' }
    ]
  },
  {
    id: 'orange', operator: 'DMRC', name: 'Airport Express · Orange Line', color: '#f97316',
    from: 'New Delhi', to: 'Yashobhoomi Dwarka Sector 25', distanceKm: 24.9, status: 'Operational',
    hasPSD: true, maxKmh: 120,
    stations: [
      { en: 'New Delhi', hi: 'नई दिल्ली', interchange: ['Yellow'] },
      { en: 'Shivaji Stadium', hi: 'शिवाजी स्टेडियम' },
      { en: 'Dhaula Kuan', hi: 'धौला कुआँ', interchange: ['Pink'] },
      { en: 'Delhi Aerocity', hi: 'दिल्ली एरोसिटी' },
      { en: 'IGI Airport (T3)', hi: 'आईजीआई एयरपोर्ट (T3)' },
      { en: 'Dwarka Sector 21', hi: 'द्वारका सेक्टर 21', interchange: ['Blue'] },
      { en: 'Yashobhoomi Dwarka Sector 25', hi: 'यशोभूमि द्वारका सेक्टर 25' }
    ]
  },
  // Separate NCR Metro Operators (NOT DMRC-owned)
  {
    id: 'aqua', operator: 'NMRC (NCR)', name: 'Aqua Line · Noida–Greater Noida', color: '#06b6d4',
    from: 'Noida Sector 51', to: 'Depot Station Greater Noida', distanceKm: 29.7, status: 'Operational',
    hasPSD: false, maxKmh: 80,
    stations: [
      { en: 'Noida Sector 51', hi: 'नोएडा सेक्टर 51', interchange: ['Blue (Walk)'] },
      { en: 'Noida Sector 76', hi: 'नोएडा सेक्टर 76' },
      { en: 'Noida Sector 137', hi: 'नोएडा सेक्टर 137' },
      { en: 'Pari Chowk', hi: 'परी चौक' },
      { en: 'Knowledge Park II', hi: 'नॉलेज पार्क II' },
      { en: 'Alpha 1', hi: 'अल्फा 1' },
      { en: 'Depot Station', hi: 'डिपो स्टेशन ग्रेटर नोएडा' }
    ]
  },
  {
    id: 'rapid', operator: 'Rapid Metro (Gurugram)', name: 'Rapid Metro · Gurugram', color: '#0ea5e9',
    from: 'Sector 55–56', to: 'Cyber City Loop', distanceKm: 12.9, status: 'Operational',
    hasPSD: true, maxKmh: 65,
    stations: [
      { en: 'Sector 55–56', hi: 'सेक्टर 55–56' },
      { en: 'Sector 54 Chowk', hi: 'सेक्टर 54 चौक' },
      { en: 'Phase 1', hi: 'फेज 1' },
      { en: 'Sikanderpur', hi: 'सिकंदरपुर', interchange: ['Yellow'] },
      { en: 'Cyber City', hi: 'साइबर सिटी' },
      { en: 'Moulsari Avenue', hi: 'मौलसारी एवेन्यू' }
    ]
  }
];
