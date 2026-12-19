import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Follow the wake to the marked pool. Step outside that ring before the Diver rises.',
    'Shoot the float when it appears to cancel the wash and open a longer recovery.',
    'The Diver is on the surface. Strike while the opening lasts.'],
  ar:['اتبع أثر الماء إلى البركة المعلّمة. اخرج من الحلقة قبل أن يصعد الغوّاص.',
    'أطلق النار على العوّامة عند ظهورها لإيقاف الموجة وفتح فرصة أطول.',
    'خرج الغوّاص إلى السطح. هاجم خلال الفرصة.'],
  bn:['জলের রেখা ধরে চিহ্নিত পুকুরে যান। ডুবুরি ওঠার আগে বলয়ের বাইরে যান।',
    'ভাসা দেখা দিলে গুলি করুন। ঢেউ থামবে, আঘাতের সুযোগ বাড়বে।',
    'ডুবুরি ভেসে উঠেছেন। সুযোগ থাকতে আঘাত করুন।'],
  de:['Folge der Kielspur zum markierten Becken. Verlasse den Ring vor dem Auftauchen.',
    'Zerschieße die auftauchende Boje, um den Wasserschwall zu stoppen und mehr Angriffszeit zu bekommen.',
    'Der Taucher ist an der Oberfläche. Greif während der Erholung an.'],
  es:['Sigue la estela hasta la poza marcada. Sal del círculo antes de que emerja el Buzo.',
    'Dispara al flotador cuando aparezca para cortar la oleada y abrir una recuperación más larga.',
    'El Buzo está en la superficie. Ataca mientras dure la apertura.'],
  fr:['Suivez le sillage jusqu’au bassin marqué. Sortez du cercle avant que le Plongeur remonte.',
    'Tirez sur le flotteur quand il apparaît pour couper la vague et prolonger l’ouverture.',
    'Le Plongeur est en surface. Frappez pendant l’ouverture.'],
  hi:['पानी की लकीर के पीछे चिह्नित कुंड तक जाएँ। गोताखोर के उभरने से पहले घेरे से हटें।',
    'तैरता निशान दिखे तो गोली चलाएँ। लहर रुकेगी और वार के लिए अधिक समय मिलेगा।',
    'गोताखोर सतह पर है। मौका रहते वार करें।'],
  id:['Ikuti jejak air ke kolam bertanda. Keluar dari lingkaran sebelum Penyelam muncul.',
    'Tembak pelampung saat muncul untuk menghentikan gelombang dan memperpanjang celah serang.',
    'Penyelam berada di permukaan. Serang selagi ada kesempatan.'],
  ja:['水の跡をたどって印のある水たまりへ。潜水夫が浮上する前に輪の外へ出ます。',
    '浮きが現れたら撃ちます。波を止めると攻撃の隙が長くなります。',
    '潜水夫が浮上しました。隙があるうちに攻撃します。'],
  ko:['물결을 따라 표시된 웅덩이를 찾으세요. 잠수부가 올라오기 전에 원 밖으로 나가세요.',
    '부표가 나타나면 쏘세요. 물결이 멈추고 공격할 기회가 길어집니다.',
    '잠수부가 수면으로 나왔습니다. 기회가 있을 때 공격하세요.'],
  'pt-BR':['Siga a esteira até o poço marcado. Saia do círculo antes que o Mergulhador emerja.',
    'Atire na boia ao vê-la para cortar a onda e prolongar a abertura.',
    'O Mergulhador está na superfície. Ataque enquanto durar a abertura.'],
  ru:['Следуйте за следом на воде к отмеченному водоёму. Выйдите из круга до всплытия Водолаза.',
    'Выстрелите в появившийся поплавок, чтобы сбить волну и продлить окно для атаки.',
    'Водолаз на поверхности. Атакуйте, пока есть возможность.'],
  ur:['پانی کی لہر کے پیچھے نشان زدہ حوض تک جائیں۔ غوطہ خور نکلنے سے پہلے حلقے سے ہٹیں۔',
    'تیرتا نشان ظاہر ہو تو اسے گولی ماریں۔ لہر رک جائے گی اور حملے کا وقت بڑھ جائے گا۔',
    'غوطہ خور سطح پر ہے۔ موقع رہنے تک وار کریں۔'],
  'zh-Hans':['沿水迹找到标记的水池。在潜水员浮出前离开圆圈。',
    '浮标出现后射击它，即可阻止水浪并延长攻击时机。',
    '潜水员已经浮出水面。趁有破绽时攻击。'],
  'zh-Hant':['沿水跡找到標記的水池。在潛水員浮出前離開圓圈。',
    '浮標出現後射擊它，即可阻止水浪並延長攻擊時機。',
    '潛水員已經浮出水面。趁有破綻時攻擊。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function canalGuide(locale:string){return words(locale).join(' ');}
export function canalHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(cue=>cue.kind==='district-canal-open'&&now<cue.until)) return text[2];
  if(cues.some(cue=>cue.kind==='district-prop'&&cue.role==='float'&&cue.health>0&&cue.at<=now&&now<cue.until)) return text[1];
  return text[0];
}
