import type { BossCue } from '../shared/boss-director.ts';
import { isTaxerPrint, type TaxerCue } from '../shared/memory-taxer.ts';

type Instructions = readonly [guide: string, history: string, answer: string, opening: string, blank: string, forms: string];
const copy: Record<string, Instructions> = {
  en: ['Step beyond the ink strip or stand inside the requested portrait when the frame strikes. A match opens the Taxer to team damage.',
    'Portrait order {order}.', 'Order {order}. Match {page} or step away from the ink.',
    'The frame is open. Attack the Taxer.', 'Blank Frame. Step outside the marked circle.',
    'Later strikes turn the strip. Brutal asks for another portrait. Crazed adds a separate Blank Frame.'],
  ar: ['ابتعد عن شريط الحبر أو قف داخل الصورة المطلوبة لحظة سقوط الإطار. المطابقة تتيح للفريق إلحاق ضرر أكبر.',
    'تسلسل الصور {order}.', 'التسلسل {order}. قف داخل {page} أو ابتعد عن الحبر.',
    'الإطار مفتوح. هاجم جابي الذكريات.', 'الإطار الفارغ. اخرج من الدائرة المحددة.',
    'تتغير زاوية الضربات اللاحقة. يطلب الشكل العنيف صورة أخرى. ويضيف الشكل الجامح إطاراً فارغاً مستقلاً.'],
  bn: ['কালির রেখা ছেড়ে সরে যান অথবা ফ্রেমটি আঘাত করার সময় চাওয়া প্রতিকৃতির মধ্যে দাঁড়ান। মিললে দল আরও ক্ষতি করতে পারে।',
    'প্রতিকৃতির ক্রম {order}।', 'ক্রম {order}। {page}-এর মধ্যে দাঁড়ান অথবা কালি থেকে সরে যান।',
    'ফ্রেম খোলা। স্মৃতির কর আদায়কারীকে আঘাত করুন।', 'খালি ফ্রেম। চিহ্নিত বৃত্তের বাইরে যান।',
    'পরের আঘাত কালির রেখা ঘুরিয়ে দেয়। নিষ্ঠুর রূপ আরেকটি প্রতিকৃতি চায়। উন্মত্ত রূপে আলাদা খালি ফ্রেম আসে।'],
  de: ['Verlasse den Tintenstreifen oder steh beim Einschlag im geforderten Porträt. Ein Treffer im richtigen Porträt lässt das Team mehr Schaden verursachen.',
    'Reihenfolge der Porträts {order}.', 'Reihenfolge {order}. Geh zu {page} oder weiche der Tinte aus.',
    'Der Rahmen ist offen. Greif den Eintreiber an.', 'Leerer Rahmen. Verlasse den markierten Kreis.',
    'Spätere Schläge drehen den Streifen. Die brutale Form verlangt ein weiteres Porträt. Die rasende Form hat einen eigenen leeren Rahmen.'],
  es: ['Sal de la franja de tinta o ponte dentro del retrato pedido cuando golpee el marco. Si aciertas, el equipo infligirá más daño.',
    'Orden de retratos {order}.', 'Orden {order}. Entra en {page} o apártate de la tinta.',
    'El marco está abierto. Ataca al Recaudador.', 'Marco vacío. Sal del círculo marcado.',
    'Los golpes posteriores giran la franja. La forma brutal pide otro retrato. La enloquecida añade un marco vacío aparte.'],
  fr: ['Sortez de la bande d’encre ou placez-vous dans le portrait demandé à l’impact du cadre. Une bonne réponse augmente les dégâts de l’équipe.',
    'Ordre des portraits {order}.', 'Ordre {order}. Rejoignez {page} ou écartez-vous de l’encre.',
    'Le cadre est ouvert. Attaquez le Percepteur.', 'Cadre vide. Sortez du cercle marqué.',
    'Les frappes suivantes réorientent la bande. La forme brutale demande un autre portrait. La forme démente ajoute un cadre vide indépendant.'],
  hi: ['स्याही की पट्टी से बाहर जाएँ या फ़्रेम के वार के समय माँगे गए चित्र के भीतर खड़े हों। सही चित्र से पूरी टीम ज़्यादा नुकसान पहुँचा सकती है।',
    'चित्रों का क्रम {order}।', 'क्रम {order}। {page} के भीतर खड़े हों या स्याही से हट जाएँ।',
    'फ़्रेम खुला है। स्मृति कर वसूलने वाले पर हमला करें।', 'खाली फ़्रेम। चिह्नित घेरे से बाहर जाएँ।',
    'बाद के वार पट्टी की दिशा बदलते हैं। क्रूर रूप दूसरा चित्र माँगता है। उन्मत्त रूप का खाली फ़्रेम अलग से वार करता है।'],
  id: ['Keluar dari jalur tinta atau berdirilah di dalam potret yang diminta saat bingkai menghantam. Potret yang tepat membuat serangan tim lebih kuat.',
    'Urutan potret {order}.', 'Urutan {order}. Masuk ke {page} atau jauhi tinta.',
    'Bingkai terbuka. Serang Pemungut.', 'Bingkai Kosong. Keluar dari lingkaran bertanda.',
    'Pukulan berikutnya memutar jalur. Wujud brutal meminta potret lain. Wujud kalap menambah Bingkai Kosong tersendiri.'],
  ja: ['額縁が打ちつけられるときは、インクの帯の外か、指定された肖像の中へ。正しい肖像に入ると味方全員の攻撃が強くなります。',
    '肖像の順番 {order}。', '順番 {order}。{page} に入るか、インクから離れてください。',
    '額縁が開きました。徴税人を攻撃してください。', '空の額縁。印のついた円から出てください。',
    '後半の打撃では帯の向きが変わります。凶暴形態は別の肖像を求め、狂乱形態は空の額縁でも攻撃します。'],
  ko: ['액자가 내리칠 때 잉크 띠 밖으로 나가거나 요청된 초상 안에 서세요. 맞는 초상에 서면 팀 전체가 더 큰 피해를 줍니다.',
    '초상의 순서 {order}.', '순서 {order}. {page} 안에 들어가거나 잉크에서 벗어나세요.',
    '액자가 열렸습니다. 징수원을 공격하세요.', '빈 액자. 표시된 원 밖으로 나가세요.',
    '후반 공격은 띠의 방향을 바꿉니다. 흉포 형태는 다른 초상을 요구합니다. 광란 형태는 빈 액자로 따로 공격합니다.'],
  'pt-BR': ['Saia da faixa de tinta ou fique dentro do retrato pedido no impacto da moldura. Acertar o retrato aumenta o dano da equipe.',
    'Ordem dos retratos {order}.', 'Ordem {order}. Entre em {page} ou afaste-se da tinta.',
    'A moldura está aberta. Ataque o Cobrador.', 'Moldura vazia. Saia do círculo marcado.',
    'Os golpes seguintes giram a faixa. A forma brutal pede outro retrato. A ensandecida acrescenta uma moldura vazia à parte.'],
  ru: ['Уйдите с чернильной полосы или встаньте внутрь нужного портрета в момент удара рамы. Верный портрет увеличит урон всей команды.',
    'Порядок портретов {order}.', 'Порядок {order}. Встаньте на {page} или уйдите от чернил.',
    'Рама открыта. Атакуйте сборщика.', 'Пустая рама. Выйдите из отмеченного круга.',
    'Поздние удары поворачивают полосу. Жестокая форма требует ещё один портрет. Безумная форма отдельно бьёт пустой рамой.'],
  ur: ['سیاہی کی پٹی سے ہٹیں، یا فریم کی ضرب کے وقت مطلوبہ تصویر کے اندر کھڑے ہوں۔ درست تصویر سے پوری ٹیم زیادہ نقصان پہنچا پاتی ہے۔',
    'تصویروں کی ترتیب {order}۔', 'ترتیب {order}۔ {page} میں کھڑے ہوں یا سیاہی سے ہٹ جائیں۔',
    'فریم کھلا ہے۔ وصول کنندہ پر وار کریں۔', 'خالی فریم۔ نشان زدہ دائرے سے نکل جائیں۔',
    'بعد کی ضربیں پٹی کا رخ بدلتی ہیں۔ سفاک شکل ایک اور تصویر مانگتی ہے۔ جنونی شکل خالی فریم سے الگ وار کرتی ہے۔'],
  'zh-Hans': ['画框砸下时，离开墨带或站进指定肖像。答对后，全队能造成更多伤害。',
    '肖像顺序 {order}。', '顺序 {order}。站进 {page} 或离开墨带。',
    '画框已打开，攻击征税者。', '空画框。走出标记圆圈。',
    '后续攻击会转动墨带。残暴形态会再点一幅肖像，狂乱形态还会发动独立的空画框攻击。'],
  'zh-Hant': ['畫框砸下時，離開墨帶或站進指定肖像。答對後，全隊能造成更多傷害。',
    '肖像順序 {order}。', '順序 {order}。站進 {page} 或離開墨帶。',
    '畫框已打開，攻擊徵稅者。', '空畫框。走出標記圓圈。',
    '後續攻擊會轉動墨帶。殘暴形態會再指定一幅肖像，狂亂形態還會發動獨立的空畫框攻擊。'],
};

const words = (locale: string) => Object.hasOwn(copy, locale) ? copy[locale] : copy.en;
const symbols = ['○', '□', '△'];
const isolate = (text: string) => '\u2066' + text + '\u2069';

export function taxerGuide(locale: string) {
  const [guide, , , , , forms] = words(locale);
  return guide + ' ' + forms;
}

export function taxerHint(locale: string, now: number, cues: readonly BossCue[]) {
  const [guide, history, answer, opening, blank] = words(locale);
  const active = cues.filter((cue): cue is TaxerCue => cue.kind === 'endless-taxer' && now < cue.until);
  if (active.some(cue => cue.style === 'blank')) return blank;
  const print = active.find(cue => isTaxerPrint(cue) && now < cue.at);
  if (print && isTaxerPrint(print)) {
    const format = new Intl.NumberFormat(Object.hasOwn(copy, locale) ? locale : 'en');
    const label = (page: number) => symbols[page] + ' ' + format.format(page + 1);
    const order = isolate(print.order.map(label).join(' → '));
    if (now < print.readAt) return history.replace('{order}', order);
    return answer.replace('{order}', order).replace('{page}', isolate(label(print.requested)));
  }
  if (active.some(cue => cue.style === 'opening' && now >= cue.at)) return opening;
  return guide;
}
