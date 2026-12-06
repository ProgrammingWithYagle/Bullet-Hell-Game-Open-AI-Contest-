import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Take the green path or wait for the birds to pass.', 'Break the marked perch before the third flock takes off.', 'The Shepherd is open. Watch for the reserve flock.'],
  ar:['اسلك الطريق الأخضر أو انتظر مرور الطيور.', 'حطّم المجثم المعلّم قبل إقلاع السرب الثالث.', 'الراعي مكشوف. انتبه إلى السرب الاحتياطي.'],
  bn:['সবুজ পথ ধরুন অথবা পাখিগুলো চলে যাওয়া পর্যন্ত অপেক্ষা করুন।', 'তৃতীয় ঝাঁক উড়ে ওঠার আগে চিহ্নিত বসার দণ্ডটি ভাঙুন।', 'রাখাল অরক্ষিত। অতিরিক্ত ঝাঁকের দিকে খেয়াল রাখুন।'],
  de:['Nimm den grünen Weg oder warte, bis die Vögel vorbei sind.', 'Zerstöre die markierte Sitzstange, bevor der dritte Schwarm auffliegt.', 'Der Hirte ist verwundbar. Achte auf den Reserveschwarm.'],
  es:['Toma el paso verde o espera a que pasen las aves.', 'Rompe la percha marcada antes de que despegue la tercera bandada.', 'El Pastor está expuesto. Vigila la bandada de reserva.'],
  fr:['Prends le passage vert ou attends que les oiseaux soient passés.', 'Brise le perchoir marqué avant le départ du troisième vol.', 'Le Berger est exposé. Surveille le vol de réserve.'],
  hi:['हरे रास्ते से जाएँ या पक्षियों के निकल जाने तक रुकें।', 'तीसरे झुंड के उड़ने से पहले चिह्नित बसेरा तोड़ें।', 'चरवाहा असुरक्षित है। अतिरिक्त झुंड पर नज़र रखें।'],
  id:['Lewati jalur hijau atau tunggu burung-burung melintas.', 'Hancurkan tenggeran bertanda sebelum kawanan ketiga terbang.', 'Penggembala rentan. Waspadai kawanan cadangan.'],
  ja:['緑の道を通るか、鳥の群れが通り過ぎるまで待ちましょう。', '第３の群れが飛ぶ前に、印のついた止まり木を壊しましょう。', '羊飼いに隙ができました。予備の群れに注意してください。'],
  ko:['초록색 길로 가거나 새 떼가 지나갈 때까지 기다리세요.', '세 번째 새 떼가 날아오르기 전에 표시된 횃대를 부수세요.', '목동이 무방비 상태입니다. 예비 새 떼를 조심하세요.'],
  pt:['Siga pelo caminho verde ou espere as aves passarem.', 'Destrua o poleiro marcado antes de o terceiro bando levantar voo.', 'O Pastor está exposto. Cuidado com o bando de reserva.'],
  ru:['Идите по зелёному пути или дождитесь, пока птицы пролетят.', 'Сломайте отмеченный насест до взлёта третьей стаи.', 'Пастух уязвим. Следите за запасной стаей.'],
  ur:['سبز راستہ لیں یا پرندوں کے گزرنے تک رکیں۔', 'تیسرے جھنڈ کے اڑنے سے پہلے نشان زدہ اڈا توڑ دیں۔', 'چرواہا بے دفاع ہے۔ اضافی جھنڈ پر نظر رکھیں۔'],
  'zh-Hans':['走绿色通道，或等待鸟群飞过。', '在第三群鸟起飞前，打破标记的栖架。', '牧人露出了破绽。留意后备鸟群。'],
  'zh-Hant':['走綠色通道，或等待鳥群飛過。', '在第三群鳥起飛前，打破標記的棲架。', '牧人露出了破綻。留意後備鳥群。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function crowGuide(locale:string){const text=words(locale);return text[0]+' '+text[1];}
export function crowHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(row=>row.kind==='district-crow-open'&&now<row.until))return text[2];
  if(cues.some(row=>row.kind==='district-prop'&&row.role==='roost'&&row.health>0&&now<row.until))return text[0]+' '+text[1];
  return text[0];
}
