const hud = {
  en: ['Bond target', 'Let your companion hit the mark', 'Hit the mark with your beacon', 'Companion returning', '{gather} or a new order ends the bond', 'Retinue full', 'No room to summon'],
  es: ['Objetivo del vínculo', 'Deja que tu compañero golpee la marca', 'Golpea la marca con tu baliza', 'Tu compañero regresa', '{gather} o una nueva orden rompe el vínculo', 'Séquito completo', 'Sin espacio para invocar'],
  fr: ['Cible du lien', 'Laissez votre compagnon frapper la cible marquée', 'Frappez la cible marquée avec votre balise', 'Votre compagnon revient', '{gather} ou un nouvel ordre rompt le lien', 'Escorte au complet', 'Pas de place pour invoquer'],
  de: ['Bindungsziel', 'Lass deinen Begleiter das markierte Ziel treffen', 'Triff das markierte Ziel mit deiner Bake', 'Begleiter kehrt zurück', '{gather} oder ein neuer Befehl löst die Bindung', 'Gefolge vollzählig', 'Kein Platz zum Beschwören'],
  'pt-BR': ['Alvo do vínculo', 'Deixe seu companheiro atingir a marca', 'Acerte a marca com seu sinalizador', 'Seu companheiro está voltando', '{gather} ou uma nova ordem desfaz o vínculo', 'Séquito completo', 'Sem espaço para invocar'],
  ru: ['Цель связи', 'Пусть спутник ударит отмеченную цель', 'Ударьте отмеченную цель маяком', 'Спутник возвращается', '«{gather}» или новый приказ разрывает связь', 'Свита в сборе', 'Нет места для призыва'],
  'zh-Hans': ['联结目标', '让同伴击中标记的敌人', '用信标击中标记的敌人', '同伴正在返回', '使用「{gather}」或下达新指令会中断联结', '随从已满', '没有召唤空间'],
  'zh-Hant': ['連結目標', '讓夥伴擊中標記的敵人', '用信標擊中標記的敵人', '夥伴正在返回', '使用「{gather}」或下達新指令會中斷連結', '隨從已滿', '沒有召喚空間'],
  ja: ['絆の対象', '仲間に標的を攻撃させる', '標を使って標的に攻撃を当てる', '仲間が帰還中', '「{gather}」か新しい命令で絆が切れる', '従者は上限に到達', '召喚する場所がない'],
  ko: ['유대 대상', '동료가 표식이 있는 적을 공격하게 하세요', '신호기로 표식이 있는 적을 맞히세요', '동료 복귀 중', '「{gather}」 또는 새 명령으로 유대가 끊깁니다', '수행원 정원 초과 불가', '소환할 공간이 없습니다'],
  ar: ['هدف الرابطة', 'دع رفيقك يصب الهدف المحدد', 'أصب الهدف المحدد بالمنارة', 'الرفيق في طريق العودة', 'استخدام «{gather}» أو إصدار أمر جديد يقطع الرابطة', 'اكتمل عدد المرافقين', 'لا مكان للاستدعاء'],
  hi: ['बंधन का लक्ष्य', 'साथी को चिह्नित दुश्मन पर वार करने दें', 'बीकन से चिह्नित दुश्मन को मारें', 'साथी लौट रहा है', '«{gather}» या नया आदेश बंधन तोड़ देता है', 'दल पूरा है', 'बुलाने की जगह नहीं है'],
  bn: ['বন্ধনের লক্ষ্য', 'সঙ্গীকে চিহ্নিত শত্রুর ওপর আঘাত করতে দিন', 'সংকেত দিয়ে চিহ্নিত শত্রুকে আঘাত করুন', 'সঙ্গী ফিরে আসছে', '«{gather}» বা নতুন আদেশে বন্ধন ছিঁড়ে যায়', 'দল পূর্ণ', 'ডাকার জায়গা নেই'],
  id: ['Target ikatan', 'Biarkan rekanmu mengenai musuh bertanda', 'Kenai musuh bertanda dengan suarmu', 'Rekan sedang kembali', '{gather} atau perintah baru memutus ikatan', 'Pengikut sudah penuh', 'Tidak ada ruang untuk memanggil'],
  ur: ['بندھن کا ہدف', 'ساتھی کو نشان زدہ دشمن پر وار کرنے دیں', 'بیکن سے نشان زدہ دشمن پر وار کریں', 'ساتھی واپس آ رہا ہے', '«{gather}» یا نیا حکم بندھن توڑ دیتا ہے', 'دستہ مکمل ہے', 'بلانے کی جگہ نہیں'],
};

export function summonerOrderMessages(locale = 'en') {
  const keys = ['target', 'watch', 'stitch', 'returning', 'sever', 'full', 'space'];
  const values = hud[locale] ?? hud.en;
  return Object.fromEntries(keys.map((key, i) => ['ui.retinue.' + key, values[i]]));
}
