import type { BossCue } from '../shared/boss-director.ts';

const copy={
  en:['Three drones fly to marked posts. Follow the open lane to stay clear of their volleys.',
    'Break a drone to clear its shots and open a window after the other volleys. The remaining drones keep firing.',
    'The hive is weakened. Strike while the Beekeeper is exposed.'],
  ar:['تطير ثلاث طائرات فطرية إلى مواقعها. اتبع الممر المحدد لتفادي دفعاتها.',
    'حطّم واحدة لإزالة طلقاتها وكشف مربّي النحل بعد الدفعات الأخرى. الباقية تواصل إطلاق النار.',
    'ضعفت الخلية. هاجم مربّي النحل أثناء انكشافه.'],
  bn:['তিনটি ড্রোন নিজেদের চিহ্নিত আসনে উড়ে যায়। তাদের গুলি এড়াতে চিহ্নিত ফাঁক দিয়ে যান।',
    'একটি ড্রোন ভেঙে তার গুলি সরান। অন্যদের আক্রমণ শেষে আঘাতের সুযোগ মিলবে। বাকি ড্রোনগুলি গুলি চালিয়ে যায়।',
    'চাক দুর্বল হয়েছে। মৌচাষি অরক্ষিত থাকতেই আঘাত করুন।'],
  de:['Drei Drohnen fliegen zu ihren Posten. Folge dem markierten Durchgang, um ihren Salven auszuweichen.',
    'Zerstöre eine Drohne, um ihre Schüsse zu beseitigen. Nach den restlichen Salven ist der Imker kurz ungeschützt.',
    'Der Stock ist geschwächt. Greif den ungeschützten Imker an.'],
  es:['Tres drones vuelan a sus puestos. Sigue el paso marcado para esquivar sus ráfagas.',
    'Rompe un dron para eliminar sus disparos y abrir una ocasión tras las otras ráfagas. Los demás siguen disparando.',
    'La colmena está debilitada. Ataca mientras el Apicultor está expuesto.'],
  fr:['Trois drones rejoignent leurs postes. Suivez le passage indiqué pour éviter leurs salves.',
    'Détruisez un drone pour effacer ses tirs et ouvrir une brèche après les autres salves. Les drones restants continuent de tirer.',
    'La ruche est affaiblie. Frappez pendant que l’Apiculteur est exposé.'],
  hi:['तीन ड्रोन अपने ठिकानों पर उड़ते हैं। उनकी बौछार से बचने के लिए चिह्नित रास्ते से जाएँ।',
    'एक ड्रोन तोड़ें तो उसी की गोलियाँ मिट जाएँगी। बाकी बौछारों के बाद हमला करने का मौका मिलेगा।',
    'छत्ता कमज़ोर हुआ है। मधुमक्खी पालक खुला है, अभी वार करें।'],
  id:['Tiga drone terbang ke pos masing-masing. Ikuti celah bertanda untuk menghindari tembakan mereka.',
    'Hancurkan satu drone untuk menghapus tembakannya dan membuka peluang setelah rentetan lain. Drone yang tersisa tetap menembak.',
    'Sarang melemah. Serang saat Peternak Lebah terbuka.'],
  ja:['三機のドローンが持ち場に飛びます。印のついた通路を使って一斉射撃を避けます。',
    '一機を壊すと、その弾が消えます。他のドローンの射撃が終わると攻撃の隙ができます。',
    '巣が弱りました。養蜂家が無防備なうちに攻撃しましょう。'],
  ko:['드론 세 기가 각자의 위치로 날아갑니다. 표시된 틈을 따라 일제 사격을 피하세요.',
    '드론 하나를 부수면 그 드론의 탄이 사라지고, 남은 일제 사격이 끝난 뒤 빈틈이 생깁니다.',
    '벌집이 약해졌습니다. 양봉가가 노출된 동안 공격하세요.'],
  'pt-BR':['Três drones voam para seus postos. Siga a passagem marcada para escapar das rajadas.',
    'Destrua um drone para apagar seus tiros e abrir uma chance depois das outras rajadas. Os demais continuam atirando.',
    'A colmeia enfraqueceu. Ataque enquanto o Apicultor está exposto.'],
  ru:['Три дрона летят к своим позициям. Пройдите по отмеченному просвету, чтобы уклониться от залпов.',
    'Разбейте дрона, чтобы убрать его выстрелы. После остальных залпов Пчеловод будет открыт для атаки.',
    'Улей ослаб. Атакуйте, пока Пчеловод уязвим.'],
  ur:['تین ڈرون اپنی جگہوں تک اڑتے ہیں۔ ان کی بوچھاڑ سے بچنے کے لیے نشان زدہ راستہ اختیار کریں۔',
    'ایک ڈرون توڑیں تاکہ اس کی گولیاں ختم ہوں۔ باقی بوچھاڑوں کے بعد وار کا موقع ملے گا۔',
    'چھتہ کمزور ہو گیا ہے۔ شہد کی مکھیاں پالنے والا بے دفاع ہے، ابھی وار کریں۔'],
  'zh-Hans':['三架无人机飞向各自的阵位。沿标记的缺口躲开齐射。',
    '击破一架无人机可清除它的弹丸。其余齐射结束后会出现攻击时机。',
    '蜂巢已经削弱，趁养蜂人露出破绽时进攻。'],
  'zh-Hant':['三架無人機飛向各自的陣位。沿標記的缺口躲開齊射。',
    '擊破一架無人機可清除它的彈丸。其餘齊射結束後會出現攻擊時機。',
    '蜂巢已經削弱，趁養蜂人露出破綻時進攻。'],
} as const;
const words=(locale:string)=>Object.hasOwn(copy,locale)?copy[locale as keyof typeof copy]:copy.en;
export function hiveGuide(locale:string){
  const text=words(locale);
  return text[0]+' '+text[1];
}
export function hiveHint(locale:string,now:number,cues:readonly BossCue[]){
  const text=words(locale);
  if(cues.some(cue=>cue.kind==='district-hive-open'&&now<cue.until))return text[2];
  if(cues.some(cue=>cue.kind==='district-hive-score'&&cue.at<=now&&now<cue.until))return text[1];
  return text[0];
}
