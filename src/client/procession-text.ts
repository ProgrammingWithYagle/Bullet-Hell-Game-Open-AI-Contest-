import type { BossCue } from '../shared/boss-director.ts';
import type { Vec } from '../shared/protocol.ts';
import { serviceBeamContact } from '../shared/service-director.ts';
import { processionSignals } from './procession-presentation.ts';

type Lines = [guide:string,forms:string,move:string,mark:string,attack:string,last:string];
const lines:Record<string,Lines> = {
  en: [
    'Leave the carpet before it strikes. Hits on the diamond bearer hurt the ruler. Drop that bearer to cancel the strike. Drop any bearer to lower the throne for 5 seconds, or wait for its 4-second rest.',
    'The carpet grows branches and crosses. In Brutal the first bearer strikes again. In Crazed the ruler adds a final strike that cannot be stopped.',
    'Off the carpet! Look for the check mark.', 'Hit the bearer inside the diamond!', 'Throne lowered. Hit the ruler!', 'Final strike! Leave the carpet.'],
  ar: [
    'اخرج من السجادة قبل الضربة. إصابة الحامل ذي المعيّن تؤذي الحاكم. أسقطه لإلغاء الضربة. أسقط أي حامل لينخفض العرش ٥ ثوانٍ أو انتظر استراحة من ٤ ثوانٍ.',
    'تتفرع السجادة وتتقاطع. في الوضع الوحشي يضرب الحامل الأول مجددًا. في الوضع المجنون يضيف الحاكم ضربة أخيرة لا يمكن إيقافها.',
    'غادر السجادة! ابحث عن علامة الصح.', 'أصب الحامل داخل المعيّن!', 'انخفض العرش. هاجم الحاكم!', 'ضربة أخيرة! غادر السجادة.'],
  bn: [
    'আঘাতের আগে গালিচা থেকে সরো। হীরকচিহ্নিত বাহককে আঘাত করলে শাসকেরও ক্ষতি হয়। তাকে ফেলে দিলে আঘাত থামে। যে কোনো বাহককে ফেললে সিংহাসন ৫ সেকেন্ড নামে। চাইলে ৪ সেকেন্ডের বিরতির জন্য অপেক্ষা করো।',
    'গালিচার শাখা বেরিয়ে পরস্পরকে ছেদ করে। Brutal-এ প্রথম বাহক ফের আঘাত করে। Crazed-এ শাসকের শেষ আঘাত থামানো যায় না।',
    'গালিচা ছাড়ো! টিকচিহ্ন দেখো।', 'হীরকচিহ্নিত বাহককে মারো!', 'সিংহাসন নেমেছে। শাসককে মারো!', 'শেষ আঘাত! গালিচা ছাড়ো।'],
  de: [
    'Verlass den Teppich vor dem Schlag. Treffer am Träger in der Raute schaden dem Herrscher. Fällt er, entfällt der Schlag. Fällt ein Träger, sinkt der Thron für 5 Sekunden. Du kannst auch die 4 Sekunden Rast abwarten.',
    'Der Teppich verzweigt und kreuzt sich. Auf Brutal schlägt der erste Träger erneut zu. Auf Crazed folgt ein unaufhaltsamer letzter Schlag des Herrschers.',
    'Runter vom Teppich! Such den Haken.', 'Triff den Träger in der Raute!', 'Thron unten. Triff den Herrscher!', 'Letzter Schlag! Verlass den Teppich.'],
  es: [
    'Sal de la alfombra antes del golpe. Atacar al portador del rombo daña al soberano. Derríbalo para cancelar el golpe. Si cae un portador, el trono baja 5 segundos. También puedes esperar el descanso de 4 segundos.',
    'La alfombra se ramifica y se cruza. En Brutal, el primer portador repite su ataque. En Crazed, el soberano da un golpe final imparable.',
    '¡Sal de la alfombra! Busca la marca ✓.', '¡Ataca al portador del rombo!', '¡Trono abajo! Ataca al soberano.', '¡Golpe final! Sal de la alfombra.'],
  fr: [
    'Quittez le tapis avant la frappe. Toucher le porteur dans le losange blesse le souverain. Abattez-le pour annuler la frappe. Si un porteur tombe, le trône descend pendant 5 secondes. Vous pouvez aussi attendre la pause de 4 secondes.',
    'Le tapis se ramifie et se croise. En Brutal, le premier porteur frappe à nouveau. En Crazed, le souverain porte un dernier coup impossible à interrompre.',
    'Sortez du tapis ! Cherchez la coche.', 'Visez le porteur dans le losange !', 'Trône abaissé. Visez le souverain !', 'Dernier coup ! Quittez le tapis.'],
  hi: [
    'वार से पहले कालीन से हटें। हीरे के निशान वाले वाहक को मारने से शासक को चोट लगती है। उसे गिराकर वार रोकें। किसी भी वाहक को गिराने पर सिंहासन ५ सेकंड के लिए नीचे आता है। आप ४ सेकंड के विराम का इंतज़ार भी कर सकते हैं।',
    'कालीन की शाखाएँ एक दूसरे को काटती हैं। Brutal में पहला वाहक फिर वार करता है। Crazed में शासक का आखिरी वार नहीं रोका जा सकता।',
    'कालीन से हटें! सही का निशान देखें।', 'हीरे के निशान वाले वाहक को मारें!', 'सिंहासन नीचे है। शासक पर वार करें!', 'अंतिम वार! कालीन से हटें।'],
  id: [
    'Keluar dari karpet sebelum serangan. Menyerang pengusung bertanda wajik melukai penguasa. Jatuhkan dia untuk membatalkan serangan. Jika pengusung mana pun jatuh, takhta turun selama 5 detik. Kamu juga bisa menunggu jeda 4 detik.',
    'Karpet bercabang dan bersilangan. Di Brutal, pengusung pertama menyerang lagi. Di Crazed, penguasa menambah serangan terakhir yang tak bisa dihentikan.',
    'Jauhi karpet! Cari tanda centang.', 'Bidik pengusung dalam wajik!', 'Takhta turun. Serang penguasa!', 'Serangan terakhir! Tinggalkan karpet.'],
  ja: [
    '攻撃前にじゅうたんから出よう。ひし形の担ぎ手への攻撃は君主にも届く。その担ぎ手を倒せば攻撃を阻止できる。誰か一人倒すと玉座が5秒間下がる。4秒間の休止を待ってもいい。',
    'じゅうたんは枝分かれして交差する。Brutalでは最初の担ぎ手が再び攻撃する。Crazedでは君主の阻止できない一撃が最後に加わる。',
    'じゅうたんを出てチェック印へ！', 'ひし形の担ぎ手を狙え！', '玉座が下がった。君主を狙え！', '最後の一撃！じゅうたんから出よう。'],
  ko: [
    '공격 전에 양탄자에서 벗어나세요. 마름모 안의 가마꾼을 치면 군주도 다칩니다. 그 가마꾼을 쓰러뜨리면 공격을 막습니다. 아무 가마꾼이나 쓰러뜨리면 왕좌가 5초간 내려갑니다. 4초간 쉬는 때를 기다려도 됩니다.',
    '양탄자가 갈라지고 교차합니다. Brutal에서는 첫 가마꾼이 다시 공격합니다. Crazed에서는 군주가 막을 수 없는 마지막 일격을 가합니다.',
    '양탄자 밖의 체크 표시로!', '마름모 안의 가마꾼을 노리세요!', '왕좌가 내려갔습니다. 군주를 치세요!', '마지막 일격! 양탄자를 벗어나세요.'],
  'pt-BR': [
    'Saia do tapete antes do golpe. Acertar o carregador no losango fere o soberano. Derrube esse carregador para cancelar o golpe. Se qualquer carregador cair, o trono baixa por 5 segundos. Você também pode esperar a pausa de 4 segundos.',
    'O tapete se divide e se cruza. Em Brutal, o primeiro carregador ataca de novo. Em Crazed, o soberano dá um golpe final que não pode ser interrompido.',
    'Saia do tapete! Procure o sinal ✓.', 'Mire no carregador do losango!', 'Trono baixo. Ataque o soberano!', 'Golpe final! Saia do tapete.'],
  ru: [
    'Уйдите с ковра до удара. Урон носильщику в ромбе передаётся правителю. Сбейте этого носильщика, чтобы сорвать удар. Если упадёт любой носильщик, трон опустится на 5 секунд. Можно дождаться привала на 4 секунды.',
    'Ковёр разветвляется, дорожки пересекаются. На Brutal первый носильщик бьёт снова. На Crazed правитель наносит последний удар, который нельзя прервать.',
    'Уйдите с ковра! Ищите галочку.', 'Бейте носильщика в ромбе!', 'Трон опущен. Бейте правителя!', 'Последний удар! Уйдите с ковра.'],
  ur: [
    'وار سے پہلے قالین سے ہٹیں۔ ہیرے کے نشان والے بردار کو مارنے سے حاکم کو بھی چوٹ لگتی ہے۔ اسے گرا کر وار روکیں۔ کسی بھی بردار کے گرنے سے تخت ۵ سیکنڈ کے لیے نیچے آتا ہے۔ آپ ۴ سیکنڈ کے وقفے کا انتظار بھی کر سکتے ہیں۔',
    'قالین کی شاخیں ایک دوسرے کو کاٹتی ہیں۔ Brutal میں پہلا بردار پھر وار کرتا ہے۔ Crazed میں حاکم کا آخری وار روکا نہیں جا سکتا۔',
    'قالین سے ہٹیں! درست کا نشان دیکھیں۔', 'ہیرے کے نشان والے بردار کو ماریں!', 'تخت نیچے ہے۔ حاکم پر وار کریں!', 'آخری وار! قالین سے ہٹیں۔'],
  'zh-Hans': [
    '落击前离开地毯。击中菱形内的轿夫也会伤到君主，击倒他可取消这一击。击倒任意轿夫，王座会降下5秒。也可以等队伍停下休息4秒。',
    '地毯会分岔、交叉。残暴形态下第一名轿夫会再次出击。狂乱形态下君主还会发动无法打断的最后一击。',
    '离开地毯！寻找对勾。', '瞄准菱形内的轿夫！', '王座已降下，攻击君主！', '最后一击！离开地毯。'],
  'zh-Hant': [
    '落擊前離開地毯。擊中菱形內的轎夫也會傷到君主，擊倒他可取消這一擊。擊倒任意轎夫，王座會降下5秒。也可以等隊伍停下休息4秒。',
    '地毯會分岔、交叉。殘暴形態下第一名轎夫會再次出擊。狂亂形態下君主還會發動無法打斷的最後一擊。',
    '離開地毯！尋找勾號。', '瞄準菱形內的轎夫！', '王座已降下，攻擊君主！', '最後一擊！離開地毯。'],
};

const words=(locale:string)=>Object.hasOwn(lines,locale)?lines[locale]:lines.en;
export function processionGuide(locale:string) {
  const [guide,forms]=words(locale);
  return guide+' '+forms;
}
export function processionHint(locale:string,now:number,cues:readonly BossCue[],player?:Vec) {
  const [,,move,mark,attack,last]=words(locale);
  const {order,walk}=processionSignals(cues,now);
  if (order && (!player || order.prints.some(p => p.carpets.some(line => serviceBeamContact(player,player,line,12)))))
    return order.style==='last-word' ? last : move;
  if (order?.bearer && now<order.at) return mark;
  if (walk && (now>=walk.restAt || now<walk.stoppedUntil)) return attack;
  return '';
}
