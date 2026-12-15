/* ============================================================================
   service-city-data.js  —  the copy for the "<role> training in <city>" pages
   ----------------------------------------------------------------------------
   Read by tools/build-service-city-pages.js, which is the only consumer. Kept
   apart from the templating for the same reason city-data.js is: so the words
   can be reviewed and reworded without reading past the HTML.

   WHAT THESE PAGES ARE FOR

   The ten city pages answer "hospitality training in Mumbai". Nobody hiring a
   trainer types that. They type the job: "restaurant staff training in
   Mumbai", "housekeeping training Mumbai", "FSSAI training Mumbai". Each entry
   here is one of those searches, with the programmes that answer it.

   restaurants.html and hotels.html keep the searches with no city in them;
   their titles are not to be touched, so the two sets do not compete.

   THE SAME HONESTY RULES AS city-data.js, PLUS THREE

   * One office, in Vashi. Mumbai is the HQ city, so these pages may say the
     trainer is local - but they carry Service schema, not LocalBusiness. The
     one LocalBusiness block stays on hospitality-training-mumbai.html.
   * Every fact is one the site already states somewhere. Where the site
     contradicts itself the figure is left out: RAMP is "5-day" in its intro
     and "6 Hours Total" in its fact box, MDP "2-day" and "6 Hours Total", so
     neither page quotes a length for either. SUPER (24 hours over 12 weeks),
     Hotel SHOT (a 3-day workshop) and the 24-hour FORT, HOTCAR, KMT and ICEDT
     are consistent and are quoted.
   * HTI does not issue the FoSTaC Food Safety Supervisor certificate - FSSAI
     does, through its own scheme (fssai-training.html says so in its FAQ).
     The FSSAI page answers FoSTaC searches by explaining that plainly, never
     by implying HTI certifies anyone.
   * Client logos are captioned as brands HTI has trained, full stop. The site
     never says which programme each one took, so no page here does either.

   NOT A TEMPLATE WITH THE NOUN SWAPPED

   Each page has its own problem section, its own "how it runs at your
   property" and its own questions, written for that role. A row added here
   for another city (Phase 4) needs the same: local content or no page.

   FIELDS

   slug       file name without .html
   city       the city the page is for; areas lists where in it
   contact    the slug contact.html looks up in its PROGRAMMES table, which
              must have a matching row (the build checks)
   title      <title>; desc is the meta description, 140-155 characters once
              entities are decoded (the build checks)
   cards      [href, name, who it is for, what it covers]
   logos      file names under images/clients/, captioned from LOGO_NAMES
   ========================================================================== */

'use strict';

/* The names the site already gives these logos (super.html's brand marquee),
   so a brand is never spelt two ways. */
const LOGO_NAMES = {
  '64-hilton.svg': 'Hilton Hotels & Resorts',
  'bbt-update-logo.avif': 'Bhagat Tarachand',
  '3.png': 'Dhaba Estd 1986 Delhi',
  '4.png': 'Mainland China',
  '5.png': 'Sigree',
  '15.png': 'Sahara Star',
  '7.png': 'Ginger Hotels',
  '8.png': 'Copper Chimney',
  '9.png': 'Hakkasan',
  '10.png': 'VITS Select Hotels',
  '11.png': 'Yauatcha',
  '12.png': 'The Yellow Chilli',
  '27.png': 'Club Mahindra, Mahindra Holidays & Resorts',
  '66-pugdundee-safaris.webp': 'Pugdundee Safaris',
  '67-singinawa.webp': 'Singinawa Jungle Lodge, Kanha',
  '68-burma-burma.png': 'Burma Burma Restaurant & Tea Room',
  '46.png': 'OBLU by Atmosphere at Helengeli, Maldives',
  '1.png': 'Mamagoto'
};

/* Testimonials, quoted word for word from the site's own list (super.html and
   the other programme pages). Shortened only at sentence boundaries. */
const QUOTES = {
  karyna: {
    name: 'Karyna Bajaj',
    role: 'Executive Director, KA Hospitality Pvt Ltd',
    text: 'Since then, we have got HTI on board to train all levels within our company, and are looking forward to working collaboratively with them to deliver a great dining experience and make our internal and external guests happy.'
  },
  maria: {
    name: 'Maria Chandwani',
    role: 'Head-Human Resources, Training &amp; Administration, GINGER, A TATA Enterprise',
    text: 'HTI&rsquo;s training is effective, boosting staff morale and skills; moreover, they have partnered with GINGER to improve guest satisfaction scores.'
  },
  amit: {
    name: 'Amit Mehta',
    role: 'AVP, Kamat Hotels (India) Limited',
    text: 'We have found improvement and change in the staff attitude and behaviour &ndash; especially in their grooming, hygiene, customer service and morale. HTI is completely reliable and has never failed in fulfilling our demands.'
  },
  rukshana: {
    name: 'Rukshana Billimoria',
    role: 'Principal, Anjuman-I-Islam&rsquo;s Institute Of Hotel Management',
    text: 'There were online and offline training sessions for our students that included STAR (Zoom Star Presenter), Dining Etiquette, and coordinating with government officials to conduct FOSTAC (Food Safety Training and Certification).'
  }
};

/* Where in the MMR. The same three places on every Mumbai page, with the
   neighbourhoods each page's own trade clusters in. */
const MUMBAI = {
  city: 'Mumbai',
  region: 'Maharashtra',
  hub: 'hospitality-training-mumbai.html',
  langs: ['Marathi', 'Hindi', 'English'],
  served: ['Mumbai', 'Navi Mumbai', 'Thane']
};

const PAGES = [
  /* ======================================================================
     RESTAURANT STAFF
     ====================================================================== */
  {
    slug: 'restaurant-staff-training-mumbai',
    ...MUMBAI,
    contact: 'mumbai-restaurant-staff',
    short: 'Restaurant staff',
    title: 'Restaurant Staff Training in Mumbai | Waiter &amp; Service Training | HTI',
    desc: 'On-site restaurant staff training in Mumbai and Navi Mumbai. Waiters, captains and managers trained at your own outlet, in Marathi, Hindi or English.',
    h1: 'Restaurant Staff Training in Mumbai',
    eyebrow: 'Waiters, captains, counter staff &amp; managers',
    lead: 'Your waiters, captains, stewards, counter staff and the managers who run their shifts, trained on your own restaurant floor. HTI has been based in Mumbai since 2002, so the trainer comes to your outlet. Your team doesn&rsquo;t travel to a classroom.',
    hero: '14-hti-table-service-training-demonstration.webp',
    heroAlt: 'An HTI trainer watching a staff member demonstrate napkin handling at a laid restaurant table, with the rest of the team seated around it',
    ogHead: 'Restaurant Staff Training in Mumbai',
    ogSub: 'Waiters, captains and counter teams &mdash; trained at your outlet',

    problemHead: 'What restaurant training in Mumbai has to fix',
    problem: [
      'Most Mumbai restaurants don&rsquo;t really have a training problem. They have a turnover problem that looks like one. A new steward learns the menu from whoever is on the next station and picks up that station&rsquo;s habits, good and bad. A few months later they leave for a slightly better offer across the road. The next person learns from the one who learned from them. After two or three rounds, nobody on the floor can say where the standard came from, and the owner reads the same complaint in different words on every review site.',
      'Owners rarely connect what that costs to training. A table waits too long for a menu because nobody owned the section. Nobody suggests dessert. A guest complains online and not to the captain, because the captain never came over. None of these is a disaster on its own. Every one of them costs a cover, a rupee of average spend or a star.',
      'HTI&rsquo;s restaurant staff training replaces word of mouth with one standard that everyone learns the same way: how to greet and seat, how to read a table, how to suggest without pushing, and how to take a complaint before it becomes a review. It is taught to the whole service team together, so the new joiner and the five-year captain leave with the same playbook.'
    ],

    cardsHead: 'Programmes for restaurant teams',
    cardsSub: 'Pick by the job, not the acronym. Each card opens the full programme page, with its syllabus and FAQs.',
    cards: [
      ['super.html', 'SUPER', 'Waiters, stewards, captains &amp; hostesses', '24 hours of in-person sessions over 12 weeks: guest service, upselling, complaint handling, service equipment and the eight types of guest.', '03-hti-restaurant-team-training.jpg'],
      ['ramp.html', 'RAMP', 'Restaurant managers &amp; supervisors', 'Running the shift instead of working in it: leading the team, cost control, time management, and turning SOPs into habits.', '06-hti-leadership-development-program.jpg'],
      ['support.html', 'SUPPORT', 'A restaurant that has not opened yet', 'For pre-opening teams: operational readiness, service basics, learning the menu and team bonding before the first guest walks in.', '09-hti-service-training-roleplay-session.webp'],
      ['icedt.html', 'ICEDT', 'Counter &amp; QSR staff', 'For counter executives and servers: the point-of-sale system, the eight steps of service, suggestive selling and a live mock session.', '11-hti-trainer-led-table-session.webp'],
      ['a-la-class.html', '&Agrave; La Class', 'The training app, for every role', 'Two-minute daily lessons on your staff&rsquo;s phones covering your menu, concept, FAQs and guest phrases. It keeps the standard up between sessions.', '12-hti-trainer-addressing-staff-session.webp']
    ],

    howHead: 'How it runs at your restaurant',
    how: [
      ['We start with your floor, not a syllabus.', 'A consultant asks what is going wrong: slow tables, weak upselling, the same complaint every week. The free training needs survey then narrows it down to the programme that fits.'],
      ['The module is built around your outlet.', 'Your menu, your service sequence, your POS and the situations your staff actually meet on a busy night. That is how all HTI programmes are put together.'],
      ['The trainer comes in between services.', 'Sessions are scheduled at a time that suits the outlet, so the floor is never short while guests are seated.'],
      ['Mock service, then a report.', 'Staff role-play real situations and are audited, tested and quizzed. You get a report at the end: what was covered, who took part and what the floor still needs.']
    ],

    areasHead: 'Where in Mumbai we train restaurant teams',
    areasIntro: 'HTI&rsquo;s only office is in Vashi, so a restaurant anywhere in the Mumbai Metropolitan Region is a local trip for the trainer. That includes fine-dines, standalone bars, cafes, QSR counters in malls and food courts, and the staff canteens behind office lobbies.',
    areas: [
      ['Mumbai', 'South Mumbai, Lower Parel, Worli, Bandra, Khar, Juhu, Andheri, Powai and the western and central suburbs out to Borivali and Mulund'],
      ['Navi Mumbai', 'Vashi, Sanpada, Nerul, Seawoods, CBD Belapur, Kharghar, Airoli and Panvel'],
      ['Thane', 'Thane city, Ghodbunder Road and Majiwada, and on to Kalyan and Dombivli']
    ],

    logos: ['1.png', '4.png', '8.png', '11.png', '9.png', '12.png', '68-burma-burma.png', '5.png', '3.png', 'bbt-update-logo.avif'],
    quotes: ['karyna'],

    faqs: [
      ['Can you train our waiters at our own restaurant in Mumbai?', 'Yes. Every session is in person, at your outlet. HTI is based in Vashi, so a restaurant anywhere in Mumbai, Navi Mumbai or Thane is a local trip for the trainer, with no travel or stay to pay for.'],
      ['Which programme should our service staff take?', 'SUPER is for waiters, stewards, captains and hostesses in a restaurant that is already running. SUPPORT covers the same roles for a restaurant that has not opened yet. ICEDT is for counter and QSR staff, and RAMP is for the managers who run the shift. If you are not sure, the free training needs survey will point you to one.'],
      ['How long does restaurant staff training take?', 'SUPER is 24 hours of in-person sessions spread over 12 weeks, so staff practise on the floor between sessions and not just in a room. ICEDT is also 24 hours. Any programme can be tailored to your team, and a consultant will confirm the format for yours.'],
      ['Will the trainer speak our staff&rsquo;s language?', 'Tell us the language your floor works in and we will match a trainer to it. HTI has run sessions in 13+ languages. In Mumbai the request is usually Marathi, Hindi or English, and often a mix of all three.'],
      ['How much does it cost?', 'It depends on the programme and the size of the group, so there is no single price. Send the enquiry form or WhatsApp us and a training consultant will come back within one working day, Monday to Saturday, with dates, group sizes and what it costs for your team.'],
      ['How do we keep the standard up after the trainer leaves?', 'Each programme ends with a report on what your floor still needs. &Agrave; La Class, HTI&rsquo;s training app, then sends your staff a two-minute lesson every day on their own phones, covering your menu, your concept and the phrases to use with guests.']
    ],
    waText: 'Hi HTI, we run a restaurant in Mumbai and would like to know more about staff training.'
  },

  /* ======================================================================
     HOTEL STAFF
     ====================================================================== */
  {
    slug: 'hotel-staff-training-mumbai',
    ...MUMBAI,
    contact: 'mumbai-hotel-staff',
    short: 'Hotel staff',
    title: 'Hotel Staff Training in Mumbai | Front Office &amp; Housekeeping',
    desc: 'Hotel staff training in Mumbai and Navi Mumbai, on site at your property: front office, housekeeping, F&amp;B and supervisors, in Marathi, Hindi or English.',
    h1: 'Hotel Staff Training in Mumbai',
    eyebrow: 'Front office, housekeeping, F&amp;B &amp; supervisors',
    lead: 'Your front desk, housekeeping, F&amp;B service and the supervisors in between, trained inside your own hotel, with your own rooms and your own routines. HTI has trained hotel teams since 2002, from an office in Vashi.',
    hero: '13-hti-housekeeping-bed-making-demonstration.webp',
    heroAlt: 'An HTI trainer demonstrating bed making in a guest room while housekeeping staff watch',
    ogHead: 'Hotel Staff Training in Mumbai',
    ogSub: 'Front office, housekeeping and F&amp;B &mdash; trained on your property',

    problemHead: 'Why hotel teams in Mumbai need more than one kind of training',
    problem: [
      'A hotel guest meets your staff more often than a restaurant guest does, and in more places. There is the doorman, the receptionist, the room attendant who knocks at the wrong moment, the steward at breakfast and the operator who answers at midnight. Each of those moments can make the stay go right or quietly wrong. Each is usually trained by a different supervisor, in a different way, to a different idea of what a good guest experience is.',
      'In Mumbai that gap costs more than most places. Rooms are expensive to sell, guests can compare a dozen other properties a click away, and what they write about afterwards is usually a person: the receptionist who sorted out the booking, or the one who did not. Business hotels depend on corporate guests coming back, and they notice a slow check-in. Leisure and transit hotels depend on their ratings.',
      'HTI&rsquo;s hotel staff training first gives every department the same idea of a guest, then the skills of its own job. Front office learns check-in, check-out and telephone handling. Housekeeping learns room and public-area standards, and F&amp;B learns service and selling. Supervisors learn the management habits that keep a shift together after the trainer has gone.'
    ],

    cardsHead: 'Programmes for hotel teams',
    cardsSub: 'Train one department or the whole property. Each card opens the full programme page.',
    cards: [
      ['hotel-shot.html', 'Hotel SHOT', 'Every department at once', 'A 3-day workshop covering F&amp;B, front office, housekeeping and kitchen: SOPs, first impressions, handling complaints and upselling.', '04-hti-hotel-operations-training.jpg'],
      ['fort.html', 'FORT', 'Front office &amp; reception', 'For receptionists, GREs and the bell desk: check-in and check-out, telephone handling, reading guest types and upselling at the desk. 24 hours in person.', '05-hti-guest-experience-training.jpg'],
      ['hotcar.html', 'HOTCAR', 'Housekeeping', 'For room attendants and floor supervisors: cleaning rooms and common areas, hygiene standards, cleaning agents and pH, and preventing complaints. 24 hours in person.', '10-hti-hands-on-training-demonstration.webp'],
      ['mdp.html', 'MDP', 'Supervisors &amp; managers', 'For staff promoted from the floor, moving from doing the work to getting it done: managing resources, leading people, communication and conflict.', '06-hti-leadership-development-program.jpg']
    ],

    howHead: 'How it runs at your hotel',
    how: [
      ['One conversation, every department.', 'A consultant asks which departments keep turning up in complaints and reviews. The free training needs survey then sorts out which programme each one needs.'],
      ['Trained on your property, in your rooms.', 'Housekeeping is shown in a real guest room, with your linen and your chemicals, not described on a slide. Front office trains on your own desk routine.'],
      ['Your shifts stay covered.', 'Sessions are timed to suit the hotel, so a department can be trained without leaving the desk or the floor unstaffed.'],
      ['Audited and reported.', 'Mock situations, tests and quizzes during the programme, then a report to you: what each department covered, who took part and where it still needs work.']
    ],

    areasHead: 'Where in Mumbai we train hotel teams',
    areasIntro: 'The trainer starts from Vashi. That puts business hotels, airport hotels, serviced apartments and the resorts a short drive outside the city within easy reach.',
    areas: [
      ['Mumbai', 'Andheri East and the Sahar airport belt, BKC, Juhu, Powai, Lower Parel, South Mumbai and the western suburbs'],
      ['Navi Mumbai', 'Vashi, Turbhe, CBD Belapur, Kharghar, Airoli and Panvel'],
      ['Thane and beyond', 'Thane city and Ghodbunder Road. Weekend resorts in Lonavala, Karjat or Alibaug are a drive further, and the trainer goes there too']
    ],

    logos: ['64-hilton.svg', '7.png', '15.png', '10.png', '27.png', '46.png', '66-pugdundee-safaris.webp', '67-singinawa.webp'],
    quotes: ['maria', 'amit'],

    faqs: [
      ['Can you train every department of our hotel in one programme?', 'Yes. Hotel SHOT is a 3-day workshop built for exactly that. It covers F&amp;B, front office, housekeeping and kitchen in one programme, so every department works to the same idea of a guest.'],
      ['Do you run front office training in Mumbai?', 'Yes. FORT is HTI&rsquo;s front office programme for receptionists, GREs and the bell desk. It covers check-in and check-out, telephone handling, reading and handling different guest types, and upselling at the desk. It runs as 24 hours of in-person sessions at your hotel.'],
      ['Do you offer housekeeping training in Mumbai?', 'Yes. HOTCAR is for room attendants and floor supervisors: cleaning rooms and common areas, hygiene and quality standards, cleaning agents and pH levels, and preventing the complaints housekeeping usually gets. It is 24 hours of in-person training, taught in your own rooms.'],
      ['Our supervisors were promoted from the floor. Is there something for them?', 'MDP, the Management Development Program, is built for that move from doing the work to getting it done. It covers managing people, time and money, motivating a team, communication and handling conflict.'],
      ['Will the trainer speak our staff&rsquo;s language?', 'Tell us the language each department works in and we will match a trainer to it. HTI has run sessions in 13+ languages. In Mumbai hotels it is usually Marathi, Hindi or English.'],
      ['How do we start, and what does it cost?', 'Send the enquiry form or WhatsApp us. A training consultant will come back within one working day, Monday to Saturday, with dates, group sizes and the cost for the departments you want trained. The price depends on the programme and the size of the group.']
    ],
    waText: 'Hi HTI, we run a hotel in Mumbai and would like to know more about staff training.'
  },

  /* ======================================================================
     KITCHEN STAFF
     ====================================================================== */
  {
    slug: 'kitchen-staff-training-mumbai',
    ...MUMBAI,
    contact: 'mumbai-kitchen-staff',
    short: 'Kitchen staff',
    title: 'Kitchen Staff Training in Mumbai | Chef &amp; Commis | HTI',
    desc: 'Kitchen staff training in Mumbai and Navi Mumbai: chefs and commis trained on site in your kitchen on hygiene and food cost, in Marathi, Hindi or English.',
    h1: 'Kitchen Staff Training in Mumbai',
    eyebrow: 'Chefs, commis, stewards &amp; kitchen supervisors',
    lead: 'Your chefs, commis, kitchen stewards and the supervisors who run the pass, trained in your own kitchen. The training covers hygiene, recipes and portions, food cost, and the routines that keep a busy service from falling apart.',
    hero: '12-hti-trainer-addressing-staff-session.webp',
    heroAlt: 'An HTI trainer addressing a seated group of staff during an on-site training session',
    ogHead: 'Kitchen Staff Training in Mumbai',
    ogSub: 'Hygiene, portions and food cost &mdash; taught in your own kitchen',

    problemHead: 'The kitchen problems that never show up as a complaint',
    problem: [
      'Most kitchens train themselves. The commis learns from the chef de partie, who learned from whoever was there before, so every station ends up with its own version of the recipe, the portion and the cleaning routine. That holds until the person who carries the standard leaves. In Mumbai, where good cooks are always being offered another job, that happens all the time.',
      'The losses are quiet. A portion grows a little every week. Stock isn&rsquo;t rotated. A cut yields less than it should. A dish tastes different on Tuesday. None of it reaches you as a complaint, but all of it shows up in the food cost, and the food cost is where a Mumbai restaurant&rsquo;s rent gets paid from.',
      'HTI&rsquo;s kitchen staff training writes the standard down again and teaches it to everyone. It covers hygiene and food safety, standard recipes, portion and cost control, handling kitchen equipment, and the habits of a kitchen that runs on SOPs instead of memory. Chefs and supervisors learn to manage the brigade, not just cook alongside it.'
    ],

    cardsHead: 'Programmes and tools for kitchen teams',
    cardsSub: 'KMT is the kitchen programme. The other two cover food safety for the whole team and the arithmetic behind food cost.',
    cards: [
      ['kmt.html', 'KMT', 'Chefs, sous chefs &amp; kitchen supervisors', '24 hours of in-person sessions: kitchen hygiene, cost and portion control, menu and recipe development, kitchen SOPs, equipment handling and managing the team.', '01-hti-hospitality-training-workshop.jpg'],
      ['fssai-training.html', 'Food safety training', 'Everyone who handles food', 'Personal hygiene, storage and temperature, cross-contamination, cleaning and the records an inspector asks for. Taught to the whole team, not just the supervisor.', '07-hti-apht-all-purpose-hospitality-training.jpg'],
      ['food-cost-calculator.html', 'Food Cost Calculator', 'Free tool for owners &amp; chefs', 'Work out the food cost % of any dish in rupees and compare it with healthy benchmarks. No sign-up. A useful first look before you book training.', '02-hti-training-session-hospitality-team.jpg']
    ],

    howHead: 'How it runs in your kitchen',
    how: [
      ['We look at the kitchen first.', 'A consultant asks about your menu, your team and where the waste or the complaints come from. The free training needs survey confirms what the programme should focus on.'],
      ['Built around your menu.', 'The examples are your own recipes, your own portions and your own stores, not a hotel-school textbook. A kitchen learns faster from the dish it cooks every night.'],
      ['Taught between prep and service.', 'Sessions are scheduled at a time that suits the kitchen, so the line is never short when orders are coming in.'],
      ['Tested and reported.', 'Practical checks, tests and quizzes during the programme, then a report to you on what each station covered and what still needs attention.']
    ],

    areasHead: 'Where in Mumbai we train kitchen teams',
    areasIntro: 'From the Vashi office the trainer reaches restaurant and hotel kitchens, central and cloud kitchens, and corporate cafeterias anywhere in the MMR.',
    areas: [
      ['Mumbai', 'From South Mumbai and Lower Parel through Bandra, Andheri and Powai to the northern and eastern suburbs'],
      ['Navi Mumbai', 'Vashi, Turbhe, Nerul, CBD Belapur, Kharghar, Airoli and Panvel'],
      ['Thane', 'Thane city, Ghodbunder Road and Majiwada, and on to Bhiwandi, Kalyan and Dombivli']
    ],

    logos: ['4.png', '8.png', '11.png', '12.png', 'bbt-update-logo.avif', '5.png', '15.png', '64-hilton.svg'],
    quotes: ['amit'],

    faqs: [
      ['Do you train chefs and commis in their own kitchen in Mumbai?', 'Yes. All sessions are in person, at your property. HTI is based in Vashi, so a kitchen anywhere in Mumbai, Navi Mumbai or Thane is a local trip for the trainer.'],
      ['What does KMT, the kitchen programme, cover?', 'Kitchen hygiene and food safety, cost and portion control, menu and recipe development, SOPs for a smooth workflow with less waste, managing the kitchen team, the dos and don&rsquo;ts of kitchen equipment, cuisines and cooking methods, and current trends in diet and nutrition. It runs as 24 hours of in-person sessions.'],
      ['Is food safety part of kitchen training?', 'Hygiene and food safety come first in KMT. If everyone who handles food needs it, including stewards, store staff and the people receiving deliveries, HTI&rsquo;s FSSAI food safety training covers the whole team. HTI does not issue the FoSTaC Food Safety Supervisor certificate. That comes from FSSAI&rsquo;s own scheme.'],
      ['Will this bring our food cost down?', 'No training can promise you a number, and we will not pretend otherwise. What KMT does is teach the habits that control food cost: standard recipes, portion control, stock rotation and less waste. Before you book, the free Food Cost Calculator shows where your dishes stand.'],
      ['Our kitchen team speaks several languages. Is that a problem?', 'No. Tell us the languages your kitchen works in and we will match a trainer to them. HTI has run sessions in 13+ languages. In Mumbai it is usually Marathi, Hindi or English.'],
      ['How do we start, and what does it cost?', 'Send the enquiry form or WhatsApp us. A training consultant will come back within one working day, Monday to Saturday, with dates, group sizes and what it costs for a kitchen your size.']
    ],
    waText: 'Hi HTI, we have a kitchen team in Mumbai and would like to know more about kitchen staff training.'
  },

  /* ======================================================================
     FSSAI / FOOD SAFETY
     ====================================================================== */
  {
    slug: 'fssai-training-mumbai',
    ...MUMBAI,
    contact: 'mumbai-fssai',
    short: 'Food safety',
    title: 'FSSAI Training in Mumbai | Food Safety for Food Handlers | HTI',
    desc: 'FSSAI food safety training in Mumbai and Navi Mumbai for every food handler, on site at your kitchen or outlet, in Marathi, Hindi or English.',
    h1: 'FSSAI Training in Mumbai',
    eyebrow: 'Food handlers, stewards, stores &amp; supervisors',
    lead: 'Practical food safety training for everyone who handles food in your Mumbai kitchen, outlet or canteen. It is taught on your premises, in the language your team works in, using your own menu and your own storage.',
    hero: '07-hti-apht-all-purpose-hospitality-training.jpg',
    heroAlt: 'An HTI trainer leading an on-site session for a room of uniformed staff, with a flip chart behind',
    ogHead: 'FSSAI Training in Mumbai',
    ogSub: 'Food safety for the whole team that handles your food',

    problemHead: 'The certificate is one person. The kitchen is everyone.',
    problem: [
      'FSSAI requires every food business with a central or state licence to have a trained and certified Food Safety Supervisor: at least one for every 25 food handlers, or part of 25, on each of its premises. That supervisor is accountable for the kitchen&rsquo;s hygiene. They are usually not the one receiving the fish delivery at seven in the morning, wiping the prep counter between orders, or deciding whether yesterday&rsquo;s gravy is still good.',
      'That gap is where an inspection goes wrong and where a guest gets ill. The certificate on the wall says somebody was trained. What shows whether the whole team was trained is the cold-room log, the colour-coded boards, and handwashing at the moments that matter.',
      'HTI&rsquo;s FSSAI training is for that whole team. It covers personal and kitchen hygiene, storage and temperature control, cross-contamination and allergens, cleaning and sanitation, and the documentation that is useful during service and stands up during an inspection. Every example comes from your own kitchen.'
    ],

    /* the band that answers "FoSTaC training Mumbai" honestly */
    fostac: {
      head: 'FoSTaC: what it is, and what we do and do not do',
      body: [
        'FoSTaC, Food Safety Training &amp; Certification, is FSSAI&rsquo;s own scheme for certifying Food Safety Supervisors. Its courses run at three levels (Basic, Advanced and Special) for different kinds of food business, and they are delivered through FSSAI&rsquo;s training partners.',
        'HTI does not issue that certificate, and this page won&rsquo;t pretend otherwise. If you need a certified supervisor, <a href="fostac.html">our FoSTaC guide</a> explains which level applies and who is eligible. If you need the rest of the team to work to the standard that supervisor signs off on, that is the training on this page.'
      ]
    },

    cardsHead: 'Food safety training and guides',
    cardsSub: 'Start with the programme page. The FoSTaC guide answers the certification questions.',
    cards: [
      ['fssai-training.html', 'FSSAI Food Safety Training', 'Every food handler', 'The full programme: hygiene, storage and temperature, cross-contamination, cleaning and sanitation, and record-keeping. Built around your kitchen.', '07-hti-apht-all-purpose-hospitality-training.jpg'],
      ['fostac.html', 'FoSTaC guide', 'Owners and supervisors', 'What FoSTaC is, the course levels, who is eligible and how many Food Safety Supervisors a business needs.', '02-hti-training-session-hospitality-team.jpg'],
      ['kmt.html', 'KMT', 'Chefs &amp; kitchen supervisors', 'For the people who run the kitchen: hygiene and food safety, together with portion and cost control, recipes and kitchen SOPs.', '01-hti-hospitality-training-workshop.jpg']
    ],

    howHead: 'How it runs on your premises',
    how: [
      ['Tell us how many handlers, and where.', 'How many people handle food, at which outlets or kitchens, and what kind of service you run. That decides the group sizes and how many sessions it takes.'],
      ['The module is built around your kitchen.', 'Your menu, your storage and your service pattern, so the examples are situations your own team meets every day.'],
      ['On your premises, in their language.', 'The trainer comes to your kitchen, outlet or canteen and teaches in the language your team thinks in. That matters most for the people who never read the manual.'],
      ['Checked, and written up.', 'Practical checks, tests and quizzes during the session, then a report to you on what was covered, who attended and what still needs attention.']
    ],

    areasHead: 'Where in Mumbai we run food safety training',
    areasIntro: 'Any food business in the MMR is a local trip from the Vashi office: restaurants, hotel kitchens, QSR outlets, central kitchens, corporate cafeterias and pantries.',
    areas: [
      ['Mumbai', 'South Mumbai to the western and central suburbs, including the commercial districts around BKC, Lower Parel and Andheri'],
      ['Navi Mumbai', 'Vashi, Turbhe, Nerul, CBD Belapur, Kharghar, Airoli, Mahape and Panvel'],
      ['Thane', 'Thane city, Wagle Estate, Ghodbunder Road, Bhiwandi, Kalyan and Dombivli']
    ],

    logos: ['4.png', '8.png', '64-hilton.svg', '7.png', '15.png', 'bbt-update-logo.avif', '11.png', '12.png'],
    quotes: ['rukshana'],

    faqs: [
      ['Do you provide FSSAI training in Mumbai?', 'Yes. HTI runs practical food safety training for the whole team that handles your food, on your own premises anywhere in Mumbai, Navi Mumbai or Thane. HTI is based in Vashi, so the trainer is local.'],
      ['Is this the FoSTaC Food Safety Supervisor certificate?', 'No. The Food Safety Supervisor certificate is issued through FSSAI&rsquo;s own FoSTaC scheme, and HTI does not issue it. This is practical food safety training for the people who handle your food every day. Our FoSTaC guide explains the certification side.'],
      ['How many Food Safety Supervisors does our business need?', 'Food businesses with a central or state FSSAI licence need at least one trained and certified Food Safety Supervisor for every 25 food handlers, or part of 25, on each of their premises.'],
      ['Who on our team should attend?', 'Everyone who handles food. That includes the person plating it, the one receiving the delivery and the one wiping down the prep counter. They all have to work to the standard the supervisor is accountable for.'],
      ['What does the session cover?', 'Personal and kitchen hygiene, checking deliveries and storage, stock rotation and safe cooking, cooling, holding and reheating temperatures. It also covers separating raw and ready-to-eat food, allergens, cleaning versus sanitising, pest and waste control, and the temperature logs and checklists an inspector asks to see.'],
      ['Can it be in our staff&rsquo;s language?', 'Yes. HTI has run sessions in 13+ languages. In Mumbai it is usually Marathi, Hindi or English. Tell us what your team speaks when you enquire.']
    ],
    waText: 'Hi HTI, we are a food business in Mumbai and would like to know more about FSSAI food safety training for our team.'
  }
];

module.exports = { PAGES, LOGO_NAMES, QUOTES };
