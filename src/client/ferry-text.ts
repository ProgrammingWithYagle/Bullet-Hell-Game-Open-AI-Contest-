import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Follow the green arrows around the water for a dry crossing.',
    'Cross the open wooden bridge, then hold Interact at the mooring to expose the Ferryman.',
    'The bridge is tied off. Strike the Ferryman.'],
  ar:['اتبع الأسهم الخضراء حول الماء للعبور على أرض جافة.',
    'اعبر الجسر الخشبي المفتوح ثم اضغط مطولًا على زر التفاعل عند المربط لكشف العبّار.',
    'ثُبّت الجسر. اضرب العبّار.'],
  bn:['শুকনো পথে পার হতে জলের পাশের সবুজ তির অনুসরণ করুন।',
    'খোলা কাঠের সেতু পার হয়ে খুঁটির কাছে ইন্টার‌্যাক্ট ধরে রাখুন, তাহলে মাঝি অরক্ষিত হবে।',
    'সেতু বাঁধা হয়েছে। মাঝিকে আঘাত করুন।'],
  de:['Folge den grünen Pfeilen am Wasser vorbei, um trocken hinüberzukommen.',
    'Überquere die offene Holzbrücke und halte am Poller die Interaktionstaste gedrückt, um den Fährmann zu entblößen.',
    'Die Brücke ist festgemacht. Greif den Fährmann an.'],
  es:['Sigue las flechas verdes alrededor del agua para cruzar en seco.',
    'Cruza el puente de madera abierto y mantén pulsado Interactuar en el amarre para exponer al Barquero.',
    'El puente está amarrado. Ataca al Barquero.'],
  fr:['Suis les flèches vertes pour contourner l’eau et traverser au sec.',
    'Traverse le pont de bois ouvert puis maintiens Interagir à la bitte d’amarrage pour exposer le Passeur.',
    'Le pont est amarré. Frappe le Passeur.'],
  hi:['सूखी ज़मीन से पार जाने के लिए पानी के किनारे हरे तीरों का अनुसरण करें।',
    'खुला लकड़ी का पुल पार करें और मल्लाह को असुरक्षित करने के लिए खूँटे के पास इंटरैक्ट दबाए रखें।',
    'पुल बाँध दिया गया है। मल्लाह पर वार करें।'],
  id:['Ikuti panah hijau mengitari air untuk menyeberang lewat jalur kering.',
    'Seberangi jembatan kayu yang terbuka, lalu tahan Interaksi di tambatan untuk membuka pertahanan Si Pengayuh.',
    'Jembatan sudah ditambatkan. Serang Si Pengayuh.'],
  ja:['緑の矢印に沿って水を回り込めば、乾いた道を渡れます。',
    '開いた木橋を渡り、係留柱でインタラクトを長押しすると渡し守に隙ができます。',
    '橋を固定しました。渡し守を攻撃しましょう。'],
  ko:['물가의 녹색 화살표를 따라가면 마른 길로 건널 수 있습니다.',
    '열린 나무다리를 건넌 후 계류 말뚝에서 상호작용을 누르고 있으면 뱃사공이 노출됩니다.',
    '다리가 고정됐습니다. 뱃사공을 공격하세요.'],
  'pt-BR':['Siga as setas verdes ao redor da água para atravessar a seco.',
    'Atravesse a ponte de madeira aberta e segure Interagir na amarra para expor o Barqueiro.',
    'A ponte está amarrada. Ataque o Barqueiro.'],
  ru:['Следуйте вдоль зелёных стрелок, чтобы обойти воду по сухому пути.',
    'Перейдите по открытому деревянному мосту и удерживайте кнопку взаимодействия у причала, чтобы открыть Паромщика для удара.',
    'Мост закреплён. Атакуйте Паромщика.'],
  ur:['خشک راستے سے پار جانے کے لیے پانی کے کنارے سبز تیروں کی پیروی کریں۔',
    'کھلے لکڑی کے پل کو پار کریں اور ملاح کو بے دفاع کرنے کے لیے کھونٹے کے پاس تعامل کا بٹن دبا کر رکھیں۔',
    'پل باندھ دیا گیا ہے۔ ملاح پر وار کریں۔'],
  'zh-Hans':['沿绿色箭头绕过水面，从干路通过。',
    '走过开放的木桥，在系缆桩旁按住互动键，让摆渡人露出破绽。',
    '木桥已经系牢。攻击摆渡人。'],
  'zh-Hant':['沿綠色箭頭繞過水面，從乾路通過。',
    '走過開放的木橋，在繫纜樁旁按住互動鍵，讓擺渡人露出破綻。',
    '木橋已經繫牢。攻擊擺渡人。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;

export function ferryGuide(locale:string){
  const text=words(locale);
  return text[0]+' '+text[1];
}

export function ferryHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(cue=>cue.kind==='district-ferry-open'&&now<cue.until))return text[2];
  const bridge=cues.find(cue=>cue.kind==='district-ferry-crossing'&&now<cue.until);
  return bridge?.kind==='district-ferry-crossing'&&now>=bridge.at?text[1]:text[0];
}
