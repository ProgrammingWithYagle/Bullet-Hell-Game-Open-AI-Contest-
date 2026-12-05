import type { BossCue } from '../shared/boss-director.ts';

const help = {
  en: ['Shoot the root to cut its marked vine, or step out at the arrow.',
    'Cross a cut row for a heal. Crossing a row you or an ally pruned opens a shared chance to strike.',
    'The fork grows from a living root. Leave the band and step out of the dotted pod circle.',
    'Strike while the double chevron marks the Gardener. The opening is brief.'],
  ar: ['أطلق النار على الجذر لقطع الكرمة المعلّمة، أو اخرج في اتجاه السهم.',
    'اعبر الصف المقطوع لتتعافى. عبور صف قطعه أحد الحلفاء يفتح فرصة للجميع للهجوم.',
    'ينمو الفرع من جذر حي. اخرج من الشريط وابتعد عن دائرة الكبسولة المنقّطة.',
    'هاجم حين يظهر السهم المزدوج فوق البستاني. الفرصة قصيرة.'],
  bn: ['চিহ্নিত লতা কাটতে শিকড়ে গুলি করুন, অথবা তির ধরে বাইরে চলে যান।',
    'কাটা সারি পেরিয়ে স্বাস্থ্য ফেরান। দলের কেউ ছেঁটেছে এমন সারি পার হলে সবাই আঘাতের সুযোগ পায়।',
    'জীবিত শিকড় থেকে শাখা বের হয়। ফিতা ও বিন্দু-চিহ্নিত ফলের বৃত্ত থেকে সরে যান।',
    'মালীর কাছে জোড়া তির দেখা গেলে আঘাত করুন। সুযোগটি অল্প সময়ের।'],
  de: ['Schieß auf die Wurzel, um ihre markierte Ranke zu kappen, oder weiche am Pfeil aus.',
    'Überquere eine gekappte Reihe, um dich zu heilen. Wurde sie von euch gekappt, erhält das Team ein Angriffsfenster.',
    'Die Abzweigung wächst aus einer lebenden Wurzel. Verlasse den Streifen und den gepunkteten Samenkreis.',
    'Greif an, solange der Doppelpfeil den Gärtner markiert. Die Gelegenheit ist kurz.'],
  es: ['Dispara a la raíz para cortar su enredadera marcada o sal por la flecha.',
    'Cruza una hilera cortada para curarte. Cruzar una que haya podado tu equipo abre una oportunidad de atacar.',
    'La bifurcación brota de una raíz viva. Sal de la franja y del círculo punteado de la vaina.',
    'Ataca mientras la doble flecha señale al Jardinero. La apertura es breve.'],
  fr: ['Tirez sur la racine pour couper sa liane marquée, ou sortez par la flèche.',
    'Traversez un rang coupé pour vous soigner. Traverser un rang taillé par votre équipe ouvre une brève occasion de frapper.',
    'La branche pousse depuis une racine vivante. Quittez la bande et le cercle pointillé de la cosse.',
    'Frappez tant que le double chevron indique le Jardinier. L’ouverture est brève.'],
  hi: ['चिह्नित बेल काटने के लिए जड़ पर गोली चलाएँ या तीर के रास्ते बाहर निकलें।',
    'कटी कतार पार करके स्वास्थ्य पाएँ। अपनी टीम की काटी कतार पार करने पर सबको हमला करने का मौका मिलता है।',
    'शाखा जीवित जड़ से निकलती है। पट्टी और फली के बिंदुओं वाले घेरे से दूर हटें।',
    'माली पर दोहरा तीर दिखे तब वार करें। यह मौका कम समय का है।'],
  id: ['Tembak akar untuk memotong sulur bertanda, atau menyingkir lewat arah panah.',
    'Lewati jalur yang terpotong untuk pulih. Jika timmu memangkas jalurnya, melewatinya membuka kesempatan menyerang bagi semua.',
    'Cabang tumbuh dari akar yang hidup. Tinggalkan pita dan lingkaran polong bertitik.',
    'Serang saat panah ganda menandai Tukang Kebun. Kesempatan ini singkat.'],
  ja: ['根を撃って印の付いたつるを切るか、矢印に沿って外へ出ます。',
    '切れた列を横切ると回復します。味方が切った列を横切ると、全員に攻撃の隙ができます。',
    '分岐は生きた根から伸びます。帯と、さやの点付き円から離れます。',
    '庭師に二重の矢印が出ている間に攻撃します。隙は短時間です。'],
  ko: ['뿌리를 쏴 표시된 덩굴을 자르거나 화살표 쪽으로 벗어나세요.',
    '잘린 줄을 건너면 회복합니다. 우리 팀이 자른 줄을 건너면 모두가 공격할 기회를 얻습니다.',
    '가지는 살아 있는 뿌리에서 자랍니다. 띠와 점으로 표시된 꼬투리 원에서 벗어나세요.',
    '정원사에게 이중 화살표가 뜨면 공격하세요. 빈틈은 잠깐입니다.'],
  'pt-BR': ['Atire na raiz para cortar a trepadeira marcada ou saia pela seta.',
    'Atravesse uma fileira cortada para se curar. Cruzar uma fileira podada pela equipe abre uma chance coletiva de atacar.',
    'O ramo cresce de uma raiz viva. Saia da faixa e do círculo pontilhado da vagem.',
    'Ataque enquanto a seta dupla marcar o Jardineiro. A abertura dura pouco.'],
  ru: ['Стреляйте в корень, чтобы срезать отмеченную лозу, или отойдите по стрелке.',
    'Пересеките срезанную полосу, чтобы восстановить здоровье. Если её срезал союзник, пересечение откроет возможность атаки для всей команды.',
    'Ветвь растёт из живого корня. Уйдите с полосы и из отмеченного точками круга стручка.',
    'Атакуйте, пока двойная стрелка отмечает Садовника. Окно быстро закроется.'],
  ur: ['نشان زدہ بیل کاٹنے کے لیے جڑ پر گولی چلائیں یا تیر کے رخ باہر نکلیں۔',
    'کٹی قطار پار کر کے صحت بحال کریں۔ اپنی ٹیم کی کاٹی قطار پار کرنے سے سب کو وار کا موقع ملتا ہے۔',
    'شاخ زندہ جڑ سے نکلتی ہے۔ پٹی اور پھلی کے نقطوں والے دائرے سے نکل جائیں۔',
    'مالی پر دوہرا تیر نظر آئے تو وار کریں۔ یہ موقع مختصر ہے۔'],
  'zh-Hans': ['射击根部来切断标记的藤蔓，或沿箭头离开。',
    '穿过断藤可以恢复生命。穿过队友剪断的藤蔓会为全队创造攻击机会。',
    '分枝会从活根长出。避开条带和豆荚的点线圆圈。',
    '双箭头标记园丁时发动攻击。破绽持续时间很短。'],
  'zh-Hant': ['射擊根部來切斷標記的藤蔓，或沿箭頭離開。',
    '穿過斷藤可以恢復生命。穿過隊友剪斷的藤蔓會為全隊創造攻擊機會。',
    '分枝會從活根長出。避開條帶和豆莢的點線圓圈。',
    '雙箭頭標記園丁時發動攻擊。破綻持續時間很短。'],
} as const;

const words = (locale: string) => Object.hasOwn(help, locale) ? help[locale as keyof typeof help] : help.en;

export function gardenGuide(locale: string) { return words(locale).join(' '); }

export function gardenHint(locale: string, now: number, cues: readonly BossCue[]) {
  const text = words(locale);
  if (cues.some(cue => cue.kind === 'service-garden-bloom' && now < cue.until)) return text[3];
  if (cues.some(cue => cue.kind === 'service-garden-spore' || cue.kind === 'service-garden-vine' && cue.style !== 'row' && (!cue.cutAt || now < cue.cutAt)))
    return text[2];
  if (cues.some(cue => cue.kind === 'service-garden-vine' && cue.cutAt > 0 && cue.cutAt <= now)) return text[1];
  return text[0];
}
