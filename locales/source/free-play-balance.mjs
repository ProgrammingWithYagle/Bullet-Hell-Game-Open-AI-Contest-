import { wickDescription } from '../../content/source/free-play-balance.mjs';

const coverage = {
  en: 'Ranged volleys share their damage across the extra projectile. Sword cuts can hit one more ordinary enemy.',
  'zh-Hans': '远程齐射会在所有弹体之间分配伤害，包括新增的一发。剑斩可以多命中一个普通敌人。',
  'zh-Hant': '遠程齊射會在所有彈體之間分配傷害，包括新增的一發。劍斬可以多命中一個普通敵人。',
  ja: '遠距離武器は追加の弾を含めて一斉射撃のダメージを分配する。剣の斬撃は通常の敵にさらに1体当たる。',
  es: 'Las salvas a distancia reparten el daño entre todos los proyectiles, incluido el adicional. La espada puede alcanzar a un enemigo común más.',
  fr: 'Les salves à distance répartissent leurs dégâts entre tous les projectiles, y compris le projectile ajouté. L’épée peut toucher un ennemi ordinaire de plus.',
  de: 'Fernkampfsalven verteilen ihren Schaden auf alle Geschosse, auch auf das zusätzliche. Schwerthiebe können einen weiteren gewöhnlichen Gegner treffen.',
  'pt-BR': 'As salvas à distância dividem o dano entre todos os projéteis, incluindo o adicional. Golpes de espada podem atingir mais um inimigo comum.',
  ru: 'Урон залпа делится между всеми снарядами, включая дополнительный. Удар мечом может задеть ещё одного обычного врага.',
  hi: 'दूर से किए गए हमले का कुल नुकसान सभी प्रक्षेप्यों में बँटता है, अतिरिक्त प्रक्षेप्य में भी। तलवार का वार एक और सामान्य दुश्मन को लग सकता है।',
  ar: 'يتوزع ضرر الدفعة بعيدة المدى على جميع المقذوفات، بما فيها المقذوف الإضافي. ويمكن لضربة السيف إصابة عدو عادي إضافي.',
  bn: 'দূরপাল্লার এক দফা আক্রমণের ক্ষতি অতিরিক্ত প্রক্ষেপণসহ সব প্রক্ষেপণের মধ্যে ভাগ হয়। তলোয়ারের কোপ আরও একজন সাধারণ শত্রুকে আঘাত করতে পারে।',
  id: 'Tembakan jarak jauh membagi daya rusak ke semua proyektil, termasuk proyektil tambahan. Tebasan pedang dapat mengenai satu musuh biasa lagi.',
  ur: 'دور سے کی گئی یلغار کا نقصان تمام گولوں میں تقسیم ہوتا ہے، اضافی گولے میں بھی۔ تلوار کا وار ایک اور عام دشمن کو لگ سکتا ہے۔',
  ko: '원거리 일제 사격의 피해량은 추가 발사체를 포함한 모든 발사체에 나뉩니다. 검격은 일반 적을 한 명 더 맞힐 수 있습니다.',
};

export const freePlayBalanceMessages = locale => ({
  'skill.alchemist-short-wick-1.description': wickDescription,
  'pathway.alchemist-short-wick-1.summary': wickDescription,
  'ui.ironRain.coverage': coverage[locale],
});
