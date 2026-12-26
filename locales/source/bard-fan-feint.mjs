import { fanFeintHelp } from '../../content/source/bard-fan-feint.mjs';

const hud = {
  en: ['Aim back and press', 'Feint set. Move clear', 'Earn one cadence to feint'],
  ar: ['صوّب نحو العلامة واضغط', 'الخدعة جاهزة. ابتعد', 'اكسب إيقاعًا واحدًا للخدعة'],
  bn: ['চিহ্নে আবার তাক করে চাপুন', 'ছলনা প্রস্তুত। সরে যান', 'ছলনার জন্য এক তাল অর্জন করুন'],
  de: ['Zur Markierung zielen und drücken', 'Finte bereit. Ausweichen', 'Eine Kadenz für die Finte sammeln'],
  es: ['Apunta a la marca y pulsa', 'Finta lista. Apártate', 'Gana una cadencia para la finta'],
  fr: ['Visez la marque et appuyez', 'Feinte prête. Écartez-vous', 'Gagnez une cadence pour feinter'],
  hi: ['निशान पर फिर साधकर दबाएँ', 'छल तैयार है। हट जाएँ', 'छल के लिए एक लय कमाएँ'],
  id: ['Bidik lagi tanda dan tekan', 'Tipuan siap. Menjauh', 'Kumpulkan satu irama untuk menipu'],
  ja: ['目印に狙い直して押す', 'フェイント準備完了。離れる', 'フェイントには律動が1必要'],
  ko: ['표식을 다시 겨누고 누르기', '속임수 준비 완료. 피하기', '속임수에 필요한 박자 1 얻기'],
  'pt-BR': ['Mire na marca e pressione', 'Finta pronta. Afaste-se', 'Ganhe uma cadência para a finta'],
  ru: ['Наведитесь на метку и нажмите', 'Обманка готова. Отойдите', 'Наберите один такт для обманки'],
  ur: ['نشان پر پھر نشانہ لگائیں اور دبائیں', 'چال تیار ہے۔ دور ہٹیں', 'چال کے لیے ایک لے حاصل کریں'],
  'zh-Hans': ['瞄回标记并按键', '佯招已就绪。快离开', '获得一点节奏施展佯招'],
  'zh-Hant': ['瞄回標記並按鍵', '佯招已就緒。快離開', '獲得一點節奏施展佯招'],
};

export function bardFanFeintMessages(locale) {
  const [aim, held, cadence] = hud[locale] ?? hud.en;
  return {
    ...fanFeintHelp,
    'ui.bard.entranceAimFeint': aim,
    'ui.bard.entranceFeintHeld': held,
    'ui.bard.entranceFeintCadence': cadence,
  };
}
