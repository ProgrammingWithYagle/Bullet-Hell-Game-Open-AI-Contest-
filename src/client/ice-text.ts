import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['The marked dry lane avoids the ice and the flying shards.',
    'For a team opening, start at the round mark and run along the frozen strip into the square brake.',
    'The brake is down. Strike the Custodian when the ice thaws.',
    'The Custodian is exposed. Strike now.'],
  ar:['الممر الجاف المحدد يجنّبك الجليد والشظايا المتطايرة.',
    'لمنح الفريق فرصة، ابدأ عند العلامة المستديرة واركض على الشريط المتجمّد نحو المكبح المربّع.',
    'المكبح هبط. هاجم الحارس عندما يذوب الجليد.',
    'انكشف الحارس. هاجم الآن.'],
  bn:['চিহ্নিত শুকনো পথ দিয়ে গেলে বরফ ও উড়ন্ত টুকরো এড়ানো যায়।',
    'দলের সুযোগ পেতে গোল দাগ থেকে জমা বরফের ফালি ধরে দৌড়ে চৌকো ব্রেকে ঢুকুন।',
    'ব্রেক নেমেছে। বরফ গললে রক্ষককে আঘাত করুন।',
    'রক্ষক অরক্ষিত। এখনই আঘাত করুন।'],
  de:['Auf dem markierten trockenen Weg bleibst du von Eis und Splittern frei.',
    'Lauf von der runden Markierung über den Eisstreifen in die eckige Bremse, um dem Team eine Chance zu geben.',
    'Die Bremse ist unten. Greif den Hüter an, wenn das Eis taut.',
    'Der Hüter ist ungeschützt. Greif jetzt an.'],
  es:['El paso seco marcado evita el hielo y las esquirlas.',
    'Para abrir una ocasión al equipo, corre desde la marca redonda por la franja helada hasta el freno cuadrado.',
    'El freno está activado. Ataca al Custodio cuando se derrita el hielo.',
    'El Custodio está expuesto. Ataca ahora.'],
  fr:['Le passage sec indiqué évite la glace et les éclats.',
    'Pour ouvrir une brèche à l’équipe, partez du repère rond et courez sur la bande gelée jusqu’au frein carré.',
    'Le frein est enclenché. Frappez le Gardien quand la glace fond.',
    'Le Gardien est exposé. Frappez maintenant.'],
  hi:['चिह्नित सूखे रास्ते पर बर्फ़ और उड़ते टुकड़ों से बच सकते हैं।',
    'टीम के लिए मौका बनाने को गोल निशान से जमी पट्टी पर दौड़कर चौकोर ब्रेक तक जाएँ।',
    'ब्रेक लग गया। बर्फ़ पिघले तो रखवाले पर वार करें।',
    'रखवाला खुला है। अभी वार करें।'],
  id:['Jalur kering bertanda menghindari es dan pecahannya.',
    'Untuk membuka peluang bagi tim, mulai dari tanda bulat dan berlari di jalur beku hingga menginjak rem persegi.',
    'Rem sudah turun. Serang Penjaga saat es mencair.',
    'Penjaga terbuka. Serang sekarang.'],
  ja:['印のついた乾いた通路なら、氷と飛ぶ破片を避けられます。',
    '味方全員に隙を作るには、丸い印から氷の帯に沿って走り、四角いブレーキに入ります。',
    'ブレーキがかかりました。氷が解けたら番人を攻撃します。',
    '番人が無防備です。今のうちに攻撃しましょう。'],
  ko:['표시된 마른 길로 가면 얼음과 날아오는 파편을 피할 수 있습니다.',
    '팀에 기회를 만들려면 둥근 표시에서 얼어붙은 길을 달려 네모난 브레이크에 닿으세요.',
    '브레이크가 내려갔습니다. 얼음이 녹으면 관리인을 공격하세요.',
    '관리인이 노출됐습니다. 지금 공격하세요.'],
  'pt-BR':['A passagem seca marcada evita o gelo e os estilhaços.',
    'Para abrir uma chance para a equipe, corra da marca redonda pela faixa congelada até o freio quadrado.',
    'O freio foi acionado. Ataque o Guardião quando o gelo derreter.',
    'O Guardião está exposto. Ataque agora.'],
  ru:['Отмеченный сухой проход позволяет избежать льда и осколков.',
    'Чтобы открыть цель для команды, разбегитесь от круглой метки по льду до квадратного тормоза.',
    'Тормоз сработал. Атакуйте Смотрителя, когда лёд растает.',
    'Смотритель уязвим. Атакуйте сейчас.'],
  ur:['نشان زدہ خشک راستہ برف اور اڑتے ٹکڑوں سے بچاتا ہے۔',
    'ٹیم کو موقع دینے کے لیے گول نشان سے برف کی پٹی پر دوڑ کر چوکور بریک تک پہنچیں۔',
    'بریک دب گئی۔ برف پگھلے تو نگہبان پر وار کریں۔',
    'نگہبان بے دفاع ہے۔ ابھی وار کریں۔'],
  'zh-Hans':['沿标记的干燥通道走，可以避开冰面和飞来的碎片。',
    '想为全队创造攻击时机，就从圆形标记沿冰带跑进方形制动器。',
    '制动器已按下。等冰化开后攻击守冰人。',
    '守冰人露出了破绽。现在进攻。'],
  'zh-Hant':['沿標記的乾燥通道走，可以避開冰面和飛來的碎片。',
    '想為全隊創造攻擊時機，就從圓形標記沿冰帶跑進方形制動器。',
    '制動器已按下。等冰化開後攻擊守冰人。',
    '守冰人露出了破綻。現在進攻。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function freezerGuide(locale:string){
  const text=words(locale);
  return text[0]+' '+text[1];
}
export function freezerHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(cue=>cue.kind==='district-freeze-open'&&now<cue.until))return text[3];
  const mark=cues.find(cue=>cue.kind==='district-freeze-floor'&&now<cue.until);
  if(mark?.kind!=='district-freeze-floor')return text[0];
  return mark.braked?text[2]:now>=mark.at?text[1]:text[0];
}
