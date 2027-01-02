import type { BossCue } from '../shared/boss-director.ts';

const copy = {
  en: ['Shoot the coffin to break it for the rest of the fight, or keep it as cover from the fan.',
    'If the charge lines up on you, step out to the side before it starts. A clean sidestep gives the team a longer opening.',
    'The Pallbearer is recovering. Strike now.'],
  ar: ['أطلق النار على النعش لتحطيمه لبقية القتال، أو أبقه ساترًا يحميك من وابل الطلقات.',
    'إذا جاء الاندفاع في اتجاهك، فتنحَّ جانبًا قبل أن يبدأ. التفادي الجانبي يمنح فريقك فرصة أطول.',
    'حامل النعش يستعيد توازنه. هاجم الآن.'],
  bn: ['লড়াইয়ের বাকি সময়ের জন্য কফিনটি গুলি করে ভেঙে দিন, অথবা ছড়ানো গুলির আড়াল হিসেবে রেখে দিন।',
    'ধেয়ে আসার পথ আপনার দিকে হলে শুরু হওয়ার আগেই পাশে সরে যান। ঠিকমতো সরলে দল বেশি সময় পাবে।',
    'কফিনবাহক সামলে উঠছেন। এখন আঘাত করুন।'],
  de: ['Zerschieße den Sarg für den Rest des Kampfs oder nutze ihn als Deckung vor der Salve.',
    'Bist du in der Sturmspur, weiche vor dem Start zur Seite aus. Ein sauberer Ausweichschritt verschafft dem Team mehr Zeit.',
    'Der Sargträger fängt sich wieder. Greif jetzt an.'],
  es: ['Dispara al ataúd para romperlo durante el resto del combate, o úsalo como cobertura contra la ráfaga.',
    'Si te apunta con la carga, sal por un lado antes de que arranque. Esquivar a tiempo da al equipo una apertura más larga.',
    'El Portador del Féretro se está recuperando. Ataca ahora.'],
  fr: ['Tirez sur le cercueil pour le briser jusqu’à la fin du combat ou gardez-le comme abri contre la salve.',
    'Si la charge vous vise, écartez-vous sur le côté avant le départ. Un pas de côté réussi donne plus de temps à l’équipe.',
    'Le Porte-Cercueil se reprend. Frappez maintenant.'],
  hi: ['ताबूत पर गोली चलाकर बाकी लड़ाई के लिए उसे तोड़ दें, या गोलियों की बौछार से बचने के लिए उसकी आड़ लें।',
    'अगर धावे का रास्ता आपकी ओर है, तो उसके शुरू होने से पहले बगल में हटें। सही समय पर हटने से टीम को अधिक समय मिलता है।',
    'ताबूत ढोने वाला संभल रहा है। अभी वार करें।'],
  id: ['Tembak peti mati agar hancur hingga laga usai, atau pakai peti itu sebagai pelindung dari tembakan menyebar.',
    'Jika serbuan mengarah ke arahmu, menepilah sebelum dimulai. Menghindar ke samping memberi tim celah lebih lama.',
    'Pengusung Peti sedang memulihkan diri. Serang sekarang.'],
  ja: ['棺を撃ち壊せば戦闘中は復活しません。残せば扇状の弾を防ぐ盾にできます。',
    '突進の進路にいるなら、始まる前に横へ避けます。きれいに避けると味方全員の攻撃時間が延びます。',
    '棺担ぎが体勢を立て直しています。今が攻め時です。'],
  ko: ['관을 쏴서 부수면 전투가 끝날 때까지 사라집니다. 남겨 두면 퍼지는 탄환을 막는 엄폐물이 됩니다.',
    '돌진 경로에 있다면 시작 전에 옆으로 비키세요. 깔끔히 피하면 팀의 공격 기회가 길어집니다.',
    '관 운반자가 자세를 가다듬고 있습니다. 지금 공격하세요.'],
  'pt-BR': ['Atire no caixão para quebrá-lo pelo resto do combate ou use-o como cobertura contra a rajada.',
    'Se a investida vier na sua direção, saia pelo lado antes que comece. Um desvio limpo dá mais tempo à equipe.',
    'O Carregador do Caixão está se recuperando. Ataque agora.'],
  ru: ['Разбейте гроб выстрелами до конца боя или используйте его как укрытие от веерного залпа.',
    'Если рывок направлен на вас, шагните в сторону до его начала. Удачный уход даёт команде больше времени для атаки.',
    'Гробоносец восстанавливает равновесие. Атакуйте сейчас.'],
  ur: ['لڑائی کے باقی حصے کے لیے تابوت کو گولی مار کر توڑ دیں، یا پھیلتی گولیوں سے بچنے کو اس کی آڑ لیں۔',
    'اگر دھاوے کا رخ آپ کی طرف ہو تو شروع ہونے سے پہلے پہلو کی طرف ہٹیں۔ صحیح وقت پر ہٹنے سے ٹیم کو زیادہ مہلت ملتی ہے۔',
    'تابوت بردار سنبھل رہا ہے۔ اب وار کریں۔'],
  'zh-Hans': ['射碎棺木，它在本场战斗中就不会恢复。也可以留着它遮挡扇形弹幕。',
    '若你在冲锋路线上，请在冲锋前向侧面闪开。成功侧闪能为全队争取更长的攻击时机。',
    '抬棺人正在恢复。现在进攻。'],
  'zh-Hant': ['射碎棺木，它在本場戰鬥中就不會恢復。也可以留著它遮擋扇形彈幕。',
    '若你在衝鋒路線上，請在衝鋒前向側面閃開。成功側閃能為全隊爭取更長的攻擊時機。',
    '抬棺人正在恢復。現在進攻。'],
} as const;

const words = (locale: string) => Object.hasOwn(copy, locale) ? copy[locale as keyof typeof copy] : copy.en;
export function pallbearerGuide(locale: string) { return words(locale).join(' '); }
export function pallbearerHint(locale: string, now: number, cues: readonly BossCue[]) {
  const text = words(locale);
  if (cues.some(cue => cue.kind === 'district-coffin-open' && cue.at <= now && now < cue.until)) return text[2];
  if (cues.some(cue => cue.kind === 'district-coffin-charge' && cue.bornAt <= now && now < cue.until)) return text[1];
  return text[0];
}
