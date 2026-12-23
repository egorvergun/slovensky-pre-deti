// Vstavané témy. Zápis slova: "slabiky|preklad|súbor".
const topic = (slug, sk, uk, color, words) => ({
  slug, sk, uk, color,
  words: words.map((line) => {
    const [syllables, translation, image] = line.split('|');
    return { sk: syllables.replaceAll('-', ''), uk: translation, syllables, image: `/slova/${image}` };
  }),
});

export const BUILTIN_TOPICS = [
  topic('zvierata', 'Zvieratá', 'Тварини', 'green', [
    'mač-ka|кіт|cat.webp', 'pes|пес|dog.webp', 'vták|птах|bird.webp', 'ry-ba|риба|fish.webp',
    'lev|лев|lion.webp', 'ti-ger|тигр|tiger.webp', 'slon|слон|elephant.webp', 'o-pi-ca|мавпа|monkey.webp',
    'za-jac|заєць|rabbit.webp', 'med-veď|ведмідь|bear.webp',
  ]),
  topic('farby', 'Farby', 'Кольори', 'purple', [
    'čer-ve-ný|червоний|color-red.svg', 'mod-rý|синій|color-blue.svg', 'žl-tý|жовтий|color-yellow.svg',
    'ze-le-ný|зелений|color-green.svg', 'o-ran-žo-vý|помаранчевий|color-orange.svg', 'si-vý|сірий|color-gray.svg',
    'ru-žo-vý|рожевий|color-pink.svg', 'hne-dý|коричневий|color-brown.svg', 'čier-ny|чорний|color-black.svg',
    'bie-ly|білий|color-white.svg',
  ]),
  topic('cisla', 'Čísla', 'Числа', 'red', [
    'je-den|один|num-1.svg', 'dva|два|num-2.svg', 'tri|три|num-3.svg', 'šty-ri|чотири|num-4.svg',
    'päť|п’ять|num-5.svg', 'šesť|шість|num-6.svg', 'se-dem|сім|num-7.svg', 'o-sem|вісім|num-8.svg',
    'de-väť|дев’ять|num-9.svg', 'de-sať|десять|num-10.svg',
  ]),
  topic('ovocie', 'Ovocie', 'Фрукти', 'orange', [
    'ja-bl-ko|яблуко|apple.webp', 'ba-nán|банан|banana.webp', 'če-reš-ňa|черешня|cherry.webp',
    'hroz-no|виноград|grape.webp', 'cit-rón|лимон|lemon.webp', 'po-ma-ranč|апельсин|orange.webp',
    'bros-ky-ňa|персик|peach.webp', 'hruš-ka|груша|pear.webp', 'a-na-nás|ананас|pineapple.webp',
    'me-lón|кавун|watermelon.webp',
  ]),
  topic('zelenina', 'Zelenina', 'Овочі', 'teal', [
    'mrk-va|морква|carrot.webp', 'pa-ra-daj-ka|помідор|tomato.webp', 'u-hor-ka|огірок|cucumber.webp',
    'ze-miak|картопля|potato.webp', 'pap-ri-ka|перець|pepper.webp', 'ci-bu-ľa|цибуля|onion.webp',
    'ces-nak|часник|garlic.webp', 'bro-ko-li-ca|броколі|broccoli.webp', 'ka-pus-ta|капуста|cabbage.webp',
    'tek-vi-ca|гарбуз|pumpkin.webp',
  ]),
  topic('doprava', 'Doprava', 'Транспорт', 'blue', [
    'au-to|автомобіль|car.webp', 'au-to-bus|автобус|bus.webp', 'bi-cy-kel|велосипед|bicycle.webp',
    'vlak|поїзд|train.webp', 'lie-tad-lo|літак|plane.webp', 'loď|човен|boat.webp',
    'mo-tor-ka|мотоцикл|motorcycle.webp', 'ná-klad-né au-to|вантажівка|truck.svg',
    'e-lek-trič-ka|трамвай|tram.svg', 'met-ro|метро|subway.webp',
  ]),
  topic('naradie', 'Náradie', 'Інструменти', 'slate', [
    'kla-di-vo|молоток|hammer.webp', 'skrut-ko-vač|викрутка|screwdriver.webp', 'kľúč|гайковий ключ|wrench.webp',
    'klieš-te|плоскогубці|pliers.webp', 'pí-la|пилка|saw.webp', 'vŕ-tač-ka|дриль|drill.webp',
    'me-ra-cia pás-ka|рулетка|tape_measure.webp', 'vo-do-vá-ha|рівень|level.webp',
    'dla-to|долото|chisel.webp', 'se-ke-ra|сокира|axe.webp',
  ]),
];
