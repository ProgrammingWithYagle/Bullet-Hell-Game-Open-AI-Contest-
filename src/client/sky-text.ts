import type { BossCue } from '../shared/boss-director.ts';
import { isTransit, skyRules, type SkyCue } from '../shared/unlit-astronomer.ts';

type Lines=[guide:string,wait:string,follow:string,attack:string,evade:string,back:string,eclipse:string,forms:string];
const lines:Record<string,Lines>={
  'en': [
    'Stay inside the moving hollow ring for one second to put out both stars and boost team damage.',
    'Step into the hollow ring.',
    'Move with the ring until it fills.',
    'The stars are out. Attack now!',
    'Dodge the solid stars.',
    'The orbit is reversing. Follow the double arrows.',
    'Eclipse! Leave all three disks. Follow the dotted arrow.',
    'Missed stars can return. Brutal adds another orbit. Crazed ends with an eclipse.',
  ],
  'ar': [
    'ابق داخل الحلقة الفارغة المتحركة لثانية واحدة لتطفئ النجمين وتزيد ضرر الفريق.',
    'ادخل الحلقة الفارغة.',
    'تحرّك مع الحلقة حتى تمتلئ.',
    'انطفأ النجمان. هاجم الآن!',
    'تفادَ النجوم المصمتة.',
    'ينعكس المدار. اتبع الأسهم المزدوجة.',
    'كسوف! اخرج من الأقراص الثلاثة واتبع السهم المنقّط.',
    'قد تعود النجوم التي لم تطفئها. يضيف الوضع الوحشي مدارًا آخر وينتهي الوضع المجنون بكسوف.',
  ],
  'bn': [
    'চলন্ত ফাঁপা বৃত্তের ভেতরে এক সেকেন্ড থাকলে দুটো তারাই নিভে যাবে আর দলের আঘাত আরও শক্তিশালী হবে।',
    'ফাঁপা বৃত্তে ঢোকো।',
    'বৃত্তটি পূর্ণ হওয়া পর্যন্ত এর সঙ্গে চলো।',
    'তারা নিভে গেছে। এখনই আক্রমণ করো!',
    'ভরাট তারাগুলো এড়াও।',
    'কক্ষপথ উল্টো দিকে ঘুরছে। জোড়া তীর অনুসরণ করো।',
    'গ্রহণ! বিন্দু দিয়ে আঁকা তীর ধরে তিনটি চাকতির বাইরে যাও।',
    'নেভাতে না পারলে তারা ফিরে আসতে পারে। Brutal মোডে আরেকটি কক্ষপথ যোগ হয়। Crazed মোডে শেষে গ্রহণ হয়।',
  ],
  'de': [
    'Bleib eine Sekunde im wandernden leeren Ring, um beide Sterne zu löschen und den Teamschaden zu erhöhen.',
    'Betritt den leeren Ring.',
    'Beweg dich mit dem Ring, bis er voll ist.',
    'Die Sterne sind erloschen. Greif an!',
    'Weiche den ausgefüllten Sternen aus.',
    'Die Umlaufbahn kehrt sich um. Folge den Doppelpfeilen.',
    'Finsternis! Verlass alle drei Scheiben entlang des gepunkteten Pfeils.',
    'Verpasste Sterne können zurückkehren. Auf Brutal folgt eine zweite Bahn. Auf Crazed endet die Folge mit einer Finsternis.',
  ],
  'es': [
    'Permanece un segundo dentro del aro vacío en movimiento para apagar ambas estrellas y aumentar el daño del equipo.',
    'Entra en el aro vacío.',
    'Sigue el aro hasta que se llene.',
    '¡Estrellas apagadas! ¡Ataca!',
    'Esquiva las estrellas sólidas.',
    'La órbita se invierte. Sigue las flechas dobles.',
    '¡Eclipse! Sal de los tres discos siguiendo la flecha de puntos.',
    'Las estrellas que sigan encendidas pueden volver. Brutal añade otra órbita. Crazed termina con un eclipse.',
  ],
  'fr': [
    'Reste une seconde dans l’anneau creux en mouvement pour éteindre les deux étoiles et augmenter les dégâts de l’équipe.',
    'Entre dans l’anneau creux.',
    'Suis l’anneau jusqu’à ce qu’il se remplisse.',
    'Les étoiles sont éteintes. Attaque !',
    'Évite les étoiles pleines.',
    'L’orbite s’inverse. Suis les doubles flèches.',
    'Éclipse ! Quitte les trois disques en suivant la flèche en pointillés.',
    'Les étoiles encore allumées peuvent revenir. Le mode Brutal ajoute une orbite. Le mode Crazed se termine par une éclipse.',
  ],
  'hi': [
    'चलते हुए खाली घेरे में एक सेकंड रुको। दोनों तारे बुझ जाएँगे और टीम के वार ज़्यादा नुकसान करेंगे।',
    'खाली घेरे में जाओ।',
    'घेरा भरने तक उसके साथ चलो।',
    'दोनों तारे बुझ गए। अब हमला करो!',
    'भरे हुए तारों से बचो।',
    'कक्षा उलट रही है। दोहरे तीरों के साथ चलो।',
    'ग्रहण! बिंदुओं वाले तीर के साथ चलकर तीनों चक्रों से बाहर जाओ।',
    'जो तारे नहीं बुझे वे लौट सकते हैं। Brutal में एक और कक्षा आती है। Crazed के अंत में ग्रहण लगता है।',
  ],
  'id': [
    'Tetap di dalam cincin kosong yang bergerak selama satu detik untuk memadamkan kedua bintang dan meningkatkan kerusakan serangan tim.',
    'Masuk ke cincin kosong.',
    'Ikuti cincin sampai penuh.',
    'Bintang padam. Serang sekarang!',
    'Hindari bintang padat.',
    'Orbit berbalik. Ikuti panah ganda.',
    'Gerhana! Ikuti panah bertitik untuk keluar dari ketiga cakram.',
    'Bintang yang belum padam dapat kembali. Brutal menambah satu orbit. Crazed diakhiri dengan gerhana.',
  ],
  'ja': [
    '動く白抜きの輪に1秒間とどまると、星が2つとも消え、味方全員の与えるダメージが増える。',
    '白抜きの輪に入ろう。',
    'ゲージが満ちるまで輪と一緒に移動。',
    '星が消えた。今すぐ攻撃！',
    '塗りつぶされた星をよけよう。',
    '軌道が反転する。二重の矢印をたどろう。',
    '食が始まる！ 点線の矢印に沿って3つの円盤の外へ。',
    '消せなかった星は戻ることがある。Brutalでは軌道が1つ増え、Crazedでは最後に食が起こる。',
  ],
  'ko': [
    '움직이는 빈 고리 안에 1초 동안 머물면 두 별이 꺼지고 팀의 공격력이 증가합니다.',
    '빈 고리 안으로 들어가세요.',
    '고리가 찰 때까지 따라가세요.',
    '별이 꺼졌습니다. 지금 공격하세요!',
    '속이 찬 별을 피하세요.',
    '궤도가 뒤집힙니다. 이중 화살표를 따라가세요.',
    '일식입니다! 점선 화살표를 따라 세 원판에서 모두 벗어나세요.',
    '끄지 못한 별은 돌아올 수 있습니다. Brutal에는 궤도가 하나 더 생기고 Crazed는 일식으로 끝납니다.',
  ],
  'pt-BR': [
    'Fique um segundo dentro do aro vazio em movimento para apagar as duas estrelas e aumentar o dano da equipe.',
    'Entre no aro vazio.',
    'Acompanhe o aro até ele encher.',
    'As estrelas se apagaram. Ataque agora!',
    'Desvie das estrelas preenchidas.',
    'A órbita se inverteu. Siga as setas duplas.',
    'Eclipse! Siga a seta pontilhada para sair dos três discos.',
    'Estrelas acesas podem voltar. Brutal acrescenta outra órbita. Crazed termina com um eclipse.',
  ],
  'ru': [
    'Оставайтесь в движущемся пустом кольце одну секунду, чтобы погасить обе звезды и увеличить урон команды.',
    'Войдите в пустое кольцо.',
    'Двигайтесь вместе с кольцом, пока оно не заполнится.',
    'Звёзды погасли. Атакуйте!',
    'Уклоняйтесь от закрашенных звёзд.',
    'Орбита меняет направление. Следуйте за двойными стрелками.',
    'Затмение! Покиньте все три диска по пунктирной стрелке.',
    'Непогашенные звёзды могут вернуться. В режиме Brutal появится ещё одна орбита. В конце серии в режиме Crazed наступит затмение.',
  ],
  'ur': [
    'چلتے ہوئے خالی حلقے کے اندر ایک سیکنڈ رہیں تاکہ دونوں ستارے بجھ جائیں اور ٹیم کے وار زیادہ نقصان پہنچائیں۔',
    'خالی حلقے میں داخل ہوں۔',
    'حلقہ بھرنے تک اس کے ساتھ چلیں۔',
    'ستارے بجھ گئے۔ اب حملہ کریں!',
    'بھرے ہوئے ستاروں سے بچیں۔',
    'مدار الٹ رہا ہے۔ دہرے تیروں کے ساتھ چلیں۔',
    'گرہن! نقطوں والے تیر کے ساتھ چل کر تینوں دائروں سے نکلیں۔',
    'جو ستارے نہیں بجھے وہ واپس آ سکتے ہیں۔ Brutal میں ایک اور مدار آتا ہے۔ Crazed کے آخر میں گرہن لگتا ہے۔',
  ],
  'zh-Hans': [
    '在移动的空心圆环内停留一秒，即可熄灭两颗星，提升全队伤害。',
    '进入空心圆环。',
    '跟着圆环移动，直到进度条充满。',
    '星星已熄灭，快攻击！',
    '躲开实心星。',
    '轨道反向了，跟着双箭头走。',
    '日食！沿虚线箭头离开三个圆盘。',
    '未熄灭的星星可能会折返。残暴形态会再来一轮轨道攻击，狂乱形态最后会触发日食。',
  ],
  'zh-Hant': [
    '在移動的空心圓環內停留一秒，即可熄滅兩顆星，提升全隊傷害。',
    '進入空心圓環。',
    '跟著圓環移動，直到進度條充滿。',
    '星星已熄滅，快攻擊！',
    '躲開實心星。',
    '軌道反向了，跟著雙箭頭走。',
    '日食！沿虛線箭頭離開三個圓盤。',
    '未熄滅的星星可能會折返。殘暴形態會再來一輪軌道攻擊，狂亂形態最後會觸發日食。',
  ],
};

const words=(locale:string)=>Object.hasOwn(lines,locale)?lines[locale]:lines.en;
export function skyGuide(locale:string) {
  const [guide,,,,,,eclipse,forms]=words(locale);
  return guide+' '+forms+' '+eclipse;
}

export function skyHint(locale:string,now:number,cues:readonly BossCue[]) {
  const [guide,wait,follow,attack,evade,back,eclipse]=words(locale);
  const active=cues.filter((q):q is SkyCue=>q.kind==='endless-sky'&&q.until>now);
  if(active.some(c=>c.style==='eclipse'||c.style==='totality'))return eclipse;
  const track=active.find(isTransit);
  if(track&&!track.observed){
    if(now<track.at)return track.style==='retrograde'?back:wait;
    if(track.until-now-1+track.focus<skyRules.focus)return evade;
    return follow;
  }
  return active.some(q=>q.style==='aperture'&&now>=q.at)?attack:guide;
}
