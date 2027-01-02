import type { BossCue } from '../shared/boss-director.ts';

const texts = {
  en: ['Each singer has its own health. Shoot the singer with the filling bar to cut its beam, or move to the marked exit.',
    'The arrow marks the lead singer. Interrupt that first warning to earn a team opening after the other singers answer.',
    'The Choir is silent. Hit the surviving singers for extra damage.'],
  ar: ['لكل مغنٍ صحته الخاصة. أطلق النار على المغني ذي الشريط الممتلئ ليقطع شعاعه، أو اتجه إلى المخرج المعلّم.',
    'يشير السهم إلى المغني القائد. اقطع إنذاره الأول لتفتح فرصة هجوم للفريق بعد رد بقية المغنين.',
    'صمتت الجوقة. هاجم المغنين الباقين لإلحاق ضرر إضافي.'],
  bn: ['প্রতি গায়কের স্বাস্থ্য আলাদা। ভরতে থাকা দণ্ডের গায়ককে গুলি করে তার রশ্মি থামান, অথবা চিহ্নিত পথে সরে যান।',
    'তিরটি প্রধান গায়ককে দেখায়। প্রথম সতর্কতার সময় তাকে থামালে অন্যদের জবাবের পর দল আঘাতের সুযোগ পাবে।',
    'গায়কের দল নীরব। বাড়তি ক্ষতির জন্য বেঁচে থাকা গায়কদের আঘাত করুন।'],
  de: ['Jeder Sänger hat eigene Lebenspunkte. Schieß auf den Sänger mit dem sich füllenden Balken, um seinen Strahl zu stoppen, oder weiche zur Markierung aus.',
    'Der Pfeil markiert den Vorsänger. Unterbrich seine erste Warnung, damit das Team nach den Antworten angreifen kann.',
    'Der Chor schweigt. Triff die übrigen Sänger für zusätzlichen Schaden.'],
  es: ['Cada cantante tiene su propia salud. Dispara al que tiene la barra que se llena para cortar su rayo o sal por la marca.',
    'La flecha señala al solista. Interrumpe ese primer aviso para abrir una oportunidad de ataque tras las respuestas del coro.',
    'El coro guarda silencio. Golpea a los cantantes que queden para causar más daño.'],
  fr: ['Chaque chanteur a sa propre vie. Tirez sur celui dont la jauge se remplit pour couper son rayon, ou rejoignez la sortie indiquée.',
    'La flèche désigne le soliste. Interrompez son premier avertissement pour que l’équipe puisse frapper après la réponse des autres.',
    'Le chœur se tait. Frappez les chanteurs restants pour infliger plus de dégâts.'],
  hi: ['हर गायक का स्वास्थ्य अलग है। जिसकी पट्टी भर रही है उसे गोली मारकर किरण रोकें या चिह्नित रास्ते से हटें।',
    'तीर मुख्य गायक को दिखाता है। उसकी पहली चेतावनी के दौरान किरण रोकें। बाकी गायकों के जवाब के बाद टीम को हमला करने का मौका मिलेगा।',
    'गायन मंडली शांत है। अतिरिक्त नुकसान के लिए बचे गायकों पर वार करें।'],
  id: ['Setiap penyanyi punya nyawa sendiri. Tembak penyanyi dengan bilah yang terisi untuk menghentikan sinarnya, atau pindah ke pintasan bertanda.',
    'Panah menandai penyanyi utama. Potong ancaman pertamanya untuk membuka kesempatan tim setelah jawaban penyanyi lain.',
    'Paduan suara terdiam. Serang penyanyi yang tersisa untuk memberikan kerusakan ekstra.'],
  ja: ['歌い手ごとに体力があります。ゲージがたまる歌い手を撃って光線を止めるか、印のある退避先へ移動します。',
    '矢印は先唱者の印です。最初の予告中に止めると、ほかの歌い手が応じた後で味方全員に攻撃の隙が生まれます。',
    '合唱が止まりました。残った歌い手に攻撃するとダメージが増えます。'],
  ko: ['가수마다 체력이 따로 있습니다. 게이지가 차는 가수를 쏴 광선을 끊거나 표시된 출구로 피하세요.',
    '화살표는 선창자를 표시합니다. 첫 경고 중 선창을 막으면 다른 가수들의 응답 뒤에 팀 전체가 공격할 기회를 얻습니다.',
    '합창단이 조용해졌습니다. 남은 가수를 공격하면 피해가 늘어납니다.'],
  'pt-BR': ['Cada cantor tem sua própria vida. Atire no cantor da barra que está enchendo para cortar o feixe ou vá para a saída marcada.',
    'A seta indica o solista. Interrompa o primeiro aviso dele para abrir uma chance de ataque após a resposta dos outros cantores.',
    'O coral se calou. Ataque os cantores restantes para causar dano extra.'],
  ru: ['У каждого певца своё здоровье. Стреляйте в певца с заполняющейся шкалой, чтобы прервать луч, или уходите к отмеченному выходу.',
    'Стрелка указывает на солиста. Прервите его первый сигнал, и после ответа хора команда получит возможность атаковать.',
    'Хор замолчал. Атакуйте оставшихся певцов, чтобы нанести больше урона.'],
  ur: ['ہر گلوکار کی صحت الگ ہے۔ بھر رہی پٹی والے گلوکار کو گولی مار کر شعاع روکیں یا نشان زدہ راستے سے نکلیں۔',
    'تیر مرکزی گلوکار کو دکھاتا ہے۔ اس کی پہلی تنبیہ کے دوران شعاع روکیں تاکہ باقی گلوکاروں کے جواب کے بعد ٹیم کو وار کا موقع ملے۔',
    'گلوکار خاموش ہیں۔ زیادہ نقصان کے لیے باقی گلوکاروں پر وار کریں۔'],
  'zh-Hans': ['每个歌者都有独立生命值。射击显示填充条的歌者来打断光束，或移动到标出的出口。',
    '箭头标出领唱者。在第一次预警时打断领唱，等其他歌者应答后，全队即可趁机攻击。',
    '合唱团沉默了。攻击剩下的歌者可造成额外伤害。'],
  'zh-Hant': ['每個歌者都有獨立生命值。射擊顯示填充條的歌者來打斷光束，或移動到標出的出口。',
    '箭頭標出領唱者。在第一次預警時打斷領唱，等其他歌者應答後，全隊即可趁機攻擊。',
    '合唱團沉默了。攻擊剩下的歌者可造成額外傷害。'],
} as const;

const words = (locale: string) => Object.hasOwn(texts, locale) ? texts[locale as keyof typeof texts] : texts.en;
export function choirGuide(locale: string) { return words(locale).join(' '); }
export function choirHint(locale: string, now: number, cues: readonly BossCue[]) {
  const text = words(locale);
  if (cues.some(cue => cue.kind === 'service-choir-silence' && cue.at <= now && now < cue.until)) return text[2];
  if (cues.some(cue => cue.kind === 'service-choir-note' && cue.lead && now < cue.at && !cue.cutAt)) return text[1];
  return text[0];
}
