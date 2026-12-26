// Content for the guide. Dates are worked out in engine.js; words live here.
// Observance steps: [days before, 'rise' | 'set' | '' for the time, what to do]
const FEST = {
  pongal: { n: 'Thai Pongal', t: 'தைப்பொங்கல்', f: 'Thanks to the sun and the harvest.', cook: 'Sweet pongal, vadai, fruit', p: [[7, '', 'Buy a new pot, raw rice, jaggery and sugarcane'], [1, '', 'Clean the house and the cooking spot'], [0, 'rise', 'Draw a kolam and start the pot facing the sun'], [0, '', 'Let it boil over, offer it to the sun, then eat together']] },
  poosam: { n: 'Thai Poosam', t: 'தைப்பூசம்', f: 'A temple day for Murugan.', p: [[3, '', 'Check the temple’s poosai times'], [0, '', 'Visit the temple. Some people fast or keep a vow']] },
  thaiam: { n: 'Thai Amavasai', t: 'தை அமாவாசை', f: 'A new moon for remembering ancestors.', p: [[1, '', 'Plan a vegetarian meal they would have liked'], [0, '', 'Offer the meal and prayers in their memory']] },
  siva: { n: 'Maha Shivaratri', t: 'மகா சிவராத்திரி', f: 'The great night of Sivan. People stay awake and pray until morning.', fast: 1, p: [[3, '', 'Get the temple’s night schedule'], [0, '', 'Fast, or eat lightly'], [0, 'set', 'The first poosai begins'], [-1, 'rise', 'The vigil ends. Bathe, pray, then eat']] },
  uthiram: { n: 'Panguni Uthiram', t: 'பங்குனி உத்திரம்', f: 'A full moon day for Murugan and Sivan.', p: [[3, '', 'Check the temple’s poosai times'], [0, '', 'Visit the temple']] },
  newyear: { n: 'Tamil New Year', t: 'புத்தாண்டு', f: 'The first day of the month of Chithirai.', cook: 'Sweet rice, vadai, payasam', p: [[7, '', 'Buy new clothes, betel leaves and new notes or coins'], [1, '', 'Clean the house and the shrine'], [0, 'rise', 'Bathe, dress in new clothes and light the lamp'], [0, '', 'Kaivisesham: an elder gives each person money on a betel leaf'], [0, '', 'Visit or call family']] },
  chith: { n: 'Chithirai Pournami', t: 'சித்திரா பௌர்ணமி', f: 'Kept for mothers who have died.', p: [[1, '', 'Shop for a vegetarian meal'], [0, '', 'If you have lost your mother, fast, then offer the meal in her memory']] },
  visakam: { n: 'Vaikasi Visakam', t: 'வைகாசி விசாகம்', f: 'A temple day for Murugan.', p: [[3, '', 'Check the temple’s poosai times'], [0, '', 'Visit the temple']] },
  aadi: { n: 'Aadi Pirappu', t: 'ஆடிப்பிறப்பு', f: 'The first day of the month of Aadi, known for its food.', cook: 'Aadi kool, kolukattai', p: [[2, '', 'Buy rice flour, palm jaggery, coconut and green gram'], [0, '', 'Make Aadi kool, a sweet porridge, and kolukattai, filled dumplings'], [0, '', 'Share it with family and neighbors']] },
  aadiam: { n: 'Aadi Amavasai', t: 'ஆடி அமாவாசை', f: 'Kept for fathers who have died.', p: [[1, '', 'Shop for a vegetarian meal'], [0, '', 'If you have lost your father, fast, then offer the meal in his memory']] },
  pillai: { n: 'Vinayagar Chaturthi', t: 'விநாயகர் சதுர்த்தி', f: 'Honors Pillaiyar (Ganesha), who removes obstacles.', cook: 'Mothakam or kolukattai', p: [[2, '', 'Buy rice flour, jaggery, coconut and arugampul grass'], [0, '', 'Make mothakam and offer them to Pillaiyar'], [0, 'set', 'Visit the temple in the evening']] },
  nava: { n: 'Navaratri', t: 'நவராத்திரி', f: 'Nine nights: three each for Durgai, Luxmi and Saraswathi, who stand for strength, wealth and wisdom.', p: [[7, '', 'Choose one evening for veettu poosai, the prayer at home'], [1, '', 'Set up the shrine'], [0, 'set', 'Light the lamp, and again each evening']] },
  saras: { n: 'Saraswathi Poosai', t: 'சரஸ்வதி பூஜை', f: 'Asks Saraswathi to bless learning.', cook: 'Aval, kadalai, sweets', p: [[1, '', 'Gather books, instruments and tools'], [0, 'set', 'Place them at the shrine and pray'], [0, '', 'Leave them there until tomorrow']] },
  vijaya: { n: 'Vijayadasami', t: 'விஜயதசமி', f: 'The day to begin something new.', p: [[14, '', 'Book edu thodakkal at the temple for a child of about three'], [0, '', 'Take back the books and read or play something'], [0, '', 'Start a class, a skill or a project']] },
  deepa: { n: 'Deepavali', t: 'தீபாவளி', f: 'Good winning over evil.', cook: 'Sweets, murukku. Some homes cook meat, so ask Amma', p: [[14, '', 'Buy new clothes'], [3, '', 'Make or order sweets'], [0, 'rise', 'Take an oil bath before sunrise and wear the new clothes'], [0, '', 'Visit the temple, then family'], [0, 'set', 'Light lamps around the house']] },
  sashti: { n: 'Kandha Sashti', t: 'கந்த சஷ்டி', f: 'A six-day fast for Murugan.', fast: 1, p: [[3, '', 'Decide how you will fast: no solid food, or one vegetarian meal a day'], [0, '', 'Begin the fast with a temple visit or a prayer at home']] },
  soora: { n: 'Soorasamharam', t: 'சூரசம்ஹாரம்', f: 'The last day of Kandha Sashti, when Murugan defeats the demon Sooran.', fast: 1, p: [[2, '', 'Check when the temple holds the reenactment'], [0, '', 'Watch Sooran’s defeat at the temple'], [-1, '', 'Break the fast after morning prayers']] },
  karthi: { n: 'Karthigai Vilakkeedu', t: 'கார்த்திகை விளக்கீடு', f: 'The festival of lamps: wisdom replacing darkness.', p: [[3, '', 'Buy clay lamps, wicks and oil'], [0, 'set', 'Light the lamps inside and outside the house. Keep them away from curtains and children']] }
};
const MONTHLY_INFO = {
  Amavasai: ['அமாவாசை', 'New moon. A day to remember ancestors, with prayers and a vegetarian meal.'],
  Pournami: ['பௌர்ணமி', 'Full moon. A day for temple visits and prayer.'],
  Sashti: ['சஷ்டி', 'A monthly prayer and fasting day for Murugan.'],
  'Sankatahara Chaturthi': ['சங்கடஹர சதுர்த்தி', 'A monthly prayer to Pillaiyar to remove difficulties. Those who fast usually eat after seeing the moon.'],
  Ekadasi: ['ஏகாதசி', 'A fasting day for Vishnu, twice a month.'],
  Pradosham: ['பிரதோஷம்', 'An evening prayer for Sivan, twice a month.']
};
const CITIES = [['toronto', 'Toronto', 43.65, -79.38, 'America/Toronto'], ['ottawa', 'Ottawa', 45.42, -75.7, 'America/Toronto'], ['montreal', 'Montreal', 45.5, -73.57, 'America/Toronto'], ['newyork', 'New York', 40.71, -74.01, 'America/New_York'], ['chicago', 'Chicago', 41.88, -87.63, 'America/Chicago'], ['calgary', 'Calgary', 51.05, -114.07, 'America/Edmonton'], ['vancouver', 'Vancouver', 49.28, -123.12, 'America/Vancouver'], ['sf', 'San Francisco', 37.77, -122.42, 'America/Los_Angeles'], ['london', 'London', 51.51, -.13, 'Europe/London'], ['paris', 'Paris', 48.86, 2.35, 'Europe/Paris'], ['zurich', 'Zurich', 47.37, 8.54, 'Europe/Zurich'], ['berlin', 'Berlin', 52.52, 13.4, 'Europe/Berlin'], ['oslo', 'Oslo', 59.91, 10.75, 'Europe/Oslo'], ['dubai', 'Dubai', 25.2, 55.27, 'Asia/Dubai'], ['jaffna', 'Jaffna', 9.66, 80.02, 'Asia/Colombo'], ['colombo', 'Colombo', 6.93, 79.85, 'Asia/Colombo'], ['chennai', 'Chennai', 13.08, 80.27, 'Asia/Kolkata'], ['singapore', 'Singapore', 1.35, 103.82, 'Asia/Singapore'], ['sydney', 'Sydney', -33.87, 151.21, 'Australia/Sydney'], ['melbourne', 'Melbourne', -37.81, 144.96, 'Australia/Melbourne']].map(([id, n, lat, lon, tz]) => ({ id, n, lat, lon, tz }));
const TMONTH = ['Chithirai', 'Vaikasi', 'Aani', 'Aadi', 'Aavani', 'Purattasi', 'Aippasi', 'Karthigai', 'Margazhi', 'Thai', 'Maasi', 'Panguni'];
const TITHI = ['Prathamai', 'Thuthiyai', 'Thiruthiyai', 'Sathurthi', 'Panchami', 'Sashti', 'Sapthami', 'Ashtami', 'Navami', 'Dasami', 'Ekadasi', 'Thuvadasi', 'Thirayodasi', 'Sathurthasi'];
const STARS = ['Aswini', 'Barani', 'Karthigai', 'Rohini', 'Mirugaseeridam', 'Thiruvathirai', 'Punarpoosam', 'Poosam', 'Ayilyam', 'Magam', 'Pooram', 'Uthiram', 'Hastham', 'Chithirai', 'Swathi', 'Visakam', 'Anusham', 'Kettai', 'Moolam', 'Pooradam', 'Uthiradam', 'Thiruvonam', 'Avittam', 'Sathayam', 'Poorattathi', 'Uthirattathi', 'Revathi'];
const LK = (u, t) => `<a href="${u}">${t}</a>`, PAL = 'https://noolaham.net/project/35/3484/3484.html', REM = 'https://noolaham.net/project/41/4021/4021.html', DN = 'http://archives.dailynews.lk/2012/02/02/fea70.asp', JL = 'https://doi.org/10.4038/jls.v9i1.50';
const LIFE = {
  baby: ['Baby', 'The first month belongs to rest. Day 31 is when the baby’s life with the wider family begins.', [
    ['Late pregnancy', 'Valaikaappu', 'The women of the family put bangles on the mother-to-be to bless and protect her, ' + LK(JL, 'after about seven months') + ' in one account.'],
    ['Birth', 'Write down the exact time and place', 'A priest or astrologer needs them for the birth star and horoscope.'],
    ['Days 1 to 30', 'Thudakku', 'Mother and baby ' + LK(PAL, 'stay home and rest') + '. Close family usually stay away from the temple and shrine.'],
    ['Day 31', 'Cleansing and naming', 'The house is cleaned, a priest performs a short ceremony, and the family visits the temple. Many families name the baby this day. ' + LK(REM, 'Day 16 is also used') + '.'],
    ['Day 41 or later', 'Ear piercing', 'One source gives ' + LK(DN, 'day 41') + '. Many wait until around the first birthday.'],
    ['Around 6 months', 'First rice', 'The baby tastes ' + LK(JL, 'soft cooked rice') + ', often at the temple.'],
    ['First tooth', 'Pallu kolukattai', 'Tooth-shaped dumplings are made, and the ' + LK(DN, 'maternal uncle') + ' has a special role. Dumplings and loose rice are choking hazards, so keep them for the guests.'],
    ['Around age 3', 'First letters', 'The child is guided to write a first letter in uncooked rice, often on ' + LK(DN, 'Vijayadasami') + '.']],
    'Do not give honey to a baby under 12 months, even in a ceremony. It can cause infant botulism (CDC guidance). Keep every checkup during the 31 days at home, and ask a doctor before following a pregnancy food rule.'],
  wed: ['Marriage', 'The wedding turns on one moment, the tying of the thaali. This part is mostly general knowledge and needs Amma’s review most.', [
    ['Before', 'Matching and date', 'Families often compare horoscopes, then ask a priest for an auspicious day and time.'],
    ['Days before', 'Ponnurukku', 'Gold for the thaali is melted in a small ceremony.'],
    ['The wedding', 'Kannikathanam', 'The bride’s parents ' + LK(DN, 'give her hand in marriage') + '.'],
    ['The moment', 'Koorai and thaali', 'The groom’s side gives the bride the koorai saree. She changes into it, and the groom ties the thaali.'],
    ['After', 'The fire and the star', 'The couple walks around the fire, then looks for the star Arundhathi, a symbol of a faithful marriage.']]],
  home: ['Home', 'Light a lamp first. Everything else can come later.', [
    ['Moving in', 'Choose an auspicious time', 'Ask a priest or the temple for a day and time to enter.'],
    ['First thing', 'Light the lamp, boil the milk', 'Let the milk rise over the pot, as a wish for plenty.'],
    ['Shrine', 'A clean, quiet shelf is enough', 'Keep a picture or statue, a lamp, holy ash (thiruneeru), kungumam, sandalwood paste and flowers.'],
    ['Every day', 'Light the lamp', 'If daily is too much, start with Fridays. Never leave a flame unattended.']]],
  loss: ['Funerals', 'Call the immediate family, then the funeral home and the priest. The priest guides the rest, and nobody expects you to know it all.', [
    ['First days', 'The funeral', 'Hindus are usually cremated, as soon as arrangements allow. A son commonly leads the rites. In some families a daughter or wife does.'],
    ['Day 5, 7 or 9', 'The ashes', 'Traditionally the remains are ' + LK(PAL, 'collected') + ' and placed in a river or the sea. In Canada, ask the funeral home about timing and local rules.'],
    ['First month', 'Thudakku', 'The family keeps a lamp lit, eats vegetarian food, and usually stays away from temples and celebrations.'],
    ['Day 31', 'Anthiyetti', 'A priest performs the rites that send the soul on its way. A home ceremony, veettu kiriyai, usually follows.'],
    ['Every year', 'Thivasam', 'The death anniversary follows the lunar day, so its date changes each year. Add the person under Family and the guide works out the date.'],
    ['As a visitor', 'What to bring', 'Dress simply in white or muted colors, and bring vegetarian food. You do not need the right words.']]]
};
const QUESTIONS = ['Which days of the week are vegetarian for us, and why those days?', 'On those days, are eggs, onion and garlic allowed?', 'How do you find out a special day is coming: a calendar, the temple, a relative?', 'What do you do at the shrine each day, and which prayers should your children know by heart?', 'When should we not go to the temple or light the lamp?', 'Which three festivals should we never skip?', 'What do you cook for each one, and who taught you?', 'Which fasts do you keep, and what do you eat on them?', 'How did you celebrate as a girl, and what changed after moving abroad?', 'What did you do for us in the first 31 days, and what would you do differently?', 'Which baby ceremonies matter most to you, and who has to be there?', 'What should a new couple do first in their home?', 'Whom do we remember each year, and on which lunar days?', 'What if your child marries someone who is not Hindu? What would you want them to keep?', 'What does being Hindu mean to you, apart from the rules?', 'If your grandchildren keep only one thing, what should it be?'];
if (typeof module !== 'undefined') module.exports = { FEST, MONTHLY_INFO, CITIES, TMONTH, TITHI, STARS, LIFE, QUESTIONS };
