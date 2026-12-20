import type { BossCue } from '../shared/boss-director.ts';
import { steamContact } from '../shared/engine-floor.ts';
import type { Vec } from '../shared/protocol.ts';

type Lines=[guide:string,forms:string,escape:string,shield:string,stop:string,jammed:string,attack:string];
const lines:Record<string,Lines>={
  'en': [
    "Leave the crossed lanes before the dials empty. When the shield drops, hit the side wheel. Fill its bar to stop the steam fan and weaken the hull.",
    "Brutal ends with a cross. Crazed adds a cross before the last fan.",
    "Leave the crossed lanes!",
    "Armor up. Move into firing position.",
    "Hit the wheel to stop the fan!",
    "Wheel jammed! The whole hull is vulnerable.",
    "Keep hitting the wheel for extra damage.",
  ],
  'ar': [
    "غادر المسارات المعلّمة بعلامة × قبل نفاد الوقت. عندما يهبط الدرع اضرب العجلة الجانبية. املأ شريطها لتوقف دفعة البخار وتضعف الهيكل.",
    "ينتهي النمط الوحشي بمسارين متقاطعين. وفي النمط المسعور يتقاطع مساران قبل دفعة البخار الأخيرة.",
    "غادر المسارات المعلّمة بعلامة ×!",
    "الدرع مرفوع. اتخذ موقعًا للرمي.",
    "اضرب العجلة لتوقف البخار!",
    "علقت العجلة! الهيكل كله مكشوف.",
    "واصل ضرب العجلة لإلحاق ضرر أكبر.",
  ],
  'bn': [
    "সময় ফুরোনোর আগে × চিহ্নিত পথ থেকে সরুন। ঢাল নামলে পাশের চাকায় আঘাত করুন। দাগটি পূর্ণ হলে বাষ্পের ঝাপটা থামবে আর খোলস দুর্বল হবে।",
    "নৃশংস রূপের শেষে দুটি পথ কাটাকাটি করে। উন্মত্ত রূপে শেষ ঝাপটার আগে এমন দুটি পথ আসে।",
    "× চিহ্নিত পথ থেকে সরুন!",
    "ঢাল উঠেছে। আঘাতের জন্য জায়গা নিন।",
    "বাষ্প থামাতে চাকায় আঘাত করুন!",
    "চাকা আটকে গেছে! পুরো খোলস এখন দুর্বল।",
    "বেশি ক্ষতির জন্য চাকায় আঘাত চালিয়ে যান।",
  ],
  'de': [
    "Verlass die mit × markierten Bahnen, bevor die Zeit abläuft. Triff das Rad an der Seite, sobald der Schild fällt. Ein voller Balken stoppt den Dampffächer und schwächt die Panzerung.",
    "Brutal endet mit einem Kreuz. Bei Rasend kommt ein Kreuz vor dem letzten Fächer.",
    "Raus aus den markierten Bahnen!",
    "Schild aktiv. Geh in Schussposition.",
    "Triff das Rad, um den Fächer zu stoppen!",
    "Das Rad klemmt! Die ganze Maschine ist verwundbar.",
    "Triff das Rad weiter für mehr Schaden.",
  ],
  'es': [
    "Sal de los carriles con aspas antes de que se vacíen los relojes. Cuando baje el escudo, golpea la rueda lateral. Llena la barra para frenar el abanico de vapor y debilitar la coraza.",
    "Brutal termina en cruz. En Frenético aparece una cruz antes del último abanico.",
    "¡Sal de los carriles con aspas!",
    "Escudo activo. Busca un buen ángulo.",
    "¡Golpea la rueda para frenar el vapor!",
    "¡Rueda trabada! Toda la coraza es vulnerable.",
    "Sigue atacando la rueda para infligir más daño.",
  ],
  'fr': [
    "Quittez les bandes marquées de croix avant la fin du décompte. Dès que le bouclier tombe, frappez la roue latérale. Remplissez la jauge pour bloquer le jet de vapeur en éventail et affaiblir la coque.",
    "En mode brutal, la dernière attaque forme une croix. En mode frénétique, une croix précède le dernier éventail.",
    "Sortez des bandes marquées de croix !",
    "Bouclier actif. Cherchez un angle de tir.",
    "Frappez la roue pour bloquer le jet !",
    "Roue bloquée ! Toute la coque est vulnérable.",
    "Continuez à frapper la roue pour infliger plus de dégâts.",
  ],
  'hi': [
    "समय खत्म होने से पहले × वाली पट्टियों से हटें। ढाल हटते ही बगल के पहिए पर वार करें। इसकी पट्टी भरने पर भाप की बौछार रुकेगी और कवच कमज़ोर होगा।",
    "क्रूर रूप का आखिरी वार क्रॉस बनाता है। उन्मत्त रूप में आखिरी बौछार से पहले क्रॉस बनता है।",
    "× वाली पट्टियों से हटें!",
    "ढाल लगी है। निशाना लगाने की जगह खोजें।",
    "भाप रोकने के लिए पहिए पर वार करें!",
    "पहिया जाम है! पूरा कवच कमज़ोर है।",
    "ज़्यादा नुकसान के लिए पहिए पर वार करते रहें।",
  ],
  'id': [
    "Tinggalkan jalur bertanda × sebelum waktu habis. Saat perisai turun, serang roda samping. Penuhi bilahnya untuk menghentikan semburan uap dan melemahkan badan mesin.",
    "Bentuk Brutal berakhir dengan pola silang. Bentuk Mengamuk menambah pola silang sebelum semburan terakhir.",
    "Keluar dari jalur bertanda ×!",
    "Perisai aktif. Cari sudut tembak.",
    "Serang roda untuk menghentikan uap!",
    "Roda macet! Seluruh badan mesin rentan.",
    "Terus serang roda untuk menambah kerusakan.",
  ],
  'ja': [
    "時計が空になる前に×印のレーンから出よう。盾が下がったら側面の車輪を狙う。ゲージが満タンになると扇状の蒸気が止まり、装甲が弱くなる。",
    "凶暴型の最後は十字攻撃。狂乱型は最後の扇状噴射の前に十字攻撃を加える。",
    "×印のレーンから出よう！",
    "盾が上がっている。攻撃できる位置へ。",
    "車輪を攻撃して蒸気を止めよう！",
    "車輪が止まった！ 本体全体が弱点だ。",
    "車輪を狙い続けるとダメージが増える。",
  ],
  'ko': [
    "시간이 다 되기 전에 × 표시가 있는 길에서 벗어나세요. 방패가 내려가면 옆의 바퀴를 공격하세요. 게이지가 차면 부채꼴 증기가 멈추고 장갑이 약해집니다.",
    "잔혹 형태는 십자 공격으로 끝납니다. 광란 형태는 마지막 부채꼴 공격 전에 십자 공격이 추가됩니다.",
    "× 표시가 있는 길에서 벗어나세요!",
    "방패가 올라갔습니다. 공격할 자리를 잡으세요.",
    "바퀴를 쳐서 증기를 막으세요!",
    "바퀴가 멈췄습니다! 본체 전체가 약해졌습니다.",
    "바퀴를 계속 공격하면 피해가 증가합니다.",
  ],
  'pt-BR': [
    "Saia das faixas marcadas com X antes que o tempo acabe. Quando o escudo baixar, acerte a roda lateral. Encha a barra para deter o leque de vapor e enfraquecer a carcaça.",
    "A forma Brutal termina com uma cruz. A Frenética acrescenta uma cruz antes do último leque.",
    "Saia das faixas marcadas com X!",
    "Escudo ativo. Procure um ângulo de tiro.",
    "Acerte a roda para deter o vapor!",
    "Roda travada! Toda a carcaça está vulnerável.",
    "Continue acertando a roda para causar mais dano.",
  ],
  'ru': [
    "Уйдите с полос, отмеченных крестами, до конца отсчёта. Когда щит опустится, бейте по боковому колесу. Заполните шкалу, чтобы остановить веер пара и ослабить корпус.",
    "У жестокой формы последняя атака идёт крестом. У безумной формы крест появляется перед последним веером.",
    "Уйдите с полос с крестами!",
    "Щит поднят. Выберите позицию для атаки.",
    "Бейте по колесу, чтобы остановить пар!",
    "Колесо заклинило! Весь корпус уязвим.",
    "Продолжайте бить по колесу для усиленного урона.",
  ],
  'ur': [
    "وقت ختم ہونے سے پہلے × والی پٹیوں سے ہٹ جائیں۔ ڈھال نیچے آئے تو پہلو کے پہیے پر وار کریں۔ پٹی بھرنے سے بھاپ کی بوچھاڑ رک جائے گی اور زرہ کمزور ہو جائے گی۔",
    "وحشی روپ کا آخری وار صلیب بناتا ہے۔ جنونی روپ میں آخری بوچھاڑ سے پہلے دو پٹیاں ایک دوسرے کو کاٹتی ہیں۔",
    "× والی پٹیوں سے نکلیں!",
    "ڈھال اوپر ہے۔ وار کے لیے جگہ لیں۔",
    "بھاپ روکنے کے لیے پہیے پر وار کریں!",
    "پہیہ پھنس گیا! پوری زرہ کمزور ہے۔",
    "مزید نقصان کے لیے پہیے پر وار کرتے رہیں۔",
  ],
  'zh-Hans': [
    "在倒计时结束前离开标有叉号的蒸汽带。护盾落下时攻击侧轮。打满进度条即可阻止扇形喷汽，削弱机身。",
    "残暴形态以十字攻击收尾。狂乱形态会在最后一次扇形喷汽前追加十字攻击。",
    "离开标有叉号的蒸汽带！",
    "护盾已升起。找好攻击位置。",
    "攻击侧轮，阻止喷汽！",
    "侧轮卡住了！整个机身都很脆弱。",
    "继续攻击侧轮可造成额外伤害。",
  ],
  'zh-Hant': [
    "倒數結束前離開標有叉號的蒸汽帶。護盾落下時攻擊側輪。打滿量表就能阻止扇形噴汽，削弱機身。",
    "殘暴型態以十字攻擊收尾。狂亂型態會在最後一次扇形噴汽前追加十字攻擊。",
    "離開標有叉號的蒸汽帶！",
    "護盾已升起。找好攻擊位置。",
    "攻擊側輪，阻止噴汽！",
    "側輪卡住了！整個機身都很脆弱。",
    "繼續攻擊側輪可造成額外傷害。",
  ],
};

const words=(locale:string)=>Object.hasOwn(lines,locale)?lines[locale]:lines.en;
export function engineGuide(locale:string){
  const [guide,forms]=words(locale);
  return guide+' '+forms;
}

export function engineHint(locale:string,now:number,cues:readonly BossCue[],actor?:Vec){
  const [guide,,escape,shield,stop,jammed,attack]=words(locale);
  let hint=guide;
  for(const c of cues){
    if(!('until' in c)||now>=c.until)continue;
    if(c.kind==='district-engine-steam'&&now<c.at&&
        (!actor||c.rails.some(r=>steamContact(actor,actor,r,15))))return escape;
    if(c.kind==='district-state'&&c.style==='armor'&&now>=c.at)hint=shield;
    if(c.kind==='district-prop'&&c.flywheel&&now>=c.at){
      const wheel=c.flywheel;
      hint=wheel.jammed?jammed:now<wheel.cutoff?stop:attack;
    }
  }
  return hint;
}
