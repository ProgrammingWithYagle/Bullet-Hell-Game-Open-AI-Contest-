import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Stand at the green mark behind a mask and let it catch the volley for a longer opening.',
    'Break a mask before it cracks to stop its burst and open the Mourner sooner.',
    'The masks are cracking. Leave the marked shard paths.',
    'The Mourner is exposed. Strike now.','Follow the green arrow out from behind the mask and strike.'],
  ar:['قف عند العلامة الخضراء خلف القناع ودعه يصدّ الرشقة لتحصل على فرصة أطول.',
    'اكسر قناعًا قبل أن يتشقق لإيقاف شظاياه وكشف النائحة مبكرًا.',
    'تتشقق الأقنعة. ابتعد عن مسارات الشظايا المحددة.',
    'النائحة مكشوفة. اضرب الآن.','اتبع السهم الأخضر للخروج من خلف القناع ثم اضرب.'],
  bn:['মুখোশের আড়ালে সবুজ চিহ্নে দাঁড়ান। সেটি ঝাঁক ঠেকালে বেশি সময় পাবেন।',
    'ফাটল ধরার আগেই মুখোশ ভাঙুন, এতে তার টুকরো ছুটবে না আর শোককারিণী আগেই অরক্ষিত হবে।',
    'মুখোশগুলো ফাটছে। টুকরোর চিহ্নিত পথ থেকে সরে যান।',
    'শোককারিণী অরক্ষিত। এখনই আঘাত করুন।','সবুজ তির ধরে মুখোশের আড়াল থেকে বেরিয়ে আঘাত করুন।'],
  de:['Stell dich hinter einer Maske auf die grüne Markierung. Fängt sie die Salve ab, bleibt die Trauernde länger offen.',
    'Zerbrich eine Maske vor dem ersten Riss. So verhinderst du ihre Splitter und öffnest früher eine Lücke.',
    'Die Masken bekommen Risse. Verlass die markierten Splitterbahnen.',
    'Die Trauernde ist schutzlos. Greif jetzt an.','Folge dem grünen Pfeil hinter der Maske hervor und greif an.'],
  es:['Ponte en la marca verde detrás de una máscara. Si detiene la salva, la Doliente quedará expuesta más tiempo.',
    'Rompe una máscara antes de que se agriete para evitar sus esquirlas y exponer antes a la Doliente.',
    'Las máscaras se están agrietando. Sal de las trayectorias marcadas.',
    'La Doliente está expuesta. Ataca ahora.','Sigue la flecha verde para salir de detrás de la máscara y atacar.'],
  fr:['Place-toi au repère vert derrière un masque. Laisse-le arrêter la salve pour exposer la Pleureuse plus longtemps.',
    'Brise un masque avant qu’il se fissure pour supprimer sa volée et exposer la Pleureuse plus tôt.',
    'Les masques se fissurent. Écarte-toi des trajectoires marquées.',
    'La Pleureuse est exposée. Frappe maintenant.','Suis la flèche verte pour sortir de derrière le masque et attaquer.'],
  hi:['मुखौटे के पीछे हरे निशान पर खड़े हों। वह बौछार रोकेगा तो हमला करने के लिए ज़्यादा समय मिलेगा।',
    'दरार आने से पहले मुखौटा तोड़ें ताकि उसके टुकड़े न उड़ें और शोकाकुल पहले असुरक्षित हो।',
    'मुखौटे चटक रहे हैं। टुकड़ों के चिह्नित रास्तों से हटें।',
    'शोकाकुल असुरक्षित है। अभी वार करें।','हरे तीर के साथ मुखौटे के पीछे से निकलें और वार करें।'],
  id:['Berdiri di tanda hijau di balik topeng. Jika topeng menahan rentetan, Si Peratap terbuka lebih lama.',
    'Pecahkan topeng sebelum retak agar serpihannya berhenti dan pertahanan Si Peratap terbuka lebih awal.',
    'Topeng mulai retak. Menjauh dari lintasan serpihan yang ditandai.',
    'Si Peratap terbuka. Serang sekarang.','Ikuti panah hijau untuk keluar dari balik topeng dan menyerang.'],
  ja:['仮面の後ろの緑の印に立ち、連射を仮面に防がせると長い隙ができます。',
    '仮面にひびが入る前に壊すと、破片を防ぎ、嘆き人に早く隙ができます。',
    '仮面にひびが入っています。印のある破片の軌道から離れてください。',
    '嘆き人が無防備です。今のうちに攻撃しましょう。','緑の矢印に沿って仮面の後ろから出て攻撃しましょう。'],
  ko:['가면 뒤 초록 표시에서 가면으로 일제 사격을 막으면 애도자가 더 오래 노출됩니다.',
    '금이 가기 전에 가면을 부숴 파편을 막으면 애도자가 더 일찍 노출됩니다.',
    '가면에 금이 가고 있습니다. 표시된 파편 경로에서 벗어나세요.',
    '애도자가 노출됐습니다. 지금 공격하세요.','초록 화살표를 따라 가면 뒤에서 나와 공격하세요.'],
  'pt-BR':['Fique no ponto verde atrás da máscara. Se ela bloquear a rajada, a Pranteadora fica exposta por mais tempo.',
    'Quebre uma máscara antes da rachadura para impedir os estilhaços e expor a Pranteadora mais cedo.',
    'As máscaras estão rachando. Saia das trajetórias marcadas.',
    'A Pranteadora está exposta. Ataque agora.','Siga a seta verde para sair de trás da máscara e atacar.'],
  ru:['Встаньте у зелёной метки за маской. Если маска остановит залп, Плакальщица будет уязвима дольше.',
    'Разбейте маску до появления трещин, чтобы остановить осколки и раньше открыть Плакальщицу для удара.',
    'Маски трескаются. Уйдите с отмеченных траекторий осколков.',
    'Плакальщица уязвима. Атакуйте сейчас.','Следуйте по зелёной стрелке, выйдите из-за маски и атакуйте.'],
  ur:['نقاب کے پیچھے سبز نشان پر کھڑے ہوں۔ نقاب بوچھاڑ روکے تو حملے کا زیادہ وقت ملتا ہے۔',
    'دراڑ پڑنے سے پہلے نقاب توڑیں تاکہ ٹکڑے نہ اڑیں اور سوگوار پہلے بے دفاع ہو۔',
    'نقابوں میں دراڑیں پڑ رہی ہیں۔ ٹکڑوں کی نشان زدہ راہوں سے ہٹیں۔',
    'سوگوار بے دفاع ہے۔ ابھی وار کریں۔','سبز تیر کی سمت نقاب کے پیچھے سے نکلیں اور وار کریں۔'],
  'zh-Hans':['站到面具后方的绿色标记处。让面具挡住齐射，就能争取更长的进攻时机。',
    '在面具开裂前打碎它，阻止碎片飞散，并提前让哀悼者露出破绽。',
    '面具正在开裂。离开标出的碎片轨迹。',
    '哀悼者露出了破绽。现在进攻。','沿绿色箭头走出面具的掩护，再发起攻击。'],
  'zh-Hant':['站到面具後方的綠色標記處。讓面具擋住齊射，就能爭取更長的進攻時機。',
    '在面具開裂前打碎它，阻止碎片飛散，並提前讓哀悼者露出破綻。',
    '面具正在開裂。離開標出的碎片軌跡。',
    '哀悼者露出了破綻。現在進攻。','沿綠色箭頭走出面具的掩護，再發起攻擊。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function porcelainGuide(locale:string){const text=words(locale);return text[0]+' '+text[1];}
export function porcelainHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  const opening=cues.find(row=>row.kind==='district-porcelain-open'&&now<row.until);
  if(opening?.kind==='district-porcelain-open'&&opening.method==='cover'&&
    cues.some(row=>row.kind==='district-prop'&&row.id===opening.piece&&row.health>0))return text[4];
  if(cues.some(row=>row.kind==='district-porcelain-crack'&&!row.broken&&now>=row.at&&now<row.until))return text[2];
  if(opening)return text[3];
  const set=cues.find(row=>row.kind==='district-porcelain-set'&&now<row.spreadAt);
  if(set?.kind==='district-porcelain-set'&&now>=set.at+8)return text[1];
  return text[0];
}
