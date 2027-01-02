import type { BossCue } from '../shared/boss-director.ts';
import type { Vec } from '../shared/protocol.ts';

type Lines=[guide:string,choose:string,leave:string,attack:string,row:string,copy:string,forms:string,other:string];
const lines:Record<string,Lines>={
  'en': [
    "A paper seal slows you. Enter the shield to boost team damage. The gold arrow hits the boss and gives a bigger boost, then a stamp lands there.",
    "Sealed! Choose the shield or the gold arrow.",
    "Leave the gold circle before the stamp lands!",
    "Seal broken. Attack now!",
    "Stay off the crosses. More dots mean a later strike.",
    "Double ring! Step out of the copy.",
    "Brutal repeats the first stamp. Crazed aims a new row at a player.",
    "Only sealed players can use the circles.",
  ],
  'ar': [
    "يبطئك الختم الورقي. ادخل دائرة الدرع لزيادة ضرر الفريق. يضرب السهم الذهبي الزعيم ويزيد الضرر أكثر ثم يهبط ختم هناك.",
    "عليك ختم! اختر الدرع أو السهم الذهبي.",
    "غادر الدائرة الذهبية قبل هبوط الختم!",
    "انكسر الختم. هاجم الآن!",
    "ابتعد عن علامات ×. كلما زادت النقاط تأخرت الضربة.",
    "حلقتان! اخرج من نطاق النسخة.",
    "في النمط الوحشي يتكرر أول ختم. في النمط المسعور يستهدف صف جديد أحد اللاعبين.",
    "الدوائر للاعبين المختومين فقط.",
  ],
  'bn': [
    "কাগজের সিল গতি কমায়। ঢালের বৃত্তে ঢুকলে দলের আঘাত জোরালো হয়। সোনালি তির বসকে আঘাত করে আর দলকে আরও শক্তি দেয়। তারপর সেখানে সিল পড়ে।",
    "সিল লেগেছে! ঢাল বা সোনালি তির বেছে নিন।",
    "সিল পড়ার আগে সোনালি বৃত্ত ছাড়ুন!",
    "সিল ভেঙেছে। এখন আঘাত করুন!",
    "ক্রস এড়ান। বেশি বিন্দু মানে পরে আঘাত।",
    "দুটি বলয়! নকল সিল থেকে সরুন।",
    "নৃশংস রূপে প্রথম সিল আবার পড়ে। উন্মত্ত রূপে একজন খেলোয়াড়কে লক্ষ্য করে নতুন সারি আসে।",
    "শুধু সিল লাগা খেলোয়াড়রা বৃত্ত ব্যবহার করতে পারেন।",
  ],
  'de': [
    "Ein Papiersiegel bremst dich. Der Schild erhöht den Teamschaden. Der goldene Pfeil trifft den Boss und verstärkt dein Team stärker. Danach schlägt dort ein Stempel ein.",
    "Versiegelt! Wähle Schild oder Goldpfeil.",
    "Raus aus dem Goldkreis, bevor der Stempel trifft!",
    "Siegel gebrochen. Jetzt angreifen!",
    "Meide die Kreuze. Mehr Punkte bedeuten spätere Treffer.",
    "Doppelring! Raus aus der Kopie.",
    "Brutal wiederholt den ersten Stempel. Rasend zielt mit einer neuen Reihe auf einen Spieler.",
    "Nur Versiegelte können die Kreise nutzen.",
  ],
  'es': [
    "Un sello de papel te frena. Entra en el escudo para aumentar el daño del equipo. La flecha dorada golpea al jefe y aumenta aún más el daño. Luego cae un sello allí.",
    "¡Tienes un sello! Elige el escudo o la flecha dorada.",
    "¡Sal del círculo dorado antes de que caiga el sello!",
    "¡Sello roto! Ataca ahora.",
    "Evita las cruces. Más puntos indican un golpe más tardío.",
    "¡Anillo doble! Sal de la copia.",
    "En Brutal se repite el primer sello. En Frenético una nueva fila apunta a un jugador.",
    "Solo quienes llevan un sello pueden usar los círculos.",
  ],
  'fr': [
    "Un sceau de papier vous ralentit. Le bouclier augmente les dégâts du groupe. La flèche dorée frappe le boss et offre un bonus supérieur, puis un sceau tombe à cet endroit.",
    "Un sceau vous marque ! Choisissez le bouclier ou la flèche dorée.",
    "Sortez du cercle doré avant la frappe !",
    "Sceau brisé. Attaquez !",
    "Évitez les croix. Plus il y a de points, plus le coup est tardif.",
    "Double cercle ! Sortez de la copie.",
    "En Brutal, le premier sceau frappe à nouveau. En Furie, une nouvelle rangée cible un joueur.",
    "Seuls les joueurs marqués peuvent utiliser les cercles.",
  ],
  'hi': [
    "कागज़ की मुहर चाल धीमी करती है। ढाल के घेरे में जाने से टीम के वार तेज़ होते हैं। सुनहरा तीर बॉस पर वार करता है और ज़्यादा ताकत देता है। फिर वहीं मुहर गिरती है।",
    "मुहर लगी! ढाल या सुनहरा तीर चुनें।",
    "मुहर गिरने से पहले सुनहरे घेरे से निकलें!",
    "मुहर टूटी। अभी हमला करें!",
    "क्रॉस से दूर रहें। ज़्यादा बिंदु यानी देर से वार।",
    "दो घेरे! नकल से दूर हटें।",
    "क्रूर रूप में पहली मुहर फिर गिरती है। उन्मत्त रूप में नई कतार एक खिलाड़ी को निशाना बनाती है।",
    "सिर्फ़ मुहर लगे खिलाड़ी घेरे इस्तेमाल कर सकते हैं।",
  ],
  'id': [
    "Segel kertas memperlambatmu. Masuk ke perisai untuk memperkuat serangan tim. Panah emas menghantam bos dan memberi bonus lebih besar, lalu cap jatuh di sana.",
    "Kamu disegel! Pilih perisai atau panah emas.",
    "Keluar dari lingkaran emas sebelum cap jatuh!",
    "Segel pecah. Serang sekarang!",
    "Hindari tanda silang. Makin banyak titik, makin lambat hantamannya.",
    "Cincin ganda! Jauhi salinan cap.",
    "Brutal mengulang cap pertama. Dalam mode Mengamuk, barisan baru membidik satu pemain.",
    "Hanya pemain yang disegel bisa memakai lingkaran.",
  ],
  'ja': [
    "紙の封印で移動速度が下がる。盾の円に入ると味方全員の攻撃力が上がる。金の矢印はボスにダメージを与え、味方をさらに強化するが、後でそこに印が落ちる。",
    "封印された！ 盾か金の矢印を選ぼう。",
    "印が落ちる前に金の円から出よう！",
    "封印解除。今攻撃しよう！",
    "×印を避けよう。点が多いほど後に落ちる。",
    "二重の輪だ！ 複製された印から離れよう。",
    "凶暴では最初の印が再び落ちる。狂乱では新たな列がプレイヤーを狙う。",
    "円を使えるのは封印された人だけ。",
  ],
  'ko': [
    "종이 봉인이 이동을 늦춥니다. 방패에 들어가면 팀의 피해량이 늘어납니다. 황금 화살표는 보스를 때리고 더 큰 보너스를 주지만 곧 그 자리에 도장이 떨어집니다.",
    "봉인됐습니다! 방패나 황금 화살표를 선택하세요.",
    "도장이 떨어지기 전에 황금 원을 벗어나세요!",
    "봉인 해제! 지금 공격하세요.",
    "가위표를 피하세요. 점이 많을수록 늦게 떨어집니다.",
    "이중 원! 복사된 도장을 피하세요.",
    "잔혹에서는 첫 도장이 다시 떨어집니다. 광기에서는 새 도장 열이 플레이어를 노립니다.",
    "봉인된 플레이어만 원을 쓸 수 있습니다.",
  ],
  'pt-BR': [
    "Um selo de papel reduz sua velocidade. O escudo aumenta o dano da equipe. A seta dourada atinge o chefe e dá um bônus maior, mas depois um carimbo cai ali.",
    "Você recebeu um selo! Escolha o escudo ou a seta dourada.",
    "Saia do círculo dourado antes do carimbo cair!",
    "Selo quebrado. Ataque agora!",
    "Evite as cruzes. Quanto mais pontos, mais tarde vem o golpe.",
    "Anel duplo! Saia da cópia.",
    "No Brutal, o primeiro carimbo se repete. No Frenético, uma nova fileira mira em um jogador.",
    "Só quem tem selo pode usar os círculos.",
  ],
  'ru': [
    "Бумажная печать замедляет вас. Щит повышает урон команды. Золотая стрелка бьёт босса и даёт больший бонус, но затем туда падает штамп.",
    "На вас печать! Выберите щит или золотую стрелку.",
    "Выйдите из золотого круга до удара!",
    "Печать снята. Атакуйте!",
    "Избегайте крестов. Чем больше точек, тем позже удар.",
    "Двойное кольцо! Отойдите от копии.",
    "В жестокой форме первый штамп бьёт повторно. В безумной новая линия нацелена на игрока.",
    "Круги действуют только на игроков с печатью.",
  ],
  'ur': [
    "کاغذی مہر آپ کی رفتار گھٹاتی ہے۔ ڈھال میں جائیں تو ٹیم کی ضربیں زیادہ نقصان دیتی ہیں۔ سنہرا تیر باس کو مارتا ہے اور زیادہ طاقت دیتا ہے، پھر وہاں مہر گرتی ہے۔",
    "مہر لگ گئی! ڈھال یا سنہرا تیر چنیں۔",
    "مہر گرنے سے پہلے سنہرے دائرے سے نکلیں!",
    "مہر ٹوٹ گئی۔ ابھی حملہ کریں!",
    "کراس سے بچیں۔ زیادہ نقطوں کا مطلب ہے کہ ضرب دیر سے لگے گی۔",
    "دو حلقے! نقل سے دور ہٹیں۔",
    "وحشی روپ میں پہلی مہر دوبارہ گرتی ہے۔ جنونی روپ میں نئی قطار ایک کھلاڑی کو نشانہ بناتی ہے۔",
    "صرف مہر والے کھلاڑی دائرے استعمال کر سکتے ہیں۔",
  ],
  'zh-Hans': [
    "纸封印会让你减速。进入盾牌圈可提高全队伤害。金箭头会击伤首领，提供更强的增益，随后印章会砸在那里。",
    "你被封印了！选择盾牌或金箭头。",
    "在印章落下前离开金圈！",
    "封印已解，立即攻击！",
    "避开叉号。点越多，落印越晚。",
    "双环！避开复制的印章。",
    "残暴形态会重复第一枚印章。狂乱形态会瞄准一名玩家再盖一排。",
    "只有被封印的人才能使用圆圈。",
  ],
  'zh-Hant': [
    "紙封印會讓你減速。進入盾牌圈可提高全隊傷害。金箭頭會擊傷首領，提供更強的增益，接著印章會砸在那裡。",
    "你被封印了！選擇盾牌或金箭頭。",
    "在印章落下前離開金圈！",
    "封印已解，立刻攻擊！",
    "避開叉號。點越多，落印越晚。",
    "雙環！避開複製的印章。",
    "殘暴型態會重複第一枚印章。狂亂型態會瞄準一名玩家再蓋一排。",
    "只有被封印的人才能使用圓圈。",
  ],
};

const words=(locale:string)=>Object.hasOwn(lines,locale)?lines[locale]:lines.en;
export function ledgerGuide(locale:string){
  const [guide,,,,row,,forms]=words(locale);
  return guide+' '+row+' '+forms;
}

export function ledgerHint(locale:string,now:number,cues:readonly BossCue[],actor?:Vec & {id:string}){
  const [guide,choose,leave,attack,row,copy,,other]=words(locale);
  let own=false,sealed=false,open=false,danger=false,echo=false;
  for(const c of cues){
    if(!('until' in c)||c.until<=now)continue;
    if(c.kind==='district-ledger-open'&&now>=c.at)open=true;
    if(c.kind==='district-area'&&c.style==='seal'&&!c.disabled){
      sealed=true;
      if(!actor||actor.id===c.targetId)own=true;
    }
    if(c.kind==='district-ledger-print'&&now<c.at){
      const nearby=!actor||Math.hypot(actor.x-c.x,actor.y-c.y)<=c.radius+25;
      if(c.style==='gold'&&nearby)return leave;
      if(c.style==='copy'&&nearby)echo=true;
      if(c.style==='line'||(nearby&&c.style==='seal'&&c.owner!==actor?.id))danger=true;
    }
  }
  if(echo)return copy;
  if(own)return choose;
  if(danger)return row;
  return open?attack:sealed?other:guide;
}
