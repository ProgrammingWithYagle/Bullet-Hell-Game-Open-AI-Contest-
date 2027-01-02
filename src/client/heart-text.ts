import type { BossCue } from '../shared/boss-director.ts';
import type { Vec } from '../shared/protocol.ts';
import { distance } from '../shared/geometry.ts';
import type { HeartCue } from '../shared/quarantine-heart.ts';

type Lines = [guide:string,hold:string,leave:string,attack:string,back:string,burst:string,forms:string];
const lines:Record<string,Lines>={
  en: ['Step between the jets. Hold Interact on a wheel for 1.5 s to stop its jet and expose the Heart. Turn a second wheel for more team damage.',
    'Hold {key} on a wheel for 1.5 s.', 'Leave the closing rings!', 'Heart exposed. Attack!', 'Move off the inward arrows!', 'Follow the arrow out of the blast!',
    'Untouched wheels burst in later phases. Brutal sends pressure back to the hub. Crazed adds a final blast.'],
  ar: ['تحرك بين التيارات. اضغط مطولًا على زر التفاعل عند عجلة لمدة ١٫٥ ثانية لإيقاف تيارها وكشف القلب. أدر عجلة ثانية لزيادة ضرر الفريق.',
    'اضغط على {key} عند عجلة لمدة ١٫٥ ثانية.', 'ابتعد عن الحلقات التي تنغلق!', 'انكشف القلب. هاجم!', 'ابتعد عن الأسهم المتجهة للداخل!', 'اتبع السهم للخروج من الانفجار!',
    'تنفجر العجلات التي لم تُدر في المراحل اللاحقة. يعيد الوضع الوحشي الضغط إلى المركز ويضيف الوضع المجنون انفجارًا أخيرًا.'],
  bn: ['ধারার মাঝে দাঁড়াও। চাকার ওপর ১.৫ সেকেন্ড ইন্টার‍্যাক্ট ধরে রাখলে সেই ধারা থামবে আর হৃদয় অরক্ষিত হবে। দ্বিতীয় চাকা ঘোরালে দলের ক্ষতি করার ক্ষমতা বাড়ে।',
    'চাকার ওপর {key} ১.৫ সেকেন্ড ধরে রাখো।', 'বন্ধ হতে থাকা বৃত্ত ছাড়ো!', 'হৃদয় অরক্ষিত। আঘাত করো!', 'ভেতরমুখী তীর থেকে সরে যাও!', 'তীর দেখে বিস্ফোরণ থেকে বের হও!',
    'পরের ধাপে না ঘোরানো চাকা ফাটে। Brutal মোডে চাপ কেন্দ্রে ফেরে। Crazed মোডে শেষে আরেকটি বিস্ফোরণ হয়।'],
  de: ['Stell dich zwischen die Strahlen. Halte am Rad 1,5 s lang Interagieren gedrückt, um den Strahl zu stoppen und das Herz freizulegen. Ein zweites Rad erhöht den Teamschaden.',
    'Halte am Rad {key} für 1,5 s gedrückt.', 'Raus aus den schrumpfenden Ringen!', 'Herz offen. Angreifen!', 'Meide die nach innen gerichteten Pfeile!', 'Folge dem Pfeil aus der Explosion!',
    'Später platzen ungedrehte Räder. Auf Brutal strömt der Druck zur Mitte zurück. Auf Crazed folgt eine letzte Explosion.'],
  es: ['Ponte entre los chorros. Mantén Interactuar en una rueda durante 1,5 s para cortar su chorro y exponer el corazón. Gira otra para aumentar el daño del equipo.',
    'Mantén {key} en una rueda durante 1,5 s.', '¡Sal de los anillos que se cierran!', '¡Corazón expuesto! ¡Ataca!', '¡Evita las flechas que apuntan al centro!', '¡Sigue la flecha para escapar!',
    'En fases posteriores estallan las ruedas sin girar. En Brutal la presión regresa al centro. En Crazed hay una explosión final.'],
  fr: ['Passez entre les jets. Maintenez Interagir 1,5 s sur une roue pour couper son jet et exposer le cœur. Tournez une autre roue pour augmenter les dégâts de l’équipe.',
    'Maintenez {key} 1,5 s sur une roue.', 'Sortez des anneaux qui se ferment !', 'Cœur exposé. Attaquez !', 'Évitez les flèches vers le centre !', 'Suivez la flèche pour sortir de la zone !',
    'Plus tard, les roues immobiles explosent. En Brutal, la pression revient au centre. En Crazed, une dernière explosion suit.'],
  hi: ['धाराओं के बीच जाएँ। पहिए पर 1.5 सेकंड तक इंटरैक्ट दबाकर उसकी धारा रोकें और हृदय को कमज़ोर करें। दूसरा पहिया घुमाने से टीम के वार और असरदार होते हैं।',
    'पहिए पर {key} 1.5 सेकंड दबाए रखें।', 'बंद होते घेरों से निकलें!', 'हृदय खुला है। वार करें!', 'अंदर की ओर इशारा करते तीरों से हटें!', 'तीर की दिशा में धमाके से बाहर निकलें!',
    'अगले चरणों में बिना घुमाए पहिए फटते हैं। Brutal में दबाव केंद्र की ओर लौटता है। Crazed में अंत में एक और धमाका होता है।'],
  id: ['Berdiri di antara semburan. Tahan Interaksi di roda selama 1,5 dtk untuk menghentikan semburannya dan membuka jantung. Putar roda kedua untuk memperkuat serangan tim.',
    'Tahan {key} di roda selama 1,5 dtk.', 'Keluar dari cincin yang menutup!', 'Jantung terbuka. Serang!', 'Jauhi panah yang menuju pusat!', 'Ikuti panah untuk menghindari ledakan!',
    'Di fase lanjut, roda yang belum diputar meledak. Pada Brutal tekanan kembali ke pusat. Pada Crazed ada ledakan terakhir.'],
  ja: ['噴流の間に移動し、ハンドルの上で操作ボタンを1.5秒長押しすると、その噴流が止まり心臓が露出する。もう1つ回すとチームの与ダメージが増える。',
    'ハンドルの上で{key}を1.5秒長押し。', '閉じる輪から離れよう！', '心臓が露出した。攻撃！', '内向きの矢印から離れよう！', '矢印に沿って爆発範囲から出よう！',
    '後半は回さなかったハンドルが破裂する。Brutalでは圧力が中心に戻り、Crazedでは最後に爆発が加わる。'],
  ko: ['분사 줄기 사이로 이동하세요. 밸브 위에서 상호작용을 1.5초간 누르면 해당 줄기가 멈추고 심장이 드러납니다. 두 번째 밸브를 돌리면 팀 피해량이 더 오릅니다.',
    '밸브 위에서 1.5초간 {key} 누르기', '닫히는 고리에서 벗어나세요!', '심장 노출. 공격하세요!', '안쪽 화살표를 피하세요!', '화살표를 따라 폭발 범위에서 나가세요!',
    '후반에는 돌리지 않은 밸브가 터집니다. Brutal에서는 압력이 중심으로 돌아오고 Crazed에서는 마지막 폭발이 추가됩니다.'],
  'pt-BR': ['Fique entre os jatos. Segure Interagir sobre uma válvula por 1,5 s para cortar seu jato e expor o coração. Gire outra para aumentar o dano da equipe.',
    'Segure {key} na válvula por 1,5 s.', 'Saia dos anéis que se fecham!', 'Coração exposto. Ataque!', 'Evite as setas que apontam para o centro!', 'Siga a seta para escapar da explosão!',
    'Nas fases seguintes, válvulas intocadas explodem. No Brutal a pressão volta ao centro. No Crazed há uma explosão final.'],
  ru: ['Встаньте между струями. Удерживайте кнопку взаимодействия на вентиле 1,5 с, чтобы остановить струю и обнажить сердце. Второй вентиль усилит урон команды.',
    'Удерживайте {key} на вентиле 1,5 с.', 'Выйдите из замыкающихся колец!', 'Сердце открыто. Атакуйте!', 'Уйдите со стрелок, направленных к центру!', 'Бегите по стрелке из зоны взрыва!',
    'Позже нетронутые вентили взрываются. В Brutal давление возвращается в центр. В Crazed добавляется последний взрыв.'],
  ur: ['دھاروں کے بیچ کھڑے ہوں۔ پہیے پر ڈیڑھ سیکنڈ تک تعامل کا بٹن دبائے رکھیں تاکہ اس کی دھار رک جائے اور دل کھل جائے۔ دوسرا پہیہ گھمانے سے ٹیم کے وار زیادہ طاقتور ہوتے ہیں۔',
    'پہیے پر {key} ڈیڑھ سیکنڈ دبائے رکھیں۔', 'بند ہوتے دائروں سے نکلیں!', 'دل کھل گیا۔ حملہ کریں!', 'اندر کی طرف اشارہ کرتے تیروں سے ہٹیں!', 'تیر کے رخ پر دھماکے سے باہر نکلیں!',
    'بعد کے مرحلوں میں جو پہیے نہیں گھمائے گئے وہ پھٹتے ہیں۔ Brutal میں دباؤ مرکز کی طرف واپس آتا ہے۔ Crazed میں آخر میں ایک اور دھماکا ہوتا ہے۔'],
  'zh-Hans': ['站到水柱之间。在阀轮上长按交互键1.5秒，切断对应水柱并让心脏暴露。再转动一个阀轮可进一步提高全队伤害。',
    '在阀轮上长按{key} 1.5秒。', '离开即将闭合的圆环！', '心脏暴露，快攻击！', '避开指向中心的箭头！', '沿箭头离开爆炸范围！',
    '后续阶段中，未转动的阀轮会爆裂。残暴形态下压力会回流至中心，狂乱形态还会在最后引发一次爆炸。'],
  'zh-Hant': ['站到水柱之間。在閥輪上長按互動鍵1.5秒，切斷對應水柱並讓心臟暴露。再轉動一個閥輪可進一步提高全隊傷害。',
    '在閥輪上長按{key} 1.5秒。', '離開即將閉合的圓環！', '心臟暴露，快攻擊！', '避開指向中心的箭頭！', '沿箭頭離開爆炸範圍！',
    '後續階段中，未轉動的閥輪會爆裂。殘暴形態下壓力會回流至中心，狂亂形態還會在最後引發一次爆炸。'],
};

const words=(locale:string)=>Object.hasOwn(lines,locale)?lines[locale]:lines.en;
export function heartGuide(locale:string) {
  const [guide,,,,,,forms]=words(locale);
  return guide+' '+forms;
}
export function heartHint(locale:string,now:number,cues:readonly BossCue[],binding:string,player?:Vec) {
  const [guide,hold,leave,attack,back,burst]=words(locale);
  const events=cues.filter((c):c is HeartCue=>c.kind==='raid-heart' && now<c.until);
  const live=events.filter(c=>'warnAt' in c && now>=c.warnAt);
  if(live.some(c=>c.style==='rupture'))return burst;
  if(live.some(c=>c.style==='recoil'))return back;
  const turn=hold.replace('{key}',()=>binding);
  if(player && cues.some(c=>c.kind==='raid-pad' && c.style==='valve' && !c.disabled &&
    distance(c,player)+9<=c.radius && c.until-now>45-c.progress))return turn;
  if(live.some(c=>c.style==='wash' && now>=c.at-45 && (!player || distance(c,player)<c.radius+54)))return leave;
  const opening=events.find(c=>c.style==='opening' && now>=c.at);
  if(opening && opening.style==='opening')return attack+' ×'+opening.multiplier;
  if(cues.some(c=>c.kind==='raid-pad' && c.style==='valve' && !c.disabled && c.until-now>45))
    return turn;
  return guide.split(/[.。!؟।،、，۔]/u,1)[0];
}
