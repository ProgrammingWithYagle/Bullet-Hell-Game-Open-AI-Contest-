import type { BossCue } from '../shared/boss-director.ts';

const copy = {
  en: ['Leave the marked side before the verdict strikes. The arrows trace a clear crossing.',
    'Cross through the arrows from the marked side and stay across until the strike to earn a team opening.',
    'The Judge is in reprieve. Strike while the opening lasts.'],
  ar: ['غادر الجانب المعلّم قبل أن تقع الضربة. ترسم الأسهم طريق عبور خاليًا.',
    'اعبر من الجانب المعلّم عبر الأسهم وابقَ في الجهة الأخرى حتى الضربة لتفتح فرصة للفريق.',
    'القاضي في مهلة. هاجم خلال الفرصة.'],
  bn: ['রায়ের আঘাতের আগে চিহ্নিত দিক ছাড়ুন। তিরগুলি বাধাহীন পথ দেখায়।',
    'চিহ্নিত দিক থেকে তিরের পথ ধরে পার হয়ে আঘাত পর্যন্ত ওপারে থাকুন। দল আঘাতের সুযোগ পাবে।',
    'বিচারক বিরতি নিয়েছেন। সুযোগ থাকতে আঘাত করুন।'],
  de: ['Verlasse die markierte Seite vor dem Urteilsschlag. Die Pfeile zeigen einen freien Übergang.',
    'Wechsle an den Pfeilen von der markierten Seite und bleib bis zum Schlag auf der anderen Seite. Das Team erhält ein Angriffsfenster.',
    'Der Richter hält inne. Greif an, solange die Gelegenheit besteht.'],
  es: ['Sal del lado marcado antes de que caiga el veredicto. Las flechas indican un cruce libre.',
    'Cruza desde el lado marcado por las flechas y quédate al otro lado hasta el golpe para abrir una oportunidad para el equipo.',
    'El Juez está en pausa. Ataca mientras dure la apertura.'],
  fr: ['Quittez le côté marqué avant la frappe du verdict. Les flèches indiquent un passage libre.',
    'Traversez depuis le côté marqué en suivant les flèches et restez de l’autre côté jusqu’à la frappe pour ouvrir une occasion collective.',
    'Le Juge marque une pause. Frappez tant que l’ouverture dure.'],
  hi: ['फ़ैसले की चोट से पहले चिह्नित तरफ़ से हटें। तीर साफ़ रास्ता दिखाते हैं।',
    'चिह्नित तरफ़ से तीरों के रास्ते पार जाएँ और चोट तक वहीं रहें। टीम को हमले का मौका मिलता है।',
    'न्यायाधीश रुका है। मौका रहते वार करें।'],
  id: ['Tinggalkan sisi yang ditandai sebelum putusan menghantam. Panah menunjukkan jalur yang terbuka.',
    'Seberangi jalur panah dari sisi bertanda dan tunggu di seberang sampai hantaman selesai untuk membuka kesempatan bagi tim.',
    'Hakim berhenti sejenak. Serang selagi ada kesempatan.'],
  ja: ['裁きが落ちる前に印のある側から離れます。矢印は通れる道を示します。',
    '印のある側から矢印に沿って渡り、裁きが落ちるまで反対側にいると、味方全員に攻撃の隙ができます。',
    '判事が立ち止まりました。隙があるうちに攻撃します。'],
  ko: ['판결이 떨어지기 전에 표시된 쪽을 떠나세요. 화살표는 막히지 않은 길을 보여 줍니다.',
    '표시된 쪽에서 화살표를 따라 건너고 타격까지 반대편에 있으면 팀이 공격할 기회를 얻습니다.',
    '판사가 잠깐 멈췄습니다. 빈틈이 있는 동안 공격하세요.'],
  'pt-BR': ['Saia do lado marcado antes do golpe do veredito. As setas mostram uma passagem livre.',
    'Atravesse pelas setas a partir do lado marcado e fique do outro lado até o golpe para abrir uma chance para a equipe.',
    'O Juiz fez uma pausa. Ataque enquanto durar a abertura.'],
  ru: ['Уйдите с отмеченной стороны до удара приговора. Стрелки показывают свободный переход.',
    'Перейдите по стрелкам с отмеченной стороны и оставайтесь за чертой до удара, чтобы открыть возможность атаки для всей команды.',
    'Судья взял паузу. Атакуйте, пока она длится.'],
  ur: ['فیصلے کی ضرب سے پہلے نشان زدہ رخ چھوڑ دیں۔ تیر کھلا راستہ دکھاتے ہیں۔',
    'نشان زدہ رخ سے تیروں کے راستے پار جائیں اور ضرب تک وہیں رہیں تاکہ ٹیم کو وار کا موقع ملے۔',
    'قاضی کچھ دیر رکا ہے۔ موقع رہنے تک وار کریں۔'],
  'zh-Hans': ['判决落下之前离开标记的一侧。箭头标出畅通的路线。',
    '从标记的一侧沿箭头穿过，留在另一侧直到判决落下，即可为全队创造攻击机会。',
    '审判官暂时停下了。趁破绽仍在时攻击。'],
  'zh-Hant': ['判決落下之前離開標記的一側。箭頭標出暢通的路線。',
    '從標記的一側沿箭頭穿過，留在另一側直到判決落下，即可為全隊創造攻擊機會。',
    '審判官暫時停下了。趁破綻仍在時攻擊。'],
} as const;

const words = (locale: string) => Object.hasOwn(copy, locale) ? copy[locale as keyof typeof copy] : copy.en;
export function judgeGuide(locale: string) { return words(locale).join(' '); }
export function judgeHint(locale: string, now: number, cues: readonly BossCue[]) {
  const text = words(locale);
  if (cues.some(cue => cue.kind === 'service-judge-open' && cue.at <= now && now < cue.until)) return text[2];
  if (cues.some(cue => cue.kind === 'service-judge-verdict' && cue.bornAt <= now && now < cue.at)) return text[1];
  return text[0];
}
