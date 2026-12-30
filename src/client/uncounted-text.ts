import type { BossCue } from '../shared/boss-director.ts';
import { distance } from '../shared/geometry.ts';
import type { Pen } from '../shared/paper-cutout.ts';
import type { Vec } from '../shared/protocol.ts';
import { paperRules as r, rescued, sheltered, pairCut, type Page } from '../shared/uncounted.ts';

type Lines = [
  guide: string,
  move: string,
  draw: string,
  trap: string,
  close: string,
  retry: string,
  copy: string,
  hide: string,
  dodge: string,
  press: string,
  back: string,
  attack: string,
  carry: string,
];
const lines: Record<string, Lines> = {
  en: [
    'Your victory is safe. Leave the numbered footprints. Hold Interact as you walk around a paper figure, then close the loop. Your outline hurts the boss and shelters anyone inside from the hands and wave. Save two together to block the next footprints there. Circle a diamond alone to cancel the second stroke and any pending copies. Later the boss stamps your shelter, or the original prints if nobody was saved. Step out of the hatching. Return for the inward wave or use its new gap.',
    'Leave the numbered prints.',
    'Hold {key} and walk around a figure.',
    'Loop the diamond alone to stop the second stroke.',
    'Close the loop near its starting dot.',
    'Try a clean loop around one figure.',
    'Move off the double rings!',
    'Stand in the outline when the hands strike.',
    'Dodge the hands. Use the gap in the wave.',
    'Leave the stripes before the stamp!',
    'Wave returning! Go back inside or use the new gap.',
    'Attack from inside the outline.',
    'The joined outline blocks the next prints.',
  ],
  es: [
    'Tu victoria está a salvo. Sal de las huellas numeradas. Mantén pulsado Interactuar mientras rodeas una figura de papel y cierra el trazo. El contorno daña al jefe y protege a todos los de dentro de las manos y la onda. Salva a dos juntos para bloquear ahí las próximas huellas. Rodea solo el rombo para anular el segundo trazo y las copias pendientes. Más tarde el jefe sella el refugio o, si no salvaste a nadie, las huellas iniciales. Sal de las rayas y vuelve cuando regrese la onda o usa su nueva abertura.',
    'Sal de las huellas numeradas.',
    'Mantén {key} y rodea una figura.',
    'Rodea solo el rombo para anular el segundo trazo.',
    'Cierra el trazo cerca del punto inicial.',
    'Vuelve a rodear una figura sin cruzar el trazo.',
    '¡Sal de los aros dobles!',
    'Entra en el contorno cuando golpeen las manos.',
    'Esquiva las manos. Cruza la abertura de la onda.',
    '¡Sal de las rayas antes del sello!',
    '¡Vuelve la onda! Entra o usa la nueva abertura.',
    'Ataca desde el contorno.',
    'El contorno doble bloquea las próximas huellas.',
  ],
  fr: [
    'La victoire est acquise. Quittez les empreintes numérotées. Maintenez Interagir en faisant le tour d’une silhouette de papier et refermez la boucle. Le tracé blesse le boss et protège les alliés à l’intérieur contre les mains et l’onde. Sauvez deux personnes ensemble pour y bloquer les prochaines empreintes. Encerclez le losange seul pour annuler le second trait et les copies en attente. Plus tard le boss tamponne votre abri ou, sans sauvetage, les empreintes initiales. Quittez les hachures. Rentrez au retour de l’onde ou passez par la nouvelle brèche.',
    'Quittez les empreintes numérotées.',
    'Maintenez {key} et contournez une silhouette.',
    'Encerclez le losange seul pour annuler le second trait.',
    'Fermez la boucle près du point de départ.',
    'Entourez une silhouette sans croiser le trait.',
    'Quittez les anneaux doubles !',
    'Restez dans le tracé quand les mains frappent.',
    'Évitez les mains. Passez par la brèche de l’onde.',
    'Sortez des hachures avant le coup de tampon !',
    'L’onde revient ! Rentrez ou visez la nouvelle brèche.',
    'Attaquez depuis l’abri.',
    'Le tracé commun bloque les prochaines empreintes.',
  ],
  de: [
    'Dein Sieg ist sicher. Verlass die nummerierten Abdrücke. Halte Interagieren gedrückt, lauf um eine Papierfigur und schließe die Linie. Sie verletzt den Boss und schützt alle darin vor Händen und Welle. Rette zwei zusammen, um dort die nächsten Abdrücke abzuwehren. Umkreise nur die Raute, um den zweiten Strich und ausstehende Kopien zu stoppen. Später stempelt der Boss den Schutzraum ab. Ohne Rettung trifft er die ersten Abdrücke. Verlass die Schraffur. Geh bei der Rückwelle wieder hinein oder nutze die neue Lücke.',
    'Verlass die nummerierten Abdrücke.',
    'Halte {key} und lauf um eine Figur.',
    'Nur die Raute umkreisen, um Strich zwei zu stoppen.',
    'Schließe die Linie am Startpunkt.',
    'Lauf ohne Kreuzung um eine einzelne Figur.',
    'Raus aus den Doppelringen!',
    'Bleib beim Schlag der Hände im Umriss.',
    'Weiche den Händen aus. Nutze die Lücke der Welle.',
    'Vor dem Stempel raus aus der Schraffur!',
    'Rückwelle! Wieder rein oder durch die neue Lücke.',
    'Greif aus dem Schutzraum an.',
    'Der gemeinsame Umriss blockt die nächsten Abdrücke.',
  ],
  'pt-BR': [
    'Sua vitória está garantida. Saia das pegadas numeradas. Segure Interagir enquanto contorna uma figura de papel e feche o traço. O contorno fere o chefe e protege quem estiver dentro das mãos e da onda. Salve duas juntas para bloquear as próximas pegadas ali. Contorne apenas o losango para cancelar o segundo risco e as cópias pendentes. Depois o chefe carimba o abrigo ou, se ninguém foi salvo, as pegadas iniciais. Saia das listras. Volte quando a onda retornar ou use a nova abertura.',
    'Saia das pegadas numeradas.',
    'Segure {key} e contorne uma figura.',
    'Contorne só o losango para impedir o segundo risco.',
    'Feche o traço perto do ponto inicial.',
    'Tente contornar uma figura sem cruzar a linha.',
    'Saia dos anéis duplos!',
    'Fique no contorno quando as mãos atacarem.',
    'Desvie das mãos. Passe pela abertura da onda.',
    'Saia das listras antes do carimbo!',
    'A onda voltou! Entre ou use a nova abertura.',
    'Ataque de dentro do contorno.',
    'O contorno duplo bloqueia as próximas pegadas.',
  ],
  ru: [
    'Победа за вами. Уйдите с пронумерованных следов. Удерживая кнопку взаимодействия, обойдите бумажную фигурку и замкните линию. Контур ранит босса и защищает всех внутри от рук и волны. Спасите двоих вместе, чтобы в этом месте укрыться от следующих следов. Обведите один ромб, чтобы отменить второй штрих и ещё не сработавшие копии. Позже босс ставит печать на укрытие, а если никого не спасли, на первые следы. Выйдите из штриховки. Когда волна вернётся, зайдите обратно или пройдите в новый разрыв.',
    'Уйдите с пронумерованных следов.',
    'Удерживайте {key} и обойдите фигурку.',
    'Обведите только ромб, чтобы отменить второй штрих.',
    'Замкните линию у начальной точки.',
    'Обведите одну фигурку без пересечений.',
    'Выйдите из двойных колец!',
    'Укройтесь в контуре от ударов рук.',
    'Уклонитесь от рук. Пройдите в разрыв волны.',
    'До удара печати выйдите из штриховки!',
    'Волна идёт назад! Войдите или найдите новый разрыв.',
    'Атакуйте из укрытия.',
    'Общий контур защитит от следующих следов.',
  ],
  ja: [
    '勝利は確定済み。番号の付いた足跡から離れよう。操作ボタンを押したまま紙の人形を歩いて囲み、線を閉じるとボスにダメージを与え、内側の仲間全員を手と波から守れる。二人を一緒に囲むと次の足跡も防げる。ひし形だけを囲むと二本目の線と発動前の複写を消せる。後半は囲んだ場所に、誰も救わなければ最初の足跡に印が落ちる。斜線から出よう。波が戻ったら中に戻るか、新しい切れ目を通ろう。',
    '番号の付いた足跡から離れよう。',
    '{key}を押したまま人形を囲もう。',
    'ひし形だけを囲んで二本目の線を消そう。',
    '最初の点の近くで線を閉じよう。',
    '線を交差させず一人だけ囲もう。',
    '二重の輪から出よう！',
    '手が襲ってきたら囲みの中へ。',
    '手を避けて波の切れ目を通ろう。',
    '印が落ちる前に斜線から出よう！',
    '波が戻る！ 中に戻るか新しい切れ目へ。',
    '囲みの中から攻撃しよう。',
    '二人を囲んだ線は次の足跡も防ぐ。',
  ],
  ko: [
    '이미 거둔 승리는 안전합니다. 숫자가 적힌 발자국을 벗어나세요. 상호작용을 누른 채 종이 인형 주위를 걸어 선을 닫으세요. 보스에게 피해를 주고 안에 있는 모두를 손과 파동에서 지킵니다. 둘을 함께 구하면 다음 발자국도 그 안에서 막습니다. 마름모만 감싸면 두 번째 획과 발동 전의 복사본이 사라집니다. 후반에는 보스가 보호 구역에 도장을 찍습니다. 아무도 구하지 못하면 처음 발자국을 찍습니다. 빗금에서 나왔다가 파동이 돌아오면 다시 들어가거나 새 틈을 이용하세요.',
    '숫자가 적힌 발자국에서 벗어나세요.',
    '{key}을 누른 채 인형을 둘러싸세요.',
    '마름모만 감싸서 두 번째 획을 막으세요.',
    '시작점 근처에서 선을 닫으세요.',
    '선이 겹치지 않게 한 명을 감싸세요.',
    '이중 고리에서 나오세요!',
    '손이 공격할 때 선 안에 숨으세요.',
    '손을 피하고 파동의 틈으로 가세요.',
    '도장이 찍히기 전에 빗금에서 나오세요!',
    '파동이 돌아옵니다! 다시 들어가거나 새 틈으로!',
    '선 안에서 공격하세요.',
    '둘을 감싼 선은 다음 발자국도 막습니다.',
  ],
  'zh-Hans': [
    '你的胜利已经保留。离开带编号的脚印。按住互动键，绕纸人走一圈，让线条闭合。画出的轮廓会伤害首领，还能保护里面的所有人免受纸手和波纹的伤害。一次圈住两人还能在圈内抵挡下一轮脚印。单独圈住菱形可消除第二笔和未触发的复制印记。后期首领会在庇护区盖章。若无人获救，则会在最初的脚印处盖章。先走出条纹区，波纹返回时再进去，或穿过新的缺口。',
    '离开带编号的脚印。',
    '按住{key}，绕纸人走一圈。',
    '单独圈住菱形，消除第二笔。',
    '回到起点附近，让线条闭合。',
    '重新圈住一人，别让线条交叉。',
    '离开双环！',
    '纸手落下时，躲进轮廓内。',
    '避开纸手，穿过波纹缺口。',
    '盖章前离开条纹区！',
    '波纹返回！回到圈内或穿过新缺口。',
    '在轮廓内攻击。',
    '双人轮廓可抵挡下一轮脚印。',
  ],
  'zh-Hant': [
    '你的勝利已經保留。離開有編號的腳印。按住互動鍵，繞紙人走一圈，讓線條閉合。畫出的輪廓會傷害首領，還能保護裡面的所有人免受紙手和波紋的傷害。一次圈住兩人還能在圈內擋住下一輪腳印。單獨圈住菱形可消除第二筆和未觸發的複製印記。後期首領會在庇護區蓋章。若無人獲救，就會在最初的腳印處蓋章。先走出條紋區，波紋返回時再進去，或穿過新的缺口。',
    '離開有編號的腳印。',
    '按住{key}，繞紙人走一圈。',
    '單獨圈住菱形，消除第二筆。',
    '回到起點附近，讓線條閉合。',
    '重新圈住一人，別讓線條交叉。',
    '離開雙環！',
    '紙手落下時，躲進輪廓內。',
    '避開紙手，穿過波紋缺口。',
    '蓋章前離開條紋區！',
    '波紋返回！回到圈內或穿過新缺口。',
    '在輪廓內攻擊。',
    '雙人輪廓可抵擋下一輪腳印。',
  ],
  id: [
    'Kemenanganmu sudah aman. Tinggalkan jejak bernomor. Tahan Interaksi sambil berjalan mengelilingi sosok kertas, lalu tutup garisnya. Garis itu melukai bos dan melindungi semua yang di dalam dari tangan dan gelombang. Selamatkan dua sekaligus untuk menahan jejak berikutnya di sana. Lingkari belah ketupat saja untuk membatalkan goresan kedua dan salinan yang belum aktif. Nanti bos mengecap area perlindungan atau jejak awal jika tak ada yang selamat. Keluar dari arsiran. Masuk lagi saat gelombang kembali atau lewati celah baru.',
    'Tinggalkan jejak bernomor.',
    'Tahan {key} dan kelilingi satu sosok.',
    'Lingkari belah ketupat saja untuk membatalkan goresan kedua.',
    'Tutup garis di dekat titik awal.',
    'Lingkari satu sosok tanpa menyilangkan garis.',
    'Keluar dari cincin ganda!',
    'Berlindung di dalam garis saat tangan menyerang.',
    'Hindari tangan. Lewati celah gelombang.',
    'Keluar dari arsiran sebelum cap turun!',
    'Gelombang kembali! Masuk atau lewati celah baru.',
    'Serang dari dalam garis.',
    'Garis untuk dua sosok menahan jejak berikutnya.',
  ],
  ar: [
    'فوزك محفوظ. ابتعد عن الآثار المرقّمة. اضغط مطولًا على زر التفاعل وسر حول شخص ورقي حتى يغلق الخط. يضرّ ذلك بالزعيم ويحمي كل من بالداخل من الأيدي والموجة. أنقذ شخصين معًا لتصدّ الآثار التالية في المكان نفسه. أحط المعيّن وحده لإلغاء الخط الثاني والنسخ التي لم تنشط بعد. لاحقًا يختم الزعيم الملجأ أو الآثار الأصلية إن لم تنقذ أحدًا. اخرج من المساحة المخططة ثم عد عند ارتداد الموجة أو اعبر من الفتحة الجديدة.',
    'ابتعد عن الآثار المرقّمة.',
    'اضغط مطولًا على {key} وطف حول شخص.',
    'أحط المعيّن وحده لإلغاء الخط الثاني.',
    'أغلق الخط قرب نقطة البداية.',
    'أحط شخصًا واحدًا من دون تقاطع الخط.',
    'اخرج من الحلقات المزدوجة!',
    'ابق داخل الخط حين تضرب الأيدي.',
    'تفادَ الأيدي واعبر فتحة الموجة.',
    'اخرج من الخطوط قبل نزول الختم!',
    'الموجة ترتد! عد إلى الداخل أو اعبر الفتحة الجديدة.',
    'هاجم من داخل الخط.',
    'إحاطة شخصين معًا تصدّ الآثار التالية.',
  ],
  hi: [
    'आपकी जीत सुरक्षित है। अंक वाले निशानों से हटें। बातचीत का बटन दबाए रखकर कागज़ की आकृति के चारों ओर चलें और घेरा पूरा करें। इससे बॉस को चोट लगेगी और अंदर मौजूद सभी लोग हाथों और लहर से बचेंगे। एक साथ दो लोगों को बचाने पर वहीं अगले निशानों से भी बच सकते हैं। सिर्फ़ हीरे को घेरने से दूसरी लकीर और बाकी प्रतियाँ रुक जाती हैं। बाद में बॉस घेरे पर मुहर लगाएगा। किसी को न बचाया तो पहले निशानों पर मुहर लगेगी। धारीदार जगह से निकलें। लहर लौटे तो वापस जाएँ या नए रास्ते से निकलें।',
    'अंक वाले निशानों से हटें।',
    '{key} दबाए रखकर आकृति के चारों ओर चलें।',
    'दूसरी लकीर रोकने के लिए सिर्फ़ हीरे को घेरें।',
    'शुरुआती बिंदु के पास घेरा पूरा करें।',
    'लकीर काटे बिना एक आकृति को घेरें।',
    'दोहरे घेरों से निकलें!',
    'हाथों के वार से बचने के लिए घेरे में रहें।',
    'हाथों से बचें। लहर के बीच खाली जगह से निकलें।',
    'मुहर लगने से पहले धारियों से निकलें!',
    'लहर लौट रही है! वापस जाएँ या नया रास्ता लें।',
    'घेरे के अंदर से हमला करें।',
    'दो लोगों का घेरा अगले निशानों से बचाता है।',
  ],
  bn: [
    'আপনার জয় সুরক্ষিত। নম্বর দেওয়া ছাপ থেকে সরে যান। ইন্টার‌্যাক্ট বোতাম চেপে ধরে কাগজের মূর্তির চারদিকে হেঁটে রেখার দুই প্রান্ত জুড়ুন। এতে বসের ক্ষতি হবে আর ভেতরের সবাই হাত ও ঢেউ থেকে বাঁচবে। দুজনকে একসঙ্গে বাঁচালে সেখানেই পরের ছাপ আটকাবে। শুধু হীরাটি ঘিরলে দ্বিতীয় আঁচড় আর বাকি নকল ছাপ বাতিল হবে। পরে বস আশ্রয়ে সিল দেবে। কাউকে না বাঁচালে প্রথম ছাপগুলোয় সিল পড়বে। ডোরাকাটা জায়গা ছাড়ুন। ঢেউ ফিরলে ভেতরে যান বা নতুন ফাঁক দিয়ে বেরোন।',
    'নম্বর দেওয়া ছাপ থেকে সরুন।',
    '{key} চেপে ধরে মূর্তির চারপাশে হাঁটুন।',
    'দ্বিতীয় আঁচড় থামাতে শুধু হীরাটি ঘিরুন।',
    'শুরুর বিন্দুর কাছে রেখার দুই প্রান্ত জুড়ুন।',
    'রেখা না কেটে একটি মূর্তি ঘিরুন।',
    'জোড়া বলয় থেকে বেরোন!',
    'হাতের আঘাতের সময় রেখার ভেতরে থাকুন।',
    'হাত এড়িয়ে ঢেউয়ের ফাঁক দিয়ে যান।',
    'সিল পড়ার আগে ডোরাকাটা জায়গা ছাড়ুন!',
    'ঢেউ ফিরছে! ভেতরে যান বা নতুন ফাঁক দিয়ে বেরোন।',
    'রেখার ভেতর থেকে আক্রমণ করুন।',
    'দুজনকে একসঙ্গে ঘিরলে পরের ছাপ আটকাবে।',
  ],
  ur: [
    'آپ کی جیت محفوظ ہے۔ نمبروں والے نشانوں سے ہٹیں۔ تعامل کا بٹن دبائے رکھ کر کاغذی پیکر کے گرد چلیں اور لکیر کے سرے ملائیں۔ اس سے باس کو نقصان ہوگا اور اندر موجود سب لوگ ہاتھوں اور لہر سے بچیں گے۔ دو لوگوں کو اکٹھا بچانے سے اگلے نشان بھی وہیں رک جائیں گے۔ صرف ہیرے کے گرد لکیر کھینچنے سے دوسرا وار اور باقی نقلیں رک جائیں گی۔ بعد میں باس پناہ گاہ پر مہر لگائے گا۔ کسی کو نہ بچایا تو پہلے نشانوں پر مہر لگے گی۔ دھاری دار جگہ چھوڑ دیں۔ لہر لوٹے تو اندر آئیں یا نئے راستے سے گزریں۔',
    'نمبروں والے نشانوں سے ہٹیں۔',
    '{key} دبائے رکھ کر پیکر کے گرد چلیں۔',
    'دوسرا وار روکنے کے لیے صرف ہیرے کو گھیریں۔',
    'آغاز کے قریب لکیر کے سرے ملائیں۔',
    'لکیر کو کاٹے بغیر ایک پیکر کو گھیریں۔',
    'دہرے حلقوں سے نکلیں!',
    'ہاتھوں کے وار کے وقت لکیر کے اندر رہیں۔',
    'ہاتھوں سے بچیں اور لہر کے بیچ سے گزریں۔',
    'مہر لگنے سے پہلے دھاری دار جگہ چھوڑ دیں!',
    'لہر لوٹ رہی ہے! اندر آئیں یا نئے راستے سے گزریں۔',
    'لکیر کے اندر سے حملہ کریں۔',
    'دونوں کو گھیرنے سے اگلے نشان رک جاتے ہیں۔',
  ],
};
const words = (locale: string) => (Object.hasOwn(lines, locale) ? lines[locale] : lines.en);
export const pageGuide = (locale: string) => words(locale)[0];

export const writing = (q: Page, t: number) =>
  t >= q.start &&
  t < q.start + r.down &&
  (rescued(q) < (q.figures.length === 2 ? 3 : 1) || (q.blot && !q.trapped));
export function pageHint(
  locale: string,
  t: number,
  cues: readonly BossCue[],
  binding: string,
  p?: Vec & { pen?: Pen },
) {
  const [, move, draw, trap, close, retry, copy, hide, dodge, press, back, attack, carry] =
    words(locale);
  const q = cues.find((a): a is Page => a.kind === 'endless-page' && a.start <= t && t < a.until);
  const instruction = draw.replace('{key}', () => binding);
  if (!q) return instruction;
  const n = rescued(q),
    inside = !!p && sheltered(q, p);
  if (q.repeat && t >= q.start + r.down && t <= q.repeat) {
    if (n) return press;
    if (!p || q.prints.some((m) => !m.copy && distance(m, p) < r.stamp + 32)) return move;
  }
  if (q.reverse && t >= q.reverse - 6 && !inside) return back;
  if (
    !q.trapped &&
    q.prints.some((m) => m.copy && m.at >= t && (!p || distance(m, p) < r.stamp + 28))
  )
    return copy;
  if (t >= q.start + r.down) {
    if (inside) return pairCut(q) && t > q.until - 60 ? carry : attack;
    return n ? hide : dodge;
  }
  const pen = p?.pen?.page === q.id ? p.pen : undefined;
  if (pen?.issue) return pen.issue === 'blot' ? trap : retry;
  if (!q.trapped && t >= q.start + r.across - 19) return inside ? attack : n ? hide : dodge;
  if (pen?.points.length) return close;
  if (q.blot && !q.trapped && t < q.start + 94) return instruction + ' ' + trap;
  if (n) return inside ? attack : hide;
  return t < q.arrive ? move + ' ' + instruction : instruction;
}
