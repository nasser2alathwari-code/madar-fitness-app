/* Madar — training & nutrition content */
window.CONTENT = (function () {
"use strict";

const MUSCLE = {
  chest:{ar:"صدر",en:"Chest",ic:"🫁"}, back:{ar:"ظهر",en:"Back",ic:"🔙"},
  quads:{ar:"أرجل أمامية",en:"Quadriceps",ic:"🦵"}, hams:{ar:"مأبضية",en:"Hamstrings",ic:"🦵"},
  glutes:{ar:"مؤخرة",en:"Glutes",ic:"🍑"}, shoulders:{ar:"أكتاف",en:"Shoulders",ic:"💪"},
  rear:{ar:"أكتاف خلفية",en:"Rear Delts",ic:"💪"}, biceps:{ar:"بايسبس",en:"Biceps",ic:"💪"},
  triceps:{ar:"ترايسبس",en:"Triceps",ic:"💪"}, calves:{ar:"سمانة",en:"Calves",ic:"🦵"},
  core:{ar:"جذع",en:"Core",ic:"🧘"}, cardio:{ar:"كارديو",en:"Cardio",ic:"🔥"},
  full:{ar:"كامل الجسم",en:"Full body",ic:"⚡"},
  lats:{ar:"عضلة الجناح",en:"Lats",ic:"🔙"}, forearms:{ar:"الساعد",en:"Forearms",ic:"💪"},
  traps:{ar:"الترابيس",en:"Traps",ic:"💪"}, neck:{ar:"الرقبة",en:"Neck",ic:"🧠"},
  abductors:{ar:"المُبِغِد",en:"Abductors",ic:"🦵"}, adductors:{ar:"المُقَرِّب",en:"Adductors",ic:"🦵"}
};

function ex(id, ar, en, m, rest, tempo, na, ne, alts, lvl, eq){
  return {id:id, ar:ar, en:en, m:m, rest:rest, tempo:tempo, n_ar:na, n_en:ne,
          alt:alts||[], lvl:lvl||"mid", eq:eq||"gym"};
}

const EX = {};
[
ex("bench","ضغط بار مستقيم","Barbell Bench Press","chest",150,"3-1-1","انزل البار إلى أسفل الصدر بلمسة خفيفة، وادفع مع شدّ الكتفين.","Lower to the lower chest with a light touch and drive with retracted shoulder blades.",["bench_db","pushup"],"beg","gym"),
ex("bench_db","ضغط دمبل مستقيم","Dumbbell Bench Press","chest",120,"2-1-1","استخدم دمبل متساوي الوزن وزاوية ٣٠ درجة للصدر العلوي.","Use equal dumbbells at a 30 degree angle for the upper chest.",["bench","pushup"],"beg","gym"),
ex("incline_bar","ضغط بار مائل","Incline Barbell Press","chest",180,"3-1-1","شدّ会让你 من أسفل الظهر واستخدم وزنًا أقل من التمرين المستقيم.","Brace the core and use less load than the flat bench.",["incline_db"],"mid","gym"),
ex("incline_db","ضغط دمبل مInclined","Incline Dumbbell Press","chest",120,"3-0-1","ظهرك على البنش المائل بزاوية ٣٠–٤٥ درجة.","Back on a 30–45 degree incline bench.",["incline_bar","pushup"],"beg","gym"),
ex("cable_fly","تفتيح كيبل","Cable Crossover","chest",60,"2-1-2","حافظ على ثني بسيط في الكوع وتحكّم بالنزول.","Keep a soft elbow bend and control the negative.",["db_fly","pushup"],"mid","gym"),
ex("db_fly","تفتيح دمبل","Dumbbell Fly","chest",60,"2-1-2","على بنش مستقيم مع قوس متحكّم.","Flat bench with a controlled arc.",["cable_fly"],"beg","gym"),
ex("pushup","ضغط أرضي","Push-Up","chest",60,"2-0-1","جسمك خط مستقيم من الرأس للكعب.","Keep a straight line from head to heels.",["bench_db","dip"],"beg","body"),
ex("ohp","ضغط كتف بالبار","Standing Overhead Press","shoulders",150,"2-0-1","شدّ البطن حتى لا تقوس أسفل ظهرك.","Brace the core so the lower back stays neutral.",["ohp_db","lateral_raise"],"mid","gym"),
ex("ohp_db","ضغط كتف دمبل","Dumbbell Shoulder Press","shoulders",120,"2-0-1","أكثر ثباتًا ومناسب للمبتدئين.","More stable and beginner friendly.",["ohp"],"beg","gym"),
ex("lateral_raise","رفع جانبي","Lateral Raise","shoulders",60,"2-1-2","ارفع حتى مستوى الكتف ولا تتجاوزه.","Raise to shoulder height and no higher.",["face_pull"],"beg","gym"),
ex("face_pull","سحب الوجه","Face Pull","rear",60,"2-1-2","ممتاز لتحسين وضعية الكتفين.","Excellent for shoulder posture.",["reverse_fly"],"beg","gym"),
ex("reverse_fly","تفتيح خلفي","Reverse Fly","rear",60,"2-1-2","يُنشّط العضلات الخلفية للأكتاف.","Directly targets the rear delts.",["face_pull"],"mid","gym"),
ex("triceps_push","دفع الحبل للترايسبس","Triceps Pushdown","triceps",60,"2-1-2","ثبّت المرفق بجسمك طوال الحركة.","Pin the elbows to your sides throughout.",["dip","overhead_ext"],"beg","gym"),
ex("overhead_ext","تمديد ترايسبس فوق الرأس","Overhead Triceps Extension","triceps",60,"3-1-1","الحبل أو الدمبل خلف الرأس مع ثني الكوع.","Cable or dumbbell behind the head, elbows forward.",["triceps_push"],"mid","gym"),
ex("dip","توازي","Parallel Bar Dip","triceps",90,"2-1-1","انزل حتى ٩٠ درجة كحد أقصى.","Descend to about 90 degrees at most.",["pushup","triceps_push"],"mid","gym"),
ex("bench_dip","dip على البنش","Bench Dip","triceps",60,"2-1-2","أسهل لإ夺取 الثبات.","Easier when stability is limited.",["dip","pushup"],"beg","gym"),
ex("pullup","عقلة","Pull-Up","back",120,"2-1-2","ابدأ من تعليق كامل واسحب الذقن فوق البار.","Start from a dead hang and pull the chin over the bar.",["lat_pull","chest_supported_row"],"adv","gym"),
ex("wide_pullup","عقلة قبضة واسعة","Wide-Grip Pull-Up","back",120,"2-1-2","تركيز أكبر على عرض الظهر.","More emphasis on the lats.",["pullup","lat_pull"],"mid","gym"),
ex("lat_pull","سحب أمامي","Lat Pulldown","back",90,"2-1-2","اسحب إلى أعلى الصدر مع ميلان بسيط للخلف.","Pull to the upper chest with a slight back lean.",["pullup"],"beg","gym"),
ex("barbell_row","تجديف بالبار","Barbell Row","back",120,"3-1-1","ظهر مستقيم واسحب نحو السر.","Flat back, pull toward the belly.",["cable_row","chest_supported_row"],"mid","gym"),
ex("cable_row","تجديف كيبل جالس","Seated Cable Row","back",90,"2-1-2","اسحب المقبض نحو البطن مع تثبيت الجذع.","Pull to the belly while keeping the torso still.",["barbell_row"],"beg","gym"),
ex("chest_supported_row","تجديف مسنود للصدر","Chest-Supported Row","back",90,"2-1-2","يقلّل الضغط على أسفل الظهر.","Relieves lower-back stress.",["cable_row"],"mid","gym"),
ex("barbell_curl","مرجحة بالبار","Barbell Curl","biceps",75,"2-0-1","لا تتأرجح بجسمك.","Avoid swinging the torso.",["hammer_curl","db_curl"],"mid","gym"),
ex("db_curl","مرجحة دمبل","Dumbbell Curl","biceps",60,"2-0-1","مثالي لزيادة الحمل تدريجيًا.","Great for adding load gradually.",["barbell_curl"],"beg","gym"),
ex("hammer_curl","مرجحة مطرقة","Hammer Curl","biceps",60,"2-0-1","يقوّي العضد والذراع.","Hits the brachialis and forearms.",["barbell_curl","rope_curl"],"beg","gym"),
ex("rope_curl","مرجحة حبل","Rope Hammer Curl","biceps",60,"2-0-1","شطر الحبل يزيد شدّ التمرين.","Splitting the rope adds tension.",["hammer_curl"],"mid","gym"),
ex("squat","سكوات خلفي","Back Squat","quads",180,"3-1-1","انزل حتى الموازاة أو أقل، والظهر مستقيم.","Descend to at least parallel, back neutral.",["front_squat","leg_press","goblet"],"mid","gym"),
ex("front_squat","سكوات أمامي","Front Squat","quads",180,"3-1-1","يحتاج قوة جوهرية أعلى وثباتًا أكبر.","Demands more core strength and stability.",["goblet","squat"],"adv","gym"),
ex("goblet","سكوات غوبليت","Goblet Squat","quads",120,"3-1-1","سهل على المبتدئين ويصحّح النمط.","Beginner friendly and great for technique.",["squat","front_squat"],"beg","gym"),
ex("leg_press","ضغط الأرجل","Leg Press","quads",120,"3-1-1","لا تفرد الركبة بالكامل في الأعلى.","Do not lock the knees at the top.",["squat","leg_extension"],"beg","gym"),
ex("leg_extension","تمديد الأرجل","Leg Extension","quads",60,"2-1-2","ركّز على الانقباض في أعلى الحركة.","Squeeze the quad at the top of the rep.",["leg_press","bulgarian"],"beg","gym"),
ex("bulgarian","سكوات بلغاري","Bulgarian Split Squat","quads",90,"3-1-1","تكرارات لكل رجل.","Reps per leg.",["leg_press","step_up"],"mid","gym"),
ex("step_up","صعود على صندوق","Step-Up","quads",75,"2-1-1","صندوق بارتفاع الركبة.","Use a knee-height box.",["bulgarian","leg_press"],"beg","gym"),
ex("rdl","رفعة رومانية","Romanian Deadlift","hams",120,"3-1-1","اترك الركبة مثنية قليلًا طوال الحركة.","Keep the knees softly bent the whole set.",["deadlift","leg_curl"],"mid","gym"),
ex("deadlift","رفعة ميتة","Conventional Deadlift","hams",180,"2-1-1","ابدأ من الأرض وادفع بالقدمين.","Start on the floor and push through the floor.",["rdl","hip_thrust"],"adv","gym"),
ex("leg_curl","ثني الأرجل","Leg Curl","hams",60,"2-1-2","اسحب الكعب نحو المؤخرة ببطء.","Pull the heel to the glutes slowly.",["rdl","nordic"],"beg","gym"),
ex("nordic","نورديك","Nordic Hamstring Curl","hams",120,"4-1-1","أقوى تمرين لعضلة المأبضية.","The strongest hamstring exercise there is.",["leg_curl","rdl"],"adv","gym"),
ex("hip_thrust","دفع الحوض","Hip Thrust","glutes",120,"2-2-1","اثبت ثانيتين في الأعلى مع شدّ الحوض.","Pause and squeeze at the top.",["glute_bridge","deadlift"],"beg","gym"),
ex("glute_bridge","جسر المؤخرة","Glute Bridge","glutes",75,"2-2-1","بديل أبسط بالوزن.","Simpler bodyweight alternative.",["hip_thrust"],"beg","body"),
ex("calf_raise","رفع السمانة واقفًا","Standing Calf Raise","calves",60,"2-2-1","مدى كامل: من الشدّ حتى القمة.","Full range: from the stretch to the peak.",["calf_seated"],"beg","gym"),
ex("calf_seated","رفع السمانة جالسًا","Seated Calf Raise","calves",60,"2-2-1","يستهدف العضلة النعلية.","Targets the soleus muscle.",["calf_raise"],"mid","gym"),
ex("plank","بلانك","Plank","core",45,"1","ثبّت الحوض محايدًا وشدّ المؤخرة.","Keep the hips neutral and squeeze the glutes.",["side_plank","ab_wheel"],"beg","body"),
ex("side_plank","بلانك جانبي","Side Plank","core",45,"1","كل جانب على حدة.","Each side separately.",["plank"],"mid","body"),
ex("ab_wheel","عجلة البطن","Ab Wheel Rollout","core",60,"3-1-1","تقدّم بحذر — ابدأ على الركبتين.","Progress carefully and start on your knees.",["plank","hanging_leg_raise"],"adv","gym"),
ex("hanging_leg_raise","رفع الأرجل معلّقًا","Hanging Leg Raise","core",60,"2-1-2","ثبّت الكتفين ولا تتأرجح.","Keep the shoulders fixed and avoid swinging.",["ab_wheel","plank"],"adv","gym"),
ex("cable_crunch","تمرين البطن بالكيبل","Cable Crunch","core",45,"2-1-2","قرّب القفص الصدري من الحوض.","Bring the ribcage toward the pelvis.",["plank","ab_wheel"],"mid","gym"),
ex("russian_twist","الدوار الروسي","Russian Twist","core",45,"2","عشر لمسات لكل جانب.","Ten taps per side.",["plank","cable_crunch"],"beg","gym"),
ex("treadmill_hiit","جري متقطع","Treadmill HIIT","cardio",60,"0","ثلاثون ثانية تشغيل وستون ثانية مشي، ست جولات.","30 seconds hard then 60 seconds walking, six rounds.",["rowing","bike"],"mid","gym"),
ex("rowing","تجديف على الأيرج","Rowing Erg","cardio",120,"0","اسحب بالترتيب: أرجل ثم ظهر ثم ذراعان.","Sequence the pull: legs, then back, then arms.",["treadmill_hiit","bike"],"beg","gym"),
ex("bike","دراجة ثابتة","Stationary Bike","cardio",60,"0","مقاومة متوسطة ووتيرة ثابتة.","Moderate resistance and steady cadence.",["treadmill_hiit","rowing"],"beg","gym"),
ex("battle_rope","حبل المعركة","Battle Rope","cardio",60,"0","ثلاثون ثانية عمل لكل جولة.","30 seconds of work per round.",["rowing","bike"],"mid","gym"),
ex("mountain_climber","تسلّق الجبل","Mountain Climber","full",45,"1","سRapid ثابت مع جذع ثابت.","Fast, steady feet with a still core.",["burpee","plank"],"mid","body"),
ex("burpee","بيربي","Burpee","full",60,"1","خطوة، قفزة، مد، قفزة — بإيقاع ثابت.","Step, jump, plank, jump — keep the rhythm.",["mountain_climber"],"mid","body"),
ex("farmer_walk","مشي المزارع","Farmer Walk","full",90,"1","امشي بم。就这样 ثابتة وكتفين للخلف.","Walk with braced posture and shoulders back.",["suitcase_walk"],"beg","gym"),
ex("suitcase_walk","مشي الحقيبة","Suitcase Carry","core",90,"1","احمل ثقلًا على جهة واحدة وامشِ مستقيمًا.","Carry a load on one side and walk tall.",["farmer_walk"],"mid","gym"),
ex("kettlebell_swing","سوينج kettlebell","Kettlebell Swing","glutes",75,"1","ادفع بالوركب لا بالذراعين.","Hinge and drive with the hips, not the arms.",["hip_thrust"],"mid","gym"),
ex("landmine_press","ضغط لاندماين","Landmine Press","shoulders",90,"2-0-1","مسار مائل يسمح범 مفصل الكتف.","An angled path that respects the shoulder.",["ohp"],"mid","gym")
].forEach(function(o){ EX[o.id]=o; });

const DAYS = [
{id:"d1",ar:"دفع",en:"Push",ic:"🫸",rest:false,items:[
  {x:"bench",s:3,r:"6-8"},{x:"incline_db",s:3,r:"8-10"},{x:"cable_fly",s:3,r:"12-15"},
  {x:"ohp",s:3,r:"6-8"},{x:"lateral_raise",s:3,r:"12-15"},{x:"triceps_push",s:3,r:"10-12"}]},
{id:"d2",ar:"سحب",en:"Pull",ic:"🫷",rest:false,items:[
  {x:"pullup",s:3,r:"6-10"},{x:"barbell_row",s:3,r:"8-10"},{x:"lat_pull",s:3,r:"10-12"},
  {x:"face_pull",s:3,r:"12-15"},{x:"barbell_curl",s:3,r:"10-12"},{x:"hammer_curl",s:3,r:"10-12"}]},
{id:"d3",ar:"أرجل",en:"Legs",ic:"🦵",rest:false,items:[
  {x:"squat",s:4,r:"6-8"},{x:"leg_press",s:3,r:"10-12"},{x:"rdl",s:3,r:"8-10"},
  {x:"leg_curl",s:3,r:"12-15"},{x:"leg_extension",s:3,r:"12-15"},{x:"calf_raise",s:4,r:"12-15"}]},
{id:"d4",ar:"علوي قوة",en:"Upper Strength",ic:"🏋️",rest:false,items:[
  {x:"incline_bar",s:4,r:"5-6"},{x:"wide_pullup",s:4,r:"6-8"},{x:"ohp_db",s:3,r:"8-10"},
  {x:"dip",s:3,r:"8-12"},{x:"cable_row",s:3,r:"10-12"},{x:"plank",s:3,r:"45-60"}]},
{id:"d5",ar:"سفلي قوة",en:"Lower Strength",ic:"🔥",rest:false,items:[
  {x:"front_squat",s:4,r:"6-8"},{x:"hip_thrust",s:4,r:"10-12"},{x:"bulgarian",s:3,r:"10-12"},
  {x:"leg_curl",s:3,r:"12-15"},{x:"calf_seated",s:4,r:"15-20"},{x:"ab_wheel",s:3,r:"8-12"}]},
{id:"d6",ar:"كارديو وجذع",en:"Conditioning & Core",ic:"🔥",rest:false,items:[
  {x:"treadmill_hiit",s:6,r:"30/60"},{x:"rowing",s:4,r:"500m"},{x:"battle_rope",s:4,r:"30s"},
  {x:"cable_crunch",s:3,r:"12-15"},{x:"hanging_leg_raise",s:3,r:"10-15"},{x:"russian_twist",s:3,r:"20"}]},
{id:"d7",ar:"راحة وحركة",en:"Rest & Mobility",ic:"🧘",rest:true,items:[]}
];

/* ================= Home program ================= */
EX["floor_press"]=ex("floor_press","دفع أرضي بالدمبل","Dumbbell Floor Press","chest",60,"3-1-1","انزل الظهر حتى يلمس الأرض ثم ادفع.","Lower until the back touches the floor, then press.",["pushup","pike_pushup"],"beg","home");
EX["pike_pushup"]=ex("pike_pushup","ضغط بايك","Pike Push-Up","chest",60,"3-1-1","ارفع الحوض وميّل الصدر للأمام.","Drive the hips up and tilt the chest forward.",["pushup","floor_press"],"beg","home");
EX["band_row"]=ex("band_row","تجديف بشريط","Band Row","back",60,"2-1-2","اسحب الشريط نحو الصدر مع ضمّ الكتفين.","Pull the band to your chest with retracted shoulder blades.",["band_row_wide","pullup"],"beg","home");
EX["band_row_wide"]=ex("band_row_wide","تجديف شريط عريض","Wide Band Row","back",60,"2-1-2","قبضة أوسع لاستهداف عرض الظهر.","Use a wider grip to hit the lats.",["band_row","pullup"],"beg","home");
EX["band_face_pull"]=ex("band_face_pull","سحب الوجه بشريط","Band Face Pull","rear",60,"2-1-2","اسحب الشريط نحو الجبهة مع دوران الرسغين.","Pull the band toward your forehead with rotating wrists.",["face_pull"],"beg","home");
EX["split_squat"]=ex("split_squat","سكوات انقسام","Split Squat","quads",90,"3-1-1","خطوة للأمام والركبة الخلفية تقترب من الأرض.","Step forward and let the back knee sink.",["bulgarian","goblet"],"mid","home");
EX["rdl_db"]=ex("rdl_db","رفعة رومانية بالدمبل","Dumbbell Romanian Deadlift","hams",90,"3-1-1","ادفع الحوض للخلف مع ثني خفيف للركبة.","Push the hips back with softly bent knees.",["rdl"],"mid","home");
EX["wall_sit"]=ex("wall_sit","جلسة الحائط","Wall Sit","quads",60,"3-1-1","ظهر ملتصق بالحائط وركبة ٩٠ درجة.","Back flat to the wall, knees at ninety degrees.",["goblet","split_squat"],"beg","home");
EX["dead_bug"]=ex("dead_bug","الحشرة الميتة","Dead Bug","core",45,"2-1-2","أسفل الظهر ملتصق بالأرض مع تبادل الذراعين.","Keep the lower back glued down and alternate arms.",["plank"],"beg","home");
EX["jumping_jack"]=ex("jumping_jack","قفز مفتوح","Jumping Jack","cardio",45,"1-1-1","افتح الذراعين والرجلين معًا.","Open arms and legs together.",["mountain_climber","burpee"],"beg","home");

/* exercises that can be performed with no gym equipment */
const HOME_OK=["pushup","floor_press","pike_pushup","db_fly","db_curl","hammer_curl","goblet","split_squat","rdl_db","glute_bridge","calf_raise","plank","side_plank","dead_bug","ab_wheel","hanging_leg_raise","russian_twist","mountain_climber","burpee","farmer_walk","suitcase_walk","kettlebell_swing","bench_dip","pullup","rdl","step_up","ohp_db","lateral_raise","triceps_push","face_pull","band_row","band_row_wide","band_face_pull","wall_sit","jumping_jack"];

const HOME_DAYS=[
  {id:"h1",ar:"دفع منزلي",en:"Push (Home)",ic:"🫸",rest:false,items:[
    {x:"pushup",s:3,r:"8-12"},{x:"floor_press",s:3,r:"8-12"},{x:"pike_pushup",s:3,r:"10-15"},
    {x:"ohp_db",s:3,r:"8-12"},{x:"lateral_raise",s:3,r:"12-15"},{x:"triceps_push",s:3,r:"12-15"}]},
  {id:"h2",ar:"سحب منزلي",en:"Pull (Home)",ic:"🫷",rest:false,items:[
    {x:"pullup",s:3,r:"5-10"},{x:"band_row",s:3,r:"10-12"},{x:"band_row_wide",s:3,r:"10-12"},
    {x:"db_curl",s:3,r:"10-12"},{x:"hammer_curl",s:3,r:"10-12"},{x:"band_face_pull",s:3,r:"12-15"}]},
  {id:"h3",ar:"أرجل منزلية",en:"Legs (Home)",ic:"🦵",rest:false,items:[
    {x:"goblet",s:4,r:"8-12"},{x:"split_squat",s:3,r:"10-12"},{x:"rdl_db",s:3,r:"10-12"},
    {x:"glute_bridge",s:3,r:"12-15"},{x:"calf_raise",s:4,r:"12-20"},{x:"wall_sit",s:3,r:"30-60"}]},
  {id:"h4",ar:"جذع وكارديو",en:"Core & Conditioning",ic:"🔥",rest:false,items:[
    {x:"mountain_climber",s:4,r:"30s"},{x:"burpee",s:3,r:"8-12"},{x:"jumping_jack",s:3,r:"30s"},
    {x:"plank",s:3,r:"45-60"},{x:"dead_bug",s:3,r:"10-15"},{x:"russian_twist",s:3,r:"20"}]},
  {id:"h5",ar:"راحة وحركة",en:"Rest & Mobility",ic:"🧘",rest:true,items:[]}
];

/* ================= Form media (free-exercise-db, Unlicense) ================= */
const MEDIA_BASE="media/";
const MEDIA_REMOTE="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
const EX_MEDIA={
  bench:"Barbell_Bench_Press_-_Medium_Grip",bench_db:"Dumbbell_Bench_Press",incline_bar:"Barbell_Incline_Bench_Press_-_Medium_Grip",
  incline_db:"Incline_Dumbbell_Press",cable_fly:"Flat_Bench_Cable_Flyes",db_fly:"Dumbbell_Flyes",pushup:"Pushups",
  ohp:"Barbell_Shoulder_Press",ohp_db:"Dumbbell_Shoulder_Press",lateral_raise:"Side_Lateral_Raise",face_pull:"Face_Pull",
  reverse_fly:"Reverse_Flyes",triceps_push:"Triceps_Pushdown",overhead_ext:"Sled_Overhead_Triceps_Extension",
  dip:"Parallel_Bar_Dip",bench_dip:"Bench_Dips",pullup:"Pullups",wide_pullup:"Wide-Grip_Rear_Pull-Up",
  lat_pull:"Wide-Grip_Lat_Pulldown",barbell_row:"Bent_Over_Barbell_Row",cable_row:"Seated_Cable_Rows",
  chest_supported_row:"Dumbbell_Incline_Row",barbell_curl:"Barbell_Curl",db_curl:"Dumbbell_Bicep_Curl",
  hammer_curl:"Hammer_Curls",rope_curl:"Cable_Hammer_Curls_-_Rope_Attachment",squat:"Barbell_Squat",
  front_squat:"Front_Squat_Clean_Grip",goblet:"Goblet_Squat",leg_press:"Leg_Press",leg_extension:"Leg_Extensions",
  bulgarian:"Split_Squats",step_up:"Dumbbell_Step_Ups",rdl:"Romanian_Deadlift",deadlift:"Barbell_Deadlift",
  leg_curl:"Lying_Leg_Curls",nordic:"Seated_Band_Hamstring_Curl",hip_thrust:"Barbell_Hip_Thrust",
  glute_bridge:"Barbell_Glute_Bridge",calf_raise:"Standing_Calf_Raises",calf_seated:"Seated_Calf_Raise",
  plank:"Plank",side_plank:"Side_Bridge",ab_wheel:"Barbell_Ab_Rollout",hanging_leg_raise:"Hanging_Leg_Raise",
  cable_crunch:"Cable_Crunch",russian_twist:"Russian_Twist",treadmill_hiit:"Jogging_Treadmill",
  rowing:"Rowing_Stationary",bike:"Recumbent_Bike",battle_rope:"Battling_Ropes",
  mountain_climber:"Mountain_Climbers",burpee:"Plyo_Push-up",farmer_walk:"Farmers_Walk",
  suitcase_walk:"Rickshaw_Carry",kettlebell_swing:"One-Arm_Kettlebell_Swings",landmine_press:"Landmine_Linear_Jammer",
  floor_press:"Dumbbell_Floor_Press",pike_pushup:"Plyo_Push-up",band_row:"Band_Assisted_Pull-Up",
  band_row_wide:"Band_Pull_Apart",band_face_pull:"Band_Pull_Apart",split_squat:"Split_Squats",
  rdl_db:"Dumbbell_Bicep_Curl",wall_sit:"Bodyweight_Squat",dead_bug:"Crunches",jumping_jack:"Rope_Jumping"
};
function mediaUrl(id){ const s=EX_MEDIA[id]; return s ? MEDIA_BASE+s+".jpg" : ""; }
function mediaRemote(id){ const s=EX_MEDIA[id]; return s ? MEDIA_REMOTE+s+"/0.jpg" : ""; }
function isHomeOk(id){ return HOME_OK.indexOf(id)>=0; }

/* ================= Exercise database (880 exercises) ================= */
const DB_ROWS = window.EX_DB_ROWS || [];
const DB = DB_ROWS.length ? {v:2, count:DB_ROWS.length, rows:DB_ROWS} : (window.EX_DB || null);
const AR = window.EX_AR || null;
const DB_REMOTE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
const LOCAL_SLUGS = {};
Object.keys(EX_MEDIA).forEach(function(k){ const s=EX_MEDIA[k]; if(s) LOCAL_SLUGS[s]=1; });
const MUS_KEY = {chest:"chest", lats:"lats", "middle back":"back", "lower back":"back", back:"back",
  shoulders:"shoulders", traps:"traps", biceps:"biceps", triceps:"triceps", forearms:"forearms",
  quadriceps:"quads", hamstrings:"hams", glutes:"glutes", calves:"calves", abdominals:"core",
  abductors:"abductors", adductors:"adductors", neck:"neck"};
const LEVEL_KEY = {beginner:"beg", intermediate:"mid", expert:"adv"};
const HOME_EQ = ["body only","bands","dumbbell","kettlebells","exercise ball","foam roll","medicine ball","other"];
function dbRows(){ return DB ? DB.rows : []; }
function dbRow(id){ if(!DB) return null; for(let i=0;i<DB.rows.length;i++){ if(DB.rows[i][0]===id) return DB.rows[i]; } return null; }
function dbMediaLocal(slug, i){ if(!slug || !LOCAL_SLUGS[slug]) return ""; return MEDIA_BASE+slug+(i?"-1":"")+".jpg"; }
function dbMediaRemote(slug, i){ return slug ? DB_REMOTE+slug+"/"+(i||0)+".jpg" : ""; }
function dbMuscleKey(m){ return MUS_KEY[m] || "full"; }
function dbLevelLabel(l){ return AR ? AR.label(AR.LEVEL, l, l) : l; }
function dbEquipLabel(e){ return AR ? AR.label(AR.EQUIP, e, e) : e; }
function dbHomeEq(e){ return HOME_EQ.indexOf(e)>=0; }
function dbExercise(id){
  const r=dbRow(id); if(!r) return null;
  const g = AR ? AR.guide(r) : null;
  return {id:id, ar:(g?g.name:r[1]), en:r[1], m:dbMuscleKey(r[5]),
    rest:(AR?parseInt(AR.restFor(r[2]),10):90), tempo:(AR?AR.tempoFor(r[7]):"2-1-2"),
    n_ar:(g?g.steps.join(" \u2022 "):""), n_en:(r.slice(10).join(" ")), alt:[], lvl:(LEVEL_KEY[r[2]]||"mid"),
    eq:(dbHomeEq(r[4])?"home":"gym"), db:true, slug:r[9], row:r};
}
const LIB = [];
if(DB){
  DB.rows.forEach(function(r){
    const e = dbExercise(r[0]);
    if(e){ EX[r[0]] = e; LIB.push(e); }
  });
}

const WARMUP = [
{ar:"مشي سريع أو دراجة ٣ دقائق",en:"Brisk walk or bike for 3 minutes"},
{ar:"دوران المفاصل: رقبة، كتف، ورك — ١٠ مرات",en:"Joint rotations: neck, shoulders, hips — x10"},
{ar:"Cat-Cow لتليين العمود الفقري — ١٠ مرات",en:"Cat-Cow spinal mobility — x10"},
{ar:"Band pull-apart — ١٥ تكرارًا",en:"Band pull-aparts — x15"},
{ar:"سكوات بوزن الجسم — ١٥ تكرارًا",en:"Bodyweight squat — x15"},
{ar:"ضغط أرضي — ١٠ تكرارات",en:"Push-ups — x10"},
{ar:"مجموعتان تدريجيتان للتمرين الأساسي",en:"Two ramp-up sets of your first compound lift"}
];

const MOBILITY = [
{ar:"تمدد مربّط الورك ٣٠ ثانية لكل جانب",en:"Hip flexor stretch — 30s each side"},
{ar:"تمدد المأبضية ٣٠ ثانية لكل جانب",en:"Hamstring stretch — 30s each side"},
{ar:"فتحة الصدر ٣٠ ثانية",en:"Doorway chest opener — 30s"},
{ar:"لفّ الظهر على العجلة ٥ دقائق",en:"Foam roll the back — 5 min"},
{ar:"تنفّس عميق دقيقتان (٤-٧-٨)",en:"Deep breathing — 2 min (4-7-8)"}
];

function fd(id, ar, en, kcal, p, c, f, cat, src){
  return {id:id, ar:ar, en:en, kcal:kcal, p:p, c:c, f:f, cat:cat, src:src||"USDA FDC"};
}
const FOODS = [
fd("chicken_breast","صدور دجاج","Chicken breast",165,31,0,3.6,"protein"),
fd("chicken_thigh","فخذ دجاج","Chicken thigh",209,26,0,10.9,"protein"),
fd("chicken_leg","ساق دجاج","Chicken leg",172,24,0,7.2,"protein"),
fd("beef_mince","لحم مفروم","Lean minced beef",176,26,0,7.6,"protein"),
fd("steak","ستيك بقري","Beef steak",250,26,0,15,"protein"),
fd("salmon","سلمون","Salmon",208,20,0,13,"protein"),
fd("white_fish","سمك أبيض","White fish",96,20,0,1,"protein"),
fd("tuna","تونة معلبة","Tuna in water",116,26,0,1,"protein"),
fd("shrimp","روبيان","Shrimp",99,24,0.2,0.3,"protein"),
fd("egg","بيضة كاملة","Whole egg",143,13,1.1,9.5,"protein"),
fd("egg_white","بياض بيضة","Egg white",52,11,0.7,0.2,"protein"),
fd("whey","بروتين واي","Whey protein",380,75,8,5,"protein"),
fd("tofu","صويا","Tofu",144,17,3,8.7,"protein"),
fd("tempeh","تيمبي","Tempeh",192,20,8,11,"protein"),
fd("greek_yogurt","لبن يوناني","Greek yogurt",59,10,3.6,0.4,"dairy"),
fd("yogurt","لبن رائب","Plain yogurt",61,3.5,4.7,2.5,"dairy"),
fd("cottage","جبن قريش","Cottage cheese",98,11,3.4,4.3,"dairy"),
fd("cheddar","جبن شيدر","Cheddar cheese",403,25,1.3,33,"dairy"),
fd("feta","جبن فيتا","Feta cheese",264,14,4,21,"dairy"),
fd("milk","حليب كامل الدسم","Whole milk",61,3.2,4.8,3.3,"dairy"),
fd("soy_milk","حليب الصويا","Soy milk",43,3.3,4.9,1.8,"dairy"),
fd("oats","شوفان","Rolled oats",379,13,68,6.5,"grains"),
fd("white_rice","أرز أبيض","White rice (cooked)",130,2.7,28,0.3,"grains"),
fd("brown_rice","أرز بني","Brown rice (cooked)",112,2.6,24,0.9,"grains"),
fd("bulgur","برغل","Bulgur (cooked)",83,3.1,19,0.2,"grains"),
fd("pasta","معكرونة","Pasta (cooked)",158,5.8,31,0.9,"grains"),
fd("quinoa","كينوا","Quinoa (cooked)",120,4.4,21,1.9,"grains"),
fd("bread","خبز أبيض","White bread",265,9,49,3.2,"grains"),
fd("whole_bread","خبز أسمر","Wholegrain bread",247,13,41,3.4,"grains"),
fd("potato","بطاطس","Potato (boiled)",87,2,20,0.1,"grains"),
fd("sweet_potato","بطاطا حلوة","Sweet potato",86,1.6,20,0.1,"grains"),
fd("couscous","كسكس","Couscous (cooked)",112,3.8,23,0.2,"grains"),
fd("lentil","عدس","Lentils (cooked)",116,9,20,0.4,"legume"),
fd("red_lentil","عدس أحمر","Red lentils",116,9,20,0.4,"legume"),
fd("chickpea","حمص","Chickpeas (cooked)",164,8.9,27,2.6,"legume"),
fd("hummus","حمص بالطحينة","Hummus",166,7.9,14,9.6,"legume"),
fd("broccoli","بروكلي","Broccoli",34,2.8,7,0.4,"veg"),
fd("spinach","سبانخ","Spinach",23,2.9,3.6,0.4,"veg"),
fd("salad","سلطة","Mixed salad",15,1.2,3,0.2,"veg"),
fd("tomato","طماطم","Tomato",18,0.9,3.9,0.2,"veg"),
fd("cucumber","خيار","Cucumber",15,0.7,3.6,0.1,"veg"),
fd("green_beans","فاصولياء خضراء","Green beans",31,1.8,7,0.2,"veg"),
fd("carrot","جزر","Carrot",41,0.9,10,0.2,"veg"),
fd("pepper","فلفل ألوان","Bell pepper",31,1,6,0.3,"veg"),
fd("mushroom","فطر","Mushrooms",22,3.1,3.3,0.3,"veg"),
fd("avocado","أفوكادو","Avocado",160,2,8.5,15,"fat"),
fd("olive_oil","زيت زيتون","Olive oil",884,0,0,100,"fat"),
fd("butter","زبدة","Butter",717,0.9,0.1,81,"fat"),
fd("peanut_butter","زبدة فول سوداني","Peanut butter",588,25,20,50,"fat"),
fd("tahini","طحينة","Tahini",595,17,21,54,"fat"),
fd("mayo","مايونيز","Mayonnaise",680,1,1,75,"fat"),
fd("almond","لوز","Almonds",579,21,22,50,"fat"),
fd("walnut","جوز","Walnuts",654,15,14,65,"fat"),
fd("cashew","كاجو","Cashews",553,18,30,44,"fat"),
fd("pistachio","فستق","Pistachios",560,20,27,45,"fat"),
fd("banana","موز","Banana",89,1.1,23,0.3,"fruit"),
fd("apple","تفاح","Apple",52,0.3,14,0.2,"fruit"),
fd("orange","برتقال","Orange",47,0.9,12,0.1,"fruit"),
fd("blueberry","توت أزرق","Blueberries",57,0.7,14,0.3,"fruit"),
fd("strawberry","فراولة","Strawberries",32,0.7,7.7,0.3,"fruit"),
fd("dates","تمر","Dates",277,1.8,75,0.2,"fruit"),
fd("raisin","زبيب","Raisins",299,3.1,79,0.5,"fruit"),
fd("honey","عسل","Honey",304,0.3,82,0,"fruit"),
fd("sugar","سكر","Sugar",387,0,100,0,"fruit"),
fd("dark_choc","شوكولاتة داكنة","Dark chocolate 85%",598,8,46,43,"fruit")
];
const FOOD_MAP={}; FOODS.forEach(function(f){FOOD_MAP[f.id]=f;});

const MEAL_PLAN = [
[{n:"breakfast",i:[{f:"egg",g:150},{f:"whole_bread",g:80},{f:"avocado",g:60},{f:"tomato",g:80}]},
 {n:"lunch",i:[{f:"beef_mince",g:150},{f:"brown_rice",g:150},{f:"green_beans",g:150},{f:"olive_oil",g:10}]},
 {n:"snack",i:[{f:"apple",g:150},{f:"almond",g:25}]},
 {n:"dinner",i:[{f:"salmon",g:150},{f:"quinoa",g:150},{f:"spinach",g:150},{f:"olive_oil",g:8}]}],
[{n:"breakfast",i:[{f:"greek_yogurt",g:250},{f:"oats",g:40},{f:"honey",g:10},{f:"strawberry",g:100}]},
 {n:"lunch",i:[{f:"chicken_thigh",g:150},{f:"bulgur",g:150},{f:"tomato",g:100},{f:"salad",g:100}]},
 {n:"snack",i:[{f:"banana",g:120},{f:"whey",g:25}]},
 {n:"dinner",i:[{f:"lentil",g:200},{f:"whole_bread",g:60},{f:"cucumber",g:100},{f:"tahini",g:15}]}],
[{n:"breakfast",i:[{f:"egg",g:150},{f:"potato",g:150},{f:"olive_oil",g:8},{f:"tomato",g:80}]},
 {n:"lunch",i:[{f:"tuna",g:180},{f:"white_rice",g:150},{f:"salad",g:150},{f:"chickpea",g:80}]},
 {n:"snack",i:[{f:"cottage",g:200},{f:"walnut",g:15}]},
 {n:"dinner",i:[{f:"chicken_breast",g:160},{f:"sweet_potato",g:200},{f:"broccoli",g:150},{f:"olive_oil",g:8}]}],
[{n:"breakfast",i:[{f:"whole_bread",g:90},{f:"peanut_butter",g:25},{f:"banana",g:100},{f:"honey",g:10}]},
 {n:"lunch",i:[{f:"tofu",g:200},{f:"quinoa",g:150},{f:"spinach",g:150},{f:"olive_oil",g:10}]},
 {n:"snack",i:[{f:"dates",g:60},{f:"orange",g:150}]},
 {n:"dinner",i:[{f:"steak",g:150},{f:"potato",g:200},{f:"salad",g:150},{f:"olive_oil",g:8}]}],
[{n:"breakfast",i:[{f:"soy_milk",g:300},{f:"oats",g:50},{f:"peanut_butter",g:20},{f:"blueberry",g:80}]},
 {n:"lunch",i:[{f:"chickpea",g:200},{f:"bulgur",g:150},{f:"cucumber",g:100},{f:"tomato",g:100},{f:"olive_oil",g:10}]},
 {n:"snack",i:[{f:"greek_yogurt",g:200},{f:"pistachio",g:20}]},
 {n:"dinner",i:[{f:"chicken_breast",g:170},{f:"pasta",g:150},{f:"salad",g:150},{f:"olive_oil",g:8}]}],
[{n:"breakfast",i:[{f:"egg",g:100},{f:"avocado",g:70},{f:"whole_bread",g:70}]},
 {n:"lunch",i:[{f:"chickpea",g:150},{f:"tuna",g:100},{f:"salad",g:150},{f:"olive_oil",g:10}]},
 {n:"snack",i:[{f:"dark_choc",g:20},{f:"dates",g:40}]},
 {n:"dinner",i:[{f:"chicken_thigh",g:150},{f:"bulgur",g:150},{f:"broccoli",g:150},{f:"olive_oil",g:8}]}],
[{n:"breakfast",i:[{f:"egg",g:150},{f:"greek_yogurt",g:150},{f:"honey",g:10},{f:"oats",g:40}]},
 {n:"lunch",i:[{f:"salmon",g:150},{f:"quinoa",g:150},{f:"salad",g:150},{f:"olive_oil",g:10}]},
 {n:"snack",i:[{f:"apple",g:150},{f:"cashew",g:20}]},
 {n:"dinner",i:[{f:"chicken_thigh",g:150},{f:"bulgur",g:150},{f:"broccoli",g:150},{f:"olive_oil",g:8}]}]
];

const SWAPS = {
breakfast:{ar:["بيض أو شوفان","لبن يوناني أو عصير","خبز أسمر أو بيض","سموذي أو شوفان"],en:["Eggs or oats","Greek yogurt or juice","Wholegrain bread or eggs","Smoothie or oats"]},
lunch:{ar:["دجاج أو تونة","أرز أو برغل أو كينوا","سلطة أو خضار مشوية","حمص أو عدس"],en:["Chicken or tuna","Rice, bulgur or quinoa","Salad or roasted veg","Chickpeas or lentils"]},
snack:{ar:["زبدة فول سوداني أو لوز","زبادي أو حليب","فاكهة أو تمر","بروتين واي أو جبن قريش"],en:["Peanut butter or almonds","Yogurt or milk","Fruit or dates","Whey or cottage cheese"]},
dinner:{ar:["سمك أو دجاج","كربوهيدرات أو سلطة","خضار مشوية أو سلطة","زيت زيتون أو طحينة"],en:["Fish or chicken","Carbs or salad","Roasted veg or salad","Olive oil or tahini"]}
};

const ACHIEVEMENTS = [
{id:"first",ic:"🌱",ar:"الخطوة الأولى",en:"First Step",dar:"أكملت أول تمرين مسجّل",den:"Completed your first logged exercise"},
{id:"streak3",ic:"🔥",ar:"ثلاثة أيام",en:"3-Day Streak",dar:"تدربت ثلاثة أيام متتالية",den:"Trained three days in a row"},
{id:"streak7",ic:"⚡",ar:"أسبوع متواصل",en:"7-Day Streak",dar:"تدربت سبعة أيام متتالية",den:"Trained seven days in a row"},
{id:"w1",ar:"🏁",ar2:"",en:"Week One Done",dar:"أنهيت الأسبوع الأول كاملًا",den:"Completed all of week 1"},
{id:"w4",ic:"🏆",ar:"البرنامج كامل",en:"Full Program",dar:"أنهيت الأسبوع الرابع",den:"Completed week 4 of the program"},
{id:"vol50k",ic:"🔋",ar:"حجم ٥٠ ألف",en:"50k Volume",dar:"تجاوز حجم التدريب ٥٠٬٠٠٠ وحدة",den:"Passed 50,000 training volume"},
{id:"protein",ic:"🥩",ar:"بروتين ١٠٠ جم",en:"100g Protein Day",dar:"حققت ١٠٠ جم بروتين في يوم",den:"Hit 100 g of protein in one day"},
{id:"log5",ic:"📝",ar:"متّسق",en:"Consistent",dar:"سجّلت خمسة قراءات للوزن",den:"Logged five weight entries"},
{id:"meals",ic:"🥗",ar:"أسبوع تغذية",en:"Meal Plan Week",dar:"سجّلت وجباتك طوال سبعة أيام",den:"Logged meals for seven days"},
{id:"hydrate",ic:"💧",ar:"ترطيب كامل",en:"Fully Hydrated",dar:"شربت هدف الماء اليومي",den:"Hit your daily water goal"},
{id:"master",ic:"💪",ar:"سيّد الصالة",en:"Gym Master",dar:"أكملت ٣٠ تمرينًا مسجلًا",den:"Completed 30 logged exercises"},
{id:"photo",ic:"📸",ar:"عين الطاهي",en:"Food Photographer",dar:"حلّلت ٥ صور وجبات بالذكاء الاصطناعي",den:"Analysed 5 meal photos with AI"}
];

const TIPS = [
{ar:"ابدأ بـ ٥ دقائق فقط — الدافع يأتي بعد البداية.",en:"Start with just five minutes — motivation follows action."},
{ar:"نم ٧–٩ ساعات: النوم يحدد التعافي ونمو العضلة.",en:"Sleep 7–9 hours: recovery and growth happen while you sleep."},
{ar:"اشرب كوب ماء قبل كل تمرين بنصف ساعة.",en:"Drink a glass of water 30 minutes before training."},
{ar:"لا تقيس الوزن يوميًا — مرة كل أسبوعين تكفي.",en:"Weigh in every two weeks, not daily — water swings mislead."},
{ar:"نصف الصفيحة خضار، ربع بروتين، ربع كربوهيدرات.",en:"Half the plate vegetables, quarter protein, quarter carbs."},
{ar:"سجّل أوزانك — السجل أصدق من الذاكرة.",en:"Log your loads — the log beats your memory."},
{ar:"التمارين المركّبة أولًا ثم العزل.",en:"Compounds first, isolation after."},
{ar:"احمِ المفاصل بحرّكها أولًا ثم شُدّها بعد التمرين.",en:"Warm the joints before, and stretch them after."},
{ar:"عجز ٢٠٪ كافٍ؛ العجز الأكبر يخفض الأداء.",en:"A 20% deficit is enough; bigger cuts cost performance."},
{ar:"الاستمرارية أهم من الكمال في أسبوع واحد.",en:"Consistency beats perfection in any single week."}
];

/* Health Connect / watch bridge field mapping */
const HEALTH_FIELDS = [
  {id:"steps",ar:"الخطوات",en:"Steps",ic:"👟",unit:"count"},
  {id:"sleep",ar:"النوم",en:"Sleep",ic:"😴",unit:"minutes"},
  {id:"activeMinutes",ar:"دقائق النشاط",en:"Active minutes",ic:"⚡",unit:"minutes"},
  {id:"restingHr",ar:"نبض الراحة",en:"Resting HR",ic:"❤️",unit:"bpm"},
  {id:"weight",ar:"الوزن",en:"Weight",ic:"⚖️",unit:"kg"},
  {id:"distance",ar:"المسافة",en:"Distance",ic:"📍",unit:"km"},
  {id:"calories",ar:"سعرات النشاط",en:"Activity energy",ic:"🔥",unit:"kcal"}
];

return {MUSCLE:MUSCLE, EX:EX, DAYS:DAYS, WARMUP:WARMUP, MOBILITY:MOBILITY,
        FOODS:FOODS, FOOD_MAP:FOOD_MAP, MEAL_PLAN:MEAL_PLAN, SWAPS:SWAPS,
        ACHIEVEMENTS:ACHIEVEMENTS, TIPS:TIPS, HEALTH_FIELDS:HEALTH_FIELDS,
        HOME_DAYS:HOME_DAYS, HOME_OK:HOME_OK, EX_MEDIA:EX_MEDIA, mediaUrl:mediaUrl, mediaRemote:mediaRemote, isHomeOk:isHomeOk,
        EX_DB:DB, EX_AR:AR, LIB:LIB, dbRows:dbRows, dbRow:dbRow, dbExercise:dbExercise,
        dbMediaLocal:dbMediaLocal, dbMediaRemote:dbMediaRemote, dbLevelLabel:dbLevelLabel,
        dbEquipLabel:dbEquipLabel, dbMuscleKey:dbMuscleKey, dbHomeEq:dbHomeEq};
})();
