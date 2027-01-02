import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Leave through the marked gap while the ink is wet. Stay on the seal until the ink sets to take the riskier opening.',
    'Stand in the seal until your mark fills. Carry it through the gap and stay outside to expose the Notary.',
    'Your mark is ready. Leave by the gap before the blot reaches you.',
    'The seal is filed. Strike while the Notary is exposed.'],
  ar:['اخرج من الفتحة المحددة بينما الحبر رطب. ابقَ على الختم حتى يثبت الحبر لتحصل على فرصة أصعب.',
    'قف في الختم حتى تكتمل علامتك. احملها عبر الفتحة وابقَ في الخارج لكشف الموثّق.',
    'علامتك جاهزة. اخرج من الفتحة قبل أن تصل إليك بقعة الحبر.',
    'تم توثيق الختم. هاجم الموثّق أثناء انكشافه.'],
  bn:['কালি ভেজা থাকতে চিহ্নিত মুখ দিয়ে বেরিয়ে যান। বেশি ঝুঁকি নিয়ে সুযোগ পেতে কালি বসা পর্যন্ত সিলে থাকুন।',
    'চিহ্ন পূর্ণ হওয়া পর্যন্ত সিলে দাঁড়ান। সেটি নিয়ে ফাঁক দিয়ে বেরিয়ে বাইরে থাকলে নথিকার অরক্ষিত হবে।',
    'চিহ্ন তৈরি। কালির ছোপ পৌঁছানোর আগে ফাঁক দিয়ে বেরিয়ে যান।',
    'সিল জমা হয়েছে। নথিকার অরক্ষিত থাকতেই আঘাত করুন।'],
  de:['Geh durch die markierte Öffnung, solange die Tinte nass ist. Bleib für die riskantere Gelegenheit auf dem Siegel, bis die Tinte fest wird.',
    'Bleib im Siegel, bis sich deine Marke füllt. Trag sie durch die Öffnung und bleib draußen, um den Notar zu entblößen.',
    'Deine Marke ist bereit. Geh durch die Öffnung, bevor dich der Klecks erreicht.',
    'Das Siegel ist eingereicht. Greif den ungeschützten Notar an.'],
  es:['Sal por la abertura marcada mientras la tinta siga húmeda. Quédate en el sello hasta que se asiente para conseguir una ocasión más arriesgada.',
    'Permanece en el sello hasta completar tu marca. Llévala por la abertura y quédate fuera para exponer al Notario.',
    'Tu marca está lista. Sal por la abertura antes de que te alcance la mancha.',
    'El sello está registrado. Ataca mientras el Notario está expuesto.'],
  fr:['Sortez par l’ouverture indiquée pendant que l’encre est humide. Restez sur le sceau jusqu’à ce que l’encre prenne pour tenter une ouverture plus risquée.',
    'Restez dans le sceau jusqu’à ce que votre marque se remplisse. Emportez-la par l’ouverture et restez dehors pour exposer le Notaire.',
    'Votre marque est prête. Sortez par l’ouverture avant que la tache vous atteigne.',
    'Le sceau est déposé. Frappez pendant que le Notaire est exposé.'],
  hi:['स्याही गीली हो तो चिह्नित रास्ते से निकलें। जोखिम लेकर वार का मौका पाने के लिए स्याही जमने तक मुहर पर रहें।',
    'अपना निशान भरने तक मुहर में खड़े रहें। उसे रास्ते से बाहर ले जाएँ और बाहर रहें ताकि लेखक की रक्षा खुले।',
    'निशान तैयार है। धब्बे के पहुँचने से पहले खुले रास्ते से निकलें।',
    'मुहर दर्ज हो गई। लेखक खुला है, अभी वार करें।'],
  id:['Keluar lewat celah bertanda saat tinta masih basah. Bertahanlah di segel sampai tinta mengeras untuk mengambil peluang yang lebih berisiko.',
    'Tetap di dalam segel sampai tandamu penuh. Bawa lewat celah dan tetap di luar untuk membuka pertahanan Notaris.',
    'Tandamu siap. Lewati celah sebelum noda mencapaimu.',
    'Segel telah disahkan. Serang saat Notaris terbuka.'],
  ja:['インクが乾く前に印のある口から出ます。危険を冒して隙を作るなら、インクが固まるまで印章に残ります。',
    '印が満ちるまで印章の中に立ちます。隙間から印を持ち出し、外にとどまると書記官に隙ができます。',
    '印ができました。インクの染みが届く前に隙間から脱出しましょう。',
    '印章が受理されました。書記官が無防備なうちに攻撃します。'],
  ko:['잉크가 젖어 있을 때 표시된 틈으로 나가세요. 더 위험한 기회를 원하면 잉크가 굳을 때까지 인장에 머무세요.',
    '표식이 찰 때까지 인장에 서 있으세요. 틈으로 표식을 가져가 밖에 머무르면 공증인이 노출됩니다.',
    '표식이 완성됐습니다. 얼룩이 닿기 전에 틈으로 나가세요.',
    '인장이 접수됐습니다. 공증인이 노출된 동안 공격하세요.'],
  'pt-BR':['Saia pela abertura marcada enquanto a tinta estiver molhada. Fique no selo até a tinta firmar para tentar uma abertura mais arriscada.',
    'Fique no selo até a marca encher. Leve-a pela abertura e permaneça do lado de fora para expor o Tabelião.',
    'Sua marca está pronta. Saia pela abertura antes que a mancha alcance você.',
    'O selo foi registrado. Ataque enquanto o Tabelião está exposto.'],
  ru:['Уйдите через отмеченный проход, пока чернила сырые. Для рискованного шанса останьтесь на печати, пока чернила схватываются.',
    'Стойте на печати, пока отметка не заполнится. Вынесите её через проход и оставайтесь снаружи, чтобы открыть Нотариуса.',
    'Отметка готова. Уйдите через проход до того, как вас достанет клякса.',
    'Печать принята. Атакуйте, пока Нотариус уязвим.'],
  ur:['روشنائی گیلی ہو تو نشان زدہ راستے سے نکلیں۔ زیادہ پرخطر موقع کے لیے روشنائی جمنے تک مہر پر رہیں۔',
    'نشان بھرنے تک مہر کے اندر کھڑے رہیں۔ اسے راستے سے باہر لے جائیں اور باہر رہیں تاکہ محرر بے دفاع ہو۔',
    'آپ کا نشان تیار ہے۔ دھبہ پہنچنے سے پہلے راستے سے نکلیں۔',
    'مہر درج ہوگئی۔ محرر بے دفاع ہے، ابھی وار کریں۔'],
  'zh-Hans':['趁墨水未干从标记缺口离开。想争取更冒险的机会，就留在印记上等墨线凝固。',
    '站在印记上直到进度填满。带着印记从缺口离开并留在外面，即可让公证人露出破绽。',
    '印记已就绪。在墨斑碰到你之前从缺口离开。',
    '印记已经呈交，趁公证人露出破绽时进攻。'],
  'zh-Hant':['趁墨水未乾從標記缺口離開。想爭取更冒險的機會，就留在印記上等墨線凝固。',
    '站在印記上直到進度填滿。帶著印記從缺口離開並留在外面，即可讓公證人露出破綻。',
    '印記已就緒。在墨斑碰到你之前從缺口離開。',
    '印記已經呈交，趁公證人露出破綻時進攻。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function inkGuide(locale:string){
  const text=words(locale);
  return text[0]+' '+text[1];
}
export function inkHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(cue=>cue.kind==='district-ink-open'&&now<cue.until))return text[3];
  if(cues.some(cue=>cue.kind==='district-ink-signature'&&cue.carrying&&now<cue.until))return text[2];
  if(cues.some(cue=>cue.kind==='district-ink-diagram'&&cue.setAt<=now&&now<cue.blotAt))return text[1];
  return text[0];
}
