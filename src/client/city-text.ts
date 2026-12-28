import type { BossCue } from '../shared/boss-director.ts';
import { cityBands, citySizes, underCityArch } from '../shared/city-floor.ts';
import { segmentRect } from '../shared/geometry.ts';
import type { Vec } from '../shared/protocol.ts';
import { serviceBeamContact } from '../shared/service-director.ts';

type Copy = [
  guide: string,
  draw: string,
  back: string,
  hold: string,
  bait: string,
  lined: string,
  dodge: string,
  crush: string,
  heart: string,
  wall: string,
];
const copy: Record<string, Copy> = {
  en: [
    'Take the open street or step beyond your dotted ring and return under a raised arch before the bite. Anyone sheltered there leaves a tooth. Lure a tongue past the tooth until the check locks. This breaks its wall and exposes the heart for 6 s. Shooting a wall gives 4 s. Leave solid stripes. Later bites can close the street. Brutal pairs the tongues. In Crazed the return hits both sides of the old line. Step back into its hollow middle or run clear.',
    'Take the street or cross the dots.',
    'Return to a raised arch.',
    'Stay under the arch for a tooth.',
    'Lead the tongue beyond the tooth.',
    'Hold the check until it locks.',
    'Leave the solid line.',
    'Step clear of the teeth.',
    'Strike the heart!',
    'Break a wall or dodge the tongue.',
  ],
  es: [
    'Usa la calle libre o sal del círculo de puntos y vuelve bajo un arco alzado antes del mordisco. Quien se refugie allí deja un diente. Atrae la lengua más allá del diente hasta fijar la marca. Así rompes el muro y expones el corazón 6 s. Si le disparas al muro, tendrás 4 s. Sal de las franjas continuas. Luego la boca puede cerrar la calle. En Brutal salen dos lenguas. En Enloquecido la lengua golpea ambos lados al volver. Regresa al centro hueco o aléjate.',
    'Usa la calle o cruza los puntos.',
    'Vuelve bajo un arco alzado.',
    'Quédate bajo el arco para atrapar un diente.',
    'Lleva la lengua más allá del diente.',
    'Mantén la marca hasta que se fije.',
    'Sal de la línea continua.',
    'Aléjate de los dientes.',
    '¡Golpea el corazón!',
    'Rompe un muro o esquiva la lengua.',
  ],
  fr: [
    'Prends la rue libre ou franchis le cercle pointillé puis reviens sous une arche levée avant la morsure. Un abri occupé retient une dent. Attire la langue au-delà de la dent et attends que la coche se fixe. Le mur casse et le cœur reste exposé 6 s. En tirant sur le mur, tu gagnes 4 s. Quitte les bandes pleines. La rue peut ensuite se refermer. En Brutal, les langues vont par deux. En Furie, le retour frappe les deux côtés. Rentre dans le creux central ou éloigne-toi.',
    'Prends la rue ou franchis les pointillés.',
    'Reviens sous une arche levée.',
    'Reste sous l’arche pour piéger une dent.',
    'Attire la langue au-delà de la dent.',
    'Garde la coche jusqu’au verrouillage.',
    'Quitte la ligne pleine.',
    'Écarte-toi des dents.',
    'Frappe le cœur !',
    'Brise un mur ou esquive la langue.',
  ],
  de: [
    'Nimm die freie Straße oder überquere den gepunkteten Ring und kehre vor dem Biss unter einen aufgestellten Bogen zurück. Ein besetzter Bogen fängt einen Zahn. Locke die Zunge am Zahn vorbei, bis der Haken einrastet. Die Mauer bricht und das Herz liegt 6 s frei. Zerschießt du die Mauer, sind es 4 s. Verlasse volle Streifen. Später schließt sich auch die Straße. Auf Brutal kommen zwei Zungen. Auf Rasend trifft der Rückschlag beide Seiten. Geh in die freie Mitte zurück oder lauf ganz hinaus.',
    'Nimm die Straße oder überquere die Punkte.',
    'Kehre unter einen offenen Bogen zurück.',
    'Bleib im Bogen und fang einen Zahn.',
    'Lock die Zunge am Zahn vorbei.',
    'Halte den Haken, bis er einrastet.',
    'Verlass die volle Linie.',
    'Weich den Zähnen aus.',
    'Triff das Herz!',
    'Zerstöre eine Mauer oder weiche aus.',
  ],
  'pt-BR': [
    'Use a rua livre ou atravesse o círculo pontilhado e volte sob um arco erguido antes da mordida. Um arco ocupado prende um dente. Atraia a língua além do dente até fixar a marca. A parede se rompe e o coração fica exposto por 6 s. Atirar na parede dá 4 s. Saia das faixas contínuas. Depois, a rua também pode fechar. No Brutal vêm duas línguas. No Frenético, a volta atinge os dois lados. Volte ao centro livre ou saia da área.',
    'Use a rua ou cruze os pontos.',
    'Volte sob um arco erguido.',
    'Fique no arco para prender um dente.',
    'Leve a língua além do dente.',
    'Mantenha a marca até travar.',
    'Saia da linha contínua.',
    'Afaste-se dos dentes.',
    'Ataque o coração!',
    'Quebre uma parede ou desvie da língua.',
  ],
  ru: [
    'Идите по свободной улице или выйдите за пунктирный круг и до укуса вернитесь под поднятую арку. Если под ней кто-то есть, в ней застрянет зуб. Заманите язык за зуб и дождитесь фиксации галочки. Стена рухнет и сердце откроется на 6 с. Если разбить стену выстрелами, у вас будет 4 с. Уходите со сплошных полос. Позже челюсти могут сомкнуться и на улице. В режиме Brutal языки бьют парами. В Crazed обратный удар бьёт по краям. Вернитесь в свободную середину или отойдите дальше.',
    'На улицу или за пунктирный круг.',
    'Вернитесь под поднятую арку.',
    'Останьтесь под аркой, чтобы поймать зуб.',
    'Заманите язык за зуб.',
    'Удерживайте галочку до фиксации.',
    'Сойдите со сплошной линии.',
    'Уходите от зубов.',
    'Бейте в сердце!',
    'Разбейте стену или уклонитесь от языка.',
  ],
  ja: [
    '開いた通りに逃げるか、点線の輪を出て、噛みつく前に立ち上がったアーチの下へ戻ろう。誰かが下にいれば歯が残る。歯の向こうまで舌を誘い、チェック印が固定されると壁が壊れ、心臓が6秒間むき出しになる。壁を撃ち壊すと4秒間。実線の帯は避けよう。後半は通りも閉じる。ブルータルでは舌が2本になり、クレイズドでは戻る舌が両脇を打つ。空いた中央に戻るか大きく離れよう。',
    '通りに逃げるか点線の外へ。',
    '立ち上がったアーチの下へ戻れ。',
    'アーチの下で歯を捕らえよう。',
    '歯の向こうへ舌を誘え。',
    'チェック印が固定されるまで待て。',
    '実線から離れろ。',
    '歯の間から離れろ。',
    '心臓を狙え！',
    '壁を壊すか舌を避けろ。',
  ],
  ko: [
    '열린 길로 피하거나 점선을 넘어간 뒤 물기 전에 세워진 아치 아래로 돌아오세요. 누구든 아치 아래에 있으면 이빨이 남습니다. 이빨 너머로 혀를 유인해 확인 표시를 고정하면 벽이 깨지고 심장이 6초간 드러납니다. 벽을 직접 부수면 4초입니다. 실선 구역을 피하세요. 후반에는 길도 닫힙니다. 잔혹 모드에서는 혀가 둘이며 광란 모드에서는 돌아오는 혀가 양옆을 칩니다. 빈 중앙으로 돌아오거나 멀리 피하세요.',
    '열린 길이나 점선 밖으로 이동하세요.',
    '세워진 아치 아래로 돌아오세요.',
    '아치 밑에서 이빨을 잡으세요.',
    '이빨 너머로 혀를 유인하세요.',
    '확인 표시가 고정될 때까지 유지하세요.',
    '실선을 벗어나세요.',
    '이빨 사이에서 벗어나세요.',
    '심장을 공격하세요!',
    '벽을 부수거나 혀를 피하세요.',
  ],
  'zh-Hans': [
    '走空街，或跨出虚线圈，在咬下前回到升起的拱门下。只要门下有人，就能卡住一颗牙。把舌头引到牙齿另一边，等对勾锁定，墙就会碎裂，心脏暴露6秒。直接打破墙可获得4秒。躲开实线条带。后期街道也会合拢。残暴形态会伸出两条舌头。狂乱形态下，缩回的舌头会打击两侧。回到中间的空隙或跑远。',
    '走空街或跨出虚线圈。',
    '回到升起的拱门下。',
    '留在门下，卡住牙齿。',
    '把舌头引到牙齿另一边。',
    '保持对勾，等它锁定。',
    '离开实线。',
    '躲开牙齿。',
    '攻击心脏！',
    '打破墙或躲开舌头。',
  ],
  'zh-Hant': [
    '走空街，或跨出虛線圈，在咬下前回到升起的拱門下。只要門下有人，就能卡住一顆牙。把舌頭引到牙齒另一邊，等勾號鎖定，牆就會碎裂，心臟露出6秒。直接打破牆可獲得4秒。避開實線條帶。後期街道也會合攏。殘暴形態會伸出兩條舌頭。狂亂形態下，縮回的舌頭會打擊兩側。回到中間的空隙或跑遠。',
    '走空街或跨出虛線圈。',
    '回到升起的拱門下。',
    '留在門下，卡住牙齒。',
    '把舌頭引到牙齒另一邊。',
    '保持勾號，等它鎖定。',
    '離開實線。',
    '避開牙齒。',
    '攻擊心臟！',
    '打破牆或避開舌頭。',
  ],
  id: [
    'Lewati jalan terbuka atau keluar dari lingkaran titik lalu kembali ke bawah gerbang yang berdiri sebelum gigitan. Gerbang yang ditempati menahan satu gigi. Pancing lidah melewati gigi sampai tanda centang terkunci. Dinding pecah dan jantung terbuka 6 detik. Menembak dinding memberi 4 detik. Jauhi garis utuh. Nanti jalan pun bisa tertutup. Di Brutal ada dua lidah. Di Crazed, lidah yang kembali menghantam kedua sisi. Masuk lagi ke tengah atau menjauh.',
    'Lewati jalan atau lintasi titik-titik.',
    'Kembali ke bawah gerbang yang berdiri.',
    'Tetap di bawah gerbang untuk menjepit gigi.',
    'Pancing lidah melewati gigi.',
    'Tahan centang sampai terkunci.',
    'Jauhi garis utuh.',
    'Hindari gigi.',
    'Serang jantung!',
    'Hancurkan dinding atau hindari lidah.',
  ],
  ar: [
    'اسلك الشارع المفتوح أو اخرج من الدائرة المنقطة ثم عد تحت قوس مرتفع قبل العضة. وجود أي ناجٍ تحته يحجز سنًا. استدرج اللسان إلى ما وراء السن حتى تثبت علامة الصح. يتحطم الجدار وينكشف القلب لست ثوانٍ. تحطيم الجدار بالرصاص يمنحك أربع ثوانٍ. ابتعد عن الخطوط المتصلة. قد ينغلق الشارع لاحقًا. في النمط الوحشي يهاجم لسانان، وفي النمط المسعور يضرب اللسان الجانبين عند عودته. عد إلى الوسط الخالي أو ابتعد.',
    'اسلك الشارع أو تجاوز النقاط.',
    'عد تحت قوس مرتفع.',
    'ابق تحت القوس لحجز سن.',
    'استدرج اللسان إلى ما وراء السن.',
    'حافظ على علامة الصح حتى تثبت.',
    'ابتعد عن الخط المتصل.',
    'ابتعد عن الأسنان.',
    'اضرب القلب!',
    'حطم جدارًا أو تفادَ اللسان.',
  ],
  hi: [
    'खुली सड़क पर जाएँ या बिंदीदार घेरा पार करके काटने से पहले उठी हुई मेहराब के नीचे लौटें। उसके नीचे कोई भी हो तो एक दाँत फँसता है। जीभ को दाँत के पार खींचें और सही का निशान स्थिर होने दें। दीवार टूटेगी और दिल 6 सेकंड के लिए खुलेगा। गोली से दीवार तोड़ने पर 4 सेकंड मिलते हैं। ठोस पट्टियों से हटें। बाद में सड़क भी बंद हो सकती है। ब्रूटल में दो जीभें आती हैं। क्रेज़्ड में लौटती जीभ दोनों ओर मारती है। खाली बीच में लौटें या दूर हटें।',
    'सड़क पर जाएँ या बिंदुओं के पार निकलें।',
    'उठी मेहराब के नीचे लौटें।',
    'दाँत फँसाने के लिए मेहराब के नीचे रहें।',
    'जीभ को दाँत के पार खींचें।',
    'सही का निशान स्थिर होने दें।',
    'ठोस रेखा से हटें।',
    'दाँतों से दूर जाएँ।',
    'दिल पर वार करें!',
    'दीवार तोड़ें या जीभ से बचें।',
  ],
  bn: [
    'খোলা রাস্তা ধরুন অথবা বিন্দুর বৃত্ত পেরিয়ে কামড়ের আগে উঠে আসা খিলানের নিচে ফিরুন। নিচে কেউ থাকলেই একটি দাঁত আটকে যায়। জিহ্বাকে দাঁতের ওপারে টেনে নিয়ে টিক চিহ্ন স্থির হওয়া পর্যন্ত অপেক্ষা করুন। দেয়াল ভাঙবে আর ৬ সেকেন্ডের জন্য হৃদয় উন্মুক্ত হবে। গুলি করে দেয়াল ভাঙলে পাবেন ৪ সেকেন্ড। টানা দাগ থেকে সরে যান। পরে রাস্তাও বন্ধ হতে পারে। ব্রুটালে দুটি জিহ্বা আসে। ক্রেজডে ফেরার সময় জিহ্বা দুপাশে আঘাত করে। ফাঁকা মাঝখানে ফিরুন বা দূরে সরে যান।',
    'রাস্তা ধরুন বা বিন্দু পেরিয়ে যান।',
    'উঠে আসা খিলানের নিচে ফিরুন।',
    'দাঁত আটকাতে খিলানের নিচে থাকুন।',
    'জিহ্বাকে দাঁতের ওপারে টানুন।',
    'টিক চিহ্ন স্থির হওয়া পর্যন্ত অপেক্ষা করুন।',
    'টানা দাগ থেকে সরুন।',
    'দাঁত থেকে দূরে যান।',
    'হৃদয়ে আঘাত করুন!',
    'দেয়াল ভাঙুন বা জিহ্বা এড়ান।',
  ],
  ur: [
    'کھلی سڑک پر جائیں یا نقطوں کا دائرہ پار کر کے کاٹنے سے پہلے ابھری ہوئی محراب کے نیچے لوٹیں۔ نیچے کوئی بھی ہو تو ایک دانت پھنس جاتا ہے۔ زبان کو دانت کے پار کھینچیں اور درست کا نشان ٹھہرنے دیں۔ دیوار ٹوٹے گی اور دل چھ سیکنڈ کے لیے کھلے گا۔ گولی سے دیوار توڑنے پر چار سیکنڈ ملتے ہیں۔ مسلسل لکیروں سے ہٹیں۔ بعد میں سڑک بھی بند ہو سکتی ہے۔ بروٹل میں دو زبانیں آتی ہیں۔ کریزڈ میں لوٹتی زبان دونوں طرف وار کرتی ہے۔ خالی وسط میں لوٹیں یا دور ہٹیں۔',
    'سڑک پر جائیں یا نقطوں سے آگے نکلیں۔',
    'ابھری ہوئی محراب کے نیچے لوٹیں۔',
    'دانت پھنسانے کے لیے محراب تلے رہیں۔',
    'زبان کو دانت کے پار کھینچیں۔',
    'درست کا نشان ٹھہرنے دیں۔',
    'مسلسل لکیر سے ہٹیں۔',
    'دانتوں سے دور ہٹیں۔',
    'دل پر وار کریں!',
    'دیوار توڑیں یا زبان سے بچیں۔',
  ],
};
const words = (locale: string) => (Object.hasOwn(copy, locale) ? copy[locale] : copy.en);
export const cityGuide = (locale: string) => words(locale)[0];
export function cityHint(locale: string, now: number, cues: readonly BossCue[], p?: Vec & { id: string }) {
  const [, draw, back, hold, bait, lined, dodge, crush, heart, wall] = words(locale);
  const j = cues.find((q) => q.kind === 'raid-jaw' && now < q.until);
  if (j?.kind !== 'raid-jaw') return '';
  if (now < j.at) {
    if (p && j.doors.some((d) => d.progress === 1 && underCityArch(p, d))) return hold;
    if (p && Math.abs(p[j.axis] - j.center) + citySizes.feet < citySizes.street / 2) return '';
    return p && j.doors.some((d) => d.owner === p.id && d.progress === 1) ? back : draw;
  }
  for (const q of cues) {
    if (
      q.kind === 'raid-crush' &&
      now >= q.warnAt &&
      now < q.at &&
      (!p || q.boxes.some((b) => segmentRect(p, p, b, citySizes.feet + 3)))
    )
      return crush;
    if (
      q.kind === 'raid-tongue' &&
      now >= q.lockAt &&
      now < q.at &&
      q.caught < 0 &&
      (!p || cityBands(q).some((b) => serviceBeamContact(p, p, b, citySizes.feet + 3)))
    )
      return dodge;
  }
  for (const q of cues)
    if (q.kind === 'raid-tongue' && q.tracking === p?.id && now >= q.warnAt && now < q.lockAt) {
      if (q.caught >= 0) return lined;
      if (
        j.doors.some(
          (d, i) =>
            d.tooth &&
            !d.spent &&
            !cues.some(
              (t) =>
                t.kind === 'raid-tongue' &&
                t.caught === i &&
                t.id !== q.id &&
                t.lockAt <= q.lockAt &&
                t.until > now,
            ),
        )
      )
        return bait;
    }
  if (now < j.openUntil) return heart;
  return cues.some((q) => q.kind === 'raid-prop' && q.role === 'wall' && q.health > 0 && now < q.until)
    ? wall
    : '';
}
