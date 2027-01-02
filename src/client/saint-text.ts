import type { BossCue } from '../shared/boss-director.ts';
import { saintRules as r, type Mask, type Sail, type Opening } from '../shared/last-breath-saint.ts';

type Copy = [
  guide: string,
  air: string,
  draw: string,
  gap: string,
  send: string,
  gasp: string,
  reverse: string,
  turn: string,
  open: string,
];
const lines: Record<string, Copy> = {
  en: [
    'Walk to fill your air gauge or enter a spool circle. Step out to the outer hoop to stretch a sail. Stay on it to stop the pull. Leave it to catch beads or press Interact after a catch to send it to the mask. Sending during the second gasp gives everyone air. Between the brass rims, circle a quarter turn to vent the mask. Anyone can do it. Double arrows mark returning beads. In Crazed the second diamond launches your sail.',
    'Move or reach a spool for air.',
    'Pull the cloth out to the hoop.',
    'Use the gap or shelter behind the sail.',
    '{key} sends the sail to the mask.',
    'Move for air or send a sail now.',
    'Watch the beads coming back.',
    'Turn a quarter circle between the rims.',
    'Mask open. Attack!',
  ],
  es: [
    'Camina para llenar la barra de aire o entra en el círculo de un carrete. Sal hasta el aro exterior para tensar una vela. Sobre ella resistes la succión. Deja que atrape proyectiles o pulsa Interactuar tras una captura para enviarla a la máscara. Si la envías durante el segundo jadeo, todos reciben aire. Cualquiera puede purgar la máscara dando un cuarto de vuelta entre los aros de latón. Las flechas dobles marcan el regreso de los proyectiles. En Enloquecido, el segundo rombo lanza la vela.',
    'Muévete o busca un carrete para respirar.',
    'Tensa la tela hasta el aro.',
    'Cruza el hueco o cúbrete tras la vela.',
    '{key} envía la vela a la máscara.',
    'Muévete o envía una vela para dar aire.',
    'Vuelven los proyectiles.',
    'Da un cuarto de vuelta entre los aros.',
    '¡Máscara abierta! ¡Ataca!',
  ],
  fr: [
    'Marchez pour remplir la jauge d’air ou rejoignez une bobine. Tirez la toile jusqu’au cercle extérieur pour tendre une voile. Restez dessus pour résister à l’aspiration. Laissez-la arrêter les billes ou, après une prise, appuyez sur Interagir pour la renvoyer au masque. Un renvoi au second souffle donne de l’air à tous. Un quart de tour entre les deux anneaux en laiton suffit pour purger le masque. Les doubles flèches annoncent le retour des billes. En Furie, le second losange lance la voile.',
    'Bougez ou rejoignez une bobine pour respirer.',
    'Tirez la toile jusqu’au cercle.',
    'Passez par la brèche ou abritez-vous derrière la voile.',
    '{key} renvoie la voile au masque.',
    'Bougez ou renvoyez une voile pour respirer.',
    'Les billes reviennent.',
    'Faites un quart de tour entre les anneaux.',
    'Masque ouvert. Attaquez !',
  ],
  de: [
    'Geh, um Luft zu holen, oder tritt in einen Spulenkreis. Zieh das Tuch bis zum äußeren Ring. Auf dem gespannten Segel hältst du dem Sog stand. Lass es Kugeln abfangen oder schick es nach einem Fang mit Interagieren zur Maske. Beim zweiten Atemzug versorgst du so alle mit Luft. Jeder kann die Maske mit einer Vierteldrehung zwischen den Messingringen entlüften. Doppelpfeile zeigen zurückkehrende Kugeln an. Auf Rasend startet das Segel bei der zweiten Raute von selbst.',
    'Geh oder such eine Spule, um Luft zu holen.',
    'Zieh das Tuch bis zum Ring.',
    'Nimm die Lücke oder geh hinter das Segel.',
    'Mit {key} schickst du das Segel zur Maske.',
    'Geh oder schick ein Segel für frische Luft.',
    'Die Kugeln kehren um.',
    'Lauf einen Viertelkreis zwischen den Ringen.',
    'Maske offen. Angreifen!',
  ],
  'pt-BR': [
    'Caminhe para encher a barra de ar ou entre no círculo de um carretel. Puxe o pano até o aro de fora para armar uma vela. Sobre ela, você resiste à sucção. Deixe a vela pegar projéteis ou, após uma captura, use Interagir para enviá-la à máscara. Se fizer isso no segundo suspiro, todos ganham ar. Qualquer pessoa pode dar um quarto de volta entre os aros de latão para abrir a válvula. Setas duplas indicam o retorno dos projéteis. No Frenético, o segundo losango lança a vela.',
    'Ande ou alcance um carretel para respirar.',
    'Puxe o pano até o aro.',
    'Use a abertura ou se proteja atrás da vela.',
    '{key} envia a vela à máscara.',
    'Ande ou envie uma vela para dar ar.',
    'Os projéteis estão voltando.',
    'Dê um quarto de volta entre os aros.',
    'Máscara aberta. Ataque!',
  ],
  ru: [
    'Идите, чтобы набрать воздуха, или войдите в круг с катушкой. Вытяните ткань до внешнего обруча. На натянутом парусе вас не затянет. Пусть парус ловит снаряды. Поймав хотя бы один, нажмите «Взаимодействие», чтобы отправить парус к маске. На втором вдохе это даст воздух всем. Любой может открыть клапан, пройдя четверть круга между латунными кольцами. Двойные стрелки отмечают возврат снарядов. В Crazed второй ромб запускает парус.',
    'Двигайтесь или войдите в круг с катушкой.',
    'Растяните ткань до обруча.',
    'Идите в просвет или укройтесь за парусом.',
    '{key} отправит парус к маске.',
    'Двигайтесь или отправьте парус ради воздуха.',
    'Снаряды возвращаются.',
    'Пройдите четверть круга между кольцами.',
    'Маска открыта. Бейте!',
  ],
  ja: [
    '歩くか糸巻きの円に入ると空気がたまる。外の輪まで布を引いて帆を張ろう。帆の上では吸い込まれない。帆を残して弾を防ぐか、弾を受けたら「調べる」で仮面に送り返そう。二度目の息継ぎ中に送れば全員に空気が届く。誰かが真鍮の輪の間を四分の一周すると弁が開く。二重矢印は戻る弾の目印。クレイズドでは二つ目のひし形が光ると帆が飛ぶ。',
    '歩くか糸巻きで空気を補給しよう。',
    '輪まで布を引こう。',
    '隙間を通るか帆に隠れよう。',
    '{key}で帆を仮面に送ろう。',
    '歩くか帆を送って空気を補給。',
    '戻る弾に注意。',
    '輪の間を四分の一周しよう。',
    '仮面が開いた。攻撃しよう！',
  ],
  ko: [
    '걷거나 실패가 있는 원에 들어가 공기를 채우세요. 바깥 고리까지 천을 당겨 돛을 펴세요. 돛 위에서는 빨려 들어가지 않습니다. 돛으로 탄을 막거나 탄을 받으면 상호작용으로 가면에 돌려보내세요. 두 번째로 숨을 들이쉴 때 보내면 모두 공기를 얻습니다. 누구든 황동 고리 사이를 4분의 1바퀴 돌면 밸브가 열립니다. 이중 화살표는 돌아오는 탄입니다. 광란 모드에서는 두 번째 마름모가 차면 돛이 날아갑니다.',
    '걷거나 실패로 가서 숨을 채우세요.',
    '고리까지 천을 당기세요.',
    '틈으로 가거나 돛 뒤에 숨으세요.',
    '{key}로 돛을 가면에 보내세요.',
    '걷거나 돛을 보내 공기를 채우세요.',
    '탄이 돌아옵니다.',
    '고리 사이를 4분의 1바퀴 도세요.',
    '가면이 열렸습니다. 공격하세요!',
  ],
  'zh-Hans': [
    '走动或进入线轴圈补充空气。把布拉到外环就能张帆，站在帆上可抵挡吸力。可以留帆挡弹，也可在接到弹珠后按互动键把帆送回面具。第二次喘息时送帆能给全队补气。任何人都能在两道铜环间绕四分之一圈，打开气阀。双箭头表示弹珠会折返。狂乱形态下，第二颗菱形亮起时帆会自动飞出。',
    '走动或靠近线轴补气。',
    '把布拉到外环。',
    '穿过缺口或躲到帆后。',
    '按{key}把帆送回面具。',
    '走动或送帆补气。',
    '小心折返的弹珠。',
    '在两环间绕四分之一圈。',
    '面具已开，快攻击！',
  ],
  'zh-Hant': [
    '走動或進入線軸圈補充空氣。把布拉到外環就能張帆，站在帆上可抵擋吸力。可以留帆擋彈，也可在接到彈珠後按互動鍵把帆送回面具。第二次喘息時送帆能給全隊補氣。任何人都能在兩道銅環間繞四分之一圈，打開氣閥。雙箭頭表示彈珠會折返。狂亂形態下，第二顆菱形亮起時帆會自動飛出。',
    '走動或靠近線軸補氣。',
    '把布拉到外環。',
    '穿過缺口或躲到帆後。',
    '按{key}把帆送回面具。',
    '走動或送帆補氣。',
    '小心折返的彈珠。',
    '在兩環間繞四分之一圈。',
    '面具已開，快攻擊！',
  ],
  id: [
    'Berjalanlah untuk mengisi udara atau masuki lingkaran gulungan. Tarik kain hingga lingkar luar untuk membentangkan layar. Berdiri di atas layar menahan isapan. Biarkan layar menangkap peluru atau tekan Interaksi setelah menangkapnya untuk mengirim layar ke topeng. Mengirimnya pada tarikan napas kedua memberi semua orang udara. Siapa saja bisa membuka katup dengan mengitari seperempat putaran di antara cincin kuningan. Panah ganda menandai peluru yang kembali. Di Crazed, layar meluncur saat wajik kedua terisi.',
    'Berjalan atau dekati gulungan untuk mengisi udara.',
    'Tarik kain hingga lingkar luar.',
    'Lewati celah atau berlindung di balik layar.',
    '{key} mengirim layar ke topeng.',
    'Bergerak atau kirim layar untuk mengisi udara.',
    'Awas, pelurunya kembali.',
    'Berputarlah seperempat lingkaran di antara cincin.',
    'Topeng terbuka. Serang!',
  ],
  ar: [
    'امش لملء مقياس الهواء أو ادخل دائرة بكرة. اسحب القماش حتى الطوق الخارجي لنشر الشراع. قف عليه لتقاوم الشفط. اتركه يصد الكرات أو اضغط «تفاعل» بعد التقاط كرة لإرساله إلى القناع. إرساله عند الشهقة الثانية يمنح الجميع هواء. يستطيع أي لاعب فتح الصمام بالسير ربع دورة بين الطوقين النحاسيين. الأسهم المزدوجة تدل على الكرات العائدة. في النمط المسعور ينطلق الشراع مع امتلاء المعين الثاني.',
    'امش أو ادخل دائرة البكرة لتتنفس.',
    'اسحب القماش حتى الطوق.',
    'اعبر الفجوة أو احتمِ خلف الشراع.',
    'اضغط {key} لإرسال الشراع إلى القناع.',
    'تحرك أو أرسل الشراع لتوفير الهواء.',
    'احذر الكرات العائدة.',
    'سر ربع دورة بين الطوقين.',
    'انفتح القناع. هاجم!',
  ],
  hi: [
    'हवा भरने के लिए चलें या चरखी के घेरे में जाएँ। कपड़े को बाहरी घेरे तक खींचकर पाल तानें। पाल पर खड़े होने से खिंचाव रुकता है। पाल से गोलियाँ रोकें या गोली पकड़ने पर “संपर्क करें” दबाकर पाल मुखौटे की ओर भेजें। दूसरी हाँफ के समय भेजने से सबको हवा मिलती है। पीतल के घेरों के बीच चौथाई चक्कर लगाकर कोई भी वाल्व खोल सकता है। दोहरे तीर लौटती गोलियाँ दिखाते हैं। क्रेज़्ड में दूसरा हीरा भरते ही पाल उड़ता है।',
    'हवा के लिए चलें या चरखी तक जाएँ।',
    'कपड़ा घेरे तक खींचें।',
    'खाली जगह से निकलें या पाल के पीछे जाएँ।',
    '{key} दबाकर पाल मुखौटे की ओर भेजें।',
    'हवा के लिए चलें या पाल भेजें।',
    'लौटती गोलियों से बचें।',
    'घेरों के बीच चौथाई चक्कर लगाएँ।',
    'मुखौटा खुला है। हमला करें!',
  ],
  bn: [
    'বাতাস ভরতে হাঁটুন বা নাটাইয়ের বৃত্তে ঢুকুন। বাইরের বলয় পর্যন্ত কাপড় টেনে পাল টানুন। পালের ওপর দাঁড়ালে আর টানবে না। পাল দিয়ে গুলি আটকান বা গুলি ধরার পর ‘মিথস্ক্রিয়া’ চেপে পাল মুখোশের দিকে পাঠান। দ্বিতীয়বার শ্বাস টানার সময় পাঠালে সবাই বাতাস পাবে। পিতলের দুই বলয়ের মাঝে এক পাকের চার ভাগের এক ভাগ ঘুরে যে কেউ ভালভ খুলতে পারে। জোড়া তীর ফেরত আসা গুলি দেখায়। ক্রেজডে দ্বিতীয় হীরা ভরলেই পাল উড়ে যায়।',
    'বাতাসের জন্য হাঁটুন বা নাটাইয়ের কাছে যান।',
    'বলয় পর্যন্ত কাপড় টানুন।',
    'ফাঁক দিয়ে যান বা পালের আড়ালে থাকুন।',
    '{key} চেপে মুখোশের দিকে পাল পাঠান।',
    'বাতাসের জন্য হাঁটুন বা পাল পাঠান।',
    'ফিরে আসা গুলি এড়িয়ে চলুন।',
    'দুই বলয়ের মাঝে সিকি পাক ঘুরুন।',
    'মুখোশ খুলেছে। আক্রমণ করুন!',
  ],
  ur: [
    'ہوا بھرنے کے لیے چلیں یا چرخی کے دائرے میں جائیں۔ کپڑا بیرونی حلقے تک کھینچ کر بادبان تانیں۔ اس پر کھڑے ہوں تو کھنچاؤ رک جاتا ہے۔ بادبان کو گولیاں روکنے دیں یا گولی پکڑنے پر «تعامل» دبا کر اسے نقاب کی طرف بھیجیں۔ دوسری ہانپ کے وقت بھیجنے سے سب کو ہوا ملتی ہے۔ پیتل کے دونوں حلقوں کے درمیان چوتھائی چکر لگا کر کوئی بھی والو کھول سکتا ہے۔ دہرے تیر واپس آتی گولیاں دکھاتے ہیں۔ کریزڈ میں دوسرا ہیرا بھرتے ہی بادبان اڑ جاتا ہے۔',
    'ہوا کے لیے چلیں یا چرخی تک جائیں۔',
    'کپڑا حلقے تک کھینچیں۔',
    'خالی جگہ سے گزریں یا بادبان کی اوٹ لیں۔',
    '{key} دبا کر بادبان نقاب کی طرف بھیجیں۔',
    'ہوا کے لیے چلیں یا بادبان بھیجیں۔',
    'واپس آتی گولیوں سے بچیں۔',
    'حلقوں کے درمیان چوتھائی چکر لگائیں۔',
    'نقاب کھل گیا۔ حملہ کریں!',
  ],
};
const copy = (locale: string) => (Object.hasOwn(lines, locale) ? lines[locale] : lines.en);
export const saintGuide = (locale: string) => copy(locale)[0];
export function saintHint(
  locale: string,
  now: number,
  cues: readonly BossCue[],
  binding: string,
  local?: string,
) {
  const [, air, draw, gap, send, gasp, reverse, turn, open] = copy(locale);
  const m = cues.find((q): q is Mask => q.kind === 'raid-mask' && now < q.until);
  const s = cues.find((q): q is Sail => q.kind === 'raid-sail' && q.owner === local && now < q.until);
  const o = cues.find((q): q is Opening => q.kind === 'raid-airway' && now < q.until);
  const lung = m?.lungs.find((q) => q.owner === local);
  const rescue = m?.gaspAt && now >= m.gaspAt && now < m.closeAt && !m.rescued;
  const sendNow = s?.state === 'rigged' && s.charge && m && now <= m.lastSend;
  if (rescue && lung && lung.gasp < r.gaspAir)
    return sendNow ? gasp + ' ' + send.replace('{key}', () => binding) : gasp;
  if (o && !o.vented && o.grips.some((q) => q.owner === local)) return turn;
  if (m && now < m.release && lung) {
    if (s?.state === 'drawing') return draw;
    if (!s && lung.air < r.air) return air;
  }
  if (sendNow) return send.replace('{key}', () => binding);
  if (
    cues.some(
      (w) =>
        w.kind === 'raid-state' &&
        w.style === 'exhale' &&
        w.halt &&
        now >= w.halt - 30 &&
        now < w.returnAt - 18 &&
        now < w.until,
    )
  )
    return reverse;
  if (o) return o.vented ? open : turn;
  return m && now < m.release + 3 * r.wave ? gap : '';
}
