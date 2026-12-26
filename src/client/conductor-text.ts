import type { BossCue } from '../shared/boss-director.ts';
import { conductorRules as rules } from '../shared/zero-hour-conductor.ts';
import type { Vec } from '../shared/protocol.ts';
import { distance } from '../shared/geometry.ts';

type Words = [
  guide: string,
  enter: string,
  hold: string,
  dodge: string,
  open: string,
  perfect: string,
  aim: string,
];
const words: Record<string, Words> = {
  en: [
    'On each beat, avoid the crossed lanes and stand in the ring as its rim fills. Follow the arrow to the next ring. Anyone can score for the team. Hit three of four beats to cancel the spotlights and deal {boost}× damage for {time} s. Hit all four for {extra} s more. Otherwise, dodge one spotlight per miss.',
    'Stand in the ring',
    'Stay in the ring',
    'Dodge the spotlight!',
    'Attack now!',
    'Perfect! Attack now.',
    'Aim at the conductor.',
  ],
  ar: [
    'تجنّب المسارات المشطوبة مع كل نبضة وقف في الدائرة حين يكتمل إطارها. اتبع السهم إلى الدائرة التالية. يمكن لأي لاعب التسجيل للفريق. أصيبوا ثلاث نبضات من أربع لإلغاء الأضواء ومضاعفة الضرر إلى {boost}× لمدة {time} ث. النبضة الرابعة تضيف {extra} ث. وإلا فتفادوا ضوءًا لكل نبضة فائتة.',
    'قف في الدائرة',
    'ابق في الدائرة',
    'تفادَ الضوء!',
    'هاجم الآن!',
    'ممتاز! هاجم الآن.',
    'صوّب نحو قائد الفرقة.',
  ],
  bn: [
    'প্রতি তালে কাটা চিহ্নের পথ এড়িয়ে বৃত্তের কিনারা পূর্ণ হওয়ার সময় ভিতরে দাঁড়ান। তির দেখে পরের বৃত্তে যান। যে কেউ দলের জন্য পয়েন্ট পেতে পারেন। চারটির মধ্যে তিনটি তাল মেলালে আলো থামে আর {time} সেকেন্ডের জন্য দল {boost} গুণ ক্ষতি করে। চারটিতেই মিললে আরও {extra} সেকেন্ড পাবেন। না হলে প্রতি ভুলের জন্য একবার আলোর বৃত্ত এড়ান।',
    'বৃত্তে দাঁড়ান',
    'বৃত্তে থাকুন',
    'আলোর বৃত্ত এড়ান!',
    'এখন আঘাত করুন!',
    'নিখুঁত! এখন আঘাত করুন।',
    'বাজনার পরিচালককে নিশানা করুন।',
  ],
  de: [
    'Meide die durchgestrichenen Bahnen. Steh bei jedem Schlag im Ring, wenn sein Rand voll ist. Der Pfeil zeigt zum nächsten Ring. Alle können für das Team punkten. Drei von vier Treffern stoppen die Lichtkegel und geben dem Team {time} s lang {boost}× Schaden. Vier bringen weitere {extra} s. Sonst weiche für jeden Fehlschlag einem Lichtkegel aus.',
    'In den Ring',
    'Im Ring bleiben',
    'Dem Licht ausweichen!',
    'Jetzt angreifen!',
    'Perfekt! Jetzt angreifen.',
    'Ziel auf den Dirigenten.',
  ],
  es: [
    'Evita los carriles con aspas. En cada pulso, quédate dentro del aro al llenarse su borde. La flecha apunta al siguiente. Cualquiera suma para el equipo. Tres aciertos de cuatro anulan los focos y multiplican el daño por {boost} durante {time} s. Cuatro añaden {extra} s. Si no llegáis a tres, esquiva un foco por fallo.',
    'Entra en el aro',
    'Quédate en el aro',
    '¡Esquiva el foco!',
    '¡Ataca ahora!',
    '¡Perfecto! Ataca ahora.',
    'Apunta al director.',
  ],
  fr: [
    'Évite les pistes barrées. À chaque temps, sois dans le cercle quand le contour se remplit. La flèche indique le suivant. Tout le monde peut marquer pour le groupe. Trois réussites sur quatre annulent les projecteurs et multiplient les dégâts par {boost} pendant {time} s. Quatre ajoutent {extra} s. Sinon, évite un faisceau par temps manqué.',
    'Entre dans le cercle',
    'Reste dans le cercle',
    'Évite le faisceau !',
    'Attaque !',
    'Parfait ! Attaque.',
    'Vise le chef d’orchestre.',
  ],
  hi: [
    'हर ताल पर निशान लगी बंद पट्टियों से बचें और घेरा भरते समय उसके अंदर खड़े रहें। तीर अगले घेरे की दिशा दिखाता है। कोई भी टीम के लिए अंक ले सकता है। चार में से तीन ताल मिलाने पर रोशनी का हमला रुकता है और टीम {time} सेकंड तक {boost} गुना नुकसान करती है। चारों मिलाने पर {extra} सेकंड और मिलते हैं। वरना हर चूक पर एक रोशनी से बचें।',
    'घेरे में जाएँ',
    'घेरे में रहें',
    'रोशनी से बचें!',
    'अभी वार करें!',
    'शाबाश! अभी वार करें।',
    'संगीत निर्देशक पर निशाना लगाएँ।',
  ],
  id: [
    'Hindari jalur bertanda silang. Pada tiap ketukan, berdirilah di dalam lingkaran saat tepinya penuh. Ikuti panah ke lingkaran berikutnya. Siapa saja bisa mencetak poin untuk tim. Tiga dari empat ketukan membatalkan sorotan dan memberi tim {boost}× kerusakan selama {time} dtk. Empat menambah {extra} dtk. Jika kurang dari tiga, hindari satu sorotan per ketukan yang terlewat.',
    'Masuk lingkaran',
    'Tetap di lingkaran',
    'Hindari sorotan!',
    'Serang sekarang!',
    'Sempurna! Serang.',
    'Bidik dirigen.',
  ],
  ja: [
    '×印のレーンを避け、拍ごとに縁が満ちる瞬間に輪の中にいよう。矢印が次の輪を示す。誰が入ってもチームの得点になる。4拍中3拍で照明攻撃を止め、{time}秒間チームの与ダメージが{boost}倍に。全拍成功ならさらに{extra}秒延長。3拍未満なら失敗した数だけ照明を避けよう。',
    '輪に入ろう',
    '輪の中で待とう',
    '照明を避けよう！',
    '今すぐ攻撃！',
    '全拍成功！ 攻撃しよう。',
    '指揮者を狙おう。',
  ],
  ko: [
    '× 표시가 있는 길을 피하세요. 매 박자에 테두리가 다 찰 때 원 안에 서세요. 화살표가 다음 원을 가리킵니다. 누구나 팀 점수를 올릴 수 있습니다. 네 박자 중 세 번 성공하면 조명 공격이 취소되고 {time}초 동안 팀 피해량이 {boost}배가 됩니다. 모두 성공하면 {extra}초 더 늘어납니다. 세 번 미만이면 놓친 횟수만큼 조명을 피하세요.',
    '원 안으로',
    '원 안에서 대기',
    '조명을 피하세요!',
    '지금 공격하세요!',
    '완벽해요! 지금 공격하세요.',
    '지휘자를 조준하세요.',
  ],
  'pt-BR': [
    'Evite as faixas com X. A cada batida, fique no círculo quando a borda se completar. A seta aponta para o próximo. Qualquer pessoa pode pontuar pela equipe. Três acertos em quatro cancelam os holofotes e multiplicam o dano por {boost} durante {time} s. Quatro dão mais {extra} s. Se acertar menos de três, evite um holofote por erro.',
    'Entre no círculo',
    'Fique no círculo',
    'Desvie do holofote!',
    'Ataque agora!',
    'Perfeito! Ataque agora.',
    'Mire no maestro.',
  ],
  ru: [
    'Избегайте полос с крестами. На каждую долю будьте в круге, когда заполнится его край. Стрелка указывает на следующий круг. Очки общие. Три попадания из четырёх отменяют прожекторы и умножают урон команды на {boost} на {time} с. Все четыре дают ещё {extra} с. Если попали меньше трёх раз, уклоняйтесь от луча за каждый промах.',
    'Войдите в круг',
    'Оставайтесь в круге',
    'Уйдите из луча!',
    'Атакуйте!',
    'Отлично! Атакуйте.',
    'Цельтесь в дирижёра.',
  ],
  ur: [
    'ہر ضرب پر کانٹے کے نشان والی پٹیوں سے بچیں۔ دائرے کا کنارہ بھرتے وقت اس کے اندر کھڑے ہوں۔ تیر اگلا دائرہ بتاتا ہے۔ کوئی بھی ٹیم کے لیے پوائنٹ لے سکتا ہے۔ چار میں سے تین ضربیں ملانے پر روشنی کا حملہ رک جاتا ہے اور ٹیم {time} سیکنڈ تک {boost} گنا نقصان پہنچاتی ہے۔ چاروں پر مزید {extra} سیکنڈ ملتے ہیں۔ ورنہ ہر چوک پر روشنی سے ایک بار بچیں۔',
    'دائرے میں جائیں',
    'دائرے میں رہیں',
    'روشنی سے بچیں!',
    'اب وار کریں!',
    'کمال! اب وار کریں۔',
    'سازندوں کے قائد کو نشانہ بنائیں۔',
  ],
  'zh-Hans': [
    '避开打叉的区域。每拍边缘蓄满时站在圈内，再沿箭头前往下一个圈。任何队员都能得分。四拍中踩准三拍即可取消聚光灯，让全队在{time}秒内造成{boost}倍伤害。全中再延长{extra}秒。未满三拍时，每漏一拍就要躲一次聚光灯。',
    '站进圈内',
    '留在圈内',
    '躲开聚光灯！',
    '立即攻击！',
    '全中！立即攻击。',
    '瞄准指挥。',
  ],
  'zh-Hant': [
    '避開打叉的區域。每拍邊緣蓄滿時站在圈內，再沿箭頭前往下一個圈。任何隊員都能得分。四拍中踩準三拍即可取消聚光燈，讓全隊在{time}秒內造成{boost}倍傷害。全中再延長{extra}秒。未滿三拍時，每漏一拍就要躲一次聚光燈。',
    '站進圈內',
    '留在圈內',
    '躲開聚光燈！',
    '立即攻擊！',
    '全中！立即攻擊。',
    '瞄準指揮。',
  ],
};
const names = (locale: string) => (Object.hasOwn(words, locale) ? words[locale] : words.en);
const formats = new Map<string, (n: number) => string>();
function digits(locale: string) {
  const code = Object.hasOwn(words, locale) ? locale : 'en';
  const cached = formats.get(code);
  if (cached) return cached;
  const n = new Intl.NumberFormat(code).format;
  formats.set(code, n);
  return n;
}
export function conductorGuide(locale: string) {
  const n = digits(locale);
  return names(locale)[0]
    .replace('{boost}', n(rules.multiplier))
    .replace('{time}', n(rules.open))
    .replace('{extra}', n(rules.perfect));
}
export function conductorHint(locale: string, now: number, cues: readonly BossCue[], actor?: Vec) {
  const [, enter, hold, dodge, open, perfect, aim] = names(locale);
  for (const q of cues) {
    if (!('until' in q) || now >= q.until || !('at' in q) || now < q.at) continue;
    if (q.kind === 'endless-ovation') return q.perfect ? perfect : open;
    if (
      q.kind === 'endless-spotlight' &&
      now < q.strike &&
      (!actor || distance(actor, q.center) <= q.radius + 14)
    )
      return dodge;
    if (q.kind === 'endless-count' && q.index < q.order.length) {
      const n = digits(locale),
        a = q.order[q.index].center;
      return (
        (actor && distance(actor, a) <= rules.stampRadius ? hold : enter) +
        ' · ' +
        n(q.index + 1) +
        '/' +
        n(rules.beats)
      );
    }
  }
  return aim;
}
