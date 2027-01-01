export const WA_NUMBER = '60123445052';

export const regions = [
  { key: 'all', ar: 'كل الوجهات', en: 'All Destinations' },
  { key: 'west_europe', ar: 'أوروبا', en: 'Europe' },
  { key: 'asia', ar: 'شرق آسيا', en: 'East Asia' },
  { key: 'east_europe', ar: 'شرق أوروبا', en: 'Eastern Europe' },
];

export const regionName = {
  west_europe: { ar: 'أوروبا', en: 'Europe' },
  asia: { ar: 'شرق آسيا', en: 'East Asia' },
  east_europe: { ar: 'شرق أوروبا', en: 'Eastern Europe' },
};

export const dests = [
  {
    key: 'switzerland', img: '/img/switzerland.jpg', lat: 46.686, lon: 7.863, region: 'west_europe',
    ar: {
      name: 'سويسرا', city: 'إنترلاكن',
      desc: 'قمم الألب المكسوة بالثلوج، بحيرات إنترلاكن ولوزيرن الزمردية، وقطارات البانوراما وسط الشاليهات الخشبية والوديان الساحرة.',
      flight: '≈ 6.5 ساعات', season: 'مايو – سبتمبر، الشتاء', stay: '7 – 10 أيام',
      tags: ['إنترلاكن', 'لوزيرن', 'زيورخ', 'جنيف'],
    },
    en: {
      name: 'Switzerland', city: 'Interlaken',
      desc: 'Snow-crowned Alpine peaks, emerald lakes of Interlaken and Lucerne, and panoramic mountain trains winding past timeless chalets.',
      flight: '≈ 6.5 hrs', season: 'May – Sep & Winter', stay: '7 – 10 days',
      tags: ['Interlaken', 'Lucerne', 'Zurich', 'Geneva'],
    },
  },
  {
    key: 'france', img: '/img/france.jpg', lat: 48.857, lon: 2.352, region: 'west_europe',
    ar: {
      name: 'فرنسا', city: 'باريس',
      desc: 'عاصمة الأناقة والنور: إطلالات برج إيفل، جادات الشانزليزيه، ديزني لاند باريس للعائلات، وبحيرة آنسي والريفييرا الفرنسية.',
      flight: '≈ 6.5 ساعات', season: 'أبريل – أكتوبر', stay: '6 – 9 أيام',
      tags: ['باريس', 'ديزني لاند', 'آنسي', 'نيس'],
    },
    en: {
      name: 'France', city: 'Paris',
      desc: 'The capital of light and couture: Eiffel Tower views, Champs-Élysées, Disneyland Paris for families, Annecy and the French Riviera.',
      flight: '≈ 6.5 hrs', season: 'Apr – Oct', stay: '6 – 9 days',
      tags: ['Paris', 'Disneyland', 'Annecy', 'Nice'],
    },
  },
  {
    key: 'italy', img: '/img/italy.jpg', lat: 45.986, lon: 9.262, region: 'west_europe',
    ar: {
      name: 'إيطاليا', city: 'كومو وميلانو',
      desc: 'فلل بحيرة كومو التاريخية، قنوات البندقية الرومانسية، وأرقى أحياء التسوق والفن في ميلانو وروما في رحلة تجمع الفخامة بالتاريخ.',
      flight: '≈ 6 ساعات', season: 'أبريل – أكتوبر', stay: '7 – 10 أيام',
      tags: ['بحيرة كومو', 'ميلانو', 'البندقية', 'روما'],
    },
    en: {
      name: 'Italy', city: 'Lake Como',
      desc: 'Historic Lake Como villas, romantic Venetian canals, and Milan’s finest fashion avenues — Italian artistry and la dolce vita.',
      flight: '≈ 6 hrs', season: 'Apr – Oct', stay: '7 – 10 days',
      tags: ['Lake Como', 'Milan', 'Venice', 'Rome'],
    },
  },
  {
    key: 'austria', img: '/img/austria.jpg', lat: 47.323, lon: 12.797, region: 'west_europe',
    ar: {
      name: 'النمسا', city: 'زيلامسي',
      desc: 'فردوس زيلامسي وهالشتات بين البحيرات الكريستالية والمروج الخضراء والشلالات، مع عراقة القصور الإمبراطورية والمقاهي في فيينا.',
      flight: '≈ 6 ساعات', season: 'مايو – أكتوبر', stay: '7 – 9 أيام',
      tags: ['زيلامسي', 'هالشتات', 'سالزبورغ', 'فيينا'],
    },
    en: {
      name: 'Austria', city: 'Zell am See',
      desc: 'Crystal alpine lakes of Zell am See and Hallstatt, rolling green meadows and waterfalls, paired with Vienna’s imperial grandeur.',
      flight: '≈ 6 hrs', season: 'May – Oct', stay: '7 – 9 days',
      tags: ['Zell am See', 'Hallstatt', 'Salzburg', 'Vienna'],
    },
  },
  {
    key: 'malaysia', img: '/img/malaysia.jpg', lat: 3.139, lon: 101.687, region: 'asia',
    ar: {
      name: 'ماليزيا', city: 'كوالالمبور',
      desc: 'أبراج بتروناس، مرتفعات جنتنج، وجزر لنكاوي… مدن عصرية وطبيعة استوائية في وجهة واحدة تناسب العائلات والأصدقاء وشهر العسل.',
      flight: '≈ 8 ساعات', season: 'على مدار العام', stay: '6 – 8 أيام',
      tags: ['أبراج بتروناس', 'لنكاوي', 'جنتنج', 'كاميرون'],
    },
    en: {
      name: 'Malaysia', city: 'Kuala Lumpur',
      desc: 'Petronas Towers, Genting Highlands and Langkawi — modern cities and tropical nature in one destination for families and honeymooners.',
      flight: '≈ 8 hrs', season: 'Year-round', stay: '6 – 8 days',
      tags: ['Petronas Towers', 'Langkawi', 'Genting', 'Cameron'],
    },
  },
  {
    key: 'thailand', img: '/img/thailand.jpg', lat: 13.756, lon: 100.502, region: 'asia',
    ar: {
      name: 'تايلاند', city: 'بانكوك',
      desc: 'خلجان فيروزية، جزر ساحرة وأسواق نابضة بالحياة. من بانكوك إلى بوكيت وكرابي، تجربة تجمع الاسترخاء بالمغامرة.',
      flight: '≈ 7 ساعات', season: 'نوفمبر – أبريل', stay: '7 – 9 أيام',
      tags: ['بانكوك', 'بوكيت', 'كرابي', 'باتايا'],
    },
    en: {
      name: 'Thailand', city: 'Bangkok',
      desc: 'Turquoise bays, dreamy islands and lively markets. From Bangkok to Phuket and Krabi — relaxation meets adventure.',
      flight: '≈ 7 hrs', season: 'Nov – Apr', stay: '7 – 9 days',
      tags: ['Bangkok', 'Phuket', 'Krabi', 'Pattaya'],
    },
  },
  {
    key: 'indonesia', img: '/img/indonesia.jpg', lat: -8.34, lon: 115.09, region: 'asia',
    ar: {
      name: 'إندونيسيا', city: 'بالي',
      desc: 'جزيرة الآلهة: فلل خاصة بمسابح لا متناهية، حقول أرز متدرجة وغروب لا يُنسى. الوجهة المثالية للهدوء والرومانسية.',
      flight: '≈ 10 ساعات', season: 'أبريل – أكتوبر', stay: '7 – 10 أيام',
      tags: ['بالي', 'أوبود', 'جاكرتا', 'بونشاك'],
    },
    en: {
      name: 'Indonesia', city: 'Bali',
      desc: 'Private villas with infinity pools, terraced rice fields and unforgettable sunsets — made for calm and romance.',
      flight: '≈ 10 hrs', season: 'Apr – Oct', stay: '7 – 10 days',
      tags: ['Bali', 'Ubud', 'Jakarta', 'Puncak'],
    },
  },
  {
    key: 'turkey', img: '/img/turkey.jpg', lat: 41.008, lon: 28.978, region: 'east_europe',
    ar: {
      name: 'تركيا', city: 'إسطنبول',
      desc: 'حيث تلتقي الحضارات: آيا صوفيا والبوسفور، كابادوكيا بمناطيدها وطرابزون بخضرتها. تاريخ وتسوق وضيافة لا تُضاهى.',
      flight: '≈ 4 ساعات', season: 'أبريل – نوفمبر', stay: '7 – 9 أيام',
      tags: ['إسطنبول', 'طرابزون', 'كابادوكيا', 'بورصة'],
    },
    en: {
      name: 'Türkiye', city: 'Istanbul',
      desc: 'Where civilisations meet: Hagia Sophia and the Bosphorus, Cappadocia’s balloons and Trabzon’s lush highlands.',
      flight: '≈ 4 hrs', season: 'Apr – Nov', stay: '7 – 9 days',
      tags: ['Istanbul', 'Trabzon', 'Cappadocia', 'Bursa'],
    },
  },
  {
    key: 'georgia', img: '/img/georgia.jpg', lat: 41.715, lon: 44.827, region: 'east_europe',
    ar: {
      name: 'جورجيا', city: 'تبليسي',
      desc: 'جبال القوقاز المكسوة بالثلوج، قرى عتيقة وأجواء منعشة. وجهة مثالية تجمع الطبيعة الخلابة بالثقافة الأصيلة.',
      flight: '≈ 4 ساعات', season: 'مايو – أكتوبر', stay: '5 – 7 أيام',
      tags: ['تبليسي', 'باتومي', 'كازبيجي', 'غودوري'],
    },
    en: {
      name: 'Georgia', city: 'Tbilisi',
      desc: 'Snow-capped Caucasus peaks, ancient villages and crisp mountain air blending dramatic nature with authentic culture.',
      flight: '≈ 4 hrs', season: 'May – Oct', stay: '5 – 7 days',
      tags: ['Tbilisi', 'Batumi', 'Kazbegi', 'Gudauri'],
    },
  },
];

export const origins = [
  { lat: 24.7136, lon: 46.6753, ar: 'الرياض', en: 'Riyadh' },
];

export const offers = [
  { img: '/img/switzerland.jpg', dest: 'switzerland', tag: { ar: 'أوروبا', en: 'Europe' }, ar: { t: 'جولة أوروبا الكبرى', d: 'سويسرا وفرنسا وإيطاليا بسائق خاص وتنظيم فاخر' }, en: { t: 'Grand Europe Tour', d: 'Switzerland, France & Italy with private chauffeur' } },
  { img: '/img/austria.jpg', dest: 'austria', tag: { ar: 'أوروبا', en: 'Europe' }, ar: { t: 'صيف الألب وزيلامسي', d: 'بحيرات النمسا وسويسرا المنعشة للعائلات' }, en: { t: 'Alpine Lakes Escape', d: 'Refreshing Austrian & Swiss lakes for families' } },
  { img: '/img/france.jpg', dest: 'france', tag: { ar: 'شهر العسل', en: 'Honeymoon' }, ar: { t: 'رومانسية باريس وكومو', d: 'إطلالات إيفل وفلل بحيرة كومو الساحرة' }, en: { t: 'Paris & Lake Como', d: 'Eiffel views & historic Italian lake villas' } },
  { img: '/img/turkey.jpg', dest: 'turkey', tag: { ar: 'شرق أوروبا', en: 'Eastern Europe' }, ar: { t: 'سحر شرق أوروبا', d: 'تركيا وجورجيا ببرامج متكاملة ومريحة' }, en: { t: 'Eastern Europe Gems', d: 'Türkiye & Georgia, seamlessly organised' } },
  { img: '/img/thailand.jpg', dest: 'thailand', tag: { ar: 'شرق آسيا', en: 'East Asia' }, ar: { t: 'جزر شرق آسيا', d: 'ماليزيا وتايلاند بين الاسترخاء والمغامرة' }, en: { t: 'East Asia Islands', d: 'Malaysia & Thailand — tropical luxury & fun' } },
  { img: '/img/indonesia.jpg', dest: 'indonesia', tag: { ar: 'شهر العسل', en: 'Honeymoon' }, ar: { t: 'فلل بالي الخاصة', d: 'خصوصية تامة ومسابح لا متناهية وسط الطبيعة' }, en: { t: 'Private Bali Villas', d: 'Infinity pools & serenity in lush Ubud' } },
];

export const services = [
  { n: '01', ar: { t: 'برامج أوروبا والسائق الخاص', d: 'مسارات أوروبية مصممة بعناية في سويسرا وفرنسا وإيطاليا والنمسا، مع سيارات عائلية حديثة وسائق خاص وتنسيق حجوزات تأشيرة شنغن.' }, en: { t: 'Europe Tours & Private Chauffeur', d: 'Bespoke European itineraries across Switzerland, France, Italy and Austria with modern family vehicles, private chauffeur and Schengen booking support.' } },
  { n: '02', ar: { t: 'حجز أرقى الفنادق والمنتجعات', d: 'تشكيلة منتقاة من الفنادق والمنتجعات والشاليهات الفاخرة بمختلف الفئات وأجمل الإطلالات لنضمن لك إقامة استثنائية.' }, en: { t: 'Luxury Hotels & Resorts', d: 'A curated collection of 5-star hotels, alpine chalets and island resorts in prime locations — comfort that exceeds expectations.' } },
  { n: '03', ar: { t: 'رحلات سياحية متكاملة', d: 'تجارب سفر مميزة إلى أوروبا وشرق آسيا وشرق أوروبا، تكتشف فيها جمال الطبيعة الخلاب وأبرز المعالم بتنظيم دقيق.' }, en: { t: 'Tailored Holiday Packages', d: 'Complete travel experiences across Europe and Asia — breathtaking nature, iconic sights and seamless daily coordination.' } },
  { n: '04', ar: { t: 'عروض شهر العسل الملكية', d: 'باقات رومانسية مصممة للعرسان من بحيرة كومو وباريس إلى بالي ولنكاوي، بخصوصية وأناقة تليق بأجمل أيامكم.' }, en: { t: 'Signature Honeymoon Packages', d: 'Romantic escapes crafted for newlyweds from Lake Como and Paris to Bali and Langkawi — private, elegant, unforgettable.' } },
  { n: '05', ar: { t: 'برامج العمرة الميسّرة', d: 'برامج عمرة منظّمة بفنادق قريبة من الحرمين وتنقلات مريحة تراعي سكينتك، لتتفرغ للعبادة ونحن نتولى التفاصيل.' }, en: { t: 'VIP Umrah Programs', d: 'Well-organised Umrah stays near the Two Holy Mosques with smooth transfers, protecting your comfort and serenity.' } },
];

export const steps = [
  { ar: { t: 'اختر وجهتك', d: 'أوروبا، شرق آسيا أو شرق أوروبا — أخبرنا بموعدك وعدد المسافرين.' }, en: { t: 'Pick Destination', d: 'Europe, East Asia or Eastern Europe — share your dates & group.' } },
  { ar: { t: 'نصمم برنامجك', d: 'نرتب الفنادق والتنقلات والسائق الخاص حسب ذوقك.' }, en: { t: 'We Tailor It', d: 'We craft hotels, transfers & private chauffeur to your taste.' } },
  { ar: { t: 'نؤكد الحجوزات', d: 'نثبّت كل التفاصيل والوثائق بوضوح ودقة تامة.' }, en: { t: 'We Confirm', d: 'Every reservation and voucher locked in with clarity.' } },
  { ar: { t: 'سافر باطمئنان', d: 'متابعة مستمرة على مدار الساعة حتى عودتك سالماً.' }, en: { t: 'Travel Carefree', d: '24/7 personal support beside you until you return home.' } },
];

export const faqs = [
  { ar: { q: 'ما هي وجهات أوروبا المتوفرة لديكم؟', a: 'نقدم برامج فاخرة ومخصصة إلى سويسرا (إنترلاكن، زيورخ، جنيف)، فرنسا (باريس، آنسي، ديزني لاند)، إيطاليا (ميلانو، بحيرة كومو، البندقية)، والنمسا (زيلامسي، هالشتات، فيينا)، مع إمكانية الدمج بين أكثر من دولة في رحلة واحدة.' }, en: { q: 'Which European destinations do you offer?', a: 'We craft luxury bespoke trips across Switzerland (Interlaken, Lucerne, Zurich), France (Paris, Annecy, Disneyland), Italy (Milan, Lake Como, Venice), and Austria (Zell am See, Hallstatt, Vienna) — including multi-country European tours.' } },
  { ar: { q: 'هل توفرون سائقاً خاصاً وتنسيق متطلبات شنغن؟', a: 'نعم، نوفر سيارات حديثة مع سائق خاص للتنقل المريح بين المدن والقرى الأوروبية، كما نجهز لك حجوزات الفنادق وخط سير الرحلة المعتمد لملف تأشيرة شنغن.' }, en: { q: 'Do you provide a private chauffeur and Schengen itinerary documents?', a: 'Yes — we arrange private modern vehicles with experienced drivers across European cities and alpine villages, and prepare confirmed hotel & itinerary documents for your Schengen visa file.' } },
  { ar: { q: 'هل يمكن تخصيص البرنامج حسب ميزانيتي ورغبتي؟', a: 'بالتأكيد. نصمم كل رحلة حسب ميزانيتك واهتماماتك ومدة إقامتك، سواء كانت رحلة عائلية، شبابية، أو شهر عسل.' }, en: { q: 'Can the program be customised to my budget?', a: 'Absolutely. Every trip is tailored around your budget, pace and interests — whether for families, friends or honeymooners.' } },
  { ar: { q: 'ما هي بقية الوجهات التي تغطيها مجموعة عين؟', a: 'إلى جانب أوروبا الغربية، نغطي ماليزيا وتايلاند وإندونيسيا في شرق آسيا، وتركيا وجورجيا في شرق أوروبا، بالإضافة إلى برامج العمرة.' }, en: { q: 'What other regions does Eye Travel Group cover?', a: 'Alongside Europe, we cover Malaysia, Thailand and Indonesia in East Asia, Türkiye and Georgia in Eastern Europe, plus Umrah programs.' } },
];

export const cities = [
  ['الرياض', 'Riyadh'], ['جدة', 'Jeddah'], ['الدمام', 'Dammam'], ['مكة', 'Makkah'], ['المدينة', 'Madinah'], ['القصيم', 'Qassim'],
  ['الطائف', 'Taif'], ['تبوك', 'Tabuk'], ['بريدة', 'Buraidah'], ['حائل', 'Hail'], ['نجران', 'Najran'], ['الجوف', 'Al Jouf'], ['جازان', 'Jazan'], ['أخرى', 'Other'],
];

// English strings keyed by data-i18n / data-i18n-html. Arabic is the source text in index.html.
export const en = {
  'pre.brand': 'Eye Travel',
  'brand.name': 'Eye Travel',
  'nav.home': 'Home', 'nav.journey': '3D World', 'nav.europe': 'Europe', 'nav.dest': 'Destinations', 'nav.offers': 'Offers', 'nav.services': 'Services', 'nav.reviews': 'Reviews', 'nav.cta': 'Plan your trip',
  'hero.eyebrow': 'Eye Travel Group · Europe, East Asia & Caucasus',
  'hero.t1': 'Discover the world', 'hero.t2': 'with a <em>different eye</em>',
  'hero.sub': 'From the Swiss Alps, Paris and Lake Como to East Asia’s islands and Caucasus peaks — tailored around your taste from day one to home.',
  'hero.cta1': 'Design your trip', 'hero.cta2': 'Explore <em>3D</em> World', 'hero.scroll': 'Scroll', 'hero.drag': 'Drag to spin the 3D globe',
  'qs.dest': 'Destination', 'qs.destPh': 'Where would you like to go?', 'qs.date': 'Travel date', 'qs.datePh': 'Select month', 'qs.dur': 'Duration', 'qs.durPh': 'Select duration',
  'qs.dur1': '5 – 7 days', 'qs.dur2': '7 – 10 days', 'qs.dur3': '10 – 14 days', 'qs.dur4': '14+ days',
  'qs.trav': 'Travellers', 'qs.tr1': '1 Adult', 'qs.tr2': '2 Adults', 'qs.tr4': 'Family (3–4)', 'qs.tr6': 'Family (5–6)', 'qs.tr8': 'Group (7+)',
  'qs.btn': 'Search trips',
  'w.k': '3D Interactive Tour', 'w.t': 'The World in Your Hands', 'w.l': 'Spin the 3D globe or pick a destination pin to explore your next journey.',
  'j.flight': 'Flight from Riyadh', 'j.season': 'Best season', 'j.stay': 'Suggested stay', 'j.plan': 'Plan a trip here',
  'tr.d1': 'Curated destinations across Europe & Asia',
  'tr.d2': '100% bespoke itineraries tailored to you',
  'tr.d3': '24/7 personal concierge throughout your trip',
  'tr.d4': 'Trusted by travellers with verified reviews',
  'dest.k': 'World Destinations', 'dest.t': 'Nine destinations.<br /><em>A thousand stories.</em>', 'dest.l': 'From the Alpine lakes and grand capitals of Europe to lush East Asia and Eastern Europe — filter by region or explore them all.',
  'off.k': 'Curated Packages', 'off.t': 'Offers worth<br /><em>booking now</em>', 'off.l': 'Move your cursor across the cards to feel the 3D depth. Tap any package to customise it instantly on WhatsApp.',
  'svc.k': 'Our Services', 'svc.t': 'Precision in detail,<br /><em>ease at every step</em>', 'svc.l': 'From private chauffeurs in Europe to handpicked resorts in Asia — tailored hospitality that guarantees peace of mind.',
  'pro.k': 'How We Work', 'pro.t': 'Four steps<br /><em>and you’re off</em>',
  'plan.k': 'Enquiries & Bookings', 'plan.t': 'Design your trip<br /><em>in a minute</em>',
  'plan.s1': 'Where would you like to go?', 'plan.s2': 'Where are you departing from?', 'plan.s3': 'Who’s travelling?', 'plan.s4': 'How can we reach you?',
  'plan.sel': '— Select departure city —', 'plan.flight': 'Do you have a flight booking?', 'plan.yes': 'Yes', 'plan.no': 'No', 'plan.trav': 'travellers', 'plan.month': 'Expected travel month',
  'plan.name': 'Full name', 'plan.phone': 'Mobile number', 'plan.back': 'Back', 'plan.next': 'Next', 'plan.send': 'Send via WhatsApp',
  'plan.note': 'We’ll open WhatsApp with your ready boarding-pass summary, and our travel concierge will reply right away.',
  'plan.errName': 'Please enter your name.', 'plan.errPhone': 'Please enter a valid mobile number.', 'plan.errFrom': 'Please choose your departure city.',
  't.class': 'First Class Concierge', 't.from': 'From', 't.to': 'To', 't.pass': 'Passenger', 't.n': 'Travellers', 't.date': 'Date', 't.fl': 'Flight booked',
  'rev.k': 'Client Reviews', 'rev.t': 'Their words,<br /><em>as they reached us</em>', 'rev.l': 'Real WhatsApp messages from travellers who explored the world with us. Drag to spin the 3D ring.',
  'faq.k': 'FAQ', 'faq.t': 'Everything you<br /><em>need to know</em>',
  'cta.t': 'Ready for the<br /><em>trip of a lifetime?</em>', 'cta.b': 'Chat with us on WhatsApp',
  'foot.about': 'Eye Travel Group crafts luxury custom journeys across Europe, East Asia and Eastern Europe — defined by precision, reliability and 24/7 personal care.',
  'foot.links': 'Quick links', 'foot.contact': 'Contact us', 'foot.mag': 'Travel magazine', 'foot.terms': 'Terms & conditions', 'foot.addr': 'Head Office', 'foot.call': 'Call us',
  'foot.copy': '© 2026 Eye Travel Group for Tourism & Travel. All rights reserved.', 'foot.top': 'Back to top ↑',
};
