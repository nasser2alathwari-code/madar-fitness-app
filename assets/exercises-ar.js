/* Madar — Arabic layer for the 880-exercise database: labels, names, technique guide */
window.EX_AR = (function () {
"use strict";

const MUSCLE = {
  abdominals:{ar:"البطن",en:"Abs",ic:"🧘"},
  abductors:{ar:"عضلات المُبِغِد",en:"Abductors",ic:"🦵"},
  adductors:{ar:"عضلات المُقَرِّب",en:"Adductors",ic:"🦵"},
  biceps:{ar:"البايسبس",en:"Biceps",ic:"💪"},
  calves:{ar:"السمانة",en:"Calves",ic:"🦵"},
  chest:{ar:"الصدر",en:"Chest",ic:"🫁"},
  forearms:{ar:"الساعد",en:"Forearms",ic:"💪"},
  glutes:{ar:"المؤخرة",en:"Glutes",ic:"🍑"},
  hamstrings:{ar:"المأبضية",en:"Hamstrings",ic:"🦵"},
  lats:{ar:"عضلة الجناح",en:"Lats",ic:"🔙"},
  "lower back":{ar:"أسفل الظهر",en:"Lower back",ic:"🔙"},
  "middle back":{ar:"وسط الظهر",en:"Mid back",ic:"🔙"},
  neck:{ar:"الرقبة",en:"Neck",ic:"🧠"},
  quadriceps:{ar:"العضلة الرباعية",en:"Quadriceps",ic:"🦵"},
  shoulders:{ar:"الأكتاف",en:"Shoulders",ic:"💪"},
  traps:{ar:"عضلات الكتف العليا",en:"Traps",ic:"💪"},
  triceps:{ar:"الترايسبس",en:"Triceps",ic:"💪"}
};
const EQUIP = {
  bands:"أحزمة مقاومة", barbell:"بار (باريل)", "body only":"وزن الجسم فقط", cable:"كيبل",
  dumbbell:"دمبل", "e-z curl bar":"بار E-Z", "exercise ball":"كرة تمرين", "foam roll":"عجلة تدليك",
  kettlebells:"كيتل بيل", machine:"ماكينة", "medicine ball":"كرة طبية", other:"معدات أخرى"
};
const LEVEL = {beginner:"مبتدئ", intermediate:"متوسط", expert:"متقدم"};
const MECH = {compound:"مركّب", isolation:"عزل"};
const CAT = {
  cardio:"كارديو", "olympic weightlifting":"رفع أثقال أولمبي", plyometrics:"بليومترك (plosive)",
  powerlifting:"رفع أثقال القوة", strength:"قوة", stretching:"تمدد", strongman:"قوة خارقة"
};
const FORCE = {pull:"سحب", push:"دفع", static:"ثبات"};

/* --- name translation ------------------------------------------------------ */
/* k = category: type (movement), pos (position/modifier), equip, qual, skip */
const PHRASES = {
  "bench press":{a:"ضغط على البنش",k:"type"},
  "incline bench press":{a:"ضغط على البنش المائل",k:"type"},
  "decline bench press":{a:"ضغط على البنش الهابط",k:"type"},
  "push up":{a:"ضغط أرضي",k:"type"},
  "pushups":{a:"ضغط أرضي",k:"type"},
  "pull up":{a:"عقلة",k:"type"},
  "pullups":{a:"عقلة",k:"type"},
  "chin up":{a:"عقلة ذقن",k:"type"},
  "chin-up":{a:"عقلة ذقن",k:"type"},
  "muscle up":{a:"عقلة متكاملة",k:"type"},
  "lat pulldown":{a:"سحب أمامي",k:"type"},
  "pulldown":{a:"سحب أمامي",k:"type"},
  "lateral raise":{a:"رفع جانبي",k:"type"},
  "front raise":{a:"رفع أمامي",k:"type"},
  "rear delt":{a:"الدلت الخلفي",k:"pos"},
  "rear delts":{a:"الدلت الخلفي",k:"pos"},
  "leg press":{a:"دفع الأرجل",k:"type"},
  "leg curl":{a:"مرجحة الساق",k:"type"},
  "leg raise":{a:"رفع الساق",k:"type"},
  "leg extension":{a:"تمديد الأرجل",k:"type"},
  "bicep curl":{a:"مرجحة بايسبس",k:"type"},
  "biceps curl":{a:"مرجحة بايسبس",k:"type"},
  "tricep extension":{a:"تمديد الترايسبس",k:"type"},
  "triceps extension":{a:"تمديد الترايسبس",k:"type"},
  "tricep pushdown":{a:"دفع الترايسبس",k:"type"},
  "triceps pushdown":{a:"دفع الترايسبس",k:"type"},
  "skullcrusher":{a:"تمديد الترايسبس",k:"type"},
  "skull crusher":{a:"تمديد الترايسبس",k:"type"},
  "hammer curl":{a:"مرجحة مطرقة",k:"type"},
  "upright row":{a:"تجديف عمودي",k:"type"},
  "good morning":{a:"صباح الخير",k:"type"},
  "face pull":{a:"سحب الوجه",k:"type"},
  "hip thrust":{a:"دفع الحوض",k:"type"},
  "glute bridge":{a:"جسر المؤخرة",k:"type"},
  "calf raise":{a:"رفع السمانة",k:"type"},
  "shoulder press":{a:"ضغط الكتف",k:"type"},
  "chest press":{a:"ضغط الصدر",k:"type"},
  "chest fly":{a:"تفتيح الصدر",k:"type"},
  "chest push":{a:"دفع الصدر",k:"type"},
  "front squat":{a:"سكوات أمامي",k:"type"},
  "goblet squat":{a:"سكوات جوبليت",k:"type"},
  "military press":{a:"ضغط كتف عسكري",k:"type"},
  "wrist curl":{a:"مرجحة المعصم",k:"type"},
  "deadlift":{a:"الرفعة الميتة",k:"type"},
  "cable crossover":{a:"تفتيح كيبل متقاطع",k:"type"},
  "crossover":{a:"متقاطع",k:"pos"},
  "straight arm pulldown":{a:"سحب ذراع مستقيم",k:"type"},
  "kettlebell swing":{a:"تأرجحة الكيتل بيل",k:"type"},
  "russian twist":{a:"لف روسي",k:"type"},
  "mountain climber":{a:"تسلّق الجبل",k:"type"},
  "jumping jack":{a:"قفز النجمة",k:"type"},
  "farmers walk":{a:"مشي المزارع",k:"type"},
  "farmer's walk":{a:"مشي المزارع",k:"type"},
  "pull through":{a:"سحب للأمام",k:"type"},
  "dead bug":{a:"الحشرة الميتة",k:"type"},
  "ab roller":{a:"عجلة البطن",k:"type"},
  "ab rollout":{a:"عجلة البطن",k:"type"},
  "lateral row":{a:"تجديف جانبي",k:"type"},
  "rear delt row":{a:"تجديف الدلت الخلفي",k:"type"},
  "close grip":{a:"قبضة ضيقة",k:"qual"},
  "wide grip":{a:"قبضة واسعة",k:"qual"},
  "neutral grip":{a:"قبضة محايدة",k:"qual"},
  "medium grip":{a:"قبضة متوسطة",k:"qual"},
  "reverse grip":{a:"قبضة عكسية",k:"qual"},
  "mixed grip":{a:"قبضة مختلطة",k:"qual"},
  "one arm":{a:"بيد واحدة",k:"pos"},
  "one-arm":{a:"بيد واحدة",k:"pos"},
  "single arm":{a:"بيد واحدة",k:"pos"},
  "single-arm":{a:"بيد واحدة",k:"pos"},
  "single leg":{a:"رجل واحدة",k:"pos"},
  "single-leg":{a:"رجل واحدة",k:"pos"},
  "one leg":{a:"رجل واحدة",k:"pos"},
  "one-leg":{a:"رجل واحدة",k:"pos"},
  "behind the neck":{a:"خلف الرقبة",k:"pos"},
  "behind neck":{a:"خلف الرقبة",k:"pos"},
  "t bar row":{a:"تجديف تي-بار",k:"type"},
  "t-bar row":{a:"تجديف تي-بار",k:"type"},
  "v bar":{a:"بار في",k:"equip"},
  "e z bar":{a:"بار إي-زي",k:"equip"},
  "ez bar":{a:"بار إي-زي",k:"equip"},
  "smith machine":{a:"ماكينة سميث",k:"equip"},
  "medicine ball":{a:"كرة طبية",k:"equip"},
  "exercise ball":{a:"كرة تمرين",k:"equip"},
  "foam roll":{a:"عجلة تدليك",k:"equip"},
  "kettlebell":{a:"كيتل بيل",k:"equip"},
  "barbell":{a:"بالبار",k:"equip"},
  "dumbbell":{a:"بدمبل",k:"equip"},
  "cable":{a:"بالكيبل",k:"equip"},
  "bands":{a:"بالحزام",k:"equip"},
  "band":{a:"بالحزام",k:"equip"},
  "machine":{a:"بالماكينة",k:"equip"},
  "bench":{a:"على البنش",k:"pos"},
  "incline":{a:"مائل",k:"pos"},
  "decline":{a:"هابط",k:"pos"},
  "seated":{a:"جالس",k:"pos"},
  "standing":{a:"واقف",k:"pos"},
  "lying":{a:"مستلقٍ",k:"pos"},
  "prone":{a:"على البطن",k:"pos"},
  "supine":{a:"على الظهر",k:"pos"},
  "bent over":{a:"منحني الظهر",k:"pos"},
  "bent":{a:"منحني",k:"pos"},
  "kneeling":{a:"جارٍ",k:"pos"},
  "hanging":{a:"معلّق",k:"pos"},
  "inverted":{a:"مقلوب",k:"pos"},
  "handstand":{a:"على اليدين",k:"pos"},
  "overhead":{a:"فوق الرأس",k:"pos"},
  "upright":{a:"عمودي",k:"pos"},
  "alternating":{a:"متناوب",k:"pos"},
  "alternate":{a:"متناوب",k:"pos"},
  "reverse":{a:"معكوس",k:"pos"},
  "front":{a:"أمامي",k:"pos"},
  "rear":{a:"خلفي",k:"pos"},
  "lateral":{a:"جانبي",k:"pos"},
  "side":{a:"جانبي",k:"pos"},
  "weighted":{a:"محمّل",k:"qual"},
  "assisted":{a:"بمساعدة",k:"qual"},
  "power":{a:"قوة",k:"qual"},
  "speed":{a:"سرعة",k:"qual"},
  "explosive":{a:"انفجاري",k:"qual"},
  "twin":{a:"مزدوج",k:"qual"},
  "double":{a:"مزدوج",k:"qual"},
  "hip":{a:"الورك",k:"pos"},
  "thigh":{a:"الفخذ",k:"pos"},
  "calf":{a:"السمانة",k:"pos"},
  "leg":{a:"الساق",k:"pos"},
  "arm":{a:"الذراع",k:"pos"},
  "shoulder":{a:"الكتف",k:"pos"},
  "chest":{a:"الصدر",k:"pos"},
  "biceps":{a:"البايسبس",k:"pos"},
  "triceps":{a:"الترايسبس",k:"pos"},
  "hamstring":{a:"المأبضية",k:"pos"},
  "quadriceps":{a:"الرباعية",k:"pos"},
  "glute":{a:"المؤخرة",k:"pos"},
  "core":{a:"الجذع",k:"pos"},
  "ab":{a:"البطن",k:"pos"},
  "abs":{a:"البطن",k:"pos"},
  "lat":{a:"الجناح",k:"pos"},
  "neck":{a:"الرقبة",k:"pos"},
  "forearm":{a:"الساعد",k:"pos"},
  "wrist":{a:"المعصم",k:"pos"},
  "traps":{a:"الترابيس",k:"pos"},
  "lower back":{a:"أسفل الظهر",k:"pos"},
  "middle back":{a:"وسط الظهر",k:"pos"},
  "upper back":{a:"أعلى الظهر",k:"pos"},
  "stretch":{a:"تمدد",k:"type"},
  "press":{a:"ضغط",k:"type"},
  "curl":{a:"مرجحة",k:"type"},
  "row":{a:"تجديف",k:"type"},
  "raise":{a:"رفع",k:"type"},
  "extension":{a:"تمديد",k:"type"},
  "squat":{a:"سكوات",k:"type"},
  "lunge":{a:"لونج",k:"type"},
  "dip":{a:"توازي",k:"type"},
  "crunch":{a:"كرنش",k:"type"},
  "sit-up":{a:"تمرين الجلوس",k:"type"},
  "sit up":{a:"تمرين الجلوس",k:"type"},
  "shrug":{a:"رفع الكتفين",k:"type"},
  "kickback":{a:"تمديد خلفي",k:"type"},
  "pushdown":{a:"دفع للأسفل",k:"type"},
  "flyes":{a:"تفتيح",k:"type"},
  "fly":{a:"تفتيح",k:"type"},
  "pullover":{a:"سحب علوي",k:"type"},
  "plank":{a:"بلانك",k:"type"},
  "swing":{a:"تأرجحة",k:"type"},
  "drag":{a:"سحب",k:"type"},
  "carry":{a:"مشي",k:"type"},
  "walk":{a:"مشي",k:"type"},
  "jump":{a:"قفز",k:"type"},
  "thrust":{a:"دفع",k:"type"},
  "throw":{a:"رمي",k:"type"},
  "twist":{a:"لف",k:"type"},
  "snatch":{a:"خطف",k:"type"},
  "clean":{a:"نظيفة",k:"type"},
  "jerk":{a:"دفع أولمبي",k:"type"},
  "circles":{a:"دوائر",k:"type"},
  "climb":{a:"تسلّق",k:"type"},
  "bridge":{a:"جسر",k:"type"},
  "step":{a:"صعود درجة",k:"type"},
  "sprint":{a:"جري متقطع",k:"type"},
  "jog":{a:"جري خفيف",k:"type"},
  "run":{a:"جري",k:"type"},
  "cycling":{a:"دراجة",k:"type"},
  "bike":{a:"دراجة",k:"type"},
  "rowing":{a:"تجديف",k:"type"},
  "box jump":{a:"قفز على الصندوق",k:"type"},
  "burpee":{a:"بيربي",k:"type"},
  "good mornings":{a:"صباح الخير",k:"type"},
  "child pose":{a:"وضعية الطفل",k:"type"},
  "greatest stretch":{a:"أفضل تمدد",k:"type"},
  "neck press":{a:"ضغط الرقبة",k:"type"},
  "side leg raise":{a:"رفع الساق الجانبي",k:"type"},
  "front leg raise":{a:"رفع الساق الأمامي",k:"type"},
  "rear leg raise":{a:"رفع الساق الخلفي",k:"type"},
  "knee tuck":{a:"شدّ الركبة",k:"type"},
  "heel touch":{a:"لمسة الكعب",k:"type"},
  "pull ups":{a:"عقلة",k:"type"},
  "push ups":{a:"ضغط أرضي",k:"type"},
  "sit ups":{a:"تمرين الجلوس",k:"type"},
  "chin ups":{a:"عقلة ذقن",k:"type"},
  "step ups":{a:"صعود درجة",k:"type"},
  "palms up":{a:"بالكف لأعلى",k:"qual"},
  "palms down":{a:"بالكف لأسفل",k:"qual"},
  "palms in":{a:"بالكف للداخل",k:"qual"},
  "palms facing":{a:"بالكف متقابل",k:"qual"},
  "knee up":{a:"رفع الركبة",k:"pos"},
  "stiff legged":{a:"ساق صلبة",k:"qual"},
  "straight arm":{a:"ذراع مستقيم",k:"qual"},
  "low pulley":{a:"بكرة منخفضة",k:"equip"},
  "high pulley":{a:"بكرة مرتفعة",k:"equip"},
  "all fours":{a:"على اليدين والركبتين",k:"pos"},
  "bodyweight":{a:"وزن الجسم",k:"equip"},
  "one hand":{a:"بيد واحدة",k:"pos"},
  "two arm":{a:"بذراعين",k:"pos"},
  "three":{a:"ثلاثية",k:"qual"},
  "four":{a:"رباعية",k:"qual"}
};
const TOK = {
  abs:"البطن", bodyweight:"وزن الجسم", up:"لأعلى", down:"لأسفل", ab:"البطن", abdominal:"البطن", adductor:"المُقَرِّب", adduction:"المقربة",
  advanced:"متقدم", airplane:"طائرة", air:"هواء", ankle:"الكاحل", anti:"مضاد",
  around:"حول", arm:"الذراع", arnold:"أرنولد", atlas:"أطلس", axle:"المحور",
  back:"الظهر", backward:"للخلف", bar:"البار", base:"الأساس", bear:"الدب",
  behind:"خلف", box:"الصندوق", bosu:"بوسو", bottoms:"القاع", butt:"المؤخرة",
  chain:"السلسلة", chains:"السلاسل", chin:"الذقن", clock:"الساعة", close:"ضيق",
  cocoon:"الشرنقة", conan:"كونان", concentration:"تركيز", cross:"متقاطع",
  dead:"ميت", deficit:"عجز", delt:"الدلت", deltoid:"الدلت", depth:"العمق",
  donkey:"الحمار", down:"لأسفل", dynamic:"ديناميكي", elbow:"المرفق", elbows:"المرفوقان",
  elevated:"مرتفع", elliptical:"جهاز الإيلبتيكال", exercise:"تمرين", external:"خارجي",
  finger:"الإصبع", flat:"مسطح", floor:"الأرض", force:"قوة", forward:"للأمام",
  four:"أربعة", free:"حر", frog:"الضفدع", full:"كامل", function:"وظيفي",
  goblet:"جوبليت", gorilla:"الغوريلا", groin:"المغبن", grip:"القبضة", hack:"هاك",
  hand:"اليد", handstand:"على اليدين", hang:"تعليق", hanging:"معلّق", head:"الرأس",
  heel:"الكعب", high:"عالٍ", hip:"الورك", hop:"قفز", hurdle:"حاجز", hyper:"فرط",
  inner:"داخلي", iron:"حديد", iso:"ثابت", isometric:"ثابت", jack:"جاك", jackknife:"جاك نايف",
  janda:"جاندا", johnson:"جونسون", jumping:"قفز", kettlebell:"كيتل بيل", knee:"الركبة",
  knuckle:"المفصل", kipping:"كيبنق", landmine:"لاند ماين", lean:"مائل",
  leg:"الساق", legpress:"دفع الأرجل", lever:"رافعة", low:"منخفض", lying:"مستلقٍ",
  machine:"ماكينة", magic:"سحري", medicine:"طبية", middle:"وسط", military:"عسكري",
  monster:"المونستر", mountain:"الجبل", muscle:"عضلة", narrow:"ضيق", neck:"الرقبة",
  neutral:"محايد", olympic:"أولمبي", pike:"قمة", plate:"قرص", plyo:"بليو",
  posterior:"خلفي", press:"ضغط", push:"دفع", pull:"سحب", pushup:"ضغط أرضي",
  pullup:"عقلة", quick:"سريع", raise:"رفع", rear:"خلفي", reverse:"معكوس",
  ring:"حلقة", rocking:"متوازن", romanian:"روماني", rope:"حبل", row:"تجديف",
  runner:"عدّاء", running:"جري", russian:"روسي", sandbag:"كيس رمل", scapular:"اللوح الكتفي",
  scissors:"مقص", scissor:"مقص", seated:"جالس", series:"سلسلة", shoulder:"الكتف",
  shrug:"رفع الكتفين", side:"جانبي", single:"مفرد", sit:"جلوس", skipping:"نط الحبل",
  skull:"الجمجمة", slam:"رمي قوي", sleeper:"ناوم", smith:"سميث", speed:"سرعة",
  spell:"تعويذة", spider:"عنكبوت", spinal:"عمودي", split:"مفتول", squat:"سكوات",
  sled:"المزلقة", sledge:"المطرقة", star:"نجمة", step:"صعود درجة", stiff:"صلب",
  stomach:"المعدة", straight:"مستقيم", stride:"خطوة", stretch:"تمدد", sumo:"سومو",
  superman:"سوبرمان", suspended:"معلّق", svend:"سفيند", tate:"تيت", barbell:"بالبار",
  tempo:"السرعة", thick:"سميك", toe:"إصبع القدم", touch:"لمس", towel:"منشفة",
  trap:"الترابيس", tricep:"الترايسبس", triceps:"الترايسبس", two:"بذراعين",
  under:"تحت", upright:"عمودي", v:"V", wall:"الجدار", weight:"الوزن", weighted:"محمّل",
  wide:"واسع", wind:"رياح", windmill:"الطاحونة", windmills:"الطاحونة", wrist:"المعصم",
  yoke:"الحاملة", zercher:"زيرشر", zottman:"زوتمان",
  diagonal:"قُطري", bound:"قفز", touchers:"لمسات", rotation:"دوران", rotations:"دوران",
  hold:"ثبات", holds:"ثبات", steps:"خطوات", raises:"رفع", presses:"ضغط", curls:"مرجحة",
  rows:"تجديف", pulldowns:"سحب", pushdowns:"دفع", extensions:"تمديد", crunches:"كرنش",
  bridges:"جسر", lunges:"لونج", squats:"سكوات", dips:"توازي", stretches:"تمدد",
  mobility:"مرونة", endurance:"تحمّل", plyometric:"بليو", olympic:"أولمبي",
  rotator:"عضلات الدوّار", cuff:"الدوّارة", sternum:"عظم القص", jaw:"الفك",
  spine:"العمود الفقري", cervical:"الرقبة", lumbar:"أسفل الظهر", thoracic:"وسط الظهر",
  fingers:"الأصابع", toes:"أصابع القدم", knees:"الركبتان", calves:"السمانة",
  "e z":"إي-زي", "v":"في", extended:"ممدود",
  tilt:"ميل", peroneals:"العضلة الجانبية", feet:"القدمين", rickshaw:"الجرّ",
  harness:"حزام", adductions:"المقربة", battling:"مصارعة", ropes:"الحبال",
  drags:"سحوبات", get:"بالحصول", leap:"وثبة", version:"نسخة", pronated:"بالكف لأسفل",
  range:"نطاق", chins:"عقلة ذقن", below:"تحت", hug:"تثبيت بالذراعين",
  hyperextensions:"تمديد الظهر", intermediate:"متوسط", load:"حمل", halo:"هالة",
  pistol:"سكوات رجل واحدة", "get up":"للنهوض", style:"أسلوب", parallel:"متوازي",
  jammer:"لينيار جامير", face:"الوجه", swings:"تأرجحات", open:"مفتوح",
  laterals:"جانبيات", pelvic:"الحوض",
  guillotine:"أسلوب القصّ", powerlifting:"رفع القوة", apart:"متباعد", rollout:"عجلة",
  stones:"أحجار", stone:"حجر", worlds:"دورات", anterior:"أمامي", jefferson:"جيفرسون",
  pallof:"بالوف", sissy:"سكوي", cossack:"كوساك", turkish:"تركي", plyo2:"بليو",
  olympic2:"أولمبي", wrists:"المعصمين", calf2:"السمانة",
  quadriceps:"الرباعية", trapezius:"الترابيس", medial:"وسيط", inferior:"سفلي",
  superior:"علوي", child:"الطفل", pose:"وضعية", cat:"القطة", cow:"البقرة",
  cobra:"الحيّة", donkey:"الحمار", monkey:"القرد", world:"العالم", greatest:"الأفضل",
  pushers:"دفع", swimmer:"سباحة", climber:"متسلّق", tucked:"مطوي", tuck:"مطوي",
  straight:"مستقيم", angled:"مائل", rotating:"دوّار", elevated:"مرتفع", raised:"مرتفع",
  palms:"راحة اليد", palm:"راحة اليد", smr:"تحرر ليفي ذاتي", ups:"لأعلى", pulley:"البكرة",
  preacher:"الراعي", over:"فوق", leverage:"رافعة", stance:"وضعية", quad:"رباعية",
  ball:"كرة", body:"الجسم", "e-z":"إي-زي", balance:"توازن", long:"طويل", lift:"رفع",
  hammer:"مطرقة", one:"واحد", legged:"الساقين", linear:"خطي", against:"على الحائط",
  walking:"مشي", chair:"كرسي", blocks:"قوالب", oblique:"جانبي", hops:"قفزات",
  bend:"ثني", bends:"ثني", response:"استجابة", attachment:"ملحق", legs:"الأرجل",
  kick:"ركل", flexor:"الباطنة", ham:"مأبضية", cone:"مخروط", hyperextension:"تمديد الظهر",
  flye:"تفتيح", treadmill:"المشاية", pass:"تمرير", drill:"تدريب", resistance:"مقاومة",
  rack:"الحامل", tibialis:"العضلة النامية", trainer:"مدرّب", board:"لوح", crawl:"زحف",
  bicycling:"دراجة", stationary:"ثابت", mid:"وسط", position:"الوضعية", multiple:"متعدد",
  bradford:"برادفورد", rocky:"روكي", internal:"داخلي", flip:"قلب", twists:"لفات",
  hands:"اليدين", car:"السيارة", handle:"المقبض", grand:"كبير", world:"دورات",
  gravity:"الجاذبية", renagade:"رينيجيد", renegade:"رينيجيد", thigh:"الفخذ",
  ankle:"الكاحل", knee:"الركبة", wrist:"المعصم", elbow:"المرفق", finger:"الإصبع",
  toes:"أصابع القدم", heel:"الكعب", neck:"الرقبة", spine:"العمود الفقري", hip:"الورك",
  calf:"السمانة", glute:"المؤخرة", abs:"البطن", tricep:"الترايسبس", biceps:"البايسبس",
  hamstring:"المأبضية", lats:"الجناح", trap:"الترابيس", delt:"الدلت", deltoid:"الدلت",
  chest:"الصدر", shoulder:"الكتف", arm:"الذراع", leg:"الساق", foot:"القدم", legs2:"الأرجل"
};

const TOK2={
  skip:"تخطي", brachialis:"العضد", burpees:"بيربي", butterfly:"فراشة", deadlifts:"رفعات ميتة",
  judo:"جودو", shrugs:"رفعات كتفين", drivers:"سائقون", carioca:"كاريوكا", catch:"إمساك",
  upper:"علوي", point:"نقطة", release:"إفلات", stability:"ثبات", circus:"سيرك",
  bell:"جرس", cocoons:"شرنقات", wheel:"عجلة", crucifix:"صليب", cuban:"كوباني",
  dancer:"راقصة", downward:"لأسفل", facing:"متجه", drop:"إسقاط", pronation:"كبّ اليد",
  supination:"بطن اليد", scaption:"رفع جانبي", fan:"مروحة", farmer:"مزارع",
  fast:"سريع", flutter:"رفرفة", kicks:"ركلات", frankenstein:"فرانكشتاين",
  freehand:"بلا مسند", kettlebells:"كيتل بيلات", motion:"حركة", gironda:"جيروندا",
  pins:"دبابيس", groiners:"مُبِغِدات", db:"دمبل", heaving:"شديد", heavy:"ثقيل",
  bag:"كيس", flexion:"ثني", iliotibial:"النطاق الوريدي", tract:"النطاق", inchworm:"دودة",
  medium:"متوسط", straps:"أحزمة", crosses:"تقاطعات", squeezes:"انقباضات", sides:"الجانبين",
  wipers:"مسّاحات", jm:"جيه إم", jogging:"جري خفيف", jacks:"نجوم", keg:"برميل",
  figure:"شكل", between:"بين", pirate:"قرصان", ships:"سفن", seesaw:"أرجوحة",
  thruster:"دافع", across:"عبر", bars:"قضبان", latissimus:"العضلة الجناحية", dorsi:"الظهر",
  part:"جزء", start:"بداية", technique:"تقنية", acceleration:"تسارع", log:"جذع",
  london:"لندن", looking:"ينظر", ceiling:"السقف", through:"عبر", cambered:"محدّب",
  scoop:"مغرفة", climbers:"متسلقين", moving:"متحرك", claw:"مخلب", natural:"طبيعي",
  para:"بارا", supinated:"بالكف لأعلى", half:"نصف", locust:"جدجد", handed:"اليد",
  otis:"أوتيس", physioball:"كرة علاجية", pin:"دبوس", piriformis:"العضلة الكمّية",
  pinch:"قرص", platform:"منصة", slides:"انزلاقات", plie:"بلي", partials:"جزئيات",
  stairs:"درج", manual:"يدوي", prowler:"عربة الدفع", positions:"وضعيات", pyramid:"هرم",
  delivery:"توصيل", pulls:"سحوبات", recumbent:"مستلقي", return:"عودة", rhomboids:"عضلات المعيني",
  rocket:"صاروخ", round:"جولة", tucks:"طيّات", saw:"منشار", shadow:"ظل",
  boxing:"لكم", shotgun:"بندقية", shuffle:"تبديل", progression:"تدرّج", skating:"تزلج",
  sledgehammer:"مطرقة ثقيلة", caster:"عربة", dumbbells:"دمبلات", movers:"ناقلات",
  stairmaster:"الدرج المتحرك", wood:"حطب", chop:"تقطيع", above:"فوق",
  gastrocnemius:"عضلة السمانة", flexors:"الباطنة", squeeze:"ضغط", soleus:"العضلة الصغرى",
  achilles:"وتر أخيل", touches:"لمسات", mill:"المطحنة", vacuum:"تفريغ", fallout:"سقوط",
  straddle:"تباعد", abductor:"مُبِغِد", tire:"إطار", torso:"الجذع", trail:"مسار",
  underhand:"من الأسفل", grab:"قبضة", upward:"لأعلى", vertical:"عمودي", sprints:"جري متقطع",
  roller:"عجلة"
};
function norm(s){
  return String(s||"").toLowerCase()
    .replace(/[\u2019']/g," ").replace(/[(),/]/g," ")
    .replace(/-/g," ").replace(/\s+/g," ").trim();
}
function nameAr(en){
  const raw=String(en||"").trim();
  const toks=norm(raw).split(" ").filter(function(x){ return x && !/^[0-9.]+$/.test(x) && x!=="the" && x!=="a" && x!=="an" && x!=="and" && x!=="of" && x!=="with" && x!=="on" && x!=="in" && x!=="at" && x!=="to" && x!=="from" && x!=="off" && x!=="or" && x!=="per" && x!=="vs" && x!=="s" && x!=="your" && x!=="no" && x!=="it" && x!=="into" && x!=="see"; });
  if(!toks.length) return raw;
  const type=[], pos=[], equip=[], qual=[], rest=[];
  let i=0;
  while(i<toks.length){
    let matched=null;
    for(let n=Math.min(4, toks.length-i); n>=1; n--){
      const key=toks.slice(i,i+n).join(" ");
      if(PHRASES[key]){ matched={k:PHRASES[key].k, a:PHRASES[key].a, n:n}; break; }
    }
    if(matched){
      if(matched.k==="type") type.push(matched.a);
      else if(matched.k==="pos") pos.push(matched.a);
      else if(matched.k==="equip") equip.push(matched.a);
      else qual.push(matched.a);
      i+=matched.n; continue;
    }
    const w=toks[i];
    const tk=TOK[w]||TOK2[w];
    if(tk){
      if(/^(بال|ب)/.test(tk)) equip.push(tk);
      else if(/^(على|في|مع)/.test(tk)) pos.push(tk);
      else rest.push(tk);
    } else rest.push(w);
    i++;
  }
  const uniq=function(a){ const o=[]; a.forEach(function(x){ if(o.indexOf(x)<0) o.push(x); }); return o; };
  const seen={}; const flat=[];
  type.concat(rest).concat(pos).concat(equip).forEach(function(ph){
    String(ph).split(" ").forEach(function(w){ if(w && !seen[w]){ seen[w]=1; flat.push(w); } });
  });
  let ar=flat.join(" ").replace(/\s+/g," ").trim();
  if(qual.length) ar=ar + " — " + uniq(qual).join(" ");
  if(!ar) ar=raw;
  return ar;
}
function label(dict, key, fallback){
  const v=dict[key];
  if(!v) return fallback||key||"";
  return typeof v==="string" ? v : v.ar;
}
function muscleAr(k){ return label(MUSCLE, k, k); }
function musclesAr(csv){
  if(!csv) return "";
  return String(csv).split(",").filter(Boolean).map(function(m){ return muscleAr(m); }).join("، ");
}
const MISTAKES = {
  chest:"لا تفرد المرفق أكثر من اللازم، وادفع من الصدر لا من الذراع، ولا تنزل أعمق من مستوى الصدر.",
  lats:"اسحب نحو أسفل الظهر لا إلى الرقبة، وارفع الصدر قليلًا، ولا تقوِّس أسفل الظهر.",
  back:"حافظ على استقامة الظهر واسحب نحو البطن مع ضغط لوحي الكتف.",
  shoulders:"لا تقفل المرفق ولا ترفع أعلى من مستوى الكتف، وادفع من الجذع.",
  biceps:"ثبّت المرفق بجانب الجذع، وتجنّب التأرجح بالجسم.",
  triceps:"ثبّت المرفق في مكانه ولا تدفع الكتف إلى الأمام.",
  forearms:"أبقِ المعصم مستقيمًا ولا تثنيه للأعلى.",
  quadriceps:"الركبة تتبع اتجاه القدم، وانزل بعمق تتحمّله مع ظهر مستقيم.",
  hamstrings:"أبقِ ظهرك محايدًا واشدّ المأبضية دون قفل الركبة.",
  glutes:"ادفع بالقدمين مع شدّ البطن، ولا تقوس أسفل الظهر.",
  calves:"توقّف لحظة في الأعلى وافظ إبهام القدم على الأرض.",
  abdominals:"اضغط البطن نحو الأسفل وافعل الحركة ببطء دون شدّ الرقبة.",
  "middle back":"حافظ على استقامة الجذع وقرّب الحمل من جسمك.",
  "lower back":"لا تقوِّس أسفل ظهرك؛ التزم بوضعية محايدة طوال الحركة.",
  traps:"أبقِ الذقن منخفضًا والكتفين منخفضين؛ الحركة من الذراع لا من الرقبة.",
  neck:"حافظ على استقامة الرقبة وتوقّف عند مدى مريح.",
  adductors:"لا تُدخل الحوض؛ أدخل برفق مع جذع ثابت.",
  abductors:"حافظ على الحوض مستقيمًا ولا تميل جانبًا.",

};
function tempoFor(cat){
  if(cat==="plyometrics"||cat==="olympic weightlifting") return "1-0-1";
  if(cat==="strength"||cat==="powerlifting") return "3-1-1";
  if(cat==="cardio") return "2-0-2";
  if(cat==="stretching") return "2-2-2";
  return "2-1-2";
}
function tempoNote(cat){
  if(cat==="plyometrics"||cat==="olympic weightlifting") return "حركة انفجارية سريعة";
  if(cat==="strength"||cat==="powerlifting") return "شدّ ٣ ثوانٍ ثم سحب متحكّم";
  if(cat==="cardio") return "إيقاع سريع وثابت";
  if(cat==="stretching") return "إطالة ٢٠–٣٠ ثانية مع تهدئة";
  return "سحب ٢ ثوانٍ ثم انقباض ١";
}
function repsFor(level){
  if(level==="beginner") return "10-15";
  if(level==="expert") return "5-8";
  return "8-12";
}
function restFor(level){
  if(level==="beginner") return "60-90";
  if(level==="expert") return "120-180";
  return "90-120";
}
function guide(row){
  const name=row[1]||"", level=row[2]||"", mech=row[3]||"", equip=row[4]||"",
        prim=row[5]||"", sec=row[6]||"", cat=row[7]||"", force=row[8]||"";
  const nm=nameAr(name);
  const m=musclesAr(prim), s=musclesAr(sec);
  const eq=label(EQUIP, equip, equip);
  const verb=force==="push" ? "ادفع" : (force==="pull" ? "اسحب" : "ثبّت");
  const steps=[];
  steps.push("العضلة المستهدفة: " + (m||"—") + (s ? " — العضلات المساعدة: " + s : ""));
  steps.push("الاستعداد: استخدم " + eq + "، وابدأ بوضعية آمنة مع شدّ " + (m||"العضلة المستهدفة") + " وتثبيت الجذع.");
  steps.push("الحركة: " + verb + " ببطء وتحكّم مع الشدّ في نقطة الصعوبة، ثم عد إلى وضعية البداية دون ارتداد.");
  steps.push("التنفس: شهيق أثناء العودة لوضعية البداية، وزفير مع الشدّ في أعلى الحركة.");
  steps.push("السرعة المقترحة: " + tempoFor(cat) + " — " + tempoNote(cat) + "، والنزول ٢–٣ ثوانٍ ثم حركة صاعدة متحكّمة.");
  steps.push("التكرارات: " + repsFor(level) + " تكرارًا (المستوى: " + label(LEVEL, level, level) + ")، والراحة " + restFor(level) + " ثانية بين المجموعات.");
  steps.push("نوع الحركة: " + label(MECH, mech, mech) + " · " + label(CAT, cat, cat) + " · القوة: " + label(FORCE, force, force) + ".");
  const mk=MISTAKES[prim] || "حافظ على الأداء الآمن، وابدأ بوزن خفيف حتى تتقن الشكل.";
  steps.push("أخطاء شائعة: " + mk);
  steps.push("التدرّج: أتقن الأداء أولًا، ثم زِد ٢.٥ كجم كل أسبوع أو بعد إتقان كل التكرارات.");
  return {name:nm, steps:steps, tempo:tempoFor(cat), reps:repsFor(level), rest:restFor(level), muscle:m, secondary:s};
}
return {MUSCLE:MUSCLE, EQUIP:EQUIP, LEVEL:LEVEL, MECH:MECH, CAT:CAT, FORCE:FORCE,
        name:nameAr, guide:guide, muscles:musclesAr, label:label, tempoFor:tempoFor, tempoNote:tempoNote, repsFor:repsFor, restFor:restFor};
})();
