import type { AnatomistCue } from '../shared/anatomist-calipers.ts';

const text = {
  en: [
    'Place your circle away from allies. When the cross fixes it to the floor, follow the arrow out and stay clear.',
    'The narrow chalk band cuts across a previous mark. Step sideways before it closes.',
    'A fresh circle follows you again. Watch for the dotted crosscut after the next snap.',
    'The double chevron marks a brief opening. The Anatomist takes more damage now.',
  ],
  ar: [
    'ضع دائرتك بعيدًا عن الحلفاء. عندما يثبّتها التقاطع بالأرض، اتبع السهم وابقَ خارجها.',
    'يمر شريط الطباشير الضيق عبر علامة سابقة. تنحَّ جانبًا قبل إغلاقه.',
    'تتبعك دائرة جديدة. انتبه إلى القطع المنقّط بعد الانطباق التالي.',
    'يشير السهم المزدوج إلى فرصة قصيرة. يتلقى اختصاصي التشريح ضررًا أكبر الآن.',
  ],
  bn: [
    'সহযোদ্ধাদের থেকে দূরে বৃত্তটি রাখুন। ক্রস মাটিতে বৃত্ত স্থির করলে তির ধরে বেরিয়ে বাইরে থাকুন।',
    'সরু চকের রেখা আগের চিহ্নের ওপর দিয়ে যায়। বন্ধ হওয়ার আগে পাশে সরে যান।',
    'নতুন বৃত্ত আবার আপনাকে অনুসরণ করে। পরের আঘাতের পর বিন্দু-চিহ্নিত আড়াআড়ি রেখাটি দেখুন।',
    'জোড়া তির স্বল্প সময়ের সুযোগ দেখায়। এখন অ্যানাটমিস্ট বেশি ক্ষতি নেয়।',
  ],
  de: [
    'Platziere deinen Kreis abseits der Verbündeten. Sobald das Kreuz ihn fixiert, folge dem Pfeil hinaus und bleib draußen.',
    'Der schmale Kreidestreifen kreuzt eine frühere Markierung. Weiche zur Seite aus, bevor er zuschnappt.',
    'Ein neuer Kreis folgt dir. Achte nach dem nächsten Zuschnappen auf den gepunkteten Querschnitt.',
    'Der Doppelpfeil zeigt eine kurze Gelegenheit an. Der Anatom erleidet jetzt mehr Schaden.',
  ],
  es: [
    'Coloca tu círculo lejos de tus aliados. Cuando la cruz lo fije al suelo, sigue la flecha y permanece fuera.',
    'La franja estrecha de tiza cruza una marca anterior. Apártate de lado antes de que se cierre.',
    'Otro círculo vuelve a seguirte. Tras el siguiente cierre, fíjate en el corte punteado.',
    'La doble flecha señala una breve apertura. Ahora el Anatomista recibe más daño.',
  ],
  fr: [
    'Placez votre cercle à l’écart des alliés. Quand la croix le fixe au sol, suivez la flèche et restez dehors.',
    'L’étroite bande de craie traverse une ancienne marque. Écartez-vous avant qu’elle se referme.',
    'Un nouveau cercle vous suit. Après le prochain claquement, guettez la coupe en pointillés.',
    'Le double chevron signale une brève ouverture. L’Anatomiste subit alors plus de dégâts.',
  ],
  hi: [
    'अपना घेरा साथियों से दूर रखें। क्रॉस उसे ज़मीन पर स्थिर कर दे, तो तीर की दिशा में निकलें और बाहर रहें।',
    'चॉक की पतली पट्टी पुराने निशान को काटती है। उसके बंद होने से पहले बगल में हटें।',
    'एक नया घेरा फिर आपका पीछा करता है। अगले वार के बाद बिंदुओं वाली आड़ी पट्टी देखें।',
    'दोहरा तीर छोटा हमला करने का मौका दिखाता है। अब एनाटमिस्ट को ज़्यादा नुकसान होता है।',
  ],
  id: [
    'Letakkan lingkaranmu jauh dari sekutu. Saat tanda silang menguncinya ke lantai, ikuti panah keluar dan tetap di luar.',
    'Pita kapur sempit melintasi tanda lama. Menyingkirlah ke samping sebelum pita menutup.',
    'Lingkaran baru kembali mengikutimu. Setelah sergapan berikutnya, perhatikan potongan bertitik.',
    'Panah ganda menandai celah singkat. Sang Ahli Anatomi kini menerima lebih banyak kerusakan.',
  ],
  ja: [
    '仲間から離れた所に円を置きます。十字で地面に固定されたら、矢印に沿って出て、そのまま離れます。',
    '細いチョークの帯が前の印を横切ります。閉じる前に横へ避けます。',
    '新しい円がまた追ってきます。次の挟み撃ちの後は点線の横切りに注意します。',
    '二重の矢印が短い隙を示します。この間は解剖学者に与えるダメージが増えます。',
  ],
  ko: [
    '원을 아군과 떨어진 곳에 두세요. 십자 표시가 바닥에 고정되면 화살표를 따라 나가서 밖에 머무르세요.',
    '좁은 분필 띠가 이전 표시를 가로지릅니다. 닫히기 전에 옆으로 피하세요.',
    '새 원이 다시 따라옵니다. 다음 타격 후 점선으로 표시된 가로 공격을 살피세요.',
    '이중 화살표는 짧은 빈틈을 뜻합니다. 지금 해부학자에게 더 큰 피해를 줄 수 있습니다.',
  ],
  'pt-BR': [
    'Coloque o círculo longe dos aliados. Quando a cruz o prender ao chão, siga a seta para sair e fique fora.',
    'A faixa estreita de giz cruza uma marca anterior. Saia de lado antes que feche.',
    'Um novo círculo volta a seguir você. Após o próximo golpe, observe o corte pontilhado.',
    'A seta dupla marca uma breve abertura. Agora o Anatomista recebe mais dano.',
  ],
  ru: [
    'Оставьте круг в стороне от союзников. Когда крест закрепит его на земле, выйдите по стрелке и держитесь снаружи.',
    'Узкая меловая полоса пересекает прежнюю отметку. Отойдите в сторону до удара.',
    'За вами снова следует новый круг. После следующего удара следите за пунктирной поперечной линией.',
    'Двойная стрелка обозначает короткое окно. Сейчас Анатом получает больше урона.',
  ],
  ur: [
    'اپنا دائرہ ساتھیوں سے دور رکھیں۔ جب صلیبی نشان اسے فرش پر جما دے تو تیر کے رخ باہر نکلیں اور باہر رہیں۔',
    'چاک کی تنگ پٹی پچھلے نشان سے گزرتی ہے۔ اس کے بند ہونے سے پہلے ایک طرف ہٹ جائیں۔',
    'نیا دائرہ پھر آپ کا پیچھا کرتا ہے۔ اگلے وار کے بعد نقطوں والی آڑی لکیر پر نظر رکھیں۔',
    'دوہرا تیر مختصر موقع دکھاتا ہے۔ ابھی ماہرِ تشریح کو زیادہ نقصان پہنچتا ہے۔',
  ],
  'zh-Hans': [
    '把圆圈带离队友。十字将圆圈固定在地面后，沿箭头离开并留在圈外。',
    '狭窄的粉笔带会穿过旧标记。合拢前向侧面闪开。',
    '新的圆圈会再次追踪你。下一次夹击后留意点线标记的横切。',
    '双箭头标记短暂的破绽。此时解剖师受到更多伤害。',
  ],
  'zh-Hant': [
    '把圓圈帶離隊友。十字將圓圈固定在地面後，沿箭頭離開並留在圈外。',
    '狹窄的粉筆帶會穿過舊標記。合攏前向側面閃開。',
    '新的圓圈會再次追蹤你。下一次夾擊後留意點線標記的橫切。',
    '雙箭頭標記短暫的破綻。此時解剖師受到更多傷害。',
  ],
} as const;

const language = (locale: string) => Object.hasOwn(text, locale) ? locale as keyof typeof text : 'en';

export function anatomistHint(locale: string, phase: number, form: string, now: number, cues: readonly AnatomistCue[]) {
  const words = text[language(locale)];
  const live = cues.find(cue => cue.until > now && (cue.style === 'exposed' || cue.style === 'ruling' || cue.style === 'mark'));
  if (live?.style === 'exposed') return words[3];
  if (live?.style === 'ruling') return words[1];
  if (live?.style === 'mark') return words[0];
  if (form !== 'normal') return words[2];
  return phase === 0 ? words[0] : words[1];
}

export function anatomistGuide(locale: string) {
  return text[language(locale)].join(' ');
}
