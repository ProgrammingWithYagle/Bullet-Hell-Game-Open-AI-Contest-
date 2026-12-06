import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Follow the green passage to stay outside the marked shots.',
    'Stand on the silver mark as the Undertaker lands to stop the first volley.',
    'The Undertaker is open. Watch for the marked reply in advanced forms.',
    'The hollow copy is harmless. Aim at the body with the dark marker.'],
  ar:['اسلك الممر الأخضر للبقاء خارج مسار الطلقات المحدد.',
    'قف على العلامة الفضية لحظة وصول حفار القبور لتوقف الدفعة الأولى.',
    'حفار القبور مكشوف. راقب الرد المحدد في الأشكال المتقدمة.',
    'الطيف الأجوف غير مؤذ. صوب نحو الجسد ذي العلامة الداكنة.'],
  bn:['চিহ্নিত গুলির বাইরে থাকতে সবুজ পথ ধরুন।',
    'সমাধিকারী নামার সময় রুপালি চিহ্নে দাঁড়ান। প্রথম ঝাঁক থেমে যাবে।',
    'সমাধিকারী অরক্ষিত। উন্নত রূপে চিহ্নিত পাল্টা আঘাত খেয়াল করুন।',
    'ফাঁপা প্রতিবিম্ব নিরীহ। গাঢ় চিহ্নওয়ালা দেহে নিশানা করুন।'],
  de:['Bleib auf dem grünen Weg außerhalb der markierten Schüsse.',
    'Steh bei der Landung des Bestatters auf der Silbermarke, um die erste Salve zu stoppen.',
    'Der Bestatter ist verwundbar. Achte in stärkeren Formen auf die markierte Antwort.',
    'Das hohle Spiegelbild ist harmlos. Ziele auf den Körper mit dunkler Bodenmarke.'],
  es:['Sigue el paso verde para quedar fuera de los disparos marcados.',
    'Pisa la marca plateada cuando aterrice el Sepulturero para cortar la primera salva.',
    'El Sepulturero está expuesto. Vigila la réplica marcada en las formas avanzadas.',
    'La copia hueca es inofensiva. Apunta al cuerpo con la marca oscura.'],
  fr:['Suis le passage vert pour rester hors des tirs indiqués.',
    'Tiens-toi sur la marque argentée à l’arrivée du Fossoyeur pour couper la première salve.',
    'Le Fossoyeur est exposé. Surveille sa riposte indiquée dans les formes avancées.',
    'Le reflet creux est inoffensif. Vise le corps à la marque sombre.'],
  hi:['चिह्नित गोलियों से बाहर रहने के लिए हरे रास्ते पर चलें।',
    'पहली बौछार रोकने के लिए कब्रपाल के उतरते वक्त चाँदी के निशान पर खड़े रहें।',
    'कब्रपाल असुरक्षित है। उन्नत रूपों में चिह्नित जवाबी वार पर नज़र रखें।',
    'खोखला प्रतिबिंब हानिरहित है। गहरे निशान वाले शरीर पर निशाना लगाएँ।'],
  id:['Ikuti jalur hijau agar terhindar dari tembakan bertanda.',
    'Berdirilah di tanda perak saat Pengurus Makam mendarat untuk menghentikan rentetan pertama.',
    'Pengurus Makam terbuka. Awasi balasan bertanda pada wujud lanjutan.',
    'Bayangan kosong itu tidak berbahaya. Bidik tubuh dengan tanda gelap.'],
  ja:['緑の通路をたどれば、印のある射線を避けられます。',
    '葬儀屋が着地する瞬間に銀の印に立つと、最初の一斉射撃を止められます。',
    '葬儀屋に隙ができました。上位形態では予告された反撃に注意してください。',
    '輪郭だけの写しは無害です。足元に黒い印のある本体を狙いましょう。'],
  ko:['초록색 통로를 따라가 표시된 사격을 피하세요.',
    '장의사가 착지할 때 은색 표식 위에 서면 첫 일제 사격을 막을 수 있습니다.',
    '장의사가 무방비입니다. 상위 형태의 예고된 반격을 살피세요.',
    '속이 빈 분신은 해가 없습니다. 발밑에 어두운 표식이 있는 몸을 조준하세요.'],
  'pt-BR':['Siga a passagem verde para ficar fora dos disparos marcados.',
    'Fique na marca prateada quando o Coveiro pousar para impedir a primeira rajada.',
    'O Coveiro está exposto. Observe a resposta marcada nas formas avançadas.',
    'O reflexo vazio é inofensivo. Mire no corpo com a marca escura.'],
  ru:['Идите по зелёному проходу, чтобы остаться за пределами отмеченного обстрела.',
    'В момент приземления Гробовщика встаньте на серебряную метку, чтобы сорвать первый залп.',
    'Гробовщик уязвим. Следите за отмеченным ответным залпом в усиленных формах.',
    'Пустое отражение безвредно. Цельтесь в тело с тёмной меткой.'],
  ur:['نشان زدہ گولیوں سے بچنے کے لیے سبز راستے پر چلیں۔',
    'گورکن کے اترتے وقت چاندی کے نشان پر کھڑے ہوں تاکہ پہلی بوچھاڑ رک جائے۔',
    'گورکن بے دفاع ہے۔ مضبوط صورتوں میں نشان زدہ جوابی وار دیکھیں۔',
    'کھوکھلا عکس بے ضرر ہے۔ گہرے نشان والے جسم کو نشانہ بنائیں۔'],
  'zh-Hans':['沿绿色通道移动，避开标出的弹道。',
    '送葬人落地时站在银色标记上，就能阻止第一轮齐射。',
    '送葬人露出了破绽。高级形态仍有标出的反击。',
    '空心倒影无害。瞄准脚下有深色标记的本体。'],
  'zh-Hant':['沿綠色通道移動，避開標出的彈道。',
    '送葬人落地時站在銀色標記上，就能阻止第一輪齊射。',
    '送葬人露出了破綻。高階形態仍有標出的反擊。',
    '空心倒影無害。瞄準腳下有深色標記的本體。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function mirrorGuide(locale:string){
  const text=words(locale);
  return [text[3],text[0],text[1]].join(' ');
}
export function mirrorHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(row=>row.kind==='district-mirror-open'&&now<row.until))return text[2];
  if(cues.some(row=>row.kind==='district-mirror-warp'&&now<row.landAt))return text[1];
  if(cues.some(row=>row.kind==='district-mirror-volley'&&!row.skipped&&now<row.until))return text[0];
  return text[3];
}
