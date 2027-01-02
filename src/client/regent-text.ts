import type { BossCue } from '../shared/boss-director.ts';
import { tideHit } from '../shared/regent-floor.ts';
import type { Vec } from '../shared/protocol.ts';

type Lines=[guide:string,forms:string,lead:string,hold:string,leave:string,help:string,open:string,attack:string];
const lines:Record<string,Lines>={
  'en': [
    "If a dial follows you, stand on a hollow crown. When the pool locks, leave the ×. Breaking the decoy exposes the Regent under the solid crown. Water slows you.",
    "Brutal sends three waves after the surge. In Crazed the last wave returns to the first pool.",
    "Lead your dial to a hollow crown.",
    "Hold the check until × appears.",
    "Move clear of the × marks!",
    "Your ally has the dial. Attack the solid crown.",
    "Decoy broken! Hit the Regent now.",
    "Attack the solid crown.",
  ],
  'ar': [
    "إذا تبعك مؤقّت دائري فقف على تاج مفرّغ. ابتعد عن علامة × عندما تثبت البركة. تحطيم الطيف يكشف الوصيّ صاحب التاج المصمت. الماء يبطئك.",
    "في النمط الوحشي تتوالى ثلاث موجات بعد الاندفاع. وفي النمط المسعور تعود الموجة الأخيرة إلى البركة الأولى.",
    "قد المؤقّت إلى تاج مفرّغ.",
    "ابقَ على علامة الصح حتى تظهر ×.",
    "ابتعد عن علامات ×!",
    "المؤقّت مع حليفك. هاجم التاج المصمت.",
    "تحطّم الطيف! اضرب الوصيّ الآن.",
    "هاجم التاج المصمت.",
  ],
  'bn': [
    "গোল ঘড়ি তোমার পিছু নিলে ফাঁপা মুকুটের ওপর দাঁড়াও। জল জমার জায়গা স্থির হলে × থেকে সরে যাও। ছায়া ভাঙলে ভরাট মুকুটের শাসক দুর্বল হয়। জলে গতি কমে।",
    "নৃশংস রূপে জলোচ্ছ্বাসের পর তিনটি ঢেউ আসে। উন্মত্ত রূপের শেষ ঢেউ প্রথম জলাশয়ে ফেরে।",
    "ঘড়িটাকে ফাঁপা মুকুটে নিয়ে যাও।",
    "× দেখা না দেওয়া পর্যন্ত টিক চিহ্নে থাকো।",
    "× চিহ্ন থেকে সরে যাও!",
    "ঘড়ি সঙ্গীর কাছে। ভরাট মুকুটে আঘাত করো।",
    "ছায়া ভেঙেছে! এখনই শাসককে আঘাত করো।",
    "ভরাট মুকুটে আঘাত করো।",
  ],
  'de': [
    "Folgt dir eine Uhr, stell dich auf eine hohle Krone. Sobald die Pfütze feststeht, weiche den × aus. Zerbricht das Trugbild, wird der Regent mit der vollen Krone verwundbar. Wasser bremst dich.",
    "Auf Brutal folgen drei Wellen auf die Flut. Auf Rasend kehrt die letzte Welle zur ersten Pfütze zurück.",
    "Führe die Uhr zu einer hohlen Krone.",
    "Halte den Haken, bis das × erscheint.",
    "Raus aus den ×-Markierungen!",
    "Die Uhr ist beim Verbündeten. Greif die volle Krone an.",
    "Trugbild gebrochen! Jetzt den Regenten treffen.",
    "Greif die volle Krone an.",
  ],
  'es': [
    "Si te sigue un reloj, pisa una corona hueca. Cuando el charco se fije, aléjate de la ×. Al romper el reflejo debilitas al regente de la corona llena. El agua te frena.",
    "En Brutal llegan tres olas tras la crecida. En Frenético la última ola vuelve al primer charco.",
    "Lleva el reloj a una corona hueca.",
    "Mantén la marca de acierto hasta ver la ×.",
    "¡Sal de las zonas con ×!",
    "Tu aliado lleva el reloj. Ataca la corona llena.",
    "¡Reflejo roto! Ataca ya al regente.",
    "Ataca la corona llena.",
  ],
  'fr': [
    "Si un cadran te suit, place-toi sur une couronne vide. Dès que la flaque se fixe, quitte la zone marquée ×. Briser le reflet affaiblit le régent à la couronne pleine. L’eau te ralentit.",
    "En mode brutal, trois vagues suivent la crue. En mode frénétique, la dernière revient sur la première flaque.",
    "Guide le cadran vers une couronne vide.",
    "Garde la coche jusqu’à voir la croix.",
    "Éloigne-toi des croix × !",
    "Ton allié a le cadran. Vise la couronne pleine.",
    "Reflet brisé ! Frappe le régent maintenant.",
    "Vise la couronne pleine.",
  ],
  'hi': [
    "अगर गोल घड़ी आपका पीछा करे तो खोखले मुकुट पर खड़े हों। पानी की जगह तय होते ही × से हटें। परछाईं टूटने पर ठोस मुकुट वाला शासक कमज़ोर हो जाता है। पानी में चाल धीमी होती है।",
    "क्रूर रूप में ज्वार के बाद तीन लहरें आती हैं। उन्मत्त रूप की आखिरी लहर पहले जलकुंड पर लौटती है।",
    "घड़ी को खोखले मुकुट तक ले जाएँ।",
    "× दिखाई देने तक सही के निशान पर रहें।",
    "× के निशानों से दूर हटें!",
    "घड़ी साथी के पास है। ठोस मुकुट पर वार करें।",
    "परछाईं टूट गई! अब शासक पर वार करें।",
    "ठोस मुकुट पर वार करें।",
  ],
  'id': [
    "Jika jam mengikutimu, injak mahkota berongga. Begitu posisi genangan terkunci, jauhi tanda ×. Bayangan yang pecah melemahkan penguasa bermahkota penuh. Air memperlambatmu.",
    "Dalam bentuk Brutal, tiga gelombang menyusul air pasang. Dalam bentuk Mengamuk, gelombang terakhir kembali ke genangan pertama.",
    "Bawa jam ke mahkota berongga.",
    "Pertahankan centang sampai × muncul.",
    "Jauhi semua tanda ×!",
    "Jam mengikuti temanmu. Serang mahkota penuh.",
    "Bayangan pecah! Serang penguasa sekarang.",
    "Serang mahkota penuh.",
  ],
  'ja': [
    "足元に時計が出たら、白抜きの王冠に立つ。水たまりの位置が決まったら×から離れよう。幻影を壊すと、塗りつぶされた王冠の摂政が弱る。水中では移動が遅くなる。",
    "凶暴型は増水後に波を3回放つ。狂乱型の最後の波は最初の水たまりに戻る。",
    "時計を白抜きの王冠へ。",
    "×が出るまでチェック印を保とう。",
    "×の範囲から離れて！",
    "時計は仲間の足元。塗りつぶされた王冠を攻撃。",
    "幻影が砕けた！ 今すぐ摂政を攻撃。",
    "塗りつぶされた王冠を攻撃。",
  ],
  'ko': [
    "시계가 따라오면 속이 빈 왕관 위에 서세요. 물웅덩이 위치가 고정되면 × 표시에서 벗어나세요. 환영을 깨면 속이 찬 왕관을 쓴 섭정이 약해집니다. 물속에서는 느려집니다.",
    "잔혹 형태는 물이 차오른 뒤 파도를 세 번 보냅니다. 광란 형태의 마지막 파도는 첫 물웅덩이로 돌아옵니다.",
    "시계를 빈 왕관으로 유도하세요.",
    "×가 뜰 때까지 체크 표시를 유지하세요.",
    "× 표시에서 벗어나세요!",
    "아군에게 시계가 있습니다. 속이 찬 왕관을 공격하세요.",
    "환영이 깨졌습니다! 지금 섭정을 공격하세요.",
    "속이 찬 왕관을 공격하세요.",
  ],
  'pt-BR': [
    "Se um relógio seguir você, pise numa coroa vazia. Quando a poça se fixar, saia do ×. Quebrar o reflexo enfraquece o regente da coroa cheia. A água reduz sua velocidade.",
    "Na forma Brutal, três ondas vêm após a cheia. Na Frenética, a última onda volta à primeira poça.",
    "Leve o relógio até uma coroa vazia.",
    "Mantenha o sinal de acerto até aparecer o ×.",
    "Saia das áreas com ×!",
    "O relógio está com um aliado. Ataque a coroa cheia.",
    "Reflexo quebrado! Ataque o regente agora.",
    "Ataque a coroa cheia.",
  ],
  'ru': [
    "Если за вами движется циферблат, встаньте на контур короны. Как только лужа остановится, отойдите от ×. Расколов отражение, вы ослабите регента с закрашенной короной. Вода замедляет.",
    "В жестокой форме за приливом следуют три волны. В безумной последняя волна возвращается к первой луже.",
    "Приведите циферблат к контуру короны.",
    "Удерживайте галочку до появления ×.",
    "Уйдите с отметок ×!",
    "Циферблат у союзника. Бейте по закрашенной короне.",
    "Отражение разбито! Бейте регента сейчас.",
    "Бейте по закрашенной короне.",
  ],
  'ur': [
    "اگر گول گھڑی آپ کے پیچھے آئے تو کھوکھلے تاج پر کھڑے ہوں۔ پانی کی جگہ طے ہوتے ہی × سے ہٹ جائیں۔ عکس ٹوٹنے پر ٹھوس تاج والا حاکم کمزور پڑتا ہے۔ پانی رفتار کم کرتا ہے۔",
    "وحشی روپ میں طغیانی کے بعد تین لہریں آتی ہیں۔ جنونی روپ کی آخری لہر پہلے جوہڑ پر لوٹتی ہے۔",
    "گھڑی کو کھوکھلے تاج تک لے جائیں۔",
    "× آنے تک درست کا نشان برقرار رکھیں۔",
    "× کے نشانوں سے دور ہٹیں!",
    "گھڑی ساتھی کے پاس ہے۔ ٹھوس تاج پر وار کریں۔",
    "عکس ٹوٹ گیا! ابھی حاکم پر وار کریں۔",
    "ٹھوس تاج پر وار کریں۔",
  ],
  'zh-Hans': [
    "脚下出现倒计时盘时，站到空心王冠上。水洼位置锁定后，立刻离开标有×的区域。击碎幻影能削弱戴实心王冠的摄政王。积水会减速。",
    "残暴形态在涨潮后会发出三道波浪。狂乱形态的最后一道波浪会回到第一个水洼。",
    "把倒计时盘带到空心王冠上。",
    "保持对勾，直到出现×。",
    "离开标有×的区域！",
    "倒计时盘在队友脚下。攻击实心王冠。",
    "幻影已碎！立即攻击摄政王。",
    "攻击实心王冠。",
  ],
  'zh-Hant': [
    "腳下出現倒數計時盤時，站到空心王冠上。水窪位置鎖定後，立刻離開標有×的區域。擊碎幻影能削弱戴實心王冠的攝政王。積水會讓你減速。",
    "殘暴型態在漲潮後會發出三道波浪。狂亂型態的最後一道波浪會回到第一個水窪。",
    "把倒數計時盤帶到空心王冠上。",
    "保持勾號，直到出現×。",
    "離開標有×的區域！",
    "倒數計時盤在隊友腳下。攻擊實心王冠。",
    "幻影已碎！立刻攻擊攝政王。",
    "攻擊實心王冠。",
  ],
};
const words=(locale:string)=>Object.hasOwn(lines,locale)?lines[locale]:lines.en;
export function regentGuide(locale:string){
  const [guide,forms]=words(locale);
  return guide+' '+forms;
}
export function regentHint(locale:string,now:number,cues:readonly BossCue[],actor?:Vec&{id:string}){
  const [,,lead,hold,leave,help,open,attack]=words(locale);
  let hint=attack;
  for(const q of cues){
    if(!('until' in q)||now>=q.until)continue;
    if(q.kind==='district-regent-tide'&&now<q.at&&(!actor||tideHit(actor,actor,q,13)))return leave;
    if(q.kind==='district-regent-court'&&now<q.lock)
      hint=actor?.id!==q.targetId?help:q.aligned>=0?hold:lead;
    if(q.kind==='district-regent-open'&&now>=q.at)hint=open;
  }
  return hint;
}
