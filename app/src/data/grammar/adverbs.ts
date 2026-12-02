// Adverbs.
import { ex, formula, h, list, p, rule, tip, type GrammarSection } from '../../grammar.ts';

export const ADVERBS: GrammarSection = {
  title: 'Наречия',
  icon: 'speedometer',
  topics: [
    {
      id: 'adverbs', title: 'Наречия', fr: 'Les adverbes', icon: 'speedometer', word: 'vite · bien',
      blocks: [
        p('Наречие уточняет глагол, прилагательное или другое наречие и отвечает на вопросы как? где? когда? сколько? Оно не изменяется.'),
        h('Три вида по форме'),
        list(['простые', 'hier, ici, maintenant, bien'], ['составные', 'tout à coup, au fur et à mesure, jusque-là'], ['на -ment', 'lentement, rapidement']),
        h('Наречия образа действия на -ment'),
        formula('прилагательное ж. р.', '-ment'),
        ex(['courageuse → courageusement', 'отважно'], ['claire → clairement', 'ясно'], ['heureuse → heureusement', 'к счастью'], ['lente → lentement', 'медленно']),
        h('Особые случаи'),
        list(
          ['прилагательное на -é, -i, -u: от мужского рода', 'vrai → vraiment, poli → poliment, absolu → absolument (но gaiement)'],
          ['иногда û', 'assidu → assidûment, continu → continûment'],
          ['иногда é перед -ment', 'précis → précisément, profond → profondément, énorme → énormément, aveugle → aveuglément'],
          ['-ant → -amment', 'brillant → brillamment, courant → couramment'],
          ['-ent → -emment', 'évident → évidemment, prudent → prudemment (но lent → lentement)'],
          ['от старых форм', 'bref → brièvement, gentil → gentiment'],
        ),
        p('Без -ment: bien, mal, mieux, ainsi, plutôt, volontiers, vite. Некоторые прилагательные работают как наречия: parler haut, voir clair, coûter cher.'),
        h('Виды по смыслу'),
        list(
          ['места', 'ici, là, ailleurs, partout, dedans, dehors, devant, derrière, loin, près'],
          ['времени', 'aujourd\'hui, hier, demain, maintenant, alors, déjà, encore, toujours, souvent, parfois, jamais, bientôt, tard, tôt'],
          ['количества и степени', 'beaucoup, peu, assez, trop, très, si, tant, autant, plus, moins, presque'],
          ['последовательности', 'd\'abord, puis, ensuite, enfin, finalement, donc'],
          ['утверждения', 'oui, si, certainement, bien sûr, certes, vraiment'],
          ['отрицания', 'non, ne … pas, ne … jamais, nullement'],
          ['сомнения', 'peut-être, probablement, sans doute, apparemment'],
        ),
        h('Место в предложении'),
        list(
          ['перед прилагательным или наречием', 'C\'est terriblement cher. Il parle très vite.'],
          ['после глагола в простом времени', 'Il voyage volontiers.'],
          ['в сложном времени — между avoir / être и причастием', 'J\'ai bien dormi. Elle a beaucoup travaillé.'],
          ['с инфинитивом — перед ним', 'Je vais immédiatement te faire un café.'],
          ['ко всей фразе — в начале или в конце', 'Malheureusement, il est parti.'],
          ['времени и места — в начале или в конце', 'Hier, il a plu.'],
        ),
        rule('Не путайте наречие bien (хорошо) и прилагательное bon (хороший): Il chante bien. C\'est un bon chanteur.'),
        tip('Перед существительным количество передаётся через de: beaucoup de livres, peu de temps.'),
      ],
      quiz: [
        { q: 'rapide → …', a: 'rapidement', o: ['rapidment', 'rapidamment'] },
        { q: 'prudent → …', a: 'prudemment', o: ['prudentment', 'prudamment'], hint: '-ent → -emment.' },
        { q: 'Elle chante …', a: 'bien', o: ['bon', 'bonne'], hint: 'Глагол уточняет наречие bien, не прилагательное bon.' },
        { q: 'vrai → …', a: 'vraiment', o: ['vraiement', 'vraiamment'] },
        { q: 'J\'ai … dormi.', a: 'bien', o: ['bon', 'bonne'] },
        { q: 'Il a … de travail.', a: 'beaucoup', o: ['très', 'bien'] },
      ],
    },
  ],
};
