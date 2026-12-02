// Grammar topics, part 1: articles, nouns, adjectives, pronouns.
import { ex, formula, h, p, rule, table, tip, type GrammarSection } from '../grammar.ts';

export const ARTICLES: GrammarSection = {
  title: 'Артикли',
  icon: 'pricetag',
  topics: [
    {
      id: 'articles', title: 'Артикли: обзор', fr: 'Les articles', icon: 'pricetag', word: 'le · un · du',
      blocks: [
        p('Во французском почти каждое существительное стоит с артиклем. Артикль показывает род, число и то, известен ли предмет.'),
        table(['', 'м. р.', 'ж. р.', 'мн. ч.'],
          ['определённый', 'le (l\')', 'la (l\')', 'les'],
          ['неопределённый', 'un', 'une', 'des'],
          ['частичный', 'du (de l\')', 'de la (de l\')', '—']),
        rule('Определённый: предмет известен или единственный. Неопределённый: один из многих. Частичный: часть чего-то, что нельзя посчитать.'),
        ex(['le livre de Marie', 'книга Мари (та самая)'], ['un livre', 'какая-то книга'], ['du pain', 'хлеб (немного хлеба)']),
      ],
      quiz: [
        { q: '… soleil brille.', a: 'Le', o: ['Un', 'Du'], hint: 'Солнце одно, поэтому определённый артикль.' },
        { q: 'J\'ai … chat.', a: 'un', o: ['le', 'du'], hint: 'Какой-то кот, один из многих.' },
        { q: 'Je bois … eau.', a: 'de l\'', o: ['une', 'les'], hint: 'Вода не считается, а перед гласной du / de la превращаются в de l\'.' },
      ],
    },
    {
      id: 'definite-article', title: 'Определённый артикль', fr: 'L\'article défini', icon: 'bookmark', word: 'le · la · les',
      blocks: [
        table(['м. р.', 'ж. р.', 'мн. ч.'], ['le', 'la', 'les']),
        p('Перед гласной и немой h le и la сокращаются до l\': l\'ami, l\'école, l\'hôtel.'),
        h('Когда нужен'),
        rule('Предмет уже знаком или единственный в своём роде. Понятие в целом: люблю, ненавижу, предпочитаю. Страны, языки, дни недели в значении «каждый».'),
        ex(['La tour Eiffel est haute.', 'Эйфелева башня высокая.'], ['J\'aime le chocolat.', 'Я люблю шоколад (вообще).'], ['Le lundi, je travaille.', 'По понедельникам я работаю.'], ['Il parle le français.', 'Он говорит по-французски.']),
      ],
      quiz: [
        { q: 'J\'adore … musique.', a: 'la', o: ['une', 'de la'], hint: 'После глаголов любви и нелюбви понятие берётся в целом.' },
        { q: '… école est fermée.', a: 'L\'', o: ['La', 'Le'], hint: 'Перед гласной: l\'.' },
        { q: '… enfants jouent.', a: 'Les', o: ['Des', 'Le'] },
      ],
    },
    {
      id: 'indefinite-article', title: 'Неопределённый артикль', fr: 'L\'article indéfini', icon: 'help-circle', word: 'un · une · des',
      blocks: [
        table(['м. р.', 'ж. р.', 'мн. ч.'], ['un', 'une', 'des']),
        p('Ставится, когда предмет упоминается впервые или это «какой-то», «один из».'),
        ex(['C\'est un stylo.', 'Это ручка.'], ['Elle a une sœur.', 'У неё есть сестра.'], ['Il y a des pommes.', 'Есть яблоки.']),
        h('После отрицания'),
        rule('В отрицании un, une, des заменяются на de (d\' перед гласной).'),
        ex(['J\'ai une voiture.', 'У меня есть машина.'], ['Je n\'ai pas de voiture.', 'У меня нет машины.'], ['Il n\'y a pas d\'arbres.', 'Здесь нет деревьев.']),
        tip('С глаголом être артикль после отрицания не меняется: Ce n\'est pas un chat.'),
      ],
      quiz: [
        { q: 'Je n\'ai pas … frère.', a: 'de', o: ['un', 'des'], hint: 'После pas un / une / des становятся de.' },
        { q: 'C\'est … maison.', a: 'une', o: ['un', 'de'] },
        { q: 'Il y a … livres sur la table.', a: 'des', o: ['les', 'de'] },
      ],
    },
    {
      id: 'partitive-article', title: 'Частичный артикль', fr: 'L\'article partitif', icon: 'pie-chart', word: 'du · de la',
      blocks: [
        p('Показывает неопределённую часть того, что нельзя посчитать: еды, напитков, веществ, качеств.'),
        table(['м. р.', 'ж. р.', 'перед гласной'], ['du', 'de la', 'de l\'']),
        ex(['Je mange du pain.', 'Я ем хлеб.'], ['Elle boit de la limonade.', 'Она пьёт лимонад.'], ['Il faut de l\'argent.', 'Нужны деньги.'], ['Tu as du courage.', 'У тебя есть смелость.']),
        rule('В отрицании и после слов количества (beaucoup, peu, un kilo, une tasse) частичный артикль становится de.'),
        ex(['Je ne bois pas de café.', 'Я не пью кофе.'], ['beaucoup de sucre', 'много сахара'], ['une tasse de thé', 'чашка чая']),
      ],
      quiz: [
        { q: 'Je voudrais … fromage.', a: 'du', o: ['de la', 'un'] },
        { q: 'Elle ne mange pas … viande.', a: 'de', o: ['de la', 'la'], hint: 'После отрицания: de.' },
        { q: 'Un kilo … pommes.', a: 'de', o: ['des', 'du'], hint: 'После слов количества: de.' },
      ],
    },
    {
      id: 'contracted-article', title: 'Слитный артикль', fr: 'L\'article contracté', icon: 'git-merge', word: 'au · du',
      blocks: [
        p('Предлоги à и de сливаются с артиклями le и les в одно слово. С la и l\' слияния нет.'),
        table(['', 'le', 'la', 'l\'', 'les'], ['à', 'au', 'à la', 'à l\'', 'aux'], ['de', 'du', 'de la', 'de l\'', 'des']),
        formula('à', 'le', '= au'),
        formula('de', 'les', '= des'),
        ex(['Je vais au cinéma.', 'Я иду в кино.'], ['Il parle aux enfants.', 'Он говорит с детьми.'], ['Le livre du professeur', 'Книга преподавателя'], ['Elle revient de l\'école.', 'Она возвращается из школы.']),
      ],
      quiz: [
        { q: 'Nous allons … parc.', a: 'au', o: ['à le', 'du'], hint: 'à + le = au.' },
        { q: 'La voiture … voisins.', a: 'des', o: ['de les', 'aux'], hint: 'de + les = des.' },
        { q: 'Je pense … vacances.', a: 'aux', o: ['à les', 'des'] },
      ],
    },
  ],
};

export const NOUNS: GrammarSection = {
  title: 'Существительные',
  icon: 'cube',
  topics: [
    {
      id: 'nouns', title: 'Существительное', fr: 'Le nom', icon: 'cube', word: 'le / la',
      blocks: [
        p('У французских существительных два рода, мужской и женский, и два числа. Среднего рода нет. Род часто не совпадает с русским, поэтому слово лучше учить сразу с артиклем.'),
        h('Род по окончанию'),
        table(['обычно м. р.', 'обычно ж. р.'], ['-age: le voyage', '-tion: la nation'], ['-ment: le moment', '-té: la liberté'], ['-eau: le bateau', '-ette: la baguette'], ['-isme: le tourisme', '-ure: la voiture']),
        tip('Есть исключения: la plage, la page, l\'eau (ж. р.).'),
        h('Множественное число'),
        rule('Обычно добавляется -s, которое не читается. На слух число слышно по артиклю: le livre, les livres.'),
        table(['ед. ч.', 'мн. ч.', 'правило'], ['le bateau', 'les bateaux', '-eau → -eaux'], ['le journal', 'les journaux', '-al → -aux'], ['le jeu', 'les jeux', '-eu → -eux'], ['le nez', 'les nez', '-s, -x, -z не меняются']),
        ex(['un œil, des yeux', 'глаз, глаза']),
      ],
      quiz: [
        { q: 'Какого рода слово «voyage»?', a: 'мужского', o: ['женского'], hint: 'Слова на -age обычно мужского рода: le voyage.' },
        { q: 'Множественное число от «le cheval»', a: 'les chevaux', o: ['les chevals', 'les chevales'], hint: '-al → -aux.' },
        { q: 'Множественное число от «le gâteau»', a: 'les gâteaux', o: ['les gâteaus', 'les gâteau'] },
      ],
    },
  ],
};

export const ADJECTIVES: GrammarSection = {
  title: 'Прилагательные',
  icon: 'color-palette',
  topics: [
    {
      id: 'adjectives', title: 'Прилагательные', fr: 'Les adjectifs', icon: 'color-palette', word: 'petit · grand',
      blocks: [
        p('Прилагательное согласуется с существительным в роде и числе.'),
        table(['', 'ед. ч.', 'мн. ч.'], ['м. р.', 'petit', 'petits'], ['ж. р.', 'petite', 'petites']),
        h('Место'),
        rule('Обычно прилагательное стоит после существительного: une robe rouge, un film intéressant.'),
        p('Короткие частые прилагательные ставят перед существительным: beau, joli, bon, mauvais, grand, petit, jeune, vieux, nouveau.'),
        ex(['un grand jardin', 'большой сад'], ['une voiture noire', 'чёрная машина'], ['une jolie fille', 'красивая девушка']),
        h('beau, nouveau, vieux'),
        p('Перед мужским словом на гласную у них особая форма: bel, nouvel, vieil.'),
        ex(['un bel homme', 'красивый мужчина'], ['un nouvel ami', 'новый друг'], ['un vieil arbre', 'старое дерево']),
      ],
      quiz: [
        { q: 'une maison …', a: 'blanche', o: ['blanc', 'blancs'] },
        { q: 'un … appartement', a: 'bel', o: ['beau', 'belle'], hint: 'Перед гласной в мужском роде: bel.' },
        { q: 'Как правильно?', a: 'un livre intéressant', o: ['un intéressant livre'], hint: 'Длинные прилагательные стоят после существительного.' },
      ],
    },
    {
      id: 'feminine-adjectives', title: 'Женский род прилагательных', fr: 'Le féminin des adjectifs', icon: 'female', word: 'grand → grande',
      blocks: [
        rule('Основное правило: к мужской форме добавляется -e. Немая согласная на конце начинает читаться.'),
        ex(['grand → grande', 'большой → большая'], ['petit → petite', 'маленький → маленькая']),
        p('Если слово уже кончается на -e, оно не меняется: rouge, facile, jeune.'),
        h('Особые окончания'),
        table(['м. р.', 'ж. р.', 'пример'],
          ['-er', '-ère', 'cher → chère'],
          ['-f', '-ve', 'neuf → neuve'],
          ['-x', '-se', 'heureux → heureuse'],
          ['-el, -en, -on', '-elle, -enne, -onne', 'bon → bonne'],
          ['-eur', '-euse', 'menteur → menteuse'],
          ['-teur', '-trice', 'créateur → créatrice']),
        h('Запомнить'),
        table(['м. р.', 'ж. р.'], ['beau', 'belle'], ['nouveau', 'nouvelle'], ['vieux', 'vieille'], ['blanc', 'blanche'], ['long', 'longue'], ['gentil', 'gentille']),
      ],
      quiz: [
        { q: 'Женский род от «heureux»', a: 'heureuse', o: ['heureuxe', 'heureusse'] },
        { q: 'Женский род от «actif»', a: 'active', o: ['actife', 'activ'] },
        { q: 'Женский род от «vieux»', a: 'vieille', o: ['vieuse', 'vieuxe'] },
        { q: 'Женский род от «italien»', a: 'italienne', o: ['italiene', 'italien'] },
      ],
    },
    {
      id: 'comparison', title: 'Степени сравнения', fr: 'Les degrés de comparaison', icon: 'stats-chart', word: 'plus · moins',
      blocks: [
        h('Сравнительная степень'),
        table(['', 'формула'], ['больше', 'plus … que'], ['так же', 'aussi … que'], ['меньше', 'moins … que']),
        ex(['Paul est plus grand que Marc.', 'Поль выше Марка.'], ['Elle est aussi gentille que sa mère.', 'Она такая же добрая, как мама.'], ['Ce film est moins intéressant.', 'Этот фильм менее интересный.']),
        h('Превосходная степень'),
        formula('le / la / les', 'plus', 'прилагательное'),
        ex(['C\'est la plus belle ville.', 'Это самый красивый город.'], ['le moins cher', 'самый дешёвый']),
        h('Исключения'),
        table(['', 'сравн.', 'превосх.'], ['bon (хороший)', 'meilleur', 'le meilleur'], ['bien (хорошо)', 'mieux', 'le mieux'], ['mauvais (плохой)', 'pire', 'le pire']),
        tip('Нельзя сказать plus bon: только meilleur.'),
      ],
      quiz: [
        { q: 'Ce gâteau est … que l\'autre.', a: 'meilleur', o: ['plus bon', 'mieux'], hint: 'bon → meilleur.' },
        { q: 'Marie est … grande que Julie (так же).', a: 'aussi', o: ['plus', 'si'] },
        { q: 'C\'est … plus beau jour.', a: 'le', o: ['plus', 'un'] },
      ],
    },
    {
      id: 'demonstrative-adjectives', title: 'Указательные прилагательные', fr: 'Les adjectifs démonstratifs', icon: 'hand-left', word: 'ce · cette',
      blocks: [
        p('Значат «этот, эта, эти» и стоят вместо артикля.'),
        table(['м. р.', 'м. р. перед гласной', 'ж. р.', 'мн. ч.'], ['ce', 'cet', 'cette', 'ces']),
        ex(['ce livre', 'эта книга'], ['cet homme', 'этот мужчина'], ['cette table', 'этот стол'], ['ces enfants', 'эти дети']),
        rule('Частицы -ci и -là уточняют: ближе или дальше. Ce livre-ci, ce livre-là.'),
      ],
      quiz: [
        { q: '… arbre est vieux.', a: 'Cet', o: ['Ce', 'Cette'], hint: 'Мужской род, начинается с гласной: cet.' },
        { q: '… fleurs sont belles.', a: 'Ces', o: ['Cettes', 'Ce'] },
        { q: '… semaine', a: 'cette', o: ['ce', 'cet'] },
      ],
    },
    {
      id: 'possessive-adjectives', title: 'Притяжательные прилагательные', fr: 'Les adjectifs possessifs', icon: 'key', word: 'mon · ma · mes',
      blocks: [
        p('Отвечают на вопрос «чей?» и согласуются с предметом, а не с хозяином.'),
        table(['', 'м. р.', 'ж. р.', 'мн. ч.'],
          ['je', 'mon', 'ma', 'mes'],
          ['tu', 'ton', 'ta', 'tes'],
          ['il / elle', 'son', 'sa', 'ses'],
          ['nous', 'notre', 'notre', 'nos'],
          ['vous', 'votre', 'votre', 'vos'],
          ['ils / elles', 'leur', 'leur', 'leurs']),
        rule('Перед женским словом на гласную ma, ta, sa меняются на mon, ton, son: mon amie, son école.'),
        ex(['son frère', 'его / её брат'], ['sa mère', 'его / её мама'], ['leurs enfants', 'их дети']),
      ],
      quiz: [
        { q: 'C\'est … amie Léa.', a: 'mon', o: ['ma', 'mes'], hint: 'Перед гласной в женском роде: mon.' },
        { q: 'Ils aiment … maison.', a: 'leur', o: ['leurs', 'son'] },
        { q: 'Tu as … clés ?', a: 'tes', o: ['ton', 'ta'] },
      ],
    },
  ],
};

export const PRONOUNS: GrammarSection = {
  title: 'Местоимения',
  icon: 'people',
  topics: [
    {
      id: 'pronouns', title: 'Личные местоимения', fr: 'Les pronoms personnels', icon: 'people', word: 'je · me · moi',
      blocks: [
        p('Личные местоимения меняют форму в зависимости от роли в предложении.'),
        table(['подлежащее', 'прямое доп.', 'косвенное доп.'],
          ['je', 'me', 'me'], ['tu', 'te', 'te'], ['il / elle', 'le / la', 'lui'], ['nous', 'nous', 'nous'], ['vous', 'vous', 'vous'], ['ils / elles', 'les', 'leur']),
        rule('Местоимение-дополнение стоит перед глаголом: Je le vois. Je lui parle.'),
        h('y и en'),
        p('y заменяет место или à + предмет. en заменяет de + существительное или количество.'),
        ex(['Tu vas à Paris ? Oui, j\'y vais.', 'Ты едешь в Париж? Да, еду туда.'], ['Tu veux du thé ? Oui, j\'en veux.', 'Хочешь чаю? Да, хочу.']),
        tip('В отрицании: Je ne le vois pas.'),
      ],
      quiz: [
        { q: 'Tu connais Marie ? Oui, je … connais.', a: 'la', o: ['lui', 'le'], hint: 'Прямое дополнение женского рода: la.' },
        { q: 'Tu écris à tes parents ? Oui, je … écris.', a: 'leur', o: ['les', 'lui'], hint: 'écrire à: косвенное, мн. ч.: leur.' },
        { q: 'Tu as des frères ? Oui, j\'… ai deux.', a: 'en', o: ['y', 'les'] },
      ],
    },
    {
      id: 'stressed-pronouns', title: 'Ударные местоимения', fr: 'Les pronoms toniques', icon: 'megaphone', word: 'moi · toi',
      blocks: [
        table(['je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles'], ['moi', 'toi', 'lui', 'elle', 'nous', 'vous', 'eux', 'elles']),
        h('Когда нужны'),
        rule('Для выделения, после предлогов, после c\'est, в коротких ответах и при сравнении.'),
        ex(['Moi, je reste.', 'Я-то остаюсь.'], ['Il vient avec moi.', 'Он идёт со мной.'], ['C\'est lui.', 'Это он.'], ['Et toi ?', 'А ты?'], ['Elle est plus grande que lui.', 'Она выше его.']),
      ],
      quiz: [
        { q: 'Ce cadeau est pour …', a: 'toi', o: ['tu', 'te'], hint: 'После предлога: ударная форма.' },
        { q: '… , je préfère le thé.', a: 'Moi', o: ['Je', 'Me'] },
        { q: 'Je pars avec … (с ними, м. р.).', a: 'eux', o: ['ils', 'leur'] },
      ],
    },
    {
      id: 'demonstrative-pronouns', title: 'Указательные местоимения', fr: 'Les pronoms démonstratifs', icon: 'arrow-redo', word: 'celui · celle',
      blocks: [
        p('Заменяют существительное, чтобы не повторять его: «тот, та, те».'),
        table(['', 'ед. ч.', 'мн. ч.'], ['м. р.', 'celui', 'ceux'], ['ж. р.', 'celle', 'celles']),
        rule('Сами по себе не стоят: после них идёт -ci / -là, de или qui / que.'),
        ex(['Quel livre ? Celui-ci.', 'Какая книга? Вот эта.'], ['la voiture de Paul et celle de Marie', 'машина Поля и машина Мари'], ['Ceux qui travaillent réussissent.', 'Те, кто работает, добиваются успеха.']),
        h('ce, ça, cela'),
        p('Не изменяются и указывают на мысль или ситуацию: C\'est vrai. Ça va. Cela m\'étonne.'),
      ],
      quiz: [
        { q: 'Ma robe et … de ma sœur.', a: 'celle', o: ['celui', 'cette'] },
        { q: 'Tes livres ou … de Paul ?', a: 'ceux', o: ['celles', 'ces'] },
        { q: 'Quel gâteau tu veux ? …-là.', a: 'Celui', o: ['Ce', 'Cela'] },
      ],
    },
    {
      id: 'possessive-pronouns', title: 'Притяжательные местоимения', fr: 'Les pronoms possessifs', icon: 'wallet', word: 'le mien',
      blocks: [
        p('Заменяют «мой + предмет» одним словом: мой, твой, наш. Всегда с артиклем.'),
        table(['', 'м. р.', 'ж. р.', 'мн. м. р.', 'мн. ж. р.'],
          ['мой', 'le mien', 'la mienne', 'les miens', 'les miennes'],
          ['твой', 'le tien', 'la tienne', 'les tiens', 'les tiennes'],
          ['его / её', 'le sien', 'la sienne', 'les siens', 'les siennes'],
          ['наш', 'le nôtre', 'la nôtre', 'les nôtres', 'les nôtres'],
          ['ваш', 'le vôtre', 'la vôtre', 'les vôtres', 'les vôtres'],
          ['их', 'le leur', 'la leur', 'les leurs', 'les leurs']),
        ex(['C\'est ton stylo ? Non, le mien est bleu.', 'Это твоя ручка? Нет, моя синяя.'], ['Ta maison est grande, la nôtre est petite.', 'Твой дом большой, наш маленький.']),
        tip('Слитный артикль сохраняется: Je pense aux miens.'),
      ],
      quiz: [
        { q: 'Ce n\'est pas ma clé, c\'est …', a: 'la tienne', o: ['le tien', 'la tien'] },
        { q: 'Nos enfants et … (их)', a: 'les leurs', o: ['leurs', 'les leur'] },
        { q: 'Ton vélo est rouge, … est noir (мой).', a: 'le mien', o: ['la mienne', 'mon'] },
      ],
    },
  ],
};
