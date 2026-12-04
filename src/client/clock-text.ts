import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['The ring stops at the marked distance. The green gap leaves a way through.',
    'Cross through the gap while the ring is still. Stay across until the three-beat restart to earn a team opening.',
    'Clockmender is exposed. Strike before the next wind-up.'],
  ar:['تتوقف الحلقة عند المسافة المحددة. تترك الفتحة الخضراء ممرًا للعبور.',
    'اعبر من الفتحة أثناء توقف الحلقة. ابقَ في الجهة الأخرى حتى إشارة الاستئناف ذات النبضات الثلاث لتمنح الفريق فرصة.',
    'انكشف مصلح الساعات. هاجم قبل الاستعداد التالي.'],
  bn:['বলয় চিহ্নিত দূরত্বে থামবে। সবুজ ফাঁকটি পার হওয়ার পথ।',
    'বলয় থামলে ফাঁক দিয়ে পার হন। ফের চলার তিনটি সংকেত পর্যন্ত ওপারে থাকলে দল আঘাতের সুযোগ পাবে।',
    'ঘড়ি-মেরামতকারী অরক্ষিত। পরের প্রস্তুতির আগে আঘাত করুন।'],
  de:['Der Ring stoppt an der markierten Stelle. Die grüne Lücke ist der Durchgang.',
    'Geh durch die Lücke, solange der Ring steht. Bleib bis zum Neustart nach drei Takten auf der anderen Seite, um dem Team eine Chance zu geben.',
    'Der Uhrmacher ist ungeschützt. Greif vor dem nächsten Aufziehen an.'],
  es:['El anillo se detiene a la distancia marcada. La abertura verde deja un paso.',
    'Cruza por el paso mientras el anillo esté quieto. Quédate al otro lado hasta la reanudación de tres pulsos para abrir una oportunidad al equipo.',
    'El Relojero está expuesto. Ataca antes de que vuelva a prepararse.'],
  fr:['L’anneau s’arrête à la distance indiquée. L’ouverture verte laisse un passage.',
    'Traversez par l’ouverture pendant l’arrêt. Restez de l’autre côté jusqu’à la reprise en trois temps pour donner une occasion à l’équipe.',
    'L’Horloger est exposé. Frappez avant le prochain armement.'],
  hi:['घेरा चिह्नित दूरी पर थमेगा। हरा रास्ता पार जाने देता है।',
    'घेरा थमे तो हरे रास्ते से पार जाएँ। तीन संकेतों के बाद फिर चलने तक पार रहें ताकि टीम को मौका मिले।',
    'घड़ीसाज़ खुला है। अगली तैयारी से पहले वार करें।'],
  id:['Cincin berhenti pada jarak bertanda. Celah hijau menjadi jalur untuk menyeberang.',
    'Seberangi celah saat cincin diam. Tetap di seberang hingga tiga ketukan memulai gerak lagi agar tim mendapat celah serang.',
    'Tukang Jam terbuka. Serang sebelum persiapan berikutnya.'],
  ja:['輪は印の位置で止まります。緑の隙間が通り道です。',
    '輪が止まっている間に緑の隙間を通ります。三拍後に再開するまで向こう側にいると、味方全員に攻撃の隙ができます。',
    '時計師が無防備です。次の準備の前に攻撃します。'],
  ko:['고리는 표시된 거리에서 멈춥니다. 초록빛 틈이 통로입니다.',
    '고리가 멈췄을 때 틈으로 건너가세요. 세 박자 뒤 다시 움직일 때까지 건너편에 있으면 팀이 공격 기회를 얻습니다.',
    '시계공이 노출됐습니다. 다음 준비 전에 공격하세요.'],
  'pt-BR':['O anel para na distância marcada. A abertura verde deixa uma passagem.',
    'Passe pela abertura enquanto o anel estiver parado. Fique do outro lado até o reinício de três batidas para abrir uma chance para a equipe.',
    'O Relojoeiro está exposto. Ataque antes da próxima preparação.'],
  ru:['Кольцо останавливается у метки. Зелёный просвет оставляет проход.',
    'Пройдите через просвет, пока кольцо неподвижно. Оставайтесь на другой стороне до запуска по трём ударам, чтобы открыть цель для команды.',
    'Часовщик уязвим. Атакуйте до следующего завода.'],
  ur:['حلقہ نشان زدہ فاصلے پر رک جاتا ہے۔ سبز خلا گزرنے کا راستہ ہے۔',
    'حلقہ رکا ہو تو خلا سے پار جائیں۔ تین ضربوں کے بعد دوبارہ چلنے تک پار رہیں تاکہ ٹیم کو موقع ملے۔',
    'گھڑی ساز بے دفاع ہے۔ اگلی تیاری سے پہلے وار کریں۔'],
  'zh-Hans':['弹环在标记距离停住。绿色缺口留着一条通路。',
    '在弹环静止时穿过缺口，留在另一侧直到三拍后重启，即可为全队创造攻击时机。',
    '钟表匠露出了破绽。趁下一次上弦前攻击。'],
  'zh-Hant':['彈環在標記距離停住。綠色缺口留著一條通路。',
    '在彈環靜止時穿過缺口，留在另一側直到三拍後重啟，即可為全隊創造攻擊時機。',
    '鐘錶匠露出了破綻。趁下一次上弦前攻擊。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function clockGuide(locale:string){return words(locale).join(' ');}
export function clockHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(cue=>cue.kind==='district-clock-open'&&now<cue.until))return text[2];
  if(cues.some(cue=>cue.kind==='district-clock-ring'&&cue.stop<=now&&now<cue.restart))return text[1];
  return text[0];
}
