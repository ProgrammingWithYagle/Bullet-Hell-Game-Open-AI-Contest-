const text = {
  en: ['Leave the arrowed lane through the brackets, or break the linked pylon to stop the pull.',
    'The dashed chain strikes after the pull ends. Leave it or break the highlighted pylon.',
    'Each new anchor has its own warning. Wait for the next marker before choosing where to stand.',
    'The double chevron marks four seconds of extra damage against the Colossus.'],
  ar: ['اخرج من مسار الأسهم عبر العلامتين، أو حطّم العمود المرتبط لإيقاف السحب.',
    'تضرب السلسلة المتقطعة بعد انتهاء السحب. ابتعد عنها أو حطّم العمود المميز.',
    'لكل عمود جديد تحذير مستقل. انتظر العلامة التالية قبل اختيار مكانك.',
    'يشير السهم المزدوج إلى أربع ثوانٍ يتلقى فيها العملاق ضررًا إضافيًا.'],
  bn: ['তির চিহ্নিত পথ থেকে বন্ধনীর ফাঁক দিয়ে বের হন, অথবা সংযুক্ত স্তম্ভ ভেঙে টান থামান।',
    'টান শেষ হলে ভাঙা রেখার শিকল আঘাত করে। সরে যান অথবা চিহ্নিত স্তম্ভটি ভাঙুন।',
    'প্রতিটি নতুন স্তম্ভের নিজস্ব সতর্কতা আছে। কোথায় দাঁড়াবেন ঠিক করার আগে পরের চিহ্ন দেখুন।',
    'জোড়া তিরচিহ্ন চার সেকেন্ডের জন্য কলোসাসের বাড়তি ক্ষতির সুযোগ দেখায়।'],
  de: ['Verlasse die Pfeilspur durch die Klammern oder zerstöre den verbundenen Pfeiler, um den Sog zu stoppen.',
    'Die gestrichelte Kette schlägt nach dem Sog zu. Weiche aus oder zerstöre den markierten Pfeiler.',
    'Jeder neue Anker hat eine eigene Warnung. Warte auf die nächste Markierung und wähle dann deinen Platz.',
    'Der Doppelpfeil zeigt vier Sekunden an, in denen der Koloss mehr Schaden erleidet.'],
  es: ['Sal del carril de flechas por los corchetes o rompe el pilar conectado para detener el arrastre.',
    'La cadena discontinua golpea después del arrastre. Apártate o rompe el pilar resaltado.',
    'Cada anclaje nuevo tiene su propio aviso. Espera la siguiente marca antes de colocarte.',
    'La doble flecha indica cuatro segundos en los que el Coloso recibe daño extra.'],
  fr: ['Sortez du couloir fléché entre les crochets ou brisez le pylône relié pour stopper la traction.',
    'La chaîne en tirets frappe après la traction. Écartez-vous ou brisez le pylône signalé.',
    'Chaque nouvel ancrage a son propre avertissement. Attendez le prochain repère avant de vous placer.',
    'Le double chevron indique quatre secondes pendant lesquelles le Colosse subit plus de dégâts.'],
  hi: ['तीरों वाले रास्ते से कोष्ठकों के बीच निकलें या खिंचाव रोकने के लिए जुड़ा हुआ खंभा तोड़ें।',
    'खिंचाव के बाद टूटी रेखा वाली ज़ंजीर वार करती है। हटें या चिह्नित खंभा तोड़ें।',
    'हर नए खंभे की अपनी चेतावनी है। अपनी जगह चुनने से पहले अगला निशान देखें।',
    'दोहरा तीर चार सेकंड दिखाता है जिनमें कोलोसस को ज़्यादा नुकसान होता है।'],
  id: ['Keluar dari jalur berpanah melalui tanda kurung, atau hancurkan pilar yang terhubung untuk menghentikan tarikan.',
    'Rantai putus-putus menyerang setelah tarikan. Menjauh atau hancurkan pilar yang ditandai.',
    'Setiap jangkar baru memiliki peringatannya sendiri. Tunggu tanda berikutnya sebelum memilih tempat.',
    'Panah ganda menandai empat detik ketika Kolosus menerima lebih banyak kerusakan.'],
  ja: ['矢印の帯から括弧の間を通って出るか、つながった支柱を壊して引き寄せを止めます。',
    '引き寄せの後に破線の鎖が打ちつけます。離れるか、印の付いた支柱を壊します。',
    '新しい支柱にはそれぞれ予告があります。次の目印を見てから立つ場所を選びます。',
    '二重矢印の間、4秒間は巨像に与えるダメージが増えます。'],
  ko: ['화살표 구역을 괄호 표시로 빠져나가거나 연결된 기둥을 부숴 끌어당김을 멈추세요.',
    '끌어당김이 끝나면 파선 사슬이 내리칩니다. 피하거나 표시된 기둥을 부수세요.',
    '새 기둥마다 별도 경고가 있습니다. 다음 표식을 보고 설 자리를 고르세요.',
    '이중 화살표는 거상이 추가 피해를 받는 4초를 알려 줍니다.'],
  'pt-BR': ['Saia da faixa de setas pelos colchetes ou quebre o pilar ligado para parar o arrasto.',
    'A corrente tracejada golpeia depois do arrasto. Afaste-se ou quebre o pilar destacado.',
    'Cada âncora nova tem seu próprio aviso. Espere a próxima marca para escolher onde ficar.',
    'A seta dupla indica quatro segundos em que o Colosso recebe dano extra.'],
  ru: ['Выйдите из полосы со стрелками через скобки или сломайте связанный столб, чтобы прекратить тягу.',
    'Цепь, отмеченная штрихами, бьёт после тяги. Уйдите с линии или сломайте отмеченный столб.',
    'У каждого нового столба своё предупреждение. Выбирайте позицию после следующей отметки.',
    'Двойная стрелка отмечает четыре секунды повышенного урона по Колоссу.'],
  ur: ['تیروں والی راہ سے قوسین کے بیچ نکلیں، یا کھنچاؤ روکنے کے لیے جڑا ہوا ستون توڑیں۔',
    'کھنچاؤ کے بعد ٹوٹی لکیر والی زنجیر ضرب لگاتی ہے۔ ہٹ جائیں یا نمایاں ستون توڑیں۔',
    'ہر نئے ستون کی اپنی تنبیہ ہے۔ جگہ چننے سے پہلے اگلا نشان دیکھیں۔',
    'دوہرا تیر چار سیکنڈ دکھاتا ہے جن میں دیوقامت دشمن کو زیادہ نقصان پہنچتا ہے۔'],
  'zh-Hans': ['从括号标出的出口离开箭头带，或打碎相连的锚柱来停止拉拽。',
    '拉拽结束后虚线锁链会抽击。离开虚线，或打碎高亮的锚柱。',
    '每根新锚柱都有独立预警。看见下一个标记后再选择站位。',
    '双箭头标出巨像受到额外伤害的四秒时间。'],
  'zh-Hant': ['從括號標出的出口離開箭頭帶，或打碎相連的錨柱來停止拉拽。',
    '拉拽結束後虛線鎖鏈會抽擊。離開虛線，或打碎高亮的錨柱。',
    '每根新錨柱都有獨立預警。看見下一個標記後再選擇站位。',
    '雙箭頭標出巨像受到額外傷害的四秒時間。'],
} as const;

const ring:Record<keyof typeof text,string>={
  en:'When the chain makes a ring, use the open arc. A highlighted pylon can cancel the ring.',
  ar:'عندما ترسم السلسلة حلقة، استخدم القوس المفتوح. يمكن تحطيم العمود المميز لإيقافها.',
  bn:'শিকল বলয় তৈরি করলে খোলা অংশ দিয়ে সরে যান। চিহ্নিত স্তম্ভ ভাঙলে বলয়টি থামে।',
  de:'Wenn die Kette einen Ring bildet, nutze den offenen Bogen. Der markierte Pfeiler kann den Ring stoppen.',
  es:'Cuando la cadena forme un anillo, usa el arco abierto. Romper el pilar resaltado cancela el anillo.',
  fr:'Quand la chaîne forme un anneau, passez par l’ouverture. Briser le pylône signalé annule l’anneau.',
  hi:'ज़ंजीर घेरा बनाए तो उसके खुले हिस्से का इस्तेमाल करें। चिह्नित खंभा तोड़ने से घेरा रुक सकता है।',
  id:'Saat rantai membentuk cincin, gunakan celahnya. Menghancurkan pilar yang ditandai membatalkan cincin.',
  ja:'鎖が輪を作ったら開いている弧を使います。印の付いた支柱を壊すと輪を止められます。',
  ko:'사슬이 고리를 만들면 열린 틈을 이용하세요. 표시된 기둥을 부수면 고리를 멈출 수 있습니다.',
  'pt-BR':'Quando a corrente formar um anel, use a abertura. Destruir o pilar destacado cancela o anel.',
  ru:'Когда цепь образует кольцо, используйте разрыв. Уничтожение отмеченного столба отменяет кольцо.',
  ur:'زنجیر حلقہ بنائے تو کھلی سمت استعمال کریں۔ نمایاں ستون توڑنے سے حلقہ رک سکتا ہے۔',
  'zh-Hans':'锁链成环时，从缺口通过。打碎高亮锚柱可以阻止环形攻击。',
  'zh-Hant':'鎖鏈成環時，從缺口通過。打碎高亮錨柱可以阻止環形攻擊。',
};

const language=(locale:string)=>Object.hasOwn(text,locale)?locale as keyof typeof text:'en';

export function colossusHint(phase:number,variant:string,locale:string,tell:'recovery'|'snap'|'ring'|'pull'|undefined) {
  const key=language(locale), words=text[key];
  if(tell==='recovery') return words[3];
  if(tell==='ring') return ring[key];
  if(tell==='snap') return words[1];
  if(tell==='pull') return words[0];
  if(phase>=2 || phase>=1 && variant!=='normal' || variant==='crazed') return words[2];
  return phase>0 || variant==='brutal' ? words[1] : words[0];
}

export function colossusGuide(locale:string) {
  const key=language(locale);
  return [...text[key],ring[key]].join(' ');
}
