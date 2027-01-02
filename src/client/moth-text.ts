import type { BossCue } from '../shared/boss-director.ts';
import { isMothPass, type MothCue } from '../shared/choir-of-moths.ts';

type Lines = [guide: string, wait: string, cross: string, attack: string, seal: string, forms: string];
const lines: Record<string, Lines> = {
  en: ['Wait in either circle. When the arrows appear, cross to the other circle to boost team damage.',
    'Wait in a circle until the moths part.', 'Cross between the circles now!', 'The Choir is exposed. Attack!',
    'No gap. Stay in a circle.', 'Later waves turn. Brutal reverses the outer ribbons. Crazed ends with an unbroken wave.'],
  ar: ['انتظر في إحدى الدائرتين. عند ظهور الأسهم انتقل إلى الدائرة الأخرى لزيادة ضرر الفريق.',
    'انتظر في دائرة حتى يتفرق العث.', 'اعبر بين الدائرتين الآن!', 'انكشفت الجوقة. هاجم!',
    'لا توجد فجوة. ابق في دائرة.', 'تدور الموجات اللاحقة. في الوضع الوحشي ينعكس اتجاه الشريطين الخارجيين وفي الوضع المجنون تنتهي السلسلة بموجة بلا فجوة.'],
  bn: ['যেকোনো বৃত্তে অপেক্ষা করো। তীর দেখা দিলে অন্য বৃত্তে যাও, তাতে দলের আঘাত আরও শক্তিশালী হবে।',
    'পতঙ্গগুলো সরে যাওয়া পর্যন্ত বৃত্তে থাকো।', 'এখনই অন্য বৃত্তে যাও!', 'গায়কদল অরক্ষিত। আক্রমণ করো!',
    'ফাঁক নেই। বৃত্তে থাকো।', 'পরের ঢেউগুলো দিক বদলায়। Brutal মোডে বাইরের দুই সারি উল্টো দিকে চলে। Crazed মোডে শেষ ঢেউয়ে ফাঁক থাকে না।'],
  de: ['Warte in einem der Kreise. Sobald die Pfeile erscheinen, wechsle in den anderen Kreis, um den Teamschaden zu erhöhen.',
    'Warte im Kreis, bis sich die Motten teilen.', 'Jetzt zum anderen Kreis!', 'Der Chor ist verwundbar. Greif an!',
    'Keine Lücke. Bleib im Kreis.', 'Spätere Wellen drehen sich. Auf Brutal kehren die äußeren Bänder um. Auf Crazed hat die letzte Welle keine Lücke.'],
  es: ['Espera en cualquiera de los dos círculos. Cuando aparezcan las flechas, cruza al otro para aumentar el daño del equipo.',
    'Espera en un círculo hasta que se separen las polillas.', '¡Cruza al otro círculo ahora!', '¡El coro está expuesto! ¡Ataca!',
    'Sin hueco. Quédate en un círculo.', 'Las oleadas posteriores giran. En Brutal se invierten las filas exteriores. En Crazed la última oleada no deja hueco.'],
  fr: ['Attendez dans un cercle. Dès que les flèches apparaissent, rejoignez l’autre cercle pour augmenter les dégâts de l’équipe.',
    'Attendez dans un cercle que les papillons s’écartent.', 'Passez dans l’autre cercle maintenant !', 'Le chœur est à découvert. Attaquez !',
    'Aucun passage. Restez dans un cercle.', 'Les vagues suivantes pivotent. En Brutal, les rangées extérieures changent de sens. En Crazed, la dernière vague est continue.'],
  hi: ['किसी भी गोले में रुकें। तीर दिखते ही दूसरे गोले में जाएँ ताकि टीम के हमले ज़्यादा नुकसान करें।',
    'पतंगों के हटने तक गोले में रुकें।', 'अभी दूसरे गोले में जाएँ!', 'गायक दल असुरक्षित है। हमला करें!',
    'रास्ता बंद है। गोले में रहें।', 'बाद की लहरें मुड़ती हैं। Brutal में बाहरी कतारें उलटी चलती हैं। Crazed की आखिरी लहर में रास्ता नहीं खुलता।'],
  id: ['Tunggu di salah satu lingkaran. Saat panah muncul, seberangi celah ke lingkaran lain untuk memperkuat serangan tim.',
    'Tunggu di lingkaran sampai ngengat menyingkir.', 'Menyeberang sekarang!', 'Paduan suara rentan. Serang!',
    'Tanpa celah. Tetap di lingkaran.', 'Gelombang berikutnya berbelok. Di Brutal, barisan luar berbalik arah. Di Crazed, gelombang terakhir tanpa celah.'],
  ja: ['どちらかの円で待機。矢印が出たらもう一方の円へ渡ると、チームの与えるダメージが上がる。',
    '蛾が道を開けるまで円で待とう。', '今だ、反対の円へ！', '合唱団に隙ができた。攻撃しよう！',
    '通り道がない。円に残ろう。', '後半は波の向きが変わる。Brutalでは外側の列が逆走し、Crazedでは最後の波に切れ目がない。'],
  ko: ['두 원 중 하나에서 기다리세요. 화살표가 뜰 때 다른 원으로 건너면 팀의 공격 피해가 증가합니다.',
    '나방이 갈라질 때까지 원 안에서 기다리세요.', '지금 반대쪽 원으로 건너세요!', '합창단이 취약합니다. 공격하세요!',
    '틈이 없습니다. 원 안에 머무세요.', '후반에는 파도가 회전합니다. Brutal에서는 바깥 줄이 역방향으로 움직이고 Crazed에서는 마지막 파도에 틈이 없습니다.'],
  'pt-BR': ['Espere em um dos círculos. Quando as setas aparecerem, atravesse até o outro para aumentar o dano da equipe.',
    'Espere no círculo até as mariposas se afastarem.', 'Atravesse para o outro círculo agora!', 'O coro está exposto. Ataque!',
    'Sem abertura. Fique em um círculo.', 'As ondas seguintes giram. No Brutal, as fileiras externas invertem o sentido. No Crazed, a última onda não tem abertura.'],
  ru: ['Встаньте в любой круг. Когда появятся стрелки, перейдите в другой круг, чтобы усилить урон команды.',
    'Ждите в круге, пока мотыльки расступятся.', 'Сейчас! Бегите в другой круг!', 'Хор уязвим. Атакуйте!',
    'Прохода нет. Оставайтесь в круге.', 'Следующие волны поворачивают. В Brutal крайние ряды летят в обратную сторону. В Crazed в последней волне нет прохода.'],
  ur: ['کسی بھی دائرے میں رکیں۔ تیر نظر آتے ہی دوسرے دائرے میں جائیں تاکہ ٹیم کے حملے زیادہ نقصان پہنچائیں۔',
    'پتنگوں کے ہٹنے تک دائرے میں انتظار کریں۔', 'ابھی دوسرے دائرے میں جائیں!', 'گلوکاروں کا دفاع کمزور ہے۔ حملہ کریں!',
    'راستہ بند ہے۔ دائرے میں رہیں۔', 'بعد کی لہریں رخ بدلتی ہیں۔ Brutal میں بیرونی قطاریں الٹی سمت میں جاتی ہیں۔ Crazed کی آخری لہر میں خلا نہیں ہوتا۔'],
  'zh-Hans': ['在任一圆圈内等待。箭头出现时穿到另一个圆圈，即可提高全队伤害。',
    '在圈内等待飞蛾散开。', '现在穿到另一个圆圈！', '合唱团露出了破绽，快攻击！',
    '没有缺口，留在圈内。', '后续波次会转向。残暴形态的外侧蛾群会反向飞行，狂乱形态的最后一波没有缺口。'],
  'zh-Hant': ['在任一圓圈內等待。箭頭出現時穿到另一個圓圈，即可提高全隊傷害。',
    '在圈內等待飛蛾散開。', '現在穿到另一個圓圈！', '合唱團露出了破綻，快攻擊！',
    '沒有缺口，留在圈內。', '後續波次會轉向。殘暴形態的外側蛾群會反向飛行，狂亂形態的最後一波沒有缺口。'],
};

const words = (locale: string) => Object.hasOwn(lines, locale) ? lines[locale] : lines.en;
export function mothGuide(locale: string) {
  const [guide, , , , , forms] = words(locale);
  return guide + ' ' + forms;
}
export function mothHint(locale: string, now: number, cues: readonly BossCue[]) {
  const [guide, wait, cross, attack, seal] = words(locale);
  const active = cues.filter((cue): cue is MothCue => cue.kind === 'endless-moths' && now < cue.until);
  const pass = active.find(isMothPass);
  if (pass?.style === 'seal') return seal;
  if (active.some(cue => cue.style === 'chorus' && now >= cue.at && (!pass || pass.marked <= cue.at))) return attack;
  if (!pass) return guide;
  if (now >= pass.closes) return seal;
  return now < pass.opens ? wait : cross;
}
