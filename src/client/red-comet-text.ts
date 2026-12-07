import type { BossCue } from '../shared/boss-director.ts';
import type { CometCue } from '../shared/red-comet.ts';

type Help = readonly [route: string, dispatch: string, opening: string, reserve: string];
const help: Record<string, Help> = {
  en: ['Move to the green circle. The three numbered dashes leave trails that cool in order.',
    'When the first trail cools, hold Interact in the marked ring. The team can deal extra damage, and the first return is cancelled in advanced forms.',
    'Strike while Red Comet is open.', 'The last Crazed dash has its own warning. Watch the green circle.'],
  ar: ['تحرّك إلى الدائرة الخضراء. تترك الاندفاعات الثلاث المرقّمة مسارات تبرد بالترتيب.',
    'عندما يبرد المسار الأول، اضغط مطولاً على زر التفاعل داخل الحلقة المحددة. يستطيع الفريق إلحاق ضرر إضافي، وتُلغى العودة الأولى في الأطوار المتقدمة.',
    'هاجم المذنب الأحمر خلال فترة انكشافه.', 'للاندفاع الأخير في طور الجنون تحذير مستقل. راقب الدائرة الخضراء.'],
  bn: ['সবুজ বৃত্তে যান। নম্বর দেওয়া তিনটি ঝাঁপের পথ ক্রমান্বয়ে ঠান্ডা হয়।',
    'প্রথম পথ ঠান্ডা হলে চিহ্নিত বলয়ের ভেতর ইন্টারঅ্যাক্ট চেপে ধরুন। দল বাড়তি ক্ষতি করতে পারবে, আর উন্নত রূপের প্রথম ফিরতি ঝাঁপ বাতিল হবে।',
    'লাল ধূমকেতুর প্রতিরক্ষা খোলা থাকতেই আঘাত করুন।', 'উন্মত্ত রূপের শেষ ঝাঁপের আলাদা সতর্কতা আছে। সবুজ বৃত্তটি দেখুন।'],
  de: ['Lauf zum grünen Kreis. Die Spuren der drei nummerierten Sprints kühlen der Reihe nach ab.',
    'Sobald die erste Spur abkühlt, halte im markierten Ring Interagieren gedrückt. Das Team verursacht mehr Schaden, und bei stärkeren Formen fällt der erste Rücklauf aus.',
    'Greif an, solange der Rote Komet verwundbar ist.', 'Der letzte Sprint der wahnsinnigen Form wird eigens angekündigt. Achte auf den grünen Kreis.'],
  es: ['Ve al círculo verde. Las tres embestidas numeradas dejan rastros que se enfrían por orden.',
    'Cuando se enfríe el primer rastro, mantén pulsado Interactuar dentro del anillo marcado. El equipo inflige más daño y se cancela el primer regreso en las formas avanzadas.',
    'Ataca mientras el Cometa Rojo esté expuesto.', 'La última embestida de la forma enloquecida tiene su propio aviso. Fíjate en el círculo verde.'],
  fr: ['Rejoignez le cercle vert. Les trois charges numérotées laissent des traces qui refroidissent dans l’ordre.',
    'Lorsque la première trace refroidit, maintenez Interagir dans l’anneau marqué. L’équipe inflige plus de dégâts et le premier retour des formes avancées est annulé.',
    'Frappez tant que la Comète rouge est vulnérable.', 'La dernière charge de la forme démente a son propre avertissement. Repérez le cercle vert.'],
  hi: ['हरे घेरे में जाएँ। तीन क्रमांकित धावों के रास्ते बारी-बारी से ठंडे होते हैं।',
    'पहला रास्ता ठंडा होने पर चिह्नित घेरे में इंटरैक्ट दबाए रखें। दल ज़्यादा नुकसान कर सकता है और उन्नत रूपों की पहली वापसी रुकती है।',
    'लाल धूमकेतु की रक्षा खुली हो, तब वार करें।', 'उन्मत्त रूप की आख़िरी धाव की अलग चेतावनी है। हरे घेरे पर नज़र रखें।'],
  id: ['Pindah ke lingkaran hijau. Jejak ketiga terjangan bernomor mendingin secara berurutan.',
    'Saat jejak pertama dingin, tahan Interaksi di cincin bertanda. Tim dapat memberi kerusakan tambahan dan terjangan balik pertama pada wujud tingkat lanjut batal.',
    'Serang saat Komet Merah terbuka.', 'Terjangan terakhir wujud kalap punya peringatan tersendiri. Perhatikan lingkaran hijau.'],
  ja: ['緑の円に移動してください。番号付きの三回の突進は、通った順に冷める軌跡を残します。',
    '最初の軌跡が冷めたら、印の輪の中でインタラクトを長押しします。味方全員のダメージが増え、上位形態では最初の折り返しが中止されます。',
    '赤い彗星に隙がある間に攻撃してください。', '狂乱形態の最後の突進には別の予告があります。緑の円を確認してください。'],
  ko: ['초록색 원으로 이동하세요. 번호가 붙은 세 번의 돌진이 남긴 자국은 순서대로 식습니다.',
    '첫 자국이 식으면 표시된 고리 안에서 상호작용을 길게 누르세요. 팀의 피해량이 늘고 상위 형태의 첫 복귀 돌진이 취소됩니다.',
    '붉은 혜성이 빈틈을 보일 때 공격하세요.', '광란 형태의 마지막 돌진에는 별도 예고가 있습니다. 초록색 원을 확인하세요.'],
  'pt-BR': ['Vá para o círculo verde. As três investidas numeradas deixam rastros que esfriam em ordem.',
    'Quando o primeiro rastro esfriar, segure Interagir dentro do anel marcado. A equipe causa dano extra e o primeiro retorno das formas avançadas é cancelado.',
    'Ataque enquanto o Cometa Vermelho estiver exposto.', 'A última investida da forma enlouquecida tem seu próprio aviso. Observe o círculo verde.'],
  ru: ['Перейдите в зелёный круг. Следы трёх пронумерованных рывков остывают по очереди.',
    'Когда первый след остынет, удерживайте кнопку взаимодействия внутри отмеченного кольца. Команда нанесёт больше урона, а первый обратный рывок усиленных форм отменится.',
    'Атакуйте, пока Красная Комета уязвима.', 'У последнего рывка безумной формы отдельное предупреждение. Следите за зелёным кругом.'],
  ur: ['سبز دائرے میں جائیں۔ تین نمبر وار جھپٹوں کے نشان باری باری ٹھنڈے ہوں گے۔',
    'پہلا نشان ٹھنڈا ہو تو نشان زدہ حلقے میں تعامل کا بٹن دبائے رکھیں۔ ٹیم اضافی نقصان پہنچا سکتی ہے اور طاقتور شکلوں کی پہلی واپسی رک جاتی ہے۔',
    'سرخ دمدار ستارے کی دفاعی کمزوری کے دوران وار کریں۔', 'جنونی شکل کے آخری جھپٹے کی الگ تنبیہ ہے۔ سبز دائرے پر نظر رکھیں۔'],
  'zh-Hans': ['移动到绿色圆圈。三段带编号的冲刺会留下按顺序冷却的轨迹。',
    '第一条轨迹冷却后，在标记的圆环内按住互动键。全队可造成额外伤害，高阶形态的第一次折返会被取消。',
    '趁红色彗星露出破绽时攻击。', '狂乱形态的最后一段冲刺有独立预警。留意绿色圆圈。'],
  'zh-Hant': ['移動到綠色圓圈。三段有編號的衝刺會留下依序冷卻的軌跡。',
    '第一條軌跡冷卻後，在標記的圓環內按住互動鍵。全隊可造成額外傷害，高階形態的第一次折返會被取消。',
    '趁紅色彗星露出破綻時攻擊。', '狂亂形態的最後一段衝刺有獨立預警。留意綠色圓圈。'],
};

const words = (locale: string) => Object.hasOwn(help, locale) ? help[locale] : help.en;

export function cometGuide(locale: string) {
  const [route, dispatch, , reserve] = words(locale);
  return [route, dispatch, reserve].join(' ');
}

export function cometHint(locale: string, now: number, cues: readonly BossCue[]) {
  const text = words(locale);
  const live = cues.filter((cue): cue is CometCue => cue.kind === 'endless-comet' && now < cue.until);
  if (live.some(cue => cue.style === 'opening' && now >= cue.at)) return text[2];
  if (live.some(cue => cue.style === 'reserve' && now < cue.coolsAt)) return text[3];
  if (live.some(cue => cue.style === 'dispatch' && now >= cue.at && !cue.earned)) return text[1];
  return text[0];
}
