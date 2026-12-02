// Grammar topics, part 3: adverbs, prepositions, numbers.
import { ex, formula, h, p, rule, table, tip, type GrammarSection } from '../grammar.ts';

export const ADVERBS: GrammarSection = {
  title: 'Наречия',
  icon: 'speedometer',
  topics: [
    {
      id: 'adverbs', title: 'Наречия', fr: 'Les adverbes', icon: 'speedometer', word: 'vite · bien',
      blocks: [
        p('Наречие уточняет глагол, прилагательное или другое наречие: как, когда, где, сколько. Оно не изменяется.'),
        table(['вопрос', 'примеры'], ['как?', 'bien, mal, vite'], ['когда?', 'aujourd\'hui, demain, souvent'], ['где?', 'ici, là, partout'], ['сколько?', 'beaucoup, peu, trop']),
        h('Наречия на -ment'),
        formula('прилагательное ж. р.', '-ment'),
        ex(['lente → lentement', 'медленно'], ['heureuse → heureusement', 'к счастью']),
        rule('Если прилагательное кончается на гласную, берут мужской род: vrai → vraiment, poli → poliment. -ant → -amment, -ent → -emment.'),
        ex(['courant → couramment', 'бегло'], ['évident → évidemment', 'очевидно']),
        h('Место'),
        p('Обычно сразу после глагола. В сложных временах короткие наречия стоят между avoir / être и причастием.'),
        ex(['Il parle bien.', 'Он хорошо говорит.'], ['J\'ai bien dormi.', 'Я хорошо выспался.']),
      ],
      quiz: [
        { q: 'rapide → …', a: 'rapidement', o: ['rapidment', 'rapidamment'] },
        { q: 'prudent → …', a: 'prudemment', o: ['prudentment', 'prudamment'], hint: '-ent → -emment.' },
        { q: 'Elle chante …', a: 'bien', o: ['bon', 'bonne'], hint: 'Глагол уточняет наречие bien, не прилагательное bon.' },
      ],
    },
  ],
};

export const PREPOSITIONS: GrammarSection = {
  title: 'Предлоги',
  icon: 'navigate',
  topics: [
    {
      id: 'prepositions', title: 'Предлоги', fr: 'Les prépositions', icon: 'navigate', word: 'à · de · en',
      blocks: [
        p('Предлоги связывают слова и показывают место, время, направление.'),
        h('Место'),
        table(['предлог', 'значение'], ['dans', 'в, внутри'], ['sur', 'на'], ['sous', 'под'], ['devant', 'перед'], ['derrière', 'за, позади'], ['entre', 'между'], ['chez', 'у кого-то, к кому-то']),
        ex(['Le chat est sous la table.', 'Кот под столом.'], ['Je vais chez le médecin.', 'Я иду к врачу.']),
        h('Города и страны'),
        rule('Города: à. Страны женского рода и на гласную: en. Мужского рода: au. Во множественном числе: aux.'),
        ex(['à Paris', 'в Париже'], ['en France', 'во Франции'], ['au Canada', 'в Канаде'], ['aux États-Unis', 'в США']),
        h('Время'),
        table(['предлог', 'пример'], ['à', 'à 8 heures'], ['en', 'en mai, en 2026, en été'], ['pendant', 'pendant les vacances'], ['depuis', 'depuis deux ans'], ['dans', 'dans une heure']),
        tip('Весной: au printemps, а остальные времена года с en.'),
      ],
      quiz: [
        { q: 'J\'habite … Italie.', a: 'en', o: ['au', 'à'] },
        { q: 'Il travaille … Japon.', a: 'au', o: ['en', 'à'] },
        { q: 'Je reviens … une semaine (через неделю).', a: 'dans', o: ['depuis', 'pendant'] },
        { q: 'Je dîne … mes parents.', a: 'chez', o: ['à', 'dans'] },
      ],
    },
    {
      id: 'de', title: 'Предлог de', fr: 'La préposition de', icon: 'link', word: 'de',
      blocks: [
        p('Самый частый предлог. По-русски часто передаётся падежом.'),
        table(['значение', 'пример'],
          ['откуда', 'Je viens de Lyon.'],
          ['чей', 'le livre de Pierre'],
          ['из чего, какой', 'une tasse de thé, un cours de français'],
          ['количество', 'beaucoup de gens'],
          ['после глаголов', 'Il a décidé de partir.']),
        rule('Перед гласной de сокращается до d\'. С артиклями le и les сливается: du, des.'),
        ex(['Je parle du film.', 'Я говорю о фильме.'], ['Il sort d\'ici.', 'Он выходит отсюда.'], ['J\'ai besoin de toi.', 'Ты мне нужен.']),
      ],
      quiz: [
        { q: 'Le vélo … mon frère.', a: 'de', o: ['à', 'en'] },
        { q: 'Je viens … Espagne.', a: 'd\'', o: ['de', 'en'] },
        { q: 'J\'ai oublié … fermer la porte.', a: 'de', o: ['à', 'pour'] },
      ],
    },
    {
      id: 'en', title: 'Слово en', fr: 'En', icon: 'git-compare', word: 'en',
      blocks: [
        p('en бывает предлогом и местоимением.'),
        h('Предлог'),
        table(['значение', 'пример'], ['страна ж. р.', 'en France'], ['месяц, год, сезон', 'en juillet, en 2025, en hiver'], ['транспорт', 'en voiture, en train'], ['материал', 'une table en bois'], ['язык', 'en français'], ['за сколько', 'en deux heures']),
        tip('Пешком и на велосипеде: à pied, à vélo.'),
        h('Местоимение'),
        rule('Заменяет de + существительное или слово с количеством. Стоит перед глаголом.'),
        ex(['Tu as du pain ? Oui, j\'en ai.', 'У тебя есть хлеб? Да, есть.'], ['Combien d\'enfants ? J\'en ai trois.', 'Сколько детей? У меня их трое.'], ['Il en parle souvent.', 'Он часто об этом говорит.']),
        h('Деепричастие'),
        formula('en', 'основа nous', '-ant'),
        ex(['Il chante en travaillant.', 'Он поёт, работая.']),
      ],
      quiz: [
        { q: 'Je vais au travail … bus.', a: 'en', o: ['à', 'dans'] },
        { q: 'Tu veux des fraises ? Oui, j\'… veux.', a: 'en', o: ['y', 'les'] },
        { q: 'Une bague … or.', a: 'en', o: ['de la', 'à'] },
      ],
    },
  ],
};

export const NUMBERS: GrammarSection = {
  title: 'Числительные',
  icon: 'calculator',
  topics: [
    {
      id: 'numbers', title: 'Числа', fr: 'Les nombres', icon: 'calculator', word: '1 · 20 · 100',
      blocks: [
        table(['', '', '', ''],
          ['1 un', '2 deux', '3 trois', '4 quatre'],
          ['5 cinq', '6 six', '7 sept', '8 huit'],
          ['9 neuf', '10 dix', '11 onze', '12 douze'],
          ['13 treize', '14 quatorze', '15 quinze', '16 seize'],
          ['17 dix-sept', '18 dix-huit', '19 dix-neuf', '20 vingt']),
        h('Десятки'),
        table(['', ''], ['30 trente', '40 quarante'], ['50 cinquante', '60 soixante'], ['70 soixante-dix', '80 quatre-vingts'], ['90 quatre-vingt-dix', '100 cent']),
        rule('После 60 счёт идёт двадцатками: 70 = 60 + 10, 80 = 4 × 20, 90 = 4 × 20 + 10.'),
        ex(['21 vingt et un', ''], ['71 soixante et onze', ''], ['85 quatre-vingt-cinq', ''], ['99 quatre-vingt-dix-neuf', '']),
        tip('et ставится только с 1 и 11 (21, 31 … 71), но не в 81 и 91.'),
        h('Большие'),
        table(['', ''], ['1 000', 'mille'], ['2 000', 'deux mille'], ['1 000 000', 'un million']),
      ],
      quiz: [
        { q: '75', a: 'soixante-quinze', o: ['septante-cinq', 'soixante-cinq'] },
        { q: '92', a: 'quatre-vingt-douze', o: ['quatre-vingt-deux', 'nonante-deux'] },
        { q: '81', a: 'quatre-vingt-un', o: ['quatre-vingt-et-un', 'huitante-un'], hint: 'В 81 нет et.' },
        { q: '17', a: 'dix-sept', o: ['sept-dix', 'dix-six'] },
      ],
    },
    {
      id: 'numerals', title: 'Порядковые и даты', fr: 'Ordinaux et dates', icon: 'calendar', word: 'premier',
      blocks: [
        h('Порядковые'),
        formula('число', '-ième'),
        ex(['deux → deuxième', 'второй'], ['trois → troisième', 'третий'], ['neuf → neuvième', 'девятый'], ['cinq → cinquième', 'пятый']),
        rule('Первый — premier / première. Немое e перед -ième выпадает: quatre → quatrième.'),
        h('Даты'),
        p('В датах используют обычные числа, кроме первого числа.'),
        ex(['le 1er mai (le premier mai)', '1 мая'], ['le 14 juillet', '14 июля'], ['en 2026 (deux mille vingt-six)', 'в 2026 году']),
        h('Время'),
        ex(['Il est trois heures.', 'Три часа.'], ['Il est midi et demi.', 'Половина первого.'], ['Il est huit heures moins le quart.', 'Без четверти восемь.']),
      ],
      quiz: [
        { q: 'Третий: …', a: 'troisième', o: ['troisème', 'troisiéme'] },
        { q: '1 января: le … janvier', a: 'premier', o: ['un', 'unième'] },
        { q: 'Четвёртый: …', a: 'quatrième', o: ['quatreième', 'quatrème'] },
      ],
    },
  ],
};
