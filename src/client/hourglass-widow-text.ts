import type { HourglassCue } from '../shared/hourglass-widow.ts';

const guidance = {
  en: [
    'Read the solid fan first. The dashed fan repeats from the same place. Keep clear until both have fired.',
    'The Widow walks after the first release. The replay still comes from the place marked by the dashed fan.',
    'Watch the dotted fan from the new position. It has its own warning after the replay.',
  ],
  ar: ['راقب المروحة المتصلة أولًا. تتكرر المروحة المتقطعة من المكان نفسه. ابتعد حتى تنطلق الاثنتان.','تتحرك الأرملة بعد الدفعة الأولى. يتكرر الهجوم من المكان الذي تحدده المروحة المتقطعة.','راقب المروحة المنقطة من الموقع الجديد. يظهر تحذيرها بعد التكرار.'],
  bn: ['আগে একটানা রেখার পাখাটি দেখুন। ভাঙা রেখার পাখা একই জায়গা থেকে আবার বের হয়। দুটিই ছাড়া পর্যন্ত দূরে থাকুন।','প্রথম দফার পর বিধবা হাঁটে। তবু ভাঙা রেখায় দেখানো জায়গা থেকেই পুনরাবৃত্তি হয়।','নতুন অবস্থানের বিন্দুযুক্ত পাখাটি দেখুন। পুনরাবৃত্তির পর তার আলাদা সতর্কতা আছে।'],
  de: ['Achte zuerst auf den durchgezogenen Fächer. Der gestrichelte Fächer kommt vom selben Ort. Bleib frei, bis beide abgefeuert sind.','Nach der ersten Salve geht die Witwe weiter. Die Wiederholung startet dort, wo der gestrichelte Fächer liegt.','Achte auf den gepunkteten Fächer am neuen Standort. Nach der Wiederholung erhält er eine eigene Warnung.'],
  es: ['Mira primero el abanico de líneas continuas. El discontinuo se repite desde el mismo punto. Mantente fuera hasta que salgan ambos.','La Viuda se mueve después de la primera descarga. La repetición sale del lugar indicado por el abanico discontinuo.','Observa el abanico punteado de la nueva posición. Tiene su propio aviso después de la repetición.'],
  fr: ['Repérez d’abord l’éventail aux traits pleins. L’éventail en tirets repart du même endroit. Restez à l’écart jusqu’aux deux tirs.','La Veuve se déplace après le premier tir. La répétition part toujours du lieu marqué par les tirets.','Surveillez l’éventail en pointillés à la nouvelle position. Il a son propre avertissement après la répétition.'],
  hi: ['पहले लगातार रेखाओं वाला फैलाव देखें। टूटी रेखाओं वाला हमला उसी जगह से दोहरता है। दोनों के चलने तक दूर रहें।','पहले हमले के बाद विधवा चलती है। दोहराव फिर भी टूटी रेखाओं वाली जगह से आता है।','नई जगह से बिंदुओं वाला फैलाव देखें। दोहराव के बाद उसकी अपनी चेतावनी है।'],
  id: ['Baca kipas bergaris utuh lebih dulu. Kipas putus-putus mengulang dari tempat yang sama. Menjauh hingga keduanya meluncur.','Sang Janda berjalan setelah tembakan pertama. Ulangan tetap berangkat dari tanda kipas putus-putus.','Amati kipas bertitik dari tempat baru. Peringatannya muncul setelah ulangan.'],
  ja: ['先に実線の扇を見ます。破線の扇は同じ場所から繰り返されます。両方が発射されるまで離れます。','最初の発射後に寡婦は歩きます。再射は破線の扇が示す場所から出ます。','新しい場所から出る点線の扇に注意します。再射の後に独立した予告が出ます。'],
  ko: ['먼저 실선 부채꼴을 봅니다. 파선 부채꼴은 같은 곳에서 반복됩니다. 두 번 모두 발사될 때까지 벗어납니다.','첫 발사 후 미망인이 이동합니다. 반복은 파선 부채꼴이 가리키는 자리에서 나옵니다.','새 위치의 점선 부채꼴을 봅니다. 반복 이후 별도의 경고가 나옵니다.'],
  'pt-BR': ['Leia primeiro o leque de linhas contínuas. O leque tracejado repete do mesmo lugar. Afaste-se até os dois dispararem.','A Viúva caminha após a primeira rajada. A repetição ainda sai do local marcado pelo leque tracejado.','Observe o leque pontilhado da nova posição. Ele tem um aviso próprio depois da repetição.'],
  ru: ['Сначала следите за сплошным веером. Веер из штрихов повторяется с того же места. Дождитесь обоих залпов в стороне.','После первого залпа Вдова перемещается. Повтор всё равно начинается там, где отмечен веер из штрихов.','Следите за точечным веером с нового места. После повтора он получает отдельное предупреждение.'],
  ur: ['پہلے مسلسل لکیروں والا پھیلاؤ دیکھیں۔ ٹوٹی لکیروں والا وار اسی جگہ سے دہراتا ہے۔ دونوں چھوڑے جانے تک دور رہیں۔','پہلے وار کے بعد بیوہ چلتی ہے۔ دہرایا ہوا وار پھر بھی ٹوٹی لکیروں والی جگہ سے آتا ہے۔','نئی جگہ سے نقطوں والا پھیلاؤ دیکھیں۔ دہرانے کے بعد اس کی الگ تنبیہ آتی ہے۔'],
  'zh-Hans': ['先看实线扇形。虚线扇形会从同一地点重放。两轮子弹发射前保持距离。','第一轮发射后寡妇会移动。重放仍从虚线扇形标出的原处发射。','留意新位置的点线扇形。重放后它会单独预警。'],
  'zh-Hant': ['先看實線扇形。虛線扇形會從同一地點重放。兩輪子彈發射前保持距離。','第一輪發射後寡婦會移動。重放仍從虛線扇形標出的原處發射。','留意新位置的點線扇形。重放後它會單獨預警。'],
} as const;

const recoveryText:Record<keyof typeof guidance,string> = {
  en:'Strike when the double chevron marks the Widow. She takes extra damage for a few seconds.',
  ar:'هاجم عندما تظهر علامتا السهم فوق الأرملة. تتلقى ضررًا إضافيًا لبضع ثوانٍ.',
  bn:'বিধবার কাছে জোড়া তিরচিহ্ন দেখা গেলে আঘাত করুন। কয়েক সেকেন্ড সে বেশি ক্ষতি নেয়।',
  de:'Greif an, wenn der Doppelpfeil die Witwe markiert. Für einige Sekunden erleidet sie mehr Schaden.',
  es:'Ataca cuando la doble flecha marque a la Viuda. Recibe daño extra durante unos segundos.',
  fr:'Frappez quand le double chevron indique la Veuve. Elle subit plus de dégâts pendant quelques secondes.',
  hi:'विधवा पर दोहरा तीर दिखे तो हमला करें। कुछ सेकंड तक उसे ज़्यादा नुकसान होगा।',
  id:'Serang saat tanda panah ganda menandai Sang Janda. Selama beberapa detik ia menerima lebih banyak kerusakan.',
  ja:'寡婦に二重の矢印が出たら攻撃します。数秒間、与えるダメージが増えます。',
  ko:'이중 화살표가 미망인을 표시하면 공격하세요. 몇 초 동안 받는 피해가 늘어납니다.',
  'pt-BR':'Ataque quando a seta dupla marcar a Viúva. Ela recebe dano extra por alguns segundos.',
  ru:'Атакуйте, когда над Вдовой появится двойная стрелка. Несколько секунд она получает больше урона.',
  ur:'بیوہ پر دوہرا تیر ظاہر ہو تو وار کریں۔ چند سیکنڈ تک اسے زیادہ نقصان پہنچتا ہے۔',
  'zh-Hans':'双箭头标记寡妇时攻击。接下来的几秒内，她受到的伤害会增加。',
  'zh-Hant':'雙箭頭標記寡婦時攻擊。接下來的幾秒內，她受到的傷害會增加。',
};

const language=(locale:string)=>Object.hasOwn(guidance,locale)?locale as keyof typeof guidance:'en';

export function hourglassHint(phase:number, variant:string, locale:string, recovering=false) {
  if (recovering) return recoveryText[language(locale)];
  const words=guidance[language(locale)];
  const answer=variant==='crazed' || variant==='brutal' && phase>=2;
  return answer?words[2]:phase>0||variant==='brutal'?words[1]:words[0];
}

export function hourglassGuide(locale:string, variant='normal') {
  const key=language(locale), words=guidance[key];
  const rangedSequence=variant==='normal'?[words[0],words[1]]:[...words];
  return [...rangedSequence,recoveryText[key]].join(' ');
}

export function hourglassFrame(cues: readonly {kind:string}[], now:number, reduced:boolean) {
  if (reduced) return 0;
  const current=cues.filter((cue):cue is HourglassCue=>cue.kind==='endless-hourglass');
  const fan=current.find(cue=>cue.style==='fan' && cue.beat!=='replay' && cue.warnAt<=now && now<cue.until);
  if (fan?.style==='fan') {
    if (now>=fan.at) return now-fan.at<5?5:6;
    return fan.at-now<10?4:fan.at-now<24?3:2;
  }
  const walk=current.find(cue=>cue.style==='stride' && now>=cue.at && now<cue.until);
  if (walk) return [0,1,7,1][Math.floor((now-walk.at)/5)%4];
  return current.some(cue=>cue.style==='recovery' && now>=cue.at && now<cue.until)?6:0;
}
