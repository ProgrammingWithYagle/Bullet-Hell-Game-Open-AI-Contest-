import type { BossCue } from '../shared/boss-director.ts';

const copy = {
  en: ['Enter a different plate before the gauges lock to make it the cold refuge. Avoid the glowing vents.',
    'Hold Interact inside the valve ring once it opens to stop the remaining steam and give the team an opening.',
    'The vents are closed. Strike while the Foreman is exposed.'],
  ar: ['ادخل منصة أخرى قبل ثبات المؤشرات لتجعلها ملجأً باردًا. تجنّب فتحات البخار المتوهّجة.',
    'اضغط مطولًا على التفاعل داخل حلقة الصمام بعد فتحه لإيقاف البخار المتبقي ومنح الفريق فرصة.',
    'أُغلقت فتحات البخار. هاجم رئيس العمال الآن.'],
  bn: ['সূচক স্থির হওয়ার আগে অন্য পাতে ঢুকে সেটিকে ঠান্ডা আশ্রয় করুন। জ্বলতে থাকা বাষ্পমুখ এড়ান।',
    'ভালভ খুললে তার বলয়ে ইন্টারঅ্যাক্ট ধরে রাখুন। বাকি বাষ্প বন্ধ হবে, দল আঘাতের সুযোগ পাবে।',
    'বাষ্পমুখ বন্ধ। সরদার অরক্ষিত থাকতে আঘাত করুন।'],
  de: ['Betritt vor dem Einrasten der Anzeigen eine andere Platte, damit sie zum kühlen Schutzplatz wird. Meide die glühenden Öffnungen.',
    'Halte nach dem Öffnen im Ventilring Interagieren gedrückt, um den restlichen Dampf zu stoppen und dem Team eine Chance zu geben.',
    'Die Öffnungen sind geschlossen. Greif den ungeschützten Vorarbeiter an.'],
  es: ['Entra en otra placa antes de que se bloqueen los medidores para convertirla en refugio frío. Evita los respiraderos brillantes.',
    'Mantén Interactuar dentro del círculo de la válvula cuando se abra para cortar el vapor restante y darle una apertura al equipo.',
    'Los respiraderos están cerrados. Ataca al Capataz mientras esté expuesto.'],
  fr: ['Entrez sur une autre plaque avant le verrouillage des jauges pour en faire un refuge frais. Évitez les bouches incandescentes.',
    'Quand la vanne s’ouvre, maintenez Interagir dans son cercle pour couper la vapeur restante et créer une ouverture pour l’équipe.',
    'Les bouches sont fermées. Frappez le contremaître pendant qu’il est exposé.'],
  hi: ['गेज थमने से पहले किसी दूसरी प्लेट पर जाएँ ताकि वह ठंडी शरण बने। चमकती भाप की निकासी से बचें।',
    'वाल्व खुलने पर उसके घेरे में इंटरैक्ट दबाए रखें। बची भाप रुकेगी और टीम को वार का मौका मिलेगा।',
    'भाप बंद है। फ़ोरमैन खुला है, अभी वार करें।'],
  id: ['Masuk ke pelat lain sebelum indikator terkunci agar pelat itu menjadi tempat berlindung yang sejuk. Hindari ventilasi yang menyala.',
    'Setelah katup terbuka, tahan Interaksi di dalam lingkarannya untuk menghentikan uap berikutnya dan membuka celah bagi tim.',
    'Ventilasi tertutup. Serang Mandor selagi ia terbuka.'],
  ja: ['計器が固定される前に別の床板に入ると、そこが冷たい避難場所になります。光る噴出口を避けます。',
    '弁が開いたら輪の中でインタラクトを長押しします。残りの蒸気が止まり、味方全員に攻撃の隙ができます。',
    '噴出口が閉じました。監督が無防備なうちに攻撃します。'],
  ko: ['계기가 고정되기 전에 다른 판으로 들어가면 그곳이 차가운 피난처가 됩니다. 빛나는 분출구를 피하세요.',
    '밸브가 열리면 링 안에서 상호작용을 길게 눌러 남은 증기를 막고 팀의 공격 기회를 만드세요.',
    '분출구가 닫혔습니다. 감독이 노출된 동안 공격하세요.'],
  'pt-BR': ['Entre em outra placa antes de os medidores travarem para torná-la um refúgio frio. Evite as saídas brilhantes.',
    'Quando a válvula abrir, segure Interagir dentro do anel para cortar o vapor restante e dar uma abertura à equipe.',
    'As saídas estão fechadas. Ataque o Capataz enquanto ele estiver exposto.'],
  ru: ['Встаньте на другую плиту до фиксации указателей, чтобы сделать её холодным укрытием. Избегайте светящихся отверстий.',
    'Когда клапан откроется, удерживайте «Взаимодействие» в кольце, чтобы остановить оставшийся пар и открыть цель для команды.',
    'Отверстия закрыты. Атакуйте бригадира, пока он уязвим.'],
  ur: ['پیمانے رکنے سے پہلے کسی دوسری تختی میں قدم رکھیں تاکہ وہ ٹھنڈی پناہ بن جائے۔ چمکتے روزنوں سے بچیں۔',
    'صمام کھلے تو اس کے حلقے میں تعامل دبائے رکھیں۔ باقی بھاپ رکے گی اور ٹیم کو وار کا موقع ملے گا۔',
    'روزن بند ہیں۔ نگران بے دفاع ہے، ابھی وار کریں۔'],
  'zh-Hans': ['在仪表锁定前踏上另一块地板，让它成为冷却区。避开发亮的喷口。',
    '阀门开放后，在圆环内按住互动，停止剩余蒸汽，为全队创造攻击时机。',
    '喷口已关闭。趁工头露出破绽时攻击。'],
  'zh-Hant': ['在儀表鎖定前踏上另一塊地板，讓它成為冷卻區。避開發亮的噴口。',
    '閥門開放後，在圓環內按住互動，停止剩餘蒸氣，為全隊創造攻擊時機。',
    '噴口已關閉。趁工頭露出破綻時攻擊。'],
} as const;

const words = (locale: string) => Object.hasOwn(copy, locale) ? copy[locale as keyof typeof copy] : copy.en;
export function foremanGuide(locale: string) { return words(locale).join(' '); }
export function foremanHint(locale: string, now: number, cues: readonly BossCue[], binding = '') {
  const text = words(locale);
  if (cues.some(cue => cue.kind === 'district-foreman-open' && now < cue.until)) return text[2];
  if (cues.some(cue => cue.kind === 'district-foreman-valve' && cue.at <= now && now < cue.until && !cue.spent))
    return [text[1], binding].filter(Boolean).join(' · ');
  return text[0];
}
