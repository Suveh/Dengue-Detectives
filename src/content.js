// Fixed content: the standard monthly tasks, the quiz and the picture game.
// Every text is given in English (en), Sinhala (si) and Tamil (ta).

export const DEFAULT_TASKS = [
  {
    id: 'zone', type: 'zone', points: 20, proof: 'photo', active: true,
    title: { en: 'Weekly school zone check & clear', si: 'සතිපතා පාසල් කලාප පරීක්ෂාව සහ පිරිසිදු කිරීම', ta: 'வாராந்திர பாடசாலை வலய சோதனையும் சுத்தமும்' },
  },
  {
    id: 'home', type: 'home', points: 10, proof: 'checklist', active: true,
    title: { en: 'Home breeding-spot check', si: 'නිවසේ බෝවන ස්ථාන පරීක්ෂාව', ta: 'வீட்டில் நுளம்பு பெருகும் இடச் சோதனை' },
  },
  {
    id: 'quiz', type: 'quiz', points: 15, proof: 'auto', active: true, timeLimitSec: 240,
    title: { en: 'Monthly dengue quiz', si: 'මාසික ඩෙංගු ප්‍රශ්නාවලිය', ta: 'மாதாந்திர டெங்கு வினாடி வினா' },
  },
  {
    id: 'game', type: 'game', points: 10, proof: 'auto', active: true,
    title: { en: '“Spot the breeding site” picture game', si: '“බෝවන ස්ථානය සොයන්න” පින්තූර ක්‍රීඩාව', ta: '“பெருகும் இடத்தைக் கண்டுபிடி” படவிளையாட்டு' },
  },
  {
    id: 'poster', type: 'poster', points: 15, proof: 'upload', active: true,
    title: { en: "Poster or slogan in a partner's language", si: 'සහකරුගේ භාෂාවෙන් පෝස්ටරයක් හෝ සටන් පාඨයක්', ta: 'நண்பரின் மொழியில் சுவரொட்டி அல்லது வாசகம்' },
  },
  {
    id: 'teach', type: 'teach', points: 5, proof: 'text', active: true,
    title: { en: 'Teach a family member', si: 'පවුලේ සාමාජිකයෙකුට උගන්වන්න', ta: 'குடும்ப உறுப்பினருக்குக் கற்றுக்கொடு' },
  },
]

// Whole-quiz time limit when the quiz task has none saved (4 minutes). Admins can change it in Manage → Tasks.
export const QUIZ_TIME_DEFAULT = 240
// Choices offered to admins, in seconds (0 = no limit).
export const QUIZ_TIME_CHOICES = [0, 120, 180, 240, 300, 480]

// ---- Quiz question bank ----------------------------------------------------------------------------------
// 32 questions, 8 in each of 4 topics. Every attempt asks 2 random questions from each topic (8 in all).
//
// Facts are based on:
//   - WHO, "Dengue and severe dengue" fact sheet (who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue)
//   - WHO, "Dengue: guidelines for diagnosis, treatment, prevention and control" (2009): warning signs,
//     the critical phase as the fever goes down, and vector management
//   - WHO SEARO, "Comprehensive guideline for prevention and control of dengue and dengue haemorrhagic
//     fever" (2011): Aedes life cycle, resting and biting habits, container breeding sites
//   - Sri Lanka Ministry of Health, National Dengue Control Unit (dengue.health.gov.lk): finding and
//     removing breeding places at home, school and work every week, and getting care early for fever
// Health questions only cover warning signs and getting help from an adult or doctor quickly: no medicines.
//
// TRANSLATION REVIEW NEEDED: the Sinhala (si) and Tamil (ta) texts have not yet been checked by native
// speakers. Please review them (same meaning as the English) before relying on them in class.
//
// Each entry: [id, topic, question, right answer, [three wrong answers]]. bankOf() builds { o, a } so that the
// right answer is in position A, B, C and D equally often (8 times each across the bank). The options are
// shuffled again for every attempt.
export const QUIZ_TOPICS = [
  { id: 'mosquito', name: { en: 'The mosquito', si: 'මදුරුවා', ta: 'நுளம்பு' } },
  { id: 'breeding', name: { en: 'Breeding sites', si: 'බෝවන ස්ථාන', ta: 'பெருகும் இடங்கள்' } },
  { id: 'prevention', name: { en: 'Prevention', si: 'වැළැක්වීම', ta: 'தடுப்பு' } },
  { id: 'health', name: { en: 'Health & community', si: 'සෞඛ්‍යය සහ ප්‍රජාව', ta: 'சுகாதாரமும் சமூகமும்' } },
]

const RAW_BANK = [
  // ---- The mosquito ----
  ['mos-1', 'mosquito',
    { en: 'Which mosquito spreads dengue?', si: 'ඩෙංගු පතුරුවන්නේ කුමන මදුරුවාද?', ta: 'டெங்குவைப் பரப்பும் நுளம்பு எது?' },
    { en: 'Aedes', si: 'ඊඩීස් (Aedes)', ta: 'ஈடிஸ் (Aedes)' },
    [{ en: 'Anopheles', si: 'ඇනෝෆිලීස්', ta: 'அனோபிலிஸ்' }, { en: 'Culex', si: 'කියුලෙක්ස්', ta: 'கியூலெக்ஸ்' }, { en: 'The housefly', si: 'ගෙමැස්සා', ta: 'வீட்டு ஈ' }]],
  ['mos-2', 'mosquito',
    { en: 'When does the dengue mosquito usually bite?', si: 'ඩෙංගු මදුරුවා සාමාන්‍යයෙන් දෂ්ට කරන්නේ කවදාද?', ta: 'டெங்கு நுளம்பு பொதுவாக எப்போது கடிக்கும்?' },
    { en: 'In the daytime, mostly early morning and late afternoon', si: 'දිවා කාලයේ, බොහෝ විට උදෑසන සහ සවස් කාලයේ', ta: 'பகலில், பெரும்பாலும் அதிகாலையிலும் மாலையிலும்' },
    [{ en: 'Only at midnight', si: 'මධ්‍යම රාත්‍රියේ පමණි', ta: 'நள்ளிரவில் மட்டும்' }, { en: 'Only when it rains', si: 'වැසි ඇති විට පමණි', ta: 'மழை பெய்யும்போது மட்டும்' }, { en: 'Never in the daytime', si: 'දිවා කාලයේ කිසිදා නැත', ta: 'பகலில் ஒருபோதும் இல்லை' }]],
  ['mos-3', 'mosquito',
    { en: 'About how long does it take an egg to become an adult mosquito?', si: 'බිත්තරයක් වැඩුණු මදුරුවෙකු වීමට දළ වශයෙන් කොපමණ කලක් ගතවේද?', ta: 'முட்டை முழு நுளம்பாக வளர ஏறக்குறைய எவ்வளவு காலம் எடுக்கும்?' },
    { en: '7–10 days', si: 'දින 7–10', ta: '7–10 நாட்கள்' },
    [{ en: '1 day', si: 'දින 1', ta: '1 நாள்' }, { en: '2 months', si: 'මාස 2', ta: '2 மாதங்கள்' }, { en: '1 year', si: 'වසර 1', ta: '1 வருடம்' }]],
  ['mos-4', 'mosquito',
    { en: 'How can you recognise the dengue mosquito?', si: 'ඩෙංගු මදුරුවා හඳුනා ගන්නේ කෙසේද?', ta: 'டெங்கு நுளம்பை எப்படி அடையாளம் காணலாம்?' },
    { en: 'It has black and white stripes on its body and legs', si: 'එහි සිරුරේ සහ කකුල්වල කළු සුදු ඉරි ඇත', ta: 'அதன் உடலிலும் கால்களிலும் கருப்பு வெள்ளைக் கோடுகள் உள்ளன' },
    [{ en: 'It is bright green', si: 'එය දීප්තිමත් කොළ පාටයි', ta: 'அது பிரகாசமான பச்சை நிறம்' }, { en: 'It is bigger than a bee', si: 'එය මී මැස්සෙකුට වඩා විශාලයි', ta: 'அது தேனீயை விடப் பெரியது' }, { en: 'It has red wings', si: 'එයට රතු පියාපත් ඇත', ta: 'அதற்குச் சிவப்பு இறக்கைகள் உள்ளன' }]],
  ['mos-5', 'mosquito',
    { en: 'Which mosquitoes bite people?', si: 'මිනිසුන් දෂ්ට කරන්නේ කුමන මදුරුවන්ද?', ta: 'மனிதர்களைக் கடிப்பது எந்த நுளம்புகள்?' },
    { en: 'Only the females, which need blood for their eggs', si: 'බිත්තර සඳහා රුධිරය අවශ්‍ය ගැහැණු මදුරුවන් පමණි', ta: 'முட்டைகளுக்கு இரத்தம் தேவைப்படும் பெண் நுளம்புகள் மட்டும்' },
    [{ en: 'Only the males', si: 'පිරිමි මදුරුවන් පමණි', ta: 'ஆண் நுளம்புகள் மட்டும்' }, { en: 'Only the young ones living in water', si: 'ජලයේ ජීවත් වන කීටයන් පමණි', ta: 'நீரில் வாழும் குடம்பிகள் மட்டும்' }, { en: 'Only very old mosquitoes', si: 'ඉතා වයසක මදුරුවන් පමණි', ta: 'மிகவும் வயதான நுளம்புகள் மட்டும்' }]],
  ['mos-6', 'mosquito',
    { en: 'How does a person get dengue?', si: 'පුද්ගලයෙකුට ඩෙංගු වැළඳෙන්නේ කෙසේද?', ta: 'ஒருவருக்கு டெங்கு எப்படித் தொற்றுகிறது?' },
    { en: 'From the bite of an infected mosquito', si: 'ආසාදිත මදුරුවෙකු දෂ්ට කිරීමෙන්', ta: 'தொற்றுள்ள நுளம்பு கடிப்பதால்' },
    [{ en: 'By shaking hands with a sick person', si: 'රෝගියෙකු සමඟ අත් අල්ලා ගැනීමෙන්', ta: 'நோயாளியுடன் கைகுலுக்குவதால்' }, { en: 'By eating fruit', si: 'පලතුරු කෑමෙන්', ta: 'பழம் சாப்பிடுவதால்' }, { en: 'By drinking clean water', si: 'පිරිසිදු ජලය බීමෙන්', ta: 'சுத்தமான நீர் குடிப்பதால்' }]],
  ['mos-7', 'mosquito',
    { en: 'Where do dengue mosquitoes often rest?', si: 'ඩෙංගු මදුරුවන් බොහෝ විට විවේක ගන්නේ කොහේද?', ta: 'டெங்கு நுளம்புகள் பெரும்பாலும் எங்கே ஓய்வெடுக்கும்?' },
    { en: 'In dark, cool places indoors, like under tables and behind curtains', si: 'මේස යට සහ තිර පිටුපස වැනි ගෘහස්ථ අඳුරු, සිසිල් තැන්වල', ta: 'மேசைக்குக் கீழும் திரைச்சீலைக்குப் பின்னும் போன்ற வீட்டினுள் இருண்ட, குளிர்ந்த இடங்களில்' },
    [{ en: 'In bright sunlight on the roof', si: 'වහලය මත දීප්තිමත් හිරු එළියේ', ta: 'கூரையின் மேல் பிரகாசமான வெயிலில்' }, { en: 'Deep under the ground', si: 'පොළොව යට ගැඹුරින්', ta: 'நிலத்தின் கீழ் ஆழத்தில்' }, { en: 'Inside a running tap', si: 'ජලය ගලන කරාමයක් ඇතුළේ', ta: 'ஓடும் குழாயின் உள்ளே' }]],
  ['mos-8', 'mosquito',
    { en: 'What happens to dengue mosquito eggs when a container dries out?', si: 'බඳුනක් වියළී ගිය විට ඩෙංගු මදුරු බිත්තරවලට කුමක් වේද?', ta: 'ஒரு பாத்திரம் காய்ந்துவிட்டால் டெங்கு நுளம்பு முட்டைகளுக்கு என்ன ஆகும்?' },
    { en: 'They can stay alive for months and hatch when water comes back', si: 'ඒවා මාස ගණනක් ජීවත්ව සිට, නැවත ජලය ආ විට පිපේ', ta: 'அவை மாதக்கணக்கில் உயிருடன் இருந்து, மீண்டும் நீர் வந்ததும் பொரிக்கும்' },
    [{ en: 'They die straight away', si: 'ඒවා වහාම මිය යයි', ta: 'அவை உடனே இறந்துவிடும்' }, { en: 'They turn into flies', si: 'ඒවා මැස්සන් බවට පත් වේ', ta: 'அவை ஈக்களாக மாறும்' }, { en: 'They blow away in the wind', si: 'ඒවා සුළඟට ගසාගෙන යයි', ta: 'அவை காற்றில் அடித்துச் செல்லப்படும்' }]],

  // ---- Breeding sites ----
  ['bre-1', 'breeding',
    { en: 'Where does the dengue mosquito lay its eggs?', si: 'ඩෙංගු මදුරුවා බිත්තර දමන්නේ කොහේද?', ta: 'டெங்கு நுளம்பு எங்கே முட்டையிடுகிறது?' },
    { en: 'Clean water that stands still', si: 'එක තැන රැඳී ඇති පිරිසිදු ජලයේ', ta: 'தேங்கி நிற்கும் சுத்தமான நீரில்' },
    [{ en: 'Fast-flowing river water', si: 'වේගයෙන් ගලා යන ගංගා ජලයේ', ta: 'வேகமாக ஓடும் ஆற்று நீரில்' }, { en: 'Dry sand', si: 'වියළි වැලිවල', ta: 'உலர்ந்த மணலில்' }, { en: 'Dry leaves', si: 'වියළි කොළවල', ta: 'காய்ந்த இலைகளில்' }]],
  ['bre-2', 'breeding',
    { en: 'Which of these can become a breeding site after rain?', si: 'වැස්සෙන් පසු බෝවන ස්ථානයක් බවට පත් විය හැක්කේ මේවායින් කුමක්ද?', ta: 'மழைக்குப் பின் இவற்றில் எது பெருகும் இடமாக மாறலாம்?' },
    { en: 'A plastic cup lying in the garden', si: 'ගෙවත්තේ වැටී ඇති ප්ලාස්ටික් කෝප්පයක්', ta: 'தோட்டத்தில் கிடக்கும் பிளாஸ்டிக் கோப்பை' },
    [{ en: 'A closed cupboard', si: 'වසා ඇති අල්මාරියක්', ta: 'மூடிய அலுமாரி' }, { en: 'A hot, dry road', si: 'උණුසුම්, වියළි පාරක්', ta: 'சூடான, உலர்ந்த வீதி' }, { en: 'A bookshelf', si: 'පොත් රාක්කයක්', ta: 'புத்தக அலமாரி' }]],
  ['bre-3', 'breeding',
    { en: 'What should you do with an old tyre in the school yard?', si: 'පාසල් වත්තේ ඇති පැරණි ටයරයක් සම්බන්ධයෙන් කළ යුත්තේ කුමක්ද?', ta: 'பாடசாலை வளாகத்தில் உள்ள பழைய டயரை என்ன செய்ய வேண்டும்?' },
    { en: 'Remove it, or cover it so rain cannot collect', si: 'වැසි ජලය නොරැඳෙන ලෙස ඉවත් කිරීම හෝ ආවරණය කිරීම', ta: 'மழைநீர் தேங்காதவாறு அகற்றுதல் அல்லது மூடுதல்' },
    [{ en: 'Fill it with water for plants', si: 'ශාක සඳහා ජලය පිරවීම', ta: 'செடிகளுக்காக நீர் நிரப்புதல்' }, { en: 'Leave it where it is', si: 'එලෙසම තැබීම', ta: 'அப்படியே விடுதல்' }, { en: 'Paint it a bright colour', si: 'දීප්තිමත් පාටක් ආලේප කිරීම', ta: 'பிரகாசமான வர்ணம் பூசுதல்' }]],
  ['bre-4', 'breeding',
    { en: 'Why can a blocked roof gutter be dangerous?', si: 'හිර වූ වහලේ පීලියක් අනතුරුදායක විය හැක්කේ ඇයි?', ta: 'அடைபட்ட கூரை வாய்க்கால் ஏன் ஆபத்தானதாக இருக்கலாம்?' },
    { en: 'Rainwater stays in it and mosquitoes can breed there', si: 'වැසි ජලය එහි රැඳී සිටින නිසා මදුරුවන්ට එහි බෝ විය හැක', ta: 'மழைநீர் அதில் தேங்குவதால் நுளம்புகள் அங்கே பெருகலாம்' },
    [{ en: 'It makes the roof too heavy', si: 'එය වහලය අධික ලෙස බර කරයි', ta: 'அது கூரையை மிகவும் கனமாக்கும்' }, { en: 'It makes the house too hot', si: 'එය නිවස අධික ලෙස උණුසුම් කරයි', ta: 'அது வீட்டை மிகவும் சூடாக்கும்' }, { en: 'It makes a loud noise', si: 'එය මහා ශබ්දයක් ඇති කරයි', ta: 'அது பெரிய சத்தம் எழுப்பும்' }]],
  ['bre-5', 'breeding',
    { en: 'How much water does a dengue mosquito need to lay eggs?', si: 'ඩෙංගු මදුරුවෙකුට බිත්තර දැමීමට කොපමණ ජලයක් අවශ්‍යද?', ta: 'டெங்கு நுளம்பு முட்டையிட எவ்வளவு நீர் தேவை?' },
    { en: 'Very little: even water in a bottle cap is enough', si: 'ඉතා ස්වල්පයක්: බෝතල් පියනක ඇති ජලය පවා ප්‍රමාණවත්', ta: 'மிகக் குறைவு: போத்தல் மூடியில் உள்ள நீர் கூடப் போதும்' },
    [{ en: 'At least a full bucket', si: 'අවම වශයෙන් පිරුණු බාල්දියක්', ta: 'குறைந்தது ஒரு நிறைந்த வாளி' }, { en: 'A whole pond', si: 'සම්පූර්ණ පොකුණක්', ta: 'ஒரு முழுக் குளம்' }, { en: 'A swimming pool', si: 'පිහිනුම් තටාකයක්', ta: 'ஒரு நீச்சல் தடாகம்' }]],
  ['bre-6', 'breeding',
    { en: 'Which place in a home is easy to forget when checking for breeding spots?', si: 'බෝවන ස්ථාන පරීක්ෂා කිරීමේදී නිවසේ අමතක වීමට පහසු ස්ථානය කුමක්ද?', ta: 'பெருகும் இடங்களைச் சோதிக்கும்போது வீட்டில் மறந்துவிட எளிதான இடம் எது?' },
    { en: 'The tray under the fridge', si: 'ශීතකරණය යට ඇති තැටිය', ta: 'குளிர்சாதனப் பெட்டியின் கீழ் உள்ள தட்டு' },
    [{ en: 'The bed sheet', si: 'ඇඳ ඇතිරිල්ල', ta: 'படுக்கை விரிப்பு' }, { en: 'The light bulb', si: 'විදුලි බල්බය', ta: 'மின்விளக்கு' }, { en: 'The front door handle', si: 'ඉදිරිපස දොරේ අත්ල', ta: 'முன் கதவின் கைப்பிடி' }]],
  ['bre-7', 'breeding',
    { en: 'What should you do with an empty coconut shell?', si: 'හිස් පොල් කටුවක් සම්බන්ධයෙන් කළ යුත්තේ කුමක්ද?', ta: 'காலியான தேங்காய்ச் சிரட்டையை என்ன செய்ய வேண்டும்?' },
    { en: 'Turn it face down or put it in a closed bin', si: 'එය යටිකුරු කිරීම හෝ වසා ඇති කුණු බඳුනකට දැමීම', ta: 'அதைக் கவிழ்த்து வைத்தல் அல்லது மூடிய குப்பைத் தொட்டியில் போடுதல்' },
    [{ en: 'Leave it face up in the garden', si: 'ගෙවත්තේ උඩු අතට තැබීම', ta: 'தோட்டத்தில் மேல்நோக்கி விடுதல்' }, { en: 'Fill it with water for birds', si: 'කුරුල්ලන් සඳහා ජලය පිරවීම', ta: 'பறவைகளுக்காக நீர் நிரப்புதல்' }, { en: 'Hide it under a bush', si: 'පඳුරක් යට සැඟවීම', ta: 'புதருக்குக் கீழ் மறைத்தல்' }]],
  ['bre-8', 'breeding',
    { en: 'What makes a water tank or barrel safe?', si: 'ජල ටැංකියක් හෝ බැරලයක් ආරක්ෂිත කරන්නේ කුමක්ද?', ta: 'நீர்த் தொட்டியையோ பீப்பாவையோ பாதுகாப்பானதாக்குவது எது?' },
    { en: 'A tight lid, or a cloth tied firmly over the top', si: 'තද පියනක්, නැතහොත් උඩින් තදින් බැඳි රෙද්දක්', ta: 'இறுக்கமான மூடி, அல்லது மேலே இறுக்கிக் கட்டிய துணி' },
    [{ en: 'Leaving the lid off so air gets in', si: 'වාතය ඇතුළු වීමට පියන ඉවත් කර තැබීම', ta: 'காற்று புக மூடியைத் திறந்து வைத்தல்' }, { en: 'Putting leaves in the water', si: 'ජලයට කොළ දැමීම', ta: 'நீரில் இலைகளைப் போடுதல்' }, { en: 'Painting it blue', si: 'නිල් පාට ආලේප කිරීම', ta: 'நீல வர்ணம் பூசுதல்' }]],

  // ---- Prevention ----
  ['pre-1', 'prevention',
    { en: 'How often should the water in a flower vase be changed?', si: 'මල් බඳුනක ජලය කොපමණ වාරයක් මාරු කළ යුතුද?', ta: 'பூச்சாடியில் உள்ள நீரை எத்தனை முறை மாற்ற வேண்டும்?' },
    { en: 'At least once a week', si: 'අවම වශයෙන් සතියකට වරක්', ta: 'குறைந்தது வாரத்திற்கு ஒரு முறை' },
    [{ en: 'Once a month', si: 'මාසයකට වරක්', ta: 'மாதத்திற்கு ஒரு முறை' }, { en: 'Once a year', si: 'වසරකට වරක්', ta: 'வருடத்திற்கு ஒரு முறை' }, { en: 'Never', si: 'කිසිදා නැත', ta: 'ஒருபோதும் இல்லை' }]],
  ['pre-2', 'prevention',
    { en: 'Why should we check for breeding spots every week?', si: 'අප සෑම සතියකම බෝවන ස්ථාන පරීක්ෂා කළ යුත්තේ ඇයි?', ta: 'நாம் ஏன் ஒவ்வொரு வாரமும் பெருகும் இடங்களைச் சோதிக்க வேண்டும்?' },
    { en: 'An egg can become a biting mosquito in about a week', si: 'බිත්තරයක් සතියක පමණ කාලයකින් දෂ්ට කරන මදුරුවෙකු විය හැකි නිසා', ta: 'ஒரு முட்டை ஏறக்குறைய ஒரு வாரத்தில் கடிக்கும் நுளம்பாக மாறலாம்' },
    [{ en: 'Mosquitoes only come on Mondays', si: 'මදුරුවන් එන්නේ සඳුදා දිනවල පමණක් නිසා', ta: 'நுளம்புகள் திங்கட்கிழமைகளில் மட்டுமே வருவதால்' }, { en: 'Rain only falls once a week', si: 'වැසි වසින්නේ සතියකට වරක් පමණක් නිසා', ta: 'மழை வாரத்திற்கு ஒரு முறை மட்டுமே பெய்வதால்' }, { en: 'Water disappears after one day', si: 'ජලය එක් දිනකින් අතුරුදහන් වන නිසා', ta: 'நீர் ஒரு நாளில் மறைந்துவிடுவதால்' }]],
  ['pre-3', 'prevention',
    { en: 'Which clothes help protect you from mosquito bites?', si: 'මදුරු දෂ්ට කිරීම්වලින් ඔබව ආරක්ෂා කිරීමට උදව් වන්නේ කුමන ඇඳුම්ද?', ta: 'நுளம்புக் கடியிலிருந்து உங்களைப் பாதுகாக்க உதவும் உடைகள் எவை?' },
    { en: 'Long sleeves and long trousers', si: 'දිගු අත් සහ දිගු කලිසම්', ta: 'நீண்ட கைச்சட்டையும் நீண்ட காற்சட்டையும்' },
    [{ en: 'Shorts and a sleeveless top', si: 'කෙටි කලිසම් සහ අත් නැති කමිසයක්', ta: 'அரைக்காற்சட்டையும் கையில்லாச் சட்டையும்' }, { en: 'Wet clothes', si: 'තෙත් ඇඳුම්', ta: 'ஈரமான உடைகள்' }, { en: 'No shirt at all', si: 'කමිසයක් නැතිව', ta: 'சட்டையே இல்லாமல்' }]],
  ['pre-4', 'prevention',
    { en: 'What is the best way to stop dengue spreading in your area?', si: 'ඔබේ ප්‍රදේශයේ ඩෙංගු පැතිරීම නැවැත්වීමට හොඳම ක්‍රමය කුමක්ද?', ta: 'உங்கள் பகுதியில் டெங்கு பரவுவதைத் தடுக்கச் சிறந்த வழி எது?' },
    { en: 'Remove every place where water can collect', si: 'ජලය රැඳිය හැකි සෑම ස්ථානයක්ම ඉවත් කිරීම', ta: 'நீர் தேங்கக்கூடிய ஒவ்வொரு இடத்தையும் அகற்றுதல்' },
    [{ en: 'Keep buckets of water outside for later', si: 'පසුව භාවිතයට ජල බාල්දි එළියේ තැබීම', ta: 'பின்னர் பயன்படுத்த நீர் வாளிகளை வெளியே வைத்தல்' }, { en: 'Leave windows open at night with the lights on', si: 'රාත්‍රියේ විදුලි පහන් දල්වා ජනෙල් විවෘතව තැබීම', ta: 'இரவில் விளக்குகளை எரியவிட்டு ஜன்னல்களைத் திறந்து வைத்தல்' }, { en: 'Throw rubbish into the drain', si: 'කසළ කාණුවට දැමීම', ta: 'குப்பைகளை வடிகாலில் போடுதல்' }]],
  ['pre-5', 'prevention',
    { en: 'What should you do with plastic bottles and cups after use?', si: 'භාවිතයෙන් පසු ප්ලාස්ටික් බෝතල් සහ කෝප්ප සම්බන්ධයෙන් කළ යුත්තේ කුමක්ද?', ta: 'பயன்படுத்திய பின் பிளாஸ்டிக் போத்தல்களையும் கோப்பைகளையும் என்ன செய்ய வேண்டும்?' },
    { en: 'Put them in a closed bin or a recycling bin', si: 'වසා ඇති කුණු බඳුනකට හෝ ප්‍රතිචක්‍රීකරණ බඳුනකට දැමීම', ta: 'மூடிய குப்பைத் தொட்டியில் அல்லது மீள்சுழற்சித் தொட்டியில் போடுதல்' },
    [{ en: 'Throw them into the garden', si: 'ගෙවත්තට විසි කිරීම', ta: 'தோட்டத்தில் வீசுதல்' }, { en: 'Leave them on the roof', si: 'වහලය මත තැබීම', ta: 'கூரையின் மேல் வைத்தல்' }, { en: 'Keep them in the yard to use later', si: 'පසුව භාවිතයට මිදුලේ තබා ගැනීම', ta: 'பின்னர் பயன்படுத்த முற்றத்தில் வைத்திருத்தல்' }]],
  ['pre-6', 'prevention',
    { en: 'What helps keep mosquitoes out of a room?', si: 'කාමරයකට මදුරුවන් ඇතුළු වීම වැළැක්වීමට උදව් වන්නේ කුමක්ද?', ta: 'அறைக்குள் நுளம்புகள் வராமல் தடுக்க உதவுவது எது?' },
    { en: 'Mesh screens on windows and doors', si: 'ජනෙල් සහ දොරවල දැල් ආවරණ', ta: 'ஜன்னல்களிலும் கதவுகளிலும் வலைத் திரைகள்' },
    [{ en: 'Leaving the doors wide open', si: 'දොරවල් පළල් කර විවෘතව තැබීම', ta: 'கதவுகளை அகலமாகத் திறந்து வைத்தல்' }, { en: 'Keeping water on the floor', si: 'බිම ජලය තැබීම', ta: 'தரையில் நீர் வைத்திருத்தல்' }, { en: 'Adding more flower vases', si: 'තවත් මල් බඳුන් එකතු කිරීම', ta: 'மேலும் பூச்சாடிகளைச் சேர்த்தல்' }]],
  ['pre-7', 'prevention',
    { en: 'A baby sleeps during the day. What helps protect the baby from dengue?', si: 'බිළිඳෙකු දිවා කාලයේ නිදයි. ඩෙංගුවෙන් බිළිඳා ආරක්ෂා කිරීමට උදව් වන්නේ කුමක්ද?', ta: 'ஒரு குழந்தை பகலில் தூங்குகிறது. டெங்குவிலிருந்து குழந்தையைப் பாதுகாக்க உதவுவது எது?' },
    { en: 'A mosquito net, even in the daytime', si: 'දිවා කාලයේ වුවද මදුරු දැලක්', ta: 'பகலிலும் கூட நுளம்பு வலை' },
    [{ en: 'A bucket of water next to the bed', si: 'ඇඳ අසල ජල බාල්දියක්', ta: 'படுக்கைக்கு அருகில் ஒரு வாளி நீர்' }, { en: 'Nothing, because mosquitoes only bite at night', si: 'කිසිවක් නැත, මදුරුවන් දෂ්ට කරන්නේ රාත්‍රියේ පමණක් නිසා', ta: 'எதுவும் வேண்டாம், நுளம்புகள் இரவில் மட்டுமே கடிப்பதால்' }, { en: 'An open window', si: 'විවෘත ජනේලයක්', ta: 'திறந்த ஜன்னல்' }]],
  ['pre-8', 'prevention',
    { en: 'What should you do after heavy rain?', si: 'තද වැස්සකින් පසු ඔබ කළ යුත්තේ කුමක්ද?', ta: 'கனமழைக்குப் பின் நீங்கள் என்ன செய்ய வேண்டும்?' },
    { en: 'Look around and empty any water that has collected', si: 'අවට බලා රැඳී ඇති ඕනෑම ජලයක් ඉවත් කිරීම', ta: 'சுற்றிப் பார்த்துத் தேங்கிய நீரை அகற்றுதல்' },
    [{ en: 'Wait a month before checking', si: 'පරීක්ෂා කිරීමට පෙර මාසයක් බලා සිටීම', ta: 'சோதிக்கும் முன் ஒரு மாதம் காத்திருத்தல்' }, { en: 'Put more containers outside', si: 'තවත් බඳුන් එළියේ තැබීම', ta: 'மேலும் பாத்திரங்களை வெளியே வைத்தல்' }, { en: 'Nothing: rain washes all the eggs away', si: 'කිසිවක් නැත: වැස්ස සියලු බිත්තර සෝදා හරී', ta: 'எதுவும் வேண்டாம்: மழை எல்லா முட்டைகளையும் அடித்துச் சென்றுவிடும்' }]],

  // ---- Health & community ----
  ['hea-1', 'health',
    { en: 'Which of these is a warning sign of dengue?', si: 'මේවායින් ඩෙංගු රෝගයේ අනතුරු ඇඟවීමේ ලක්ෂණයක් කුමක්ද?', ta: 'இவற்றில் டெங்குவின் எச்சரிக்கை அறிகுறி எது?' },
    { en: 'High fever with a bad headache and body pain', si: 'දැඩි හිසරදය සහ ශරීර වේදනාව සමඟ අධික උණ', ta: 'கடுமையான தலைவலி, உடல் வலியுடன் அதிக காய்ச்சல்' },
    [{ en: 'Sneezing only', si: 'කිවිසීම පමණි', ta: 'தும்மல் மட்டும்' }, { en: 'Hiccups', si: 'ඉක්කාව', ta: 'விக்கல்' }, { en: 'Itchy eyes only', si: 'ඇස් කැසීම පමණි', ta: 'கண் அரிப்பு மட்டும்' }]],
  ['hea-2', 'health',
    { en: 'You have a high fever. What should you do first?', si: 'ඔබට අධික උණක් ඇත. ඔබ මුලින්ම කළ යුත්තේ කුමක්ද?', ta: 'உங்களுக்கு அதிக காய்ச்சல் உள்ளது. முதலில் என்ன செய்ய வேண்டும்?' },
    { en: 'Tell an adult and see a doctor quickly', si: 'වැඩිහිටියෙකුට කියා ඉක්මනින් වෛද්‍යවරයෙකු හමුවීම', ta: 'பெரியவரிடம் சொல்லி விரைவில் மருத்துவரைச் சந்தித்தல்' },
    [{ en: 'Keep it a secret', si: 'එය රහසක් ලෙස තබා ගැනීම', ta: 'அதை இரகசியமாக வைத்திருத்தல்' }, { en: 'Go and play sports', si: 'ගොස් ක්‍රීඩා කිරීම', ta: 'சென்று விளையாடுதல்' }, { en: 'Wait a week to see if it goes away', si: 'එය සුව වේදැයි බැලීමට සතියක් බලා සිටීම', ta: 'அது குணமாகிறதா என்று ஒரு வாரம் காத்திருத்தல்' }]],
  ['hea-3', 'health',
    { en: 'Which of these is a danger sign that needs a doctor straight away?', si: 'වහාම වෛද්‍යවරයෙකු අවශ්‍ය වන අනතුරු ලක්ෂණයක් මේවායින් කුමක්ද?', ta: 'இவற்றில் உடனே மருத்துவர் தேவைப்படும் ஆபத்து அறிகுறி எது?' },
    { en: 'Bleeding from the gums or nose', si: 'විදුරුමස් හෝ නාසයෙන් ලේ ගැලීම', ta: 'ஈறுகளிலிருந்து அல்லது மூக்கிலிருந்து இரத்தம் வருதல்' },
    [{ en: 'Feeling sleepy after lunch', si: 'දිවා ආහාරයෙන් පසු නිදිමත දැනීම', ta: 'மதிய உணவுக்குப் பின் தூக்கமாக இருத்தல்' }, { en: 'A small scratch on the knee', si: 'දණහිසේ කුඩා සීරීමක්', ta: 'முழங்காலில் சிறிய கீறல்' }, { en: 'Feeling hungry', si: 'බඩගිනි දැනීම', ta: 'பசியாக இருத்தல்' }]],
  ['hea-4', 'health',
    { en: 'Which of these is another danger sign of severe dengue?', si: 'දරුණු ඩෙංගු රෝගයේ තවත් අනතුරු ලක්ෂණයක් මේවායින් කුමක්ද?', ta: 'இவற்றில் கடுமையான டெங்குவின் மற்றொரு ஆபத்து அறிகுறி எது?' },
    { en: 'Very bad stomach pain, or vomiting again and again', si: 'දැඩි බඩේ කැක්කුම, හෝ නැවත නැවත වමනය', ta: 'கடுமையான வயிற்று வலி, அல்லது மீண்டும் மீண்டும் வாந்தி' },
    [{ en: 'A runny nose', si: 'නාසයෙන් සෙම ගැලීම', ta: 'மூக்கு ஒழுகுதல்' }, { en: 'Sneezing once', si: 'එක් වරක් කිවිසීම', ta: 'ஒரு முறை தும்முதல்' }, { en: 'Feeling thirsty after running', si: 'දිවීමෙන් පසු පිපාසය දැනීම', ta: 'ஓடிய பின் தாகமாக இருத்தல்' }]],
  ['hea-5', 'health',
    { en: 'Why should a person with dengue still be watched when their fever goes down?', si: 'ඩෙංගු රෝගියෙකුගේ උණ අඩු වූ විටත් ඔවුන් ගැන සැලකිලිමත් විය යුත්තේ ඇයි?', ta: 'டெங்கு உள்ளவருக்குக் காய்ச்சல் குறைந்த பின்னும் ஏன் கவனிக்க வேண்டும்?' },
    { en: 'Serious problems can start just as the fever goes down', si: 'උණ අඩු වන විටම බරපතල ගැටලු ඇති විය හැකි නිසා', ta: 'காய்ச்சல் குறையும்போதே கடுமையான பிரச்சினைகள் தொடங்கலாம்' },
    [{ en: 'They will catch a cold', si: 'ඔවුන්ට සෙම්ප්‍රතිශ්‍යාව හැදෙන නිසා', ta: 'அவர்களுக்குச் சளி பிடிக்கும் என்பதால்' }, { en: 'There is no need: they are well again', si: 'අවශ්‍ය නැත: ඔවුන් නැවත සුවපත්ය', ta: 'தேவையில்லை: அவர்கள் மீண்டும் நலமாகிவிட்டார்கள்' }, { en: 'They might get hungry', si: 'ඔවුන්ට බඩගිනි විය හැකි නිසා', ta: 'அவர்களுக்குப் பசிக்கலாம் என்பதால்' }]],
  ['hea-6', 'health',
    { en: 'Whose job is it to clear breeding spots in a shared space?', si: 'පොදු ස්ථානයක බෝවන ස්ථාන ඉවත් කිරීම කාගේ වගකීමද?', ta: 'பொது இடத்தில் பெருகும் இடங்களை அகற்றுவது யாருடைய பொறுப்பு?' },
    { en: 'Everyone, working together', si: 'සැමගේම, එක්ව වැඩ කරමින්', ta: 'அனைவரும் இணைந்து' },
    [{ en: 'Only the cleaner', si: 'පිරිසිදු කරන්නාගේ පමණි', ta: 'துப்புரவுப் பணியாளர் மட்டும்' }, { en: 'Only the principal', si: 'විදුහල්පතිගේ පමණි', ta: 'அதிபர் மட்டும்' }, { en: 'Nobody', si: 'කිසිවෙකුගේ නොවේ', ta: 'யாருமில்லை' }]],
  ['hea-7', 'health',
    { en: 'How can you help your neighbours stay safe from dengue?', si: 'ඔබේ අසල්වැසියන් ඩෙංගුවෙන් ආරක්ෂා කර ගැනීමට ඔබට උදව් කළ හැක්කේ කෙසේද?', ta: 'உங்கள் அயலவர்கள் டெங்குவிலிருந்து பாதுகாப்பாக இருக்க நீங்கள் எப்படி உதவலாம்?' },
    { en: 'Share what you learned and clear breeding spots together', si: 'ඔබ ඉගෙන ගත් දේ බෙදා ගෙන එක්ව බෝවන ස්ථාන ඉවත් කිරීම', ta: 'நீங்கள் கற்றதைப் பகிர்ந்து இணைந்து பெருகும் இடங்களை அகற்றுதல்' },
    [{ en: 'Throw your rubbish over the wall', si: 'ඔබේ කසළ තාප්පයෙන් එහාට විසි කිරීම', ta: 'உங்கள் குப்பையைச் சுவருக்கு மேல் வீசுதல்' }, { en: 'Say nothing about water you see', si: 'ඔබ දකින ජලය ගැන කිසිවක් නොකීම', ta: 'நீங்கள் பார்க்கும் நீரைப் பற்றி எதுவும் சொல்லாமல் இருத்தல்' }, { en: 'Leave buckets of water by their gate', si: 'ඔවුන්ගේ ගේට්ටුව අසල ජල බාල්දි තැබීම', ta: 'அவர்களின் வாயிலருகே நீர் வாளிகளை வைத்தல்' }]],
  ['hea-8', 'health',
    { en: 'Why should a person who has dengue rest under a mosquito net?', si: 'ඩෙංගු වැළඳුණු පුද්ගලයෙකු මදුරු දැලක් යට විවේක ගත යුත්තේ ඇයි?', ta: 'டெங்கு உள்ளவர் ஏன் நுளம்பு வலைக்குள் ஓய்வெடுக்க வேண்டும்?' },
    { en: 'So mosquitoes cannot bite them and carry dengue to others', si: 'මදුරුවන්ට ඔවුන් දෂ්ට කර අන් අයට ඩෙංගු රැගෙන යා නොහැකි වන පිණිස', ta: 'நுளம்புகள் அவர்களைக் கடித்து மற்றவர்களுக்கு டெங்குவைக் கொண்டு செல்ல முடியாதவாறு' },
    [{ en: 'To keep them warm', si: 'ඔවුන් උණුසුම්ව තබා ගැනීමට', ta: 'அவர்களைச் சூடாக வைத்திருக்க' }, { en: 'So they can sleep longer', si: 'ඔවුන්ට වැඩි වේලාවක් නිදා ගැනීමට', ta: 'அவர்கள் நீண்ட நேரம் தூங்க' }, { en: 'To keep the light out', si: 'ආලෝකය වැළැක්වීමට', ta: 'வெளிச்சத்தைத் தடுக்க' }]],
]

// Puts the right answer at position 0, 1, 2, 3, 0, 1, … within each topic, so A–D are each right 8 times.
function bankOf(raw) {
  const seen = {}
  return raw.map(([id, topic, q, right, wrong]) => {
    const n = (seen[topic] = (seen[topic] ?? -1) + 1)
    const a = n % 4
    const o = [...wrong]
    o.splice(a, 0, right)
    return { id, topic, q, o, a }
  })
}
export const QUIZ_BANK = bankOf(RAW_BANK)
export const QUIZ_PER_TOPIC = 2
export const QUIZ_LENGTH = QUIZ_TOPICS.length * QUIZ_PER_TOPIC // 8
export const quizQuestion = (id) => QUIZ_BANK.find((x) => x.id === id)

const shuffled = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

// One attempt: 2 different random questions from each topic, in random order, each with its 4 options shuffled.
// Returns [{ id, topic, q, o, a }] where `a` is the index of the right option after shuffling.
export function makeQuiz() {
  const picked = QUIZ_TOPICS.flatMap((tp) => shuffled(QUIZ_BANK.filter((x) => x.topic === tp.id)).slice(0, QUIZ_PER_TOPIC))
  return shuffled(picked).map((x) => {
    const order = shuffled([0, 1, 2, 3])
    return { ...x, o: order.map((k) => x.o[k]), a: order.indexOf(x.a) }
  })
}

// "Spot the breeding site" game. Every object can be drawn in two states (see Scene.jsx): `breed` holds
// standing water, `safe` is the same thing made safe. Each round picks a scene and the state of every object,
// always with GAME_BREEDING of the 10 objects breeding.
const NO_ENTRY = { en: 'mosquitoes cannot get in', si: 'මදුරුවන්ට ඇතුළු විය නොහැක', ta: 'நுளம்புகள் உள்ளே நுழைய முடியாது' }
const NO_HOLD = { en: 'it cannot hold water any more', si: 'එයට තවදුරටත් ජලය රඳවා ගත නොහැක', ta: 'அதில் இனி நீர் தேங்காது' }
export const GAME_KINDS = {
  tyre: {
    breed: { en: 'Old tyre holding rainwater', si: 'වැසි ජලය රැඳුණු පැරණි ටයරය', ta: 'மழைநீர் தேங்கிய பழைய டயர்' },
    safe: { en: 'Tyre with holes drilled in it', si: 'සිදුරු විද ඇති ටයරය', ta: 'துளைகள் இடப்பட்ட டயர்' },
    why: { en: 'rain drains straight out', si: 'වැසි ජලය කෙලින්ම බැස යයි', ta: 'மழைநீர் உடனே வடிந்துவிடும்' },
  },
  bucket: {
    breed: { en: 'Bucket full of water', si: 'ජලය පිරුණු බාල්දිය', ta: 'நீர் நிறைந்த வாளி' },
    safe: { en: 'Bucket turned upside down', si: 'යටිකුරු කළ බාල්දිය', ta: 'கவிழ்த்து வைத்த வாளி' },
    why: { en: 'no water can collect', si: 'ජලය එකතු විය නොහැක', ta: 'நீர் தேங்க முடியாது' },
  },
  pot: {
    breed: { en: 'Flower pot tray full of water', si: 'ජලය පිරුණු මල් පෝච්චි තැටිය', ta: 'நீர் நிறைந்த பூச்சாடித் தட்டு' },
    safe: { en: 'Flower pot tray filled with sand', si: 'වැලි පිරවූ මල් පෝච්චි තැටිය', ta: 'மணல் நிரப்பிய பூச்சாடித் தட்டு' },
    why: { en: 'the sand soaks up the water', si: 'වැලි මගින් ජලය උරා ගනී', ta: 'மணல் நீரை உறிஞ்சிவிடும்' },
  },
  coconut: {
    breed: { en: 'Coconut shell with water inside', si: 'ජලය ඇති පොල් කටුව', ta: 'நீருள்ள தேங்காய்ச் சிரட்டை' },
    safe: { en: 'Coconut shell turned face down', si: 'යටිකුරු කළ පොල් කටුව', ta: 'கவிழ்த்து வைத்த தேங்காய்ச் சிரட்டை' },
    why: { en: 'rain runs off it', si: 'වැසි ජලය ඒ මතින් ගලා යයි', ta: 'மழைநீர் அதன் மேல் வழிந்தோடும்' },
  },
  tank: {
    breed: { en: 'Water tank with the lid off', si: 'පියන ඉවත් කළ ජල ටැංකිය', ta: 'மூடி திறந்த நீர்த் தொட்டி' },
    safe: { en: 'Water tank with a tight lid', si: 'තදින් වැසූ ජල ටැංකිය', ta: 'இறுக்கமாக மூடிய நீர்த் தொட்டி' },
    why: NO_ENTRY,
  },
  gutter: {
    breed: { en: 'Roof gutter blocked with leaves', si: 'කොළ හිරවූ වහලේ පීලිය', ta: 'இலைகளால் அடைபட்ட கூரை வாய்க்கால்' },
    safe: { en: 'Clean roof gutter', si: 'පිරිසිදු කළ වහලේ පීලිය', ta: 'சுத்தம் செய்த கூரை வாய்க்கால்' },
    why: { en: 'rain flows away down the pipe', si: 'වැසි ජලය නළය දිගේ ගලා යයි', ta: 'மழைநீர் குழாய் வழியாக ஓடிவிடும்' },
  },
  cup: {
    breed: { en: 'Thrown-away cup holding water', si: 'ජලය රැඳුණු ඉවත දැමූ කෝප්පය', ta: 'நீர் தேங்கிய வீசப்பட்ட கோப்பை' },
    safe: { en: 'Plastic cup crushed flat', si: 'තලා පැතලි කළ ප්ලාස්ටික් කෝප්පය', ta: 'நசுக்கித் தட்டையாக்கிய பிளாஸ்டிக் கோப்பை' },
    why: NO_HOLD,
  },
  bin: {
    breed: { en: 'Bin with the lid off, full of rainwater', si: 'පියන ඉවත් කළ, වැසි ජලය පිරුණු කුණු බඳුන', ta: 'மூடி இல்லாத, மழைநீர் நிறைந்த குப்பைத் தொட்டி' },
    safe: { en: 'Bin with a closed lid', si: 'පියන වසා ඇති කුණු බඳුන', ta: 'மூடியுடன் குப்பைத் தொட்டி' },
    why: { en: 'rain cannot get in', si: 'වැසි ජලය ඇතුළු විය නොහැක', ta: 'மழைநீர் உள்ளே புக முடியாது' },
  },
  drum: {
    breed: { en: 'Open water drum', si: 'විවෘත ජල බැරලය', ta: 'மூடப்படாத நீர் பீப்பா' },
    safe: { en: 'Water drum covered with a tied cloth', si: 'රෙද්දකින් තදින් බැඳ වැසූ ජල බැරලය', ta: 'துணியால் இறுக்கிக் கட்டி மூடிய நீர் பீப்பா' },
    why: NO_ENTRY,
  },
  can: {
    breed: { en: 'Empty tin can holding rainwater', si: 'වැසි ජලය රැඳුණු හිස් ටින් එක', ta: 'மழைநீர் தேங்கிய காலி தகர டின்' },
    safe: { en: 'Tin can crushed flat', si: 'තලා පැතලි කළ ටින් එක', ta: 'நசுக்கித் தட்டையாக்கிய தகர டின்' },
    why: NO_HOLD,
  },
  drain: {
    breed: { en: 'Drain blocked with rubbish', si: 'කසළ හිරවූ කාණුව', ta: 'குப்பைகளால் அடைபட்ட வடிகால்' },
    safe: { en: 'Cleared drain', si: 'පිරිසිදු කළ කාණුව', ta: 'சுத்தம் செய்த வடிகால்' },
    why: { en: 'water flows away', si: 'ජලය ගලා යයි', ta: 'நீர் ஓடிவிடும்' },
  },
  bamboo: {
    breed: { en: 'Cut bamboo holding water', si: 'ජලය රැඳුණු කැපූ උණ බට', ta: 'நீர் தேங்கிய வெட்டிய மூங்கில்' },
    safe: { en: 'Cut bamboo filled with sand', si: 'වැලි පිරවූ කැපූ උණ බට', ta: 'மணல் நிரப்பிய வெட்டிய மூங்கில்' },
    why: { en: 'no space is left for water', si: 'ජලයට ඉඩක් ඉතිරි නැත', ta: 'நீர் தேங்க இடமில்லை' },
  },
  claypot: {
    breed: { en: 'Open clay water pot', si: 'වසා නැති මැටි ජල කළය', ta: 'மூடாத மண் நீர்ப் பானை' },
    safe: { en: 'Clay water pot with a lid on', si: 'පියනකින් වැසූ මැටි ජල කළය', ta: 'மூடியிட்ட மண் நீர்ப் பானை' },
    why: NO_ENTRY,
  },
  actray: {
    breed: { en: 'Air conditioner drip tray full of water', si: 'ජලය පිරුණු වායුසමීකරණ බිංදු තැටිය', ta: 'நீர் நிறைந்த குளிரூட்டி சொட்டுத் தட்டு' },
    safe: { en: 'Air conditioner pipe led into the drain', si: 'කාණුවට යොමු කළ වායුසමීකරණ නළය', ta: 'வடிகாலுக்குள் விடப்பட்ட குளிரூட்டிக் குழாய்' },
    why: { en: 'the water does not stand anywhere', si: 'ජලය කොතැනකවත් රැඳී නොසිටියි', ta: 'நீர் எங்கும் தேங்காது' },
  },
}

// The objects in each scene, in drawing order (back to front). Positions are in Scene.jsx.
export const GAME_SCENES = [
  { id: 'school', name: { en: 'Schoolyard', si: 'පාසල් බිම', ta: 'பாடசாலை முற்றம்' },
    items: ['gutter', 'tank', 'bin', 'tyre', 'pot', 'drum', 'coconut', 'can', 'cup', 'bucket'] },
  { id: 'garden', name: { en: 'Home garden', si: 'ගෙවත්ත', ta: 'வீட்டுத் தோட்டம்' },
    items: ['gutter', 'tank', 'claypot', 'tyre', 'bamboo', 'pot', 'coconut', 'bucket', 'can', 'drum'] },
  { id: 'canteen', name: { en: 'School canteen', si: 'පාසල් ආපනශාලාව', ta: 'பாடசாலை சிற்றுண்டிச்சாலை' },
    items: ['gutter', 'actray', 'pot', 'bin', 'drum', 'cup', 'coconut', 'can', 'drain', 'bucket'] },
]
export const GAME_BREEDING = 6

// A new round: a random scene (not the one just played, so practice rounds look different) and a random
// choice of which GAME_BREEDING objects hold water. Returns { sceneId, breeds: { objectId: true|false } }.
export function makeRound(lastSceneId) {
  const choices = GAME_SCENES.filter((x) => x.id !== lastSceneId)
  const scene = choices[Math.floor(Math.random() * choices.length)]
  const wet = new Set(shuffled(scene.items).slice(0, GAME_BREEDING))
  return { sceneId: scene.id, breeds: Object.fromEntries(scene.items.map((id) => [id, wet.has(id)])) }
}

// The picture on the sign-in page (when the photo cannot load): the schoolyard with a fixed mix.
export const SHOWCASE_ROUND = {
  sceneId: 'school',
  breeds: { gutter: true, tank: false, bin: false, tyre: true, pot: true, drum: false, coconut: true, can: false, cup: true, bucket: true },
}
