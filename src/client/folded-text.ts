import type { BossCue } from '../shared/boss-director.ts';

const help = {
  en: ['The solid lines mark incoming shots. The dashed lines show their return from the seam.',
    'Stand in the marked refuge as shots pass to open a team attack after the sequence. The small circle marks a sidestep during a straight volley.',
    'The fold has opened. Strike while the Folded Man stands still.'],
  ar: ['تُظهر الخطوط المتصلة مسار الطلقات، وتُظهر الخطوط المتقطعة مسار ارتدادها من الطيّة.',
    'قف في الملجأ المعلّم أثناء مرور الطلقات لتفتح فرصة هجوم للفريق بعد انتهاء السلسلة. تحدد الدائرة الصغيرة موضع تفادٍ عند إطلاق طلقات مستقيمة.',
    'انفتحت الطيّة. هاجم الرجل المطوي ما دام ثابتًا.'],
  bn: ['টানা রেখা গোলার আসার পথ, আর ভাঙা রেখা ভাঁজ থেকে ফিরে যাওয়ার পথ দেখায়।',
    'গোলা যাওয়ার সময় চিহ্নিত আশ্রয়ে দাঁড়ান। ধাপটি শেষ হলে দল আঘাতের সুযোগ পাবে। ছোট বৃত্তটি সোজা গোলা এড়ানোর জায়গা দেখায়।',
    'ভাঁজ খুলেছে। ভাঁজধারী স্থির থাকা অবস্থায় আঘাত করুন।'],
  de: ['Durchgezogene Linien zeigen den Anflug. Gestrichelte Linien zeigen den Rückweg von der Falte.',
    'Bleib beim Beschuss im markierten Schutzbereich. Nach der Serie kann das Team angreifen. Der kleine Kreis zeigt einen Ausweichpunkt für gerade Salven.',
    'Die Falte ist offen. Greif an, solange der Gefaltete stillsteht.'],
  es: ['Las líneas continuas señalan los disparos de ida. Las discontinuas muestran cómo rebotan en el pliegue.',
    'Quédate en el refugio marcado mientras pasan los disparos. Tras la secuencia, todo el equipo podrá atacar. El círculo pequeño señala dónde esquivar una descarga recta.',
    'El pliegue se abrió. Ataca mientras el Hombre Plegado siga quieto.'],
  fr: ['Les traits pleins indiquent la trajectoire des tirs. Les pointillés montrent leur retour depuis le pli.',
    'Restez dans le refuge marqué pendant la salve pour ouvrir une occasion d’attaque collective à la fin de la séquence. Le petit cercle indique où esquiver une salve droite.',
    'Le pli s’est ouvert. Frappez pendant que l’Homme plié reste immobile.'],
  hi: ['ठोस रेखाएँ आती गोलियों का रास्ता दिखाती हैं। टूटी रेखाएँ मोड़ से लौटती गोलियों का रास्ता दिखाती हैं।',
    'गोलियाँ गुजरते समय चिह्नित शरण में खड़े रहें। क्रम पूरा होने पर टीम को हमले का मौका मिलेगा। छोटा घेरा सीधी गोलियों से बचने की जगह दिखाता है।',
    'मोड़ खुल गया है। मुड़ा हुआ आदमी स्थिर है, तब तक वार करें।'],
  id: ['Garis utuh menunjukkan tembakan yang datang. Garis putus-putus menunjukkan pantulannya dari lipatan.',
    'Berdiri di perlindungan bertanda saat tembakan lewat untuk membuka kesempatan menyerang bagi tim setelah rangkaian usai. Lingkaran kecil menunjukkan tempat menghindari tembakan lurus.',
    'Lipatan terbuka. Serang selagi Pria Terlipat diam.'],
  ja: ['実線は飛んでくる弾道、破線は折り目から跳ね返る弾道です。',
    '弾が通る間に印のある避難場所に立つと、一連の攻撃の後で味方全員に攻撃の隙が生まれます。小さな円は直進弾を避ける場所です。',
    '折り目が開きました。折り畳まれた男が立ち止まっている間に攻撃します。'],
  ko: ['실선은 날아오는 탄도를, 점선은 접힌 선에서 튕겨 돌아오는 경로를 나타냅니다.',
    '탄환이 지나갈 때 표시된 피난처에 서 있으면 연속 공격 뒤에 팀 전체가 공격할 기회를 얻습니다. 작은 원은 직선 탄환을 피할 자리입니다.',
    '접힌 틈이 열렸습니다. 접힌 남자가 멈춰 있는 동안 공격하세요.'],
  'pt-BR': ['As linhas contínuas mostram a ida dos disparos. As tracejadas mostram a volta depois da dobra.',
    'Fique no refúgio marcado durante a passagem dos disparos. No fim da sequência, a equipe terá uma chance de atacar. O círculo pequeno indica onde esquivar de uma rajada reta.',
    'A dobra se abriu. Ataque enquanto o Homem Dobrado estiver parado.'],
  ru: ['Сплошные линии показывают путь подлетающих снарядов. Пунктир показывает путь после отражения от складки.',
    'Оставайтесь в отмеченном укрытии, пока летят снаряды. После серии у команды появится возможность атаковать. Малый круг показывает, куда уклониться при прямом залпе.',
    'Складка раскрылась. Атакуйте, пока Сложенный человек стоит на месте.'],
  ur: ['مسلسل لکیریں آتی گولیوں کا راستہ دکھاتی ہیں۔ ٹوٹی لکیریں تہ سے پلٹنے کا راستہ دکھاتی ہیں۔',
    'گولیاں گزرتے وقت نشان زدہ پناہ میں کھڑے رہیں۔ سلسلہ ختم ہونے پر ٹیم کو حملے کا موقع ملے گا۔ چھوٹا دائرہ سیدھی گولیوں سے بچنے کی جگہ دکھاتا ہے۔',
    'تہ کھل گئی ہے۔ تہ شدہ آدمی کے ٹھہرے رہنے تک وار کریں۔'],
  'zh-Hans': ['实线显示入射路径，虚线显示弹丸从折痕反弹的路径。',
    '弹丸飞过时站在标出的避难区内，连击结束后全队即可获得攻击机会。小圆标出直射齐发时的闪避位置。',
    '折痕已经打开。趁折叠人站定时攻击。'],
  'zh-Hant': ['實線顯示入射路徑，虛線顯示彈丸從摺痕反彈的路徑。',
    '彈丸飛過時站在標出的避難區內，連擊結束後全隊即可獲得攻擊機會。小圓標出直射齊發時的閃避位置。',
    '摺痕已經打開。趁摺疊人站定時攻擊。'],
} as const;

const words = (locale: string) => Object.hasOwn(help, locale) ? help[locale as keyof typeof help] : help.en;

export function foldedGuide(locale: string) { return words(locale).join(' '); }

export function foldedHint(locale: string, now: number, cues: readonly BossCue[]) {
  const text = words(locale);
  if (cues.some(cue => cue.kind === 'endless-folded' && cue.style === 'opening' && cue.at <= now && now < cue.until)) return text[2];
  if (cues.some(cue => cue.kind === 'endless-folded' && cue.style === 'fan' && cue.bornAt <= now && now < cue.until)) return text[1];
  return text[0];
}
