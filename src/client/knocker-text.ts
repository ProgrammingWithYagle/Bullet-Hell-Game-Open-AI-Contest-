import type { BossCue } from '../shared/boss-director.ts';
import type { Vec } from '../shared/protocol.ts';
import {
  atBrace,
  canSlam,
  canWedge,
  doorBonus,
  doorRules,
  type Door,
} from '../shared/last-knocker.ts';
import { wedgeFits } from '../shared/knocker-floor.ts';

type Copy = [
  guide: string,
  brace: string,
  wedge: string,
  short: string,
  wait: string,
  out: string,
  pull: string,
  bolt: string,
  close: string,
  open: string,
  slam: string,
];
const lines: Record<string, Copy> = {
  en: [
    'Stand at the rear bar when the door stops to break the spring and hurt the Knocker. Sidestep sliding bolts. Paired arrows warn of a return. For a harder hit, tap Interact between the arcs before knock three. Anyone can then run along the stopped door to the ring. A wide swing hits harder. A slam chains the next door. Wedge it early and pull the ring back to the hinge. In Crazed, wait for knock two to set a wedge.',
    'Brace behind the hinge when the door stops.',
    'Set a wedge between the arcs with {key}.',
    'Chain! Set a short stop with {key}.',
    'Wait for knock two.',
    'Start near the hinge. Run to the ring.',
    'Start at the ring. Pull toward the hinge.',
    'Dodge the sliding bolt.',
    'The spring is closing the door.',
    'Door open. Attack!',
    'Slam! Attack now.',
  ],
  es: [
    'Ponte en la barra trasera cuando pare la puerta para romper el resorte y dañar al jefe. Esquiva los cerrojos. Las flechas opuestas avisan del regreso. Para golpear más fuerte, pulsa Interactuar entre los arcos antes del tercer golpe. Al pararse la puerta, cualquiera puede correr por ella hasta la argolla. Cuanto más se abra, más daño hará. Tras el portazo, la siguiente puerta lleva cadena. Pon la cuña al principio y tira de la argolla hacia la bisagra. En la forma frenética, espera al segundo golpe para poner la cuña.',
    'Sujeta la bisagra por detrás al pararse la puerta.',
    'Pon la cuña entre los arcos con {key}.',
    '¡Cadena! Pon la cuña al principio con {key}.',
    'Espera al segundo golpe.',
    'Corre de la bisagra a la argolla.',
    'Tira de la argolla hacia la bisagra.',
    'Esquiva el cerrojo.',
    'El resorte cierra la puerta.',
    'Puerta abierta. ¡Ataca!',
    '¡Portazo! Ataca ya.',
  ],
  fr: [
    'Placez-vous sur la barre arrière quand la porte s’arrête pour casser le ressort et blesser le boss. Esquivez les verrous. Les flèches opposées annoncent le retour. Pour frapper plus fort, appuyez sur Interagir entre les arcs avant le troisième coup. Dès que le battant se bloque, tout le monde peut le longer en courant vers l’anneau. Plus la porte s’ouvre, plus le choc est fort. La porte suivante sera enchaînée. Calez-la tôt et tirez l’anneau vers la charnière. En mode frénétique, attendez le deuxième coup pour la caler.',
    'Bloquez la charnière par-derrière à l’arrêt.',
    'Posez une cale entre les arcs avec {key}.',
    'Chaîne ! Calez tôt avec {key}.',
    'Attendez le deuxième coup.',
    'Courez de la charnière à l’anneau.',
    'Tirez l’anneau vers la charnière.',
    'Évitez le verrou.',
    'Le ressort referme la porte.',
    'Porte ouverte. Attaquez !',
    'La porte claque. Attaquez !',
  ],
  de: [
    'Steh beim Anschlag an der hinteren Strebe. So brichst du die Feder und verletzt den Boss. Weiche Riegeln aus. Gegenpfeile zeigen die Rückkehr an. Drücke vor dem dritten Klopfen zwischen den Bögen auf Interagieren, um einen Keil zu setzen. Sobald die Tür stoppt, kann jeder am Türblatt zum Ring laufen. Je weiter sie aufgeht, desto härter der Schlag. Nach dem Zuschlagen hängt an der nächsten Tür eine Kette. Setze den Keil früh und zieh den Ring zum Scharnier. In der rasenden Form kannst du den Keil erst ab dem zweiten Klopfen setzen.',
    'Stütz die Tür beim Stopp hinter dem Scharnier ab.',
    'Setze zwischen den Bögen mit {key} einen Keil.',
    'Kette! Setze den Keil früh mit {key}.',
    'Warte auf das zweite Klopfen.',
    'Lauf vom Scharnier zum Ring.',
    'Zieh den Ring zum Scharnier.',
    'Weiche dem Riegel aus.',
    'Die Feder zieht die Tür zu.',
    'Tür offen. Greif an!',
    'Tür zugeschlagen! Jetzt angreifen.',
  ],
  'pt-BR': [
    'Fique na barra de trás quando a porta parar para quebrar a mola e ferir o chefe. Desvie dos ferrolhos. Setas opostas indicam o retorno. Para golpear com mais força, toque em Interagir entre os arcos antes da terceira batida. Quando a porta travar, qualquer um pode correr ao longo dela até a argola. Quanto mais a porta abrir, mais forte a pancada. Ao bater a porta, a próxima vem com corrente. Trave logo no início e puxe a argola até a dobradiça. Na forma frenética, espere a segunda batida para usar o calço.',
    'Segure atrás da dobradiça quando a porta parar.',
    'Ponha o calço entre os arcos com {key}.',
    'Corrente! Trave no início com {key}.',
    'Espere a segunda batida.',
    'Corra da dobradiça até a argola.',
    'Puxe a argola até a dobradiça.',
    'Desvie do ferrolho.',
    'A mola fecha a porta.',
    'Porta aberta. Ataque!',
    'Porta batida! Ataque agora.',
  ],
  ru: [
    'Когда дверь остановится, встаньте у задней скобы, чтобы сломать пружину и ранить босса. Уходите с пути засовов. Встречные стрелки означают возврат. Для сильного удара нажмите «Действие» между дугами до третьего стука. Как только дверь застопорится, любой может пробежать вдоль неё к кольцу. Чем шире открыта дверь, тем сильнее удар. Если захлопнуть дверь, следующая будет на цепи. Ставьте клин ближе к началу и тяните кольцо к петле. В безумной форме клин доступен со второго стука.',
    'При остановке двери удержите скобу за петлёй.',
    'Поставьте клин между дугами кнопкой {key}.',
    'Цепь! Ставьте клин в начале дуги кнопкой {key}.',
    'Ждите второго стука.',
    'Бегите от петли к кольцу.',
    'Тяните кольцо к петле.',
    'Уклонитесь от засова.',
    'Пружина закрывает дверь.',
    'Дверь открыта. Атакуйте!',
    'Дверь захлопнулась! Бейте.',
  ],
  ja: [
    '扉が止まる瞬間に蝶番の裏の金具に立つと、ばねが壊れてボスにダメージを与える。滑るかんぬきを避けよう。逆向きの矢印は戻る合図。大きな一撃を狙うなら、3回目のノックの前に弧の間で「調べる」を押してくさびを置く。扉が止まったら誰でも扉に沿って輪まで走れる。大きく開くほど強力。閉めると次の扉には鎖が付く。早めに止めて輪を蝶番まで引こう。狂乱時は2回目のノックからくさびを置ける。',
    '扉が止まる瞬間に蝶番の裏で支えよう。',
    '弧の間で {key} を押してくさびを置く。',
    '鎖だ！ {key} で手前にくさびを置こう。',
    '2回目のノックを待とう。',
    '蝶番から輪まで走ろう。',
    '輪を蝶番まで引こう。',
    'かんぬきを避けよう。',
    'ばねで扉が閉まる。',
    '扉が開いた。攻撃しよう！',
    '扉が閉まった！ 今すぐ攻撃！',
  ],
  ko: [
    '문이 멈출 때 경첩 뒤의 막대 위에 서면 용수철이 부서지고 보스가 피해를 입습니다. 빗장을 피하세요. 반대 방향의 화살표는 빗장이 돌아온다는 표시입니다. 더 세게 치려면 세 번째 노크 전에 두 원호 사이에서 상호작용을 눌러 쐐기를 박으세요. 문이 멈추면 누구든 문을 따라 고리까지 달릴 수 있습니다. 크게 열수록 타격이 강합니다. 문을 닫으면 다음 문에는 사슬이 걸립니다. 일찍 막고 고리를 경첩으로 당기세요. 광란 형태에서는 두 번째 노크부터 쐐기를 박을 수 있습니다.',
    '문이 멈출 때 경첩 뒤에서 버티세요.',
    '두 원호 사이에서 {key} 키로 쐐기를 박으세요.',
    '사슬입니다! {key} 키로 일찍 막으세요.',
    '두 번째 노크를 기다리세요.',
    '경첩에서 고리까지 달리세요.',
    '고리를 경첩으로 당기세요.',
    '빗장을 피하세요.',
    '용수철이 문을 닫습니다.',
    '문이 열렸습니다. 공격하세요!',
    '문이 닫혔습니다! 지금 공격하세요.',
  ],
  'zh-Hans': [
    '门停住时站在合页后方的横杆处，震断弹簧并伤害首领。避开滑动的门闩。反向箭头预示门闩会折返。想重击首领，就在第三声敲门前站在两条弧线之间按下互动键，放好门楔。门停住后，任何人都能沿门板跑向门环。门开得越大，撞击越重。摔门后，下一扇门会挂上锁链。尽早卡住门，把门环拉向合页。狂乱形态下，第二声敲门后才能放门楔。',
    '门停住时在合页后方撑住。',
    '在两条弧线之间按 {key} 放置门楔。',
    '有锁链！按 {key} 尽早卡住门。',
    '等待第二声敲门。',
    '从合页跑向门环。',
    '把门环拉向合页。',
    '避开滑动的门闩。',
    '弹簧正在关门。',
    '门开了，进攻！',
    '门摔上了！快进攻。',
  ],
  'zh-Hant': [
    '門停住時站在鉸鏈後方的橫桿處，震斷彈簧並傷害首領。避開滑動的門閂。反向箭頭表示門閂會折返。想重擊首領，就在第三聲敲門前站在兩條弧線之間按下互動鍵，放好門楔。門停住後，任何人都能沿門板跑向門環。門開得越大，撞擊越重。甩門後，下一扇門會掛上鎖鏈。儘早卡住門，把門環拉向鉸鏈。狂亂型態下，第二聲敲門後才能放門楔。',
    '門停住時在鉸鏈後方撐住。',
    '在兩條弧線之間按 {key} 放置門楔。',
    '有鎖鏈！按 {key} 儘早卡住門。',
    '等待第二聲敲門。',
    '從鉸鏈跑向門環。',
    '把門環拉向鉸鏈。',
    '避開滑動的門閂。',
    '彈簧正在關門。',
    '門開了，進攻！',
    '門已甩上！快進攻。',
  ],
  id: [
    'Berdirilah di palang belakang saat pintu berhenti untuk mematahkan pegas dan melukai bos. Hindari gerendel yang meluncur. Panah berlawanan menandai gerendel yang akan kembali. Untuk serangan kuat, tekan Interaksi di antara dua busur sebelum ketukan ketiga. Saat pintu tertahan, siapa saja bisa berlari menyusuri pintu ke cincin. Makin lebar bukaan, makin keras hantamannya. Setelah dibanting, pintu berikutnya berantai. Ganjal di awal dan tarik cincin ke engsel. Dalam wujud mengamuk, tunggu ketukan kedua untuk memasang ganjal.',
    'Tahan di belakang engsel saat pintu berhenti.',
    'Tekan {key} di antara busur untuk mengganjal.',
    'Rantai! Pasang ganjal di awal dengan {key}.',
    'Tunggu ketukan kedua.',
    'Lari dari engsel ke cincin.',
    'Tarik cincin ke arah engsel.',
    'Hindari gerendel.',
    'Pegas menutup pintu.',
    'Pintu terbuka. Serang!',
    'Pintu terbanting! Serang sekarang.',
  ],
  ar: [
    'قف عند العارضة الخلفية لحظة توقف الباب لكسر النابض وإصابة الزعيم. تفادَ المزاليج المنزلقة. يشير السهمان المتعاكسان إلى عودتها. لضربة أقوى اضغط زر التفاعل بين القوسين قبل الطرقة الثالثة لوضع إسفين. عند توقف الباب يمكن لأي لاعب الركض بمحاذاته نحو الحلقة. كلما اتسعت الفتحة اشتدت الضربة. بعد صفق الباب يظهر الباب التالي مقيدًا بسلسلة. أوقفه مبكرًا واسحب الحلقة نحو المفصلة. في حالة الهياج انتظر الطرقة الثانية لوضع الإسفين.',
    'أسند الباب من خلف المفصلة عند توقفه.',
    'ضع إسفينًا بين القوسين بضغط {key}.',
    'سلسلة! أوقف الباب مبكرًا بضغط {key}.',
    'انتظر الطرقة الثانية.',
    'اركض من المفصلة إلى الحلقة.',
    'اسحب الحلقة نحو المفصلة.',
    'تفادَ المزلاج المنزلق.',
    'النابض يغلق الباب.',
    'الباب مفتوح. هاجم!',
    'انصفق الباب! هاجم الآن.',
  ],
  hi: [
    'दरवाज़ा रुकते समय पीछे की छड़ पर खड़े रहें। स्प्रिंग टूटेगी और बॉस को चोट लगेगी। सरकती चिटकनियों से बचें। उलटे तीर उनकी वापसी दिखाते हैं। ज़ोरदार वार के लिए तीसरी दस्तक से पहले दोनों चापों के बीच जाकर बातचीत का बटन दबाएँ और कील अड़ाएँ। दरवाज़ा रुकने पर कोई भी उसके साथ कुंडे तक दौड़ सकता है। दरवाज़ा जितना खुलेगा, वार उतना तेज़ होगा। उसे पटकने पर अगले दरवाज़े में ज़ंजीर होगी। उसे जल्दी रोकें और कुंडा कब्ज़े तक खींचें। उन्मत्त रूप में कील लगाने के लिए दूसरी दस्तक तक रुकें।',
    'दरवाज़ा रुकते समय कब्ज़े के पीछे टेक लगाएँ।',
    'चापों के बीच {key} दबाकर कील अड़ाएँ।',
    'ज़ंजीर! {key} दबाकर जल्दी रोकें।',
    'दूसरी दस्तक का इंतज़ार करें।',
    'कब्ज़े से कुंडे तक दौड़ें।',
    'कुंडे को कब्ज़े तक खींचें।',
    'सरकती चिटकनी से बचें।',
    'स्प्रिंग दरवाज़ा बंद कर रही है।',
    'दरवाज़ा खुला है। हमला करें!',
    'दरवाज़ा बंद हुआ! अभी हमला करें।',
  ],
  bn: [
    'দরজা থামার সময় পেছনের দণ্ডে দাঁড়ালে স্প্রিং ভাঙবে আর বস আঘাত পাবে। ছুটে আসা খিল এড়ান। উল্টো তির খিলের ফেরার দিক দেখায়। জোরে আঘাত করতে তৃতীয় টোকার আগে দুই বাঁকা রেখার মাঝে গিয়ে ইন্টার‍্যাক্ট চাপুন এবং কীলক বসান। দরজা থামলে যে কেউ দরজা বরাবর কড়া পর্যন্ত দৌড়াতে পারে। যত বেশি খুলবে আঘাত তত জোরে লাগবে। সজোরে বন্ধ করলে পরের দরজায় শিকল থাকবে। শুরুতেই আটকে কড়া কবজার দিকে টানুন। উন্মত্ত রূপে কীলক বসাতে দ্বিতীয় টোকা পর্যন্ত অপেক্ষা করুন।',
    'দরজা থামলে কবজার পেছনে ঠেকা দিন।',
    'দুই বাঁকা রেখার মাঝে {key} চেপে কীলক বসান।',
    'শিকল! {key} চেপে শুরুতেই আটকান।',
    'দ্বিতীয় টোকা পর্যন্ত অপেক্ষা করুন।',
    'কবজা থেকে কড়া পর্যন্ত দৌড়ান।',
    'কড়া কবজার দিকে টানুন।',
    'ছুটে আসা খিল এড়ান।',
    'স্প্রিং দরজা বন্ধ করছে।',
    'দরজা খোলা। আক্রমণ করুন!',
    'দরজা বন্ধ! এখনই আক্রমণ করুন।',
  ],
  ur: [
    'دروازہ رکتے وقت پچھلی سلاخ پر کھڑے ہوں۔ اسپرنگ ٹوٹے گا اور باس کو چوٹ لگے گی۔ سرکتی چٹخنیوں سے بچیں۔ الٹے تیر ان کی واپسی دکھاتے ہیں۔ زور دار وار کے لیے تیسری دستک سے پہلے دونوں قوسوں کے درمیان تعامل کا بٹن دبائیں اور پچر لگائیں۔ دروازہ رکنے پر کوئی بھی اس کے ساتھ ساتھ کڑے تک دوڑ سکتا ہے۔ جتنا زیادہ کھلے گا اتنا زور کا وار ہوگا۔ دروازہ پٹخنے پر اگلے دروازے میں زنجیر ہوگی۔ اسے شروع میں روکیں اور کڑا قبضے تک کھینچیں۔ جنونی حالت میں پچر لگانے کے لیے دوسری دستک کا انتظار کریں۔',
    'دروازہ رکتے وقت قبضے کے پیچھے سہارا دیں۔',
    'قوسوں کے درمیان {key} دبا کر پچر لگائیں۔',
    'زنجیر! {key} دبا کر شروع میں روکیں۔',
    'دوسری دستک کا انتظار کریں۔',
    'قبضے سے کڑے تک دوڑیں۔',
    'کڑا قبضے تک کھینچیں۔',
    'سرکتی چٹخنی سے بچیں۔',
    'اسپرنگ دروازہ بند کر رہا ہے۔',
    'دروازہ کھلا ہے۔ حملہ کریں!',
    'دروازہ بند ہوا! ابھی حملہ کریں۔',
  ],
};
const copy = (locale: string) => (Object.hasOwn(lines, locale) ? lines[locale] : lines.en);
export const knockerGuide = (locale: string) => copy(locale)[0];
export function knockerHint(
  locale: string,
  t: number,
  cues: readonly BossCue[],
  binding: string,
  feet?: Vec,
) {
  const [, brace, wedge, short, wait, out, pull, bolt, close, open, slam] = copy(locale);
  const s = cues.find(
    (q): q is Door =>
      q.kind === 'endless-state' && q.style === 'knock' && q.start <= t && t < q.until,
  );
  if (!s) return brace;
  if (s.kick) return slam;
  const track = s.bolts.some(
    (b) =>
      (t >= b.at - 15 && t < b.until) ||
      (b.back && t >= b.back - 15 && t < b.back + doorRules.boltTravel),
  );
  if (t < s.open && feet && atBrace(s, feet)) return track ? brace + ' ' + bolt : brace;
  if (s.wedge && (t < s.open || canSlam(s, t))) return s.chain ? pull : out;
  if (t < s.slot) return wait + ' ' + brace;
  if (canWedge(s, t)) {
    const tap = (s.chain ? short : wedge).replace('{key}', () => binding);
    return feet && wedgeFits(s, feet) ? tap : brace + ' ' + tap;
  }
  if (s.close && t >= s.close - 16 && t < s.shut) return track ? close + ' ' + bolt : close;
  if (track) return bolt;
  if (t < s.open) return brace;
  return doorBonus(s, t) > 1 ? open : '';
}
