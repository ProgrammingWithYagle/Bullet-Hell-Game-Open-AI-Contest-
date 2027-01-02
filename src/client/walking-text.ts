import type { BossCue } from '../shared/boss-director.ts';
import { districtRules as rules } from '../shared/walking-district.ts';
import type { Vec } from '../shared/protocol.ts';
import { streetHit } from '../shared/walking-floor.ts';
type Words = [
  guide: string,
  clear: string,
  exit: string,
  marked: string,
  open: string,
  aim: string,
  breakOrPass: string,
];
const words: Record<string, Words> = {
  en: [
    'Stay off the foundations as the buildings rise. Leave the crossed streets before their borders fill. Destroy a building to cancel strikes with its seal. The central bell takes {base}× damage for {time} s. Each building destroyed adds {extra} s and raises the multiplier by {step} for everyone.',
    'Leave the foundations.',
    'Dodge the crossed streets!',
    'Break the marked building.',
    'Hit the bell!',
    'Attack the District.',
    'Break the buildings or go around.',
  ],
  ar: [
    'ابتعد عن الأساسات عند ارتفاع المباني. غادر الشوارع المعلّمة بعلامات × قبل امتلاء حدودها. اهدم مبنى لإلغاء الضربات التي تحمل ختمه. يتلقّى الجرس الأوسط ضررًا مضاعفًا بمقدار {base}× لمدة {time} ث. كل مبنى يُهدم يزيد المدة {extra} ث والمضاعف {step} للجميع.',
    'ابتعد عن الأساسات.',
    'غادر الشوارع المعلّمة بعلامات ×!',
    'اهدم المبنى المعلّم.',
    'اضرب الجرس!',
    'هاجم الحيّ.',
    'اهدم المباني أو التفّ حولها.',
  ],
  bn: [
    'দালান উঠলে ভিত থেকে সরে যাও। কিনারা ভরে যাওয়ার আগেই × চিহ্নিত রাস্তা ছাড়ো। দালান ভাঙলে তার সিল দেওয়া আঘাত থামে। মাঝের ঘণ্টায় {time} সেকেন্ডের জন্য {base}× ক্ষতি হয়। প্রতিটি দালান ভাঙলে সবার জন্য সময় {extra} সেকেন্ড আর ক্ষতির গুণক {step} বাড়ে।',
    'ভিত থেকে সরে যাও।',
    '× চিহ্নিত রাস্তা ছাড়ো!',
    'চিহ্নিত দালান ভাঙো।',
    'ঘণ্টায় আঘাত করো!',
    'জেলায় আক্রমণ করো।',
    'দালান ভাঙো বা পাশ দিয়ে যাও।',
  ],
  de: [
    'Meide die Fundamente, wenn die Häuser aufsteigen. Verlasse Straßen mit Kreuzen, bevor sich ihr Rand füllt. Zerstöre ein Haus, um Schläge mit seinem Siegel zu stoppen. Die Glocke in der Mitte erleidet {time} s lang {base}× Schaden. Jedes zerstörte Haus gibt allen {extra} s mehr und erhöht den Faktor um {step}.',
    'Raus aus den Fundamenten.',
    'Raus aus den markierten Straßen!',
    'Zerstöre das markierte Haus.',
    'Triff die Glocke!',
    'Greif den Bezirk an.',
    'Zerstöre oder umgehe die Häuser.',
  ],
  es: [
    'Aléjate de los cimientos cuando suban los edificios. Sal de las calles con cruces antes de que se llenen los bordes. Derriba un edificio para anular los golpes con su sello. La campana central recibe {base}× de daño durante {time} s. Cada derribo añade {extra} s y sube el multiplicador en {step} para todo el equipo.',
    'Aléjate de los cimientos.',
    '¡Sal de las calles con cruces!',
    'Derriba el edificio marcado.',
    '¡Golpea la campana!',
    'Ataca al distrito.',
    'Derriba o rodea los edificios.',
  ],
  fr: [
    'Écartez-vous des fondations quand les bâtiments se soulèvent. Quittez les rues marquées de croix avant que leurs bords se remplissent. Détruire un bâtiment annule les frappes qui portent son sceau. La cloche centrale subit {base}× les dégâts pendant {time} s. Chaque démolition ajoute {extra} s et augmente le multiplicateur de {step} pour tous.',
    'Quittez les fondations.',
    'Sortez des rues marquées de croix !',
    'Détruisez le bâtiment marqué.',
    'Frappez la cloche !',
    'Attaquez le quartier.',
    'Détruisez ou contournez les bâtiments.',
  ],
  hi: [
    'इमारतें उठते समय नींव से दूर रहें। किनारे भरने से पहले × चिह्न वाली सड़कों से हटें। इमारत गिराने पर उसकी मुहर वाले वार रुक जाते हैं। बीच की घंटी को {time} सेकंड तक {base}× क्षति होती है। हर इमारत गिराने पर सबके लिए समय {extra} सेकंड और क्षति का गुणक {step} बढ़ता है।',
    'नींव से दूर हटें।',
    '× वाली सड़कों से हटें!',
    'चिह्नित इमारत गिराएँ।',
    'घंटी पर वार करें!',
    'ज़िले पर हमला करें।',
    'इमारतें गिराएँ या किनारे से जाएँ।',
  ],
  id: [
    'Jauhi fondasi saat gedung terangkat. Tinggalkan jalan bertanda silang sebelum tepinya penuh. Hancurkan gedung untuk membatalkan serangan dengan lambang yang sama. Lonceng tengah menerima {base}× kerusakan selama {time} dtk. Setiap gedung yang hancur menambah {extra} dtk dan menaikkan pengali sebesar {step} untuk seluruh tim.',
    'Jauhi fondasi.',
    'Keluar dari jalan bertanda silang!',
    'Hancurkan gedung bertanda.',
    'Serang lonceng!',
    'Serang distrik.',
    'Hancurkan atau lewati gedung.',
  ],
  ja: [
    '建物がせり上がる前に土台から離れよう。縁が満ちる前に×印の通りを出る。建物を壊すと同じ紋章の攻撃が止まる。中央の鐘は{time}秒間、被ダメージが{base}倍になる。建物を1棟壊すごとに、全員の攻撃チャンスが{extra}秒延び、倍率が{step}上がる。',
    '土台から離れよう。',
    '×印の通りから出よう！',
    '印のある建物を壊そう。',
    '鐘を攻撃！',
    '街区を攻撃しよう。',
    '建物を壊すか、回り込もう。',
  ],
  ko: [
    '건물이 솟기 전에 기초에서 벗어나세요. 테두리가 차기 전에 × 표시가 있는 거리를 피하세요. 건물을 부수면 같은 문양의 공격이 취소됩니다. 중앙 종은 {time}초 동안 {base}배의 피해를 받습니다. 건물을 하나 부술 때마다 모두에게 시간이 {extra}초 늘고 배율이 {step}만큼 오릅니다.',
    '기초에서 벗어나세요.',
    '× 표시가 있는 거리를 피하세요!',
    '표시된 건물을 부수세요.',
    '종을 공격하세요!',
    '구역을 공격하세요.',
    '건물을 부수거나 돌아가세요.',
  ],
  'pt-BR': [
    'Saia das fundações quando os prédios subirem. Deixe as ruas com cruzes antes que as bordas se preencham. Derrube um prédio para cancelar os ataques com o selo dele. O sino central recebe {base}× de dano por {time} s. Cada prédio destruído dá mais {extra} s e aumenta o multiplicador em {step} para toda a equipe.',
    'Saia das fundações.',
    'Saia das ruas com cruzes!',
    'Derrube o prédio marcado.',
    'Acerte o sino!',
    'Ataque o distrito.',
    'Derrube ou contorne os prédios.',
  ],
  ru: [
    'Отойдите от фундамента, когда дома поднимаются. Покиньте улицы с крестами, пока контур не заполнился. Разрушьте дом, чтобы отменить удары с его печатью. Центральный колокол получает урон ×{base} в течение {time} с. Каждый снос добавляет {extra} с и повышает множитель на {step} для всей команды.',
    'Уйдите с фундамента.',
    'Уйдите с улиц с крестами!',
    'Разрушьте отмеченный дом.',
    'Бейте по колоколу!',
    'Атакуйте район.',
    'Разрушьте дома или обойдите их.',
  ],
  ur: [
    'عمارتیں اٹھتے وقت بنیادوں سے دور رہیں۔ کنارے بھرنے سے پہلے × والی سڑکوں سے ہٹ جائیں۔ عمارت گرانے سے اس کی مہر والے وار رک جاتے ہیں۔ بیچ کی گھنٹی کو {time} سیکنڈ تک {base} گنا نقصان ہوتا ہے۔ ہر عمارت گرانے سے سب کے لیے وقت میں {extra} سیکنڈ اور نقصان کے ضارب میں {step} کا اضافہ ہوتا ہے۔',
    'بنیادوں سے ہٹیں۔',
    '× والی سڑکوں سے ہٹیں!',
    'نشان زدہ عمارت گرائیں۔',
    'گھنٹی پر وار کریں!',
    'ضلعے پر حملہ کریں۔',
    'عمارتیں گرائیں یا گھوم کر جائیں۔',
  ],
  'zh-Hans': [
    '楼房升起前离开地基。边框填满前，撤出带叉号的街道。摧毁楼房可取消带有相同印记的攻击。中央的钟会在 {time} 秒内受到 {base} 倍伤害。每摧毁一栋楼，全队的攻击机会就延长 {extra} 秒，伤害倍率提高 {step}。',
    '离开地基。',
    '撤出带叉号的街道！',
    '摧毁有印记的楼房。',
    '攻击钟！',
    '攻击街区。',
    '摧毁或绕过楼房。',
  ],
  'zh-Hant': [
    '樓房升起前離開地基。邊框填滿前，撤出帶叉號的街道。摧毀樓房可取消帶有相同印記的攻擊。中央的鐘會在 {time} 秒內受到 {base} 倍傷害。每摧毀一棟樓，全隊的攻擊機會就延長 {extra} 秒，傷害倍率提高 {step}。',
    '離開地基。',
    '撤出帶叉號的街道！',
    '摧毀有印記的樓房。',
    '攻擊鐘！',
    '攻擊街區。',
    '摧毀或繞過樓房。',
  ],
};
const names = (locale: string) => (Object.hasOwn(words, locale) ? words[locale] : words.en);
const formats = new Map<string, (n: number) => string>();
function digits(locale: string) {
  const code = Object.hasOwn(words, locale) ? locale : 'en';
  const cached = formats.get(code);
  if (cached) return cached;
  const n = new Intl.NumberFormat(code).format;
  formats.set(code, n);
  return n;
}

export function walkingGuide(locale: string) {
  const n = digits(locale);
  return names(locale)[0]
    .replace('{base}', n(rules.base))
    .replace('{time}', n(rules.duration))
    .replace('{extra}', n(rules.extra))
    .replace('{step}', n(rules.bonus));
}
export function walkingHint(locale: string, now: number, cues: readonly BossCue[], actor?: Vec) {
  const [, clear, exit, marked, open, aim, pass] = names(locale);
  let warning = 0,
    foundation = false,
    buildings = false,
    multiplier = 0;
  for (const q of cues) {
    if (!('until' in q) || now >= q.until) continue;
    if (q.kind === 'endless-paving' && now >= q.at && now < q.strike) {
      if (!actor || streetHit(q.boxes, actor, actor, 13)) return exit;
      warning = q.source;
    }
    if (q.kind !== 'endless-prop' || q.health <= 0) continue;
    if (q.role === 'core' && now >= q.at) multiplier = rules.base + rules.bonus * q.index;
    if (q.role === 'block') {
      if (now >= q.at) buildings = true;
      else if (
        !actor ||
        (Math.abs(actor.x - q.x) <= q.width / 2 + 13 && Math.abs(actor.y - q.y) <= q.height / 2 + 13)
      )
        foundation = true;
    }
  }
  if (foundation) return clear;
  if (multiplier) return open + ' · ' + digits(locale)(multiplier) + '×';
  if (warning && buildings) return marked;
  return buildings ? pass : aim;
}
