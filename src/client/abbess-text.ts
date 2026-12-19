import type { BossCue } from '../shared/boss-director.ts';

const copy = {
  en: ['The single circle shelters you from the wave. The arrows show which way the wave will travel.',
    'Use Interact inside the settled double circle. Pause your attacks while it fills to earn a team opening after the waves.',
    'The vigil is complete. Strike the Abbess while she stands still.'],
  ar: ['تحميك الدائرة المفردة من الموجة. وتوضح الأسهم اتجاه تحركها.',
    'استخدم زر التفاعل داخل الدائرة المزدوجة بعد استقرارها. أوقف الهجوم حتى تمتلئ، ليحصل الفريق على فرصة بعد الموجات.',
    'اكتملت الوقفة. هاجم رئيسة الدير وهي ثابتة.'],
  bn: ['একটি রেখার বৃত্ত ঢেউ থেকে বাঁচায়। তিরগুলো ঢেউয়ের দিক দেখায়।',
    'জোড়া বৃত্ত থামলে ভেতরে ইন্টারঅ্যাক্ট ব্যবহার করুন। বৃত্তটি ভরা পর্যন্ত আক্রমণ থামালে ঢেউয়ের পর দল আঘাতের সুযোগ পাবে।',
    'প্রহরা শেষ। মঠাধ্যক্ষা স্থির থাকতে আঘাত করুন।'],
  de: ['Der einfache Kreis schützt dich vor der Welle. Die Pfeile zeigen ihre Laufrichtung.',
    'Interagiere im stillstehenden Doppelkreis. Setze mit Angriffen aus, bis er voll ist. Nach den Wellen erhält das Team eine Angriffschance.',
    'Die Wache ist erfüllt. Greif die Äbtissin an, solange sie stillsteht.'],
  es: ['El círculo simple te protege de la oleada. Las flechas indican en qué dirección se moverá.',
    'Usa Interactuar dentro del círculo doble cuando se detenga. Deja de atacar mientras se llena y el equipo podrá atacar tras las oleadas.',
    'La vigilia ha terminado. Ataca a la Abadesa mientras esté quieta.'],
  fr: ['Le cercle simple vous abrite de la vague. Les flèches montrent dans quel sens elle se déplacera.',
    'Utilisez Interagir dans le double cercle une fois qu’il s’immobilise. Cessez d’attaquer pendant qu’il se remplit pour ouvrir une occasion collective après les vagues.',
    'La veille est accomplie. Frappez l’Abbesse pendant qu’elle reste immobile.'],
  hi: ['एक रेखा वाला घेरा लहर से बचाता है। तीर लहर के जाने की दिशा दिखाते हैं।',
    'दोहरा घेरा रुक जाए तो उसके अंदर इंटरैक्ट इस्तेमाल करें। घेरा भरने तक हमला रोकें। लहरों के बाद टीम को हमला करने का मौका मिलेगा।',
    'पहरा पूरा हुआ। मठाध्यक्षा के स्थिर रहते हमला करें।'],
  id: ['Lingkaran tunggal melindungimu dari gelombang. Panah menunjukkan arah geraknya.',
    'Gunakan Interaksi di dalam lingkaran ganda setelah berhenti. Jeda serangan sampai penuh agar tim bisa menyerang setelah gelombang berlalu.',
    'Ronda selesai. Serang Kepala Biara selagi ia diam.'],
  ja: ['一重の円は波から身を守ります。矢印は波が進む方向を示します。',
    '二重の円が止まったら中でインタラクトします。円が満ちるまで攻撃を控えると、波の後に味方全員に攻撃の隙が生まれます。',
    '見張りが終わりました。修道院長が立ち止まっている間に攻撃します。'],
  ko: ['한 겹 원 안에서는 파동을 피할 수 있습니다. 화살표는 파동이 진행할 방향을 보여 줍니다.',
    '두 겹 원이 멈추면 안에서 상호작용하세요. 원이 찰 때까지 공격을 멈추면 파동 뒤에 팀 전체가 공격할 기회를 얻습니다.',
    '기도를 마쳤습니다. 수녀원장이 멈춰 있는 동안 공격하세요.'],
  'pt-BR': ['O círculo simples protege você da onda. As setas mostram para onde ela vai.',
    'Use Interagir dentro do círculo duplo após ele parar. Pause os ataques até encher para dar à equipe uma chance de atacar após as ondas.',
    'A vigília foi concluída. Ataque a Abadessa enquanto ela estiver parada.'],
  ru: ['Одинарный круг укрывает от волны. Стрелки показывают, куда она пойдёт.',
    'Используйте действие «Взаимодействовать» внутри остановившегося двойного круга. Пауза в атаках, пока он заполняется, даст команде возможность атаковать после волн.',
    'Бдение завершено. Атакуйте настоятельницу, пока она неподвижна.'],
  ur: ['اکہرا دائرہ لہر سے پناہ دیتا ہے۔ تیر لہر کی سمت دکھاتے ہیں۔',
    'دوہرا دائرہ رک جائے تو اندر تعامل کریں۔ دائرہ بھرنے تک حملہ روکیں تاکہ لہروں کے بعد ٹیم کو حملے کا موقع ملے۔',
    'پہرا مکمل ہے۔ راہبہ کی سربراہ کے ٹھہرے رہنے تک وار کریں۔'],
  'zh-Hans': ['单线圆圈可挡住波浪。箭头显示波浪前进的方向。',
    '双线圆圈停下后，在里面使用互动。等圆圈填满再攻击，波浪结束后全队即可获得攻击机会。',
    '守夜完成。趁女院长站定时攻击。'],
  'zh-Hant': ['單線圓圈可擋住波浪。箭頭顯示波浪前進的方向。',
    '雙線圓圈停下後，在裡面使用互動。等圓圈填滿再攻擊，波浪結束後全隊即可獲得攻擊機會。',
    '守夜完成。趁女院長站定時攻擊。'],
} as const;

const words = (locale: string) => Object.hasOwn(copy, locale) ? copy[locale as keyof typeof copy] : copy.en;
export function abbessGuide(locale: string) { return words(locale).join(' '); }
export function abbessHint(locale: string, now: number, cues: readonly BossCue[], binding = '') {
  const text = words(locale);
  if (cues.some(cue => cue.kind === 'service-abbess-open' && cue.at <= now && now < cue.until)) return text[2];
  if (cues.some(cue => cue.kind === 'service-abbess-refuge' && cue.role === 'vigil' && now < cue.until))
    return [text[1], binding].filter(Boolean).join(' · ');
  return text[0];
}
