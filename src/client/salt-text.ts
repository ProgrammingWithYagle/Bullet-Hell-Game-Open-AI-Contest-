import type { BossCue } from '../shared/boss-director.ts';
import { saltRules } from '../shared/salt-patriarch.ts';
import type { Vec } from '../shared/protocol.ts';
import { segmentCircle } from '../shared/geometry.ts';

type Words = [guide: string, cross: string, dodge: string, open: string, attack: string];
const words: Record<string, Words> = {
  en: [
    'The two gates close in over three steps. Hold Interact and walk across both stripes of either gate in either direction. This breaks the walls, buys {hold} s and lets everyone deal {boost}× damage for {time} s. Step away from the crystal lines. Advanced forms can aim again.',
    'Hold Interact and cross both stripes of either gate.',
    'Move off the crystal lines!',
    'Gate broken! Attack now.',
    'Aim at the Patriarch.',
  ],
  ar: [
    'تتقارب البوابتان على ثلاث خطوات. اضغط مطولًا على «تفاعل» واعبر خطّي إحدى البوابتين في أي اتجاه. تنهار الجدران وتتأخر الخطوة التالية {hold} ث ويصبح ضرر الفريق {boost}× لمدة {time} ث. ابتعد عن خطوط البلور. قد تصوّب الأشكال المتقدمة مجددًا.',
    'اضغط مطولًا على «تفاعل» واعبر خطّي بوابة واحدة.',
    'ابتعد عن خطوط البلور!',
    'تحطمت البوابة! هاجم الآن.',
    'صوّب نحو البطريرك.',
  ],
  bn: [
    'দুটি ফটক তিন ধাপে কাছাকাছি আসে। «মিথস্ক্রিয়া» ধরে যেকোনো দিক থেকে একটি ফটকের দুটি দাগ পার হন। দেয়াল ভাঙলে পরের ধাপ {hold} সেকেন্ড পিছিয়ে যায় আর পুরো দল {time} সেকেন্ড ধরে {boost} গুণ ক্ষতি করে। স্ফটিকের রেখা থেকে সরুন। কঠিন রূপ আবার নিশানা করতে পারে।',
    '«মিথস্ক্রিয়া» ধরে একটি ফটকের দুটি দাগ পার হন।',
    'স্ফটিকের রেখা থেকে সরুন!',
    'ফটক ভেঙেছে! এখন আঘাত করুন।',
    'প্যাট্রিয়ার্ককে নিশানা করুন।',
  ],
  de: [
    'Die Tore rücken in drei Schritten zusammen. Halte „Interagieren“ und überquere beide Streifen eines Tores in beliebiger Richtung. Die Wände brechen, der nächste Schritt wartet {hold} s und alle verursachen {time} s lang {boost}× Schaden. Weiche den Kristalllinien aus. Stärkere Formen zielen erneut.',
    'Halte „Interagieren“ und überquere beide Streifen eines Tores.',
    'Raus aus den Kristalllinien!',
    'Tor gebrochen! Jetzt angreifen.',
    'Ziele auf den Patriarchen.',
  ],
  es: [
    'Las puertas se acercan en tres pasos. Mantén pulsado «Interactuar» y cruza las dos franjas de una puerta en cualquier sentido. Los muros se rompen, el siguiente paso se retrasa {hold} s y el equipo inflige {boost} veces el daño durante {time} s. Esquiva las líneas de cristal. Las formas avanzadas pueden volver a apuntar.',
    'Mantén «Interactuar» y cruza ambas franjas de una puerta.',
    '¡Sal de las líneas de cristal!',
    '¡Puerta rota! Ataca ahora.',
    'Apunta al Patriarca.',
  ],
  fr: [
    'Les portes se rapprochent en trois temps. Maintenez « Interagir » et franchissez les deux bandes d’une porte dans un sens ou dans l’autre. Les murs cèdent, le pas suivant est retardé de {hold} s et les dégâts du groupe sont multipliés par {boost} pendant {time} s. Évitez les lignes de cristal. Les formes avancées peuvent viser à nouveau.',
    'Maintenez « Interagir » et traversez les deux bandes d’une porte.',
    'Écartez-vous des lignes de cristal !',
    'Porte brisée ! Attaquez.',
    'Visez le Patriarche.',
  ],
  hi: [
    'दोनों फाटक तीन चरणों में पास आते हैं। “संपर्क करें” दबाए रखकर किसी एक फाटक की दोनों पट्टियाँ किसी भी ओर से पार करें। दीवारें टूटती हैं, अगला चरण {hold} सेकंड टलता है और पूरी टीम {time} सेकंड तक {boost} गुना नुकसान करती है। क्रिस्टल की रेखाओं से हटें। कठिन रूप फिर निशाना लगा सकते हैं।',
    '“संपर्क करें” दबाए रखकर एक फाटक की दोनों पट्टियाँ पार करें।',
    'क्रिस्टल की रेखाओं से हटें!',
    'फाटक टूटा! अभी वार करें।',
    'पैट्रिआर्क पर निशाना लगाएँ।',
  ],
  id: [
    'Kedua gerbang merapat dalam tiga langkah. Tahan Interaksi dan lintasi kedua garis di salah satu gerbang dari arah mana pun. Dinding pecah, langkah berikutnya tertunda {hold} dtk dan serangan tim menghasilkan {boost} kali kerusakan selama {time} dtk. Hindari garis kristal. Wujud lanjutan bisa membidik lagi.',
    'Tahan Interaksi dan lintasi kedua garis di satu gerbang.',
    'Jauhi garis kristal!',
    'Gerbang pecah! Serang sekarang.',
    'Bidik sang Patriark.',
  ],
  ja: [
    '2つの門が3段階で迫る。「調べる」を押したまま、どちらかの門の2本の帯を通り抜けよう。向きは自由。壁が砕けて次の段階が{hold}秒遅れ、{time}秒間、全員のダメージが{boost}倍になる。結晶の線から離れよう。上位形態は再び狙うことがある。',
    '「調べる」を押したまま、片方の門の2本の帯を越えよう。',
    '結晶の線から離れよう！',
    '門が砕けた！今が攻撃のチャンス。',
    '族長を狙おう。',
  ],
  ko: [
    '두 문이 세 단계에 걸쳐 다가옵니다. 상호작용을 누른 채 한쪽 문의 두 줄을 어느 방향으로든 통과하세요. 벽이 부서지고 다음 단계가 {hold}초 늦춰지며 {time}초 동안 팀 전체의 피해량이 {boost}배가 됩니다. 결정의 선을 피하세요. 상위 형태는 다시 조준할 수 있습니다.',
    '상호작용을 누른 채 한쪽 문의 두 줄을 모두 건너세요.',
    '결정의 선에서 벗어나세요!',
    '문이 깨졌습니다! 지금 공격하세요.',
    '족장을 조준하세요.',
  ],
  'pt-BR': [
    'Os portões se aproximam em três etapas. Segure Interagir e cruze as duas faixas de um portão em qualquer sentido. As paredes se quebram, a próxima etapa atrasa {hold} s e a equipe causa {boost} vezes o dano por {time} s. Saia das linhas de cristal. As formas avançadas podem mirar de novo.',
    'Segure Interagir e cruze as duas faixas de um portão.',
    'Saia das linhas de cristal!',
    'Portão quebrado! Ataque agora.',
    'Mire no Patriarca.',
  ],
  ru: [
    'Ворота сближаются в три этапа. Удерживайте «Взаимодействие» и пересеките обе полосы одних ворот в любом направлении. Стены рухнут, следующий шаг задержится на {hold} с, а урон команды вырастет в {boost} раза на {time} с. Уходите с линий кристаллов. Усиленные формы могут прицелиться снова.',
    'Удерживайте «Взаимодействие» и пересеките обе полосы одних ворот.',
    'Уйдите с линий кристаллов!',
    'Ворота разбиты! Атакуйте.',
    'Цельтесь в Патриарха.',
  ],
  ur: [
    'دونوں دروازے تین قدموں میں قریب آتے ہیں۔ «تعامل» دبائے رکھیں اور کسی ایک دروازے کی دونوں پٹیاں کسی بھی سمت سے پار کریں۔ دیواریں ٹوٹ جائیں گی، اگلا قدم {hold} سیکنڈ مؤخر ہوگا اور پوری ٹیم {time} سیکنڈ تک {boost} گنا نقصان پہنچائے گی۔ بلور کی لکیروں سے ہٹیں۔ طاقتور روپ دوبارہ نشانہ لے سکتے ہیں۔',
    '«تعامل» دبائے رکھیں اور ایک دروازے کی دونوں پٹیاں پار کریں۔',
    'بلور کی لکیروں سے ہٹیں!',
    'دروازہ ٹوٹ گیا! ابھی وار کریں۔',
    'سردار پر نشانہ لگائیں۔',
  ],
  'zh-Hans': [
    '两扇门分三步靠拢。按住“交互”，从任一方向穿过同一扇门的两条标线。盐墙会碎裂，下一步推迟{hold}秒，全队在{time}秒内造成{boost}倍伤害。避开结晶射线。高阶形态可能再次瞄准。',
    '按住“交互”，穿过同一扇门的两条标线。',
    '快离开结晶射线！',
    '门已击碎，立即攻击！',
    '瞄准族长。',
  ],
  'zh-Hant': [
    '兩扇門分三步靠攏。按住「交互」，從任一方向穿過同一扇門的兩條標線。鹽牆會碎裂，下一步延後{hold}秒，全隊在{time}秒內造成{boost}倍傷害。避開結晶射線。高階型態可能再次瞄準。',
    '按住「交互」，穿過同一扇門的兩條標線。',
    '快離開結晶射線！',
    '門已擊碎，立即攻擊！',
    '瞄準族長。',
  ],
};
const lines = (locale: string) => (Object.hasOwn(words, locale) ? words[locale] : words.en);
export function saltGuide(locale: string) {
  const format = new Intl.NumberFormat(Object.hasOwn(words, locale) ? locale : 'en');
  return lines(locale)[0]
    .replace('{hold}', format.format(saltRules.hold))
    .replace('{boost}', format.format(saltRules.multiplier))
    .replace('{time}', format.format(saltRules.exposure));
}
export function saltHint(locale: string, now: number, cues: readonly BossCue[], actor?: Vec) {
  const [, cross, dodge, open, attack] = lines(locale);
  let hint = attack;
  for (const q of cues) {
    if (!('until' in q) || now >= q.until) continue;
    if (
      q.kind === 'district-salt-crystal' &&
      now < q.strike &&
      (!actor || q.bars.some((b) => segmentCircle(b.a, b.b, actor, b.width / 2 + 13) !== null))
    )
      return dodge;
    if (q.kind === 'district-salt-gates') hint = cross;
    if (q.kind === 'district-salt-open') hint = open;
  }
  return hint;
}
