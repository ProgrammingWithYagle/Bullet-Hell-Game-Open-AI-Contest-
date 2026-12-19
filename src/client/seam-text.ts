import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Use the marked gap to cross the wires. Step off the arrowed lane before the needle flies.',
    'Shoot a spool to cut its attached wires and expose the Seamstress when the weave ends.',
    'The weave has fallen. Strike while the Seamstress is exposed.'],
  ar:['اعبر الأسلاك من الفتحة المحددة. ابتعد عن المسار ذي السهم قبل انطلاق الإبرة.',
    'أطلق النار على بكرة لقطع الأسلاك المتصلة بها وكشف الخيّاطة عند انتهاء النسج.',
    'سقط النسيج. هاجم الخيّاطة أثناء انكشافها.'],
  bn:['চিহ্নিত ফাঁক দিয়ে তার পেরিয়ে যান। সুচ ছুটে আসার আগে তীরচিহ্নিত পথ থেকে সরুন।',
    'গুটিতে গুলি করলে তার সঙ্গে জোড়া তার কেটে যায়। বুনন শেষ হলে সেলাইকারী অরক্ষিত হবে।',
    'বুনন ভেঙে পড়েছে। সেলাইকারী অরক্ষিত থাকতেই আঘাত করুন।'],
  de:['Nutze den markierten Durchgang zwischen den Drähten. Verlass die Pfeilbahn, bevor die Nadel fliegt.',
    'Beschieß eine Spule, um ihre Drähte zu kappen. Nach dem Weben ist die Näherin kurz ungeschützt.',
    'Das Geflecht ist gefallen. Greif die ungeschützte Näherin an.'],
  es:['Cruza los alambres por la abertura marcada. Sal de la trayectoria con flecha antes de que vuele la aguja.',
    'Dispara a un carrete para cortar sus alambres y dejar expuesta a la Costurera cuando termine de tejer.',
    'La trama ha caído. Ataca mientras la Costurera está expuesta.'],
  fr:['Passez entre les fils par l’ouverture indiquée. Quittez la trajectoire fléchée avant le départ de l’aiguille.',
    'Tirez sur une bobine pour couper ses fils et exposer la Couturière à la fin du tissage.',
    'Le tissage est tombé. Frappez la Couturière pendant qu’elle est exposée.'],
  hi:['तारों को चिह्नित रास्ते से पार करें। सुई छूटने से पहले तीर वाली राह छोड़ दें।',
    'रील पर गोली चलाकर उससे जुड़े तार काटें। बुनाई खत्म होते ही दर्जिन पर वार करने का मौका मिलेगा।',
    'बुनाई टूट गई है। दर्जिन खुली है, अभी वार करें।'],
  id:['Lewati kawat melalui celah bertanda. Tinggalkan jalur berpanah sebelum jarum melesat.',
    'Tembak gulungan untuk memutus kawat yang terhubung dan membuka pertahanan Penjahit setelah anyaman selesai.',
    'Anyaman runtuh. Serang saat Penjahit terbuka.'],
  ja:['印のついた隙間からワイヤを越えます。針が飛ぶ前に矢印の軌道を離れてください。',
    '糸巻きを撃つと、そこにつながるワイヤが切れます。織り終えた仕立屋に隙ができます。',
    '織り目が崩れました。仕立屋が無防備なうちに攻撃しましょう。'],
  ko:['표시된 틈으로 철사를 건너세요. 바늘이 날아오기 전에 화살표 경로를 벗어나세요.',
    '실감개를 쏘면 거기에 연결된 철사가 끊깁니다. 짜기가 끝나면 재봉사의 방어가 풀립니다.',
    '짜인 철사가 무너졌습니다. 재봉사가 노출된 동안 공격하세요.'],
  'pt-BR':['Cruze os fios pela abertura marcada. Saia da trajetória da seta antes que a agulha voe.',
    'Atire num carretel para cortar os fios ligados a ele e expor a Costureira quando a trama terminar.',
    'A trama caiu. Ataque enquanto a Costureira estiver exposta.'],
  ru:['Пройдите между проволоками через отмеченный проход. Сойдите с линии со стрелкой до вылета иглы.',
    'Выстрелите в катушку, чтобы оборвать её проволоки. Когда плетение закончится, Швея станет уязвима.',
    'Плетение распалось. Атакуйте, пока Швея уязвима.'],
  ur:['تاروں کے درمیان نشان زدہ راستے سے گزریں۔ سوئی چلنے سے پہلے تیر والے راستے سے ہٹ جائیں۔',
    'چرخی پر گولی چلائیں تاکہ اس سے جڑے تار کٹیں۔ بنائی ختم ہوتے ہی خیاطہ بے دفاع ہوگی۔',
    'بنائی ٹوٹ گئی ہے۔ خیاطہ بے دفاع ہے، ابھی وار کریں۔'],
  'zh-Hans':['从标记的缺口穿过铁丝。针飞出之前离开带箭头的轨道。',
    '射击线轴可切断与它相连的铁丝。编织结束时，裁缝会露出破绽。',
    '织网已经落下，趁裁缝露出破绽时进攻。'],
  'zh-Hant':['從標記的缺口穿過鐵絲。針飛出之前離開帶箭頭的軌道。',
    '射擊線軸可切斷與它相連的鐵絲。編織結束時，裁縫會露出破綻。',
    '織網已經落下，趁裁縫露出破綻時進攻。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function seamGuide(locale:string){
  const text=words(locale);
  return text[0]+' '+text[1];
}
export function seamHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(cue=>cue.kind==='district-seam-open'&&now<cue.until))return text[2];
  if(cues.some(cue=>cue.kind==='district-seam-score'&&cue.at<=now&&now<cue.until))return text[1];
  return text[0];
}
