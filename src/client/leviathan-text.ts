import type { BossCue } from '../shared/boss-director.ts';
import type { LeviathanCue } from '../shared/ossuary-leviathan.ts';

type Instructions = readonly [safe: string, ribs: string, open: string, reply: string, tail: string];
const instructions: Record<string, Instructions> = {
  en: ['Stay outside the moving spine. Step between the brackets when a stroke is marked.',
    'Shoot the highlighted rib to stop its stroke. Break two ribs in one pass to open the casket.',
    'The casket is open. Aim at the center.', 'The last rib can stop the follow-up stroke.',
    'The Crazed tail has its own stroke. Move to the brackets.'],
  ar: ['ابقَ خارج امتداد العمود الفقري المتحرك. عند التحذير من ضربة، تحرك إلى المساحة بين القوسين.',
    'أطلق على الضلع المضيء لإيقاف ضربته. اكسر ضلعين في جولة واحدة لفتح التابوت.',
    'التابوت مفتوح. صوّب نحو الوسط.', 'كسر الضلع الأخير يوقف الضربة التالية.',
    'للذيل في طور الجنون ضربة مستقلة. تحرك إلى المساحة بين القوسين.'],
  bn: ['চলন্ত মেরুদণ্ড থেকে দূরে থাকুন। আঘাতের সংকেত দেখলে বন্ধনী দুটির মাঝখানে যান।',
    'চিহ্নিত পাঁজরে গুলি করে তার আঘাত থামান। এক দফায় দুই পাঁজর ভাঙলে কফিন খুলবে।',
    'কফিন খোলা। মাঝখানে নিশানা করুন।', 'শেষ পাঁজর ভাঙলে পরের আঘাত থামে।',
    'উন্মত্ত রূপের লেজ আলাদা আঘাত করে। বন্ধনী দুটির মাঝখানে যান।'],
  de: ['Bleib außerhalb des wandernden Rückgrats. Stell dich bei einer Schlagwarnung zwischen die Klammern.',
    'Schieß auf die markierte Rippe, um ihren Schlag zu stoppen. Brich zwei Rippen in einem Durchgang, um den Sarg zu öffnen.',
    'Der Sarg ist offen. Ziel auf die Mitte.', 'Brich die letzte Rippe, um den Folgeschlag zu stoppen.',
    'In der wahnsinnigen Form schlägt der Schwanz eigens zu. Geh zu den Klammern.'],
  es: ['Mantente fuera de la columna en movimiento. Cuando se anuncie un golpe, colócate entre los corchetes.',
    'Dispara a la costilla resaltada para detener su golpe. Rompe dos costillas en una pasada para abrir el ataúd.',
    'El ataúd está abierto. Apunta al centro.', 'Romper la última costilla detiene el golpe de seguimiento.',
    'La cola de la forma enloquecida tiene su propio golpe. Ve a los corchetes.'],
  fr: ['Restez hors de la colonne en mouvement. Placez-vous entre les crochets quand une frappe est annoncée.',
    'Tirez sur la côte mise en évidence pour arrêter sa frappe. Brisez deux côtes au même passage pour ouvrir le cercueil.',
    'Le cercueil est ouvert. Visez le centre.', 'Briser la dernière côte arrête la frappe suivante.',
    'La queue de la forme démente frappe séparément. Rejoignez les crochets.'],
  hi: ['चलती रीढ़ से दूर रहें। वार का निशान दिखे तो कोष्ठकों के बीच जाएँ।',
    'चमकती पसली पर गोली चलाकर उसका वार रोकें। एक ही चक्कर में दो पसलियाँ तोड़कर ताबूत खोलें।',
    'ताबूत खुला है। बीच में निशाना लगाएँ।', 'आख़िरी पसली तोड़ने से अगला वार रुकता है।',
    'उन्मत्त रूप की पूँछ अलग से वार करती है। कोष्ठकों के बीच जाएँ।'],
  id: ['Jauhi tulang punggung yang bergerak. Saat serangan ditandai, masuklah di antara tanda kurung.',
    'Tembak rusuk yang disorot untuk menghentikan serangannya. Patahkan dua rusuk dalam satu putaran untuk membuka peti.',
    'Peti terbuka. Bidik bagian tengah.', 'Patahkan rusuk terakhir untuk menghentikan serangan susulan.',
    'Ekor wujud kalap menyerang sendiri. Pergi ke tanda kurung.'],
  ja: ['動く背骨の外に出てください。攻撃の予告が出たら、括弧の間に移動します。',
    '光る肋骨を撃つと、その肋骨の攻撃を止められます。一度の通過で二本折ると棺が開きます。',
    '棺が開いています。中央を狙ってください。', '最後の肋骨を折ると追撃が止まります。',
    '狂乱形態の尾は別に攻撃します。括弧の間に移動してください。'],
  ko: ['움직이는 척추 바깥에 머무세요. 공격이 예고되면 괄호 사이로 이동하세요.',
    '빛나는 갈비뼈를 쏘면 그 공격이 멈춥니다. 한 바퀴에 갈비뼈 두 개를 부수면 관이 열립니다.',
    '관이 열렸습니다. 중앙을 조준하세요.', '마지막 갈비뼈를 부수면 후속 공격을 막습니다.',
    '광란 형태의 꼬리는 따로 공격합니다. 괄호 사이로 이동하세요.'],
  'pt-BR': ['Fique fora da espinha em movimento. Quando um golpe for marcado, vá para o espaço entre os colchetes.',
    'Atire na costela destacada para interromper o golpe. Quebre duas costelas numa passagem para abrir o caixão.',
    'O caixão está aberto. Mire no centro.', 'Quebrar a última costela impede o golpe seguinte.',
    'A cauda da forma enlouquecida ataca por conta própria. Vá para os colchetes.'],
  ru: ['Держитесь вне движущегося позвоночника. При предупреждении об ударе встаньте между скобками.',
    'Стреляйте в подсвеченное ребро, чтобы прервать его удар. Сломайте два ребра за один проход, чтобы открыть гроб.',
    'Гроб открыт. Цельтесь в центр.', 'Последнее ребро можно сломать, чтобы отменить повторный удар.',
    'В безумной форме хвост бьёт отдельно. Перейдите к скобкам.'],
  ur: ['چلتی ریڑھ کی ہڈی سے دور رہیں۔ وار کی تنبیہ پر قوسین کے درمیان جائیں۔',
    'روشن پسلی پر گولی چلا کر اس کا وار روکیں۔ ایک ہی چکر میں دو پسلیاں توڑیں تو تابوت کھلے گا۔',
    'تابوت کھلا ہے۔ بیچ میں نشانہ لگائیں۔', 'آخری پسلی توڑنے سے اگلا وار رکتا ہے۔',
    'جنونی شکل کی دُم الگ وار کرتی ہے۔ قوسین کے درمیان جائیں۔'],
  'zh-Hans': ['避开移动的脊骨。出现挥击预警时，移动到括号之间。',
    '射击高亮的肋骨可打断其挥击。同一轮打断两根肋骨即可打开棺材。',
    '棺材已打开。瞄准中心。', '打断最后一根肋骨可阻止追加挥击。',
    '狂乱形态的尾巴会单独挥击。移动到括号之间。'],
  'zh-Hant': ['避開移動的脊骨。出現揮擊預警時，移動到括號之間。',
    '射擊高亮的肋骨可打斷其揮擊。同一輪打斷兩根肋骨即可打開棺材。',
    '棺材已打開。瞄準中心。', '打斷最後一根肋骨可阻止追加揮擊。',
    '狂亂形態的尾巴會單獨揮擊。移動到括號之間。'],
};

const wording = (locale: string) => Object.hasOwn(instructions, locale) ? instructions[locale] : instructions.en;

export function leviathanGuide(locale: string) {
  const [safe, ribs, , reply, tail] = wording(locale);
  return [safe, ribs, reply, tail].join(' ');
}

export function leviathanHint(locale: string, now: number, cues: readonly BossCue[]) {
  const [safe, ribs, open, reply, tail] = wording(locale);
  const active = cues.filter((cue): cue is LeviathanCue => cue.kind === 'raid-leviathan' && now < cue.until);
  if (active.some(cue => cue.style === 'tail' && !cue.cancelled)) return tail;
  if (active.some(cue => cue.style === 'opening')) return open;
  if (active.some(cue => cue.style === 'reply' && !cue.cancelled)) return reply;
  if (cues.some(cue => cue.kind === 'raid-prop' && cue.role === 'rib' && cue.active)) return ribs;
  return safe;
}
