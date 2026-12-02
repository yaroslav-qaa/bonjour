// «Учебник», main course: lessons 17-29. Topics follow the book; rules, texts and exercises are our own.
import { g } from './lessonTypes.ts';
import { R, choose, order, type, type BookLesson } from './bookTypes.ts';

export const BOOK_MAIN: BookLesson[] = [
  {
    n: 17,
    rules: [
      R('Месяцы и времена года', 'С месяцами: en или au mois de. Весной — au printemps, остальные сезоны с en: en été, en automne, en hiver.', [
        ['en juillet, au mois de juillet', 'в июле'], ['au printemps, en hiver', 'весной, зимой'],
      ]),
      R('Даты', 'Дата: le + количественное числительное + месяц. Только первое число — le premier.', [
        ['le quatorze juillet', 'четырнадцатое июля'], ['le premier mai', 'первое мая'],
      ]),
      R('Год', 'Год читается как обычное число, обычно с en.', [
        ['en mille neuf cent quatre-vingt-neuf', 'в 1989 году'], ['en deux mille vingt-six', 'в 2026 году'],
      ]),
      R('Вопрос к подлежащему', "Лицо: qui или qui est-ce qui. Предмет: qu'est-ce qui.", [
        ['Qui chante?', 'Кто поёт?'], ["Qu'est-ce qui illumine la ville?", 'Что освещает город?'],
      ]),
      R("C'est ... qui", "Оборот выделяет подлежащее: «именно ...».", [
        ["C'est Paul qui chante.", 'Это Поль поёт.'],
      ]),
      R('Глаголы на -endre, -ondre и voir', "attendre: j'attends, il attend, nous attendons, ils attendent (в 3-м л. ед. ч. нет окончания). voir: je vois, nous voyons, ils voient.", [
        ['Il répond à la question.', 'Он отвечает на вопрос.'], ['Nous voyons le défilé.', 'Мы смотрим парад.'],
      ]),
    ],
    text: {
      title: 'Национальный праздник',
      lines: [['Le 14 juillet, c\'est la fête nationale.', '14 июля — национальный праздник.'], ['La veille, tout le monde danse dans les rues.', 'Накануне все танцуют на улицах.'], ['Le matin, il y a un défilé militaire.', 'Утром проходит военный парад.'], ['Le soir, on voit le feu d\'artifice.', 'Вечером смотрят фейерверк.'], ['Partout on entend des chansons.', 'Повсюду слышны песни.']],
    },
    exercises: [
      choose('Предлог с месяцами и сезонами', [
        g('___ juillet', 'en', ['au', 'à']),
        g('___ printemps', 'au', ['en', 'à']),
        g('___ hiver', 'en', ['au', 'à']),
        g('___ mois de mai', 'au', ['en', 'à']),
      ]),
      type('Напишите дату', [
        ['14.07 → le ___ juillet', 'quatorze'],
        ['01.05 → le ___ mai', 'premier'],
        ['20.03 → le ___ mars', 'vingt'],
      ]),
      choose('Qui или qu\'est-ce qui?', [
        g('___ chante dans la rue? — Les jeunes.', 'Qui', ["Qu'est-ce qui", 'Que']),
        g('___ se passe? — Un défilé.', "Qu'est-ce qui", ['Qui', "Qu'est-ce que"]),
        g('___ danse? — Tout le monde.', 'Qui', ["Qu'est-ce qui", 'Que']),
      ]),
      type('Поставьте глагол', [
        ["J'___ mon ami. (attendre)", 'attends'],
        ['Il ___ à la lettre. (répondre)', 'répond'],
        ['Nous ___ le feu d\'artifice. (voir)', 'voyons'],
        ['Ils ___ la musique. (entendre)', 'entendent'],
      ]),
      order('Соберите фразу', [
        ['Tout le monde danse dans les rues', 'Все танцуют на улицах'],
        ["C'est Paul qui chante", 'Это Поль поёт'],
      ]),
    ],
  },
  {
    n: 18,
    rules: [
      R('Ближайшее будущее и прошедшее', 'aller + инфинитив — «сейчас сделаю, собираюсь». venir de + инфинитив — «только что сделал».', [
        ['Je vais partir.', 'Я сейчас уйду.'], ['Il vient d\'arriver.', 'Он только что пришёл.'],
      ]),
      R('Приглагольные местоимения', 'Прямое дополнение: me, te, le, la, nous, vous, les. Косвенное (кому): me, te, lui, nous, vous, leur. Стоят перед глаголом.', [
        ['Je la vois.', 'Я её вижу.'], ['Je lui demande son numéro.', 'Я спрашиваю у него номер.'], ['Je leur demande de m\'attendre.', 'Я прошу их подождать меня.'],
      ]),
      R('Слова количества + de', 'После существительных со значением количества артикля нет: une douzaine de, une quinzaine de, un kilo de.', [
        ["une douzaine d'œufs", 'дюжина яиц'],
      ]),
      R('Порядковые числительные', 'Число + -ième: deuxième, troisième. Исключение: premier, première.', [
        ['la deuxième leçon', 'второй урок'], ['le premier trimestre', 'первая четверть'],
      ]),
      R('II группа и savoir', 'II группа (finir, choisir): nous finissons, ils finissent. savoir: je sais, il sait, nous savons, ils savent.', [
        ['Les cours finissent à midi.', 'Уроки заканчиваются в полдень.'],
      ]),
      R('Страны и города', 'В город — à. В страну женского рода — en, мужского — au, во множественном числе — aux.', [
        ['à Paris, en France', 'в Париже, во Франции'], ['au Canada, aux États-Unis', 'в Канаде, в США'],
      ]),
    ],
    text: {
      title: 'Учебный год',
      lines: [["L'année scolaire commence en septembre.", 'Учебный год начинается в сентябре.'], ['Les cours durent cinquante-cinq minutes.', 'Урок длится пятьдесят пять минут.'], ['À la fin du trimestre, il y a un conseil de classe.', 'В конце четверти собирается совет класса.'], ['Il décide qui passe dans la classe suivante.', 'Он решает, кто переходит в следующий класс.']],
    },
    exercises: [
      choose('Будущее или прошедшее?', [
        g('Je ___ partir. (сейчас уйду)', 'vais', ['viens de', 'suis']),
        g('Il ___ arriver. (только что пришёл)', "vient d'", ['va', 'est']),
        g('Nous ___ déjeuner. (собираемся)', 'allons', ['venons de', 'sommes']),
      ]),
      type('Замените местоимением', [
        ['Je vois Marie. → Je ___ vois.', 'la'],
        ['Je parle à Paul. → Je ___ parle.', 'lui'],
        ['Je demande aux élèves. → Je ___ demande.', 'leur'],
        ['Il attend ses amis. → Il ___ attend.', 'les'],
      ]),
      choose('à, en или au?', [
        g('Il habite ___ France.', 'en', ['au', 'à']),
        g('Il va ___ Canada.', 'au', ['en', 'à']),
        g('Elle vit ___ Lyon.', 'à', ['en', 'au']),
      ]),
      type('Поставьте глагол', [
        ['Nous ___ à midi. (finir)', 'finissons'],
        ['Ils ___ un délégué. (choisir)', 'choisissent'],
        ['Tu ___ la règle? (savoir)', 'sais'],
      ]),
      order('Соберите фразу', [
        ['Je vais lui demander un conseil', 'Я попрошу у него совета'],
        ["Il vient d'arriver", 'Он только что пришёл'],
      ]),
    ],
  },
  {
    n: 19,
    rules: [
      R('Возвратные глаголы', 'Глагол с местоимением se, которое меняется по лицам: je me, tu te, il se, nous nous, vous vous, ils se.', [
        ['Je me lève à sept heures.', 'Я встаю в семь.'], ['Nous nous préparons.', 'Мы готовимся.'],
      ]),
      R('Особенности I группы', 'appeler, jeter удваивают согласную перед немым e: il appelle. acheter, se lever берут è: j\'achète. В -cer и -ger перед o: nous commençons, nous mangeons.', [
        ["Il s'appelle Paul.", 'Его зовут Поль.'], ['Nous commençons le cours.', 'Мы начинаем урок.'],
      ]),
      R('Глаголы типа prendre', 'prendre, apprendre, comprendre: je prends, nous prenons, vous prenez, ils prennent.', [
        ['Ils apprennent le français.', 'Они учат французский.'],
      ]),
      R('Très и beaucoup', 'très — с прилагательным и наречием, beaucoup — с глаголом.', [
        ['très intéressant', 'очень интересно'], ['Il travaille beaucoup.', 'Он очень много работает.'],
      ]),
      R('Косвенный вопрос с si', '«Ли» в косвенном вопросе передаётся через si.', [
        ['Dites-moi si vous êtes prêt.', 'Скажите, готовы ли вы.'],
      ]),
    ],
    text: {
      title: 'Урок французского',
      lines: [['Le cours de français a lieu à neuf heures.', 'Урок французского проходит в девять.'], ['Nous sommes huit dans le groupe.', 'Нас в группе восемь человек.'], ['Le professeur explique une règle.', 'Преподаватель объясняет правило.'], ['Nous traduisons des phrases du russe en français.', 'Мы переводим фразы с русского на французский.'], ['À mon avis, le cours est très intéressant.', 'По-моему, урок очень интересный.']],
    },
    exercises: [
      choose('Возвратное местоимение', [
        g('Je ___ lève tôt.', 'me', ['se', 'te']),
        g('Vous ___ appelez comment?', 'vous', ['se', 'nous']),
        g('Ils ___ préparent.', 'se', ['me', 'nous']),
        g('Tu ___ lèves?', 'te', ['se', 'me']),
      ]),
      type('Поставьте глагол', [
        ["Il ___ Paul. (s'appeler)", "s'appelle"],
        ["J'___ un livre. (acheter)", 'achète'],
        ['Nous ___ le cours. (commencer)', 'commençons'],
        ['Nous ___ à midi. (manger)', 'mangeons'],
        ['Ils ___ le métro. (prendre)', 'prennent'],
      ]),
      choose('Très или beaucoup?', [
        g('Il travaille ___ .', 'beaucoup', ['très', 'très beaucoup']),
        g('Ce texte est ___ difficile.', 'très', ['beaucoup', 'beaucoup de']),
        g("J'aime ___ ce film.", 'beaucoup', ['très', 'très de']),
      ]),
      order('Соберите фразу', [
        ['Nous sommes huit dans le groupe', 'Нас в группе восемь'],
        ['Dites-moi si vous êtes prêt', 'Скажите, готовы ли вы'],
      ]),
    ],
  },
  {
    n: 20,
    rules: [
      R('Passé composé', 'Сложное прошедшее: avoir или être в настоящем + причастие прошедшего времени. С être спрягаются глаголы движения (aller, venir, arriver, partir, entrer, sortir, monter, descendre, rester, naître, mourir, tomber) и все возвратные; причастие тогда согласуется с подлежащим.', [
        ['Nous avons visité la tour Eiffel.', 'Мы посетили Эйфелеву башню.'], ['Elle est descendue du bus.', 'Она вышла из автобуса.'],
      ]),
      R('Причастия', 'I группа: -é (parlé); II группа: -i (fini). Нужно запомнить: pris, mis, vu, lu, dit, fait, écrit, eu, été, venu.', [
        ["J'ai pris le métro.", 'Я поехал на метро.'],
      ]),
      R('Место наречия', 'Короткие наречия (bien, mal, déjà, beaucoup, souvent) стоят между вспомогательным глаголом и причастием.', [
        ["J'ai bien compris.", 'Я хорошо понял.'], ['Il a déjà vu ce film.', 'Он уже видел этот фильм.'],
      ]),
      R('Множественное -eau, -eu, -al', '-eau, -eu → +x; -al → -aux. Прилагательные на -al тоже: national → nationaux.', [
        ['un bateau — des bateaux', 'корабль — корабли'], ['un journal — des journaux', 'газета — газеты'],
      ]),
      R('Savoir и connaître', 'connaître — знать кого-то или что-то (место, человека). savoir — знать факт или уметь (+ инфинитив).', [
        ['Je connais Paris.', 'Я знаю Париж.'], ['Je sais nager.', 'Я умею плавать.'],
      ]),
      R('Il y a ... — «тому назад»', 'il y a + отрезок времени.', [['il y a deux jours', 'два дня назад']]),
    ],
    text: {
      title: 'Прогулка по Парижу',
      lines: [['Hier, nous avons fait une promenade à travers Paris.', 'Вчера мы гуляли по Парижу.'], ['Nous avons pris le métro.', 'Мы поехали на метро.'], ['Nous sommes montés sur la tour Eiffel.', 'Мы поднялись на Эйфелеву башню.'], ['De là, la vue est magnifique.', 'Оттуда прекрасный вид.'], ['Le soir, nous sommes rentrés à l\'hôtel, très fatigués.', 'Вечером мы вернулись в гостиницу, очень уставшие.']],
    },
    exercises: [
      choose('avoir или être?', [
        g('Hier, nous ___ visité le Louvre.', 'avons', ['sommes', 'étions']),
        g('Ils ___ allés au cinéma.', 'sont', ['ont', 'avons']),
        g('Elle ___ restée à la maison.', 'est', ['a', 'ont']),
        g("J'___ pris le métro.", 'ai', ['suis', 'est']),
      ]),
      type('Напишите причастие', [
        ['prendre → ___', 'pris'], ['voir → ___', 'vu'], ['faire → ___', 'fait'], ['lire → ___', 'lu'], ['venir → ___', 'venu'],
      ]),
      type('Множественное число', [
        ['un bateau → des ___', 'bateaux'], ['un journal → des ___', 'journaux'], ['un cheval → des ___', 'chevaux'],
      ]),
      choose('savoir или connaître?', [
        g('Je ___ bien Paris.', 'connais', ['sais', 'connaît']),
        g('Je ___ nager.', 'sais', ['connais', 'peux']),
        g('Tu ___ cet homme?', 'connais', ['sais', 'connaît']),
      ]),
      order('Соберите фразу', [
        ["J'ai bien compris la règle", 'Я хорошо понял правило'],
        ['Nous sommes montés sur la tour Eiffel', 'Мы поднялись на Эйфелеву башню'],
      ]),
    ],
  },
  {
    n: 21,
    rules: [
      R('Passé composé возвратных глаголов', 'Возвратные спрягаются с être, причастие обычно согласуется с подлежащим. Отрицание: je ne me suis pas levé.', [
        ["Elle s'est levée à sept heures.", 'Она встала в семь.'], ['Nous nous sommes promenés.', 'Мы погуляли.'],
      ]),
      R('Même', 'Перед существительным — «тот же самый» (согласуется). После местоимения — «сам»: moi-même.', [
        ['les mêmes livres', 'те же книги'], ['Je le fais moi-même.', 'Я делаю это сам.'],
      ]),
      R('Место прилагательного', 'Обычно прилагательное стоит после существительного. Короткие частые (beau, bon, grand, petit, jeune, vieux, nouveau, joli, mauvais) — перед ним.', [
        ['une rue large', 'широкая улица'], ['une belle maison', 'красивый дом'],
      ]),
      R('Вопросы к дополнению', "Кого: qui (est-ce que). Что: que, qu'est-ce que. С предлогом: à qui, de qui, à quoi, de quoi.", [
        ["Qu'est-ce que tu regardes?", 'Что ты смотришь?'], ['À qui parles-tu?', 'С кем ты говоришь?'], ['De quoi parlez-vous?', 'О чём вы говорите?'],
      ]),
      R('Si, quelque chose, rien', '«Да» в ответ на отрицательный вопрос — si. quelque chose — «что-то», ne ... rien — «ничего».', [
        ['Tu ne viens pas? — Si, je viens.', 'Ты не идёшь? — Нет, иду.'], ['Il ne voit rien.', 'Он ничего не видит.'],
      ]),
      R('Время по часам', 'et quart — с четвертью, et demie — половина, moins le quart — без четверти, moins dix — без десяти.', [
        ['Il est sept heures moins le quart.', 'Без четверти семь.'],
      ]),
      R('Глаголы типа partir', 'partir, sortir, dormir: без последней согласной основы в ед. ч. — je pars, il dort; во мн. ч. она возвращается — nous partons, ils dorment.', [['Il dort bien.', 'Он хорошо спит.']]),
    ],
    text: {
      title: 'Кассир',
      lines: [['Pierre est caissier dans une banque.', 'Пьер — кассир в банке.'], ['Ce matin, il s\'est réveillé à sept heures moins le quart.', 'Сегодня утром он проснулся без четверти семь.'], ['Il a avalé une tasse de café.', 'Он выпил чашку кофе.'], ['Il est parti sans rien dire.', 'Он ушёл, ничего не сказав.'], ['Il fait toujours les mêmes gestes.', 'Он всегда делает одни и те же движения.']],
    },
    exercises: [
      choose('Возвратный глагол в passé composé', [
        g("Elle s'est ___ tôt.", 'levée', ['levé', 'levés']),
        g('Nous ___ promenés.', 'nous sommes', ['nous avons', 'sommes']),
        g('Il ___ réveillé tard.', "s'est", ["s'a", 'est']),
      ]),
      choose('Вопрос к дополнению', [
        g('___ regardes-tu? — Ce film.', "Qu'est-ce que", ['Qui', 'À qui']),
        g('___ parles-tu? — À Pierre.', 'À qui', ['Qui', 'De quoi']),
        g('___ parlez-vous? — De mon travail.', 'De quoi', ['De qui', 'Que']),
      ]),
      type('Напишите время', [
        ['6:45 → Il est sept heures ___ .', 'moins le quart'],
        ['3:15 → Il est trois heures ___ .', 'et quart'],
        ['8:30 → Il est huit heures ___ .', 'et demie'],
      ]),
      type('Ответьте: «Да»', [
        ['Tu ne travailles pas? — ___ , je travaille.', 'si'],
        ["Il n'est pas là? — ___ , il est là.", 'si'],
      ]),
      order('Соберите фразу', [
        ["Elle s'est levée à sept heures", 'Она встала в семь'],
        ["C'est une belle maison", 'Это красивый дом'],
      ]),
    ],
  },
  {
    n: 22,
    rules: [
      R('Imparfait', 'Прошедшее длительное: что происходило, было привычным, описание. Основа — от nous в настоящем времени без -ons, окончания -ais, -ais, -ait, -ions, -iez, -aient. Исключение: être → ét-.', [
        ['Quand j\'étais petit, je jouais au football.', 'Когда я был маленьким, я играл в футбол.'],
      ]),
      R('Согласование причастия с avoir', 'С avoir причастие согласуется с прямым дополнением, только если оно стоит перед глаголом.', [
        ["Les lettres que j'ai écrites.", 'Письма, которые я написал.'], ["Cette robe, je l'ai achetée.", 'Это платье я купила.'],
      ]),
      R('Местоимение le в значении «это»', 'le заменяет целую мысль.', [['Il est malade? — Oui, je le sais.', 'Он болен? — Да, я это знаю.']]),
      R('Comme, parce que, car', 'comme — «так как», обычно в начале фразы. parce que — «потому что», отвечает на pourquoi. car — «ибо», после главного предложения.', [
        ['Comme il pleuvait, nous sommes restés.', 'Так как шёл дождь, мы остались.'],
      ]),
      R('Pouvoir и vouloir', 'pouvoir: je peux, nous pouvons, ils peuvent. vouloir: je veux, nous voulons, ils veulent.', [['Je peux venir.', 'Я могу прийти.']]),
      R('Ne ... que', '«только».', [["Je n'ai que dix euros.", 'У меня только десять евро.']]),
    ],
    text: {
      title: 'Студенческая жизнь',
      lines: [['Au lycée, je n\'étais pas libre.', 'В лицее я не был свободен.'], ['Mes parents voulaient tout contrôler.', 'Родители хотели всё контролировать.'], ["À l'université, c'est différent.", 'В университете всё иначе.'], ['Je peux travailler quand je veux.', 'Я могу заниматься, когда хочу.'], ['Mais je ne manque jamais les cours.', 'Но я никогда не пропускаю занятия.']],
    },
    exercises: [
      type('Поставьте в imparfait', [
        ['je ___ (jouer)', 'jouais'], ['nous ___ (être)', 'étions'], ['ils ___ (avoir)', 'avaient'], ['vous ___ (faire)', 'faisiez'], ['il ___ (finir)', 'finissait'],
      ]),
      choose('Согласуйте причастие', [
        g("Les lettres que j'ai ___ .", 'écrites', ['écrit', 'écrits']),
        g("Cette robe, je l'ai ___ hier.", 'achetée', ['acheté', 'achetés']),
        g("J'ai ___ une lettre.", 'écrit', ['écrite', 'écrites']),
      ]),
      choose('pouvoir или vouloir', [
        g('Je ___ venir. (могу)', 'peux', ['peut', 'pouvez']),
        g('Ils ___ partir. (хотят)', 'veulent', ['voulent', 'veut']),
        g('Nous ___ vous aider. (можем)', 'pouvons', ['peuvons', 'pouvez']),
      ]),
      order('Соберите фразу', [
        ["Je n'ai que dix euros", 'У меня только десять евро'],
        ['Quand j\'étais petit je jouais au football', 'Когда я был маленьким, я играл в футбол'],
      ]),
    ],
  },
  {
    n: 23,
    rules: [
      R('Futur simple', 'Будущее время: инфинитив + -ai, -as, -a, -ons, -ez, -ont (у глаголов на -re e выпадает: prendre → prendrai). Особые основы: être → ser-, avoir → aur-, aller → ir-, faire → fer-, venir → viendr-, voir → verr-, pouvoir → pourr-.', [
        ['Demain, je parlerai avec lui.', 'Завтра я с ним поговорю.'], ['Nous serons prêts.', 'Мы будем готовы.'],
      ]),
      R('Условие с si', 'После si в условии ставится настоящее время, а в главной части — будущее.', [
        ['Si tu viens, nous irons au cinéma.', 'Если ты придёшь, мы пойдём в кино.'],
      ]),
      R('Вопрос с отрицанием', 'ne + глагол-местоимение + pas.', [['Ne viens-tu pas?', 'Разве ты не придёшь?']]),
      R('Tout как местоимение', 'tout — «всё», tous [tus] — «все».', [['Tout va bien.', 'Всё хорошо.'], ['Ils sont tous là.', 'Они все здесь.']]),
      R('Глагол dire; dire и parler', 'dire: je dis, nous disons, vous dites, ils disent. dire — сказать что-то, parler — говорить, разговаривать.', [['Vous dites la vérité.', 'Вы говорите правду.']]),
      R('Этажи и адрес', 'Этажи считают от второго: au premier étage — на втором этаже. В адресе нет предлога: il habite 5, rue Jasmin.', [['au troisième étage', 'на четвёртом этаже']]),
    ],
    text: {
      title: 'Жан-Марк хочет жить один',
      lines: [['Jean-Marc veut vivre seul.', 'Жан-Марк хочет жить один.'], ['Il cherche une chambre au cinquième étage.', 'Он ищет комнату на шестом этаже.'], ['Le loyer ne sera pas cher.', 'Квартплата будет недорогой.'], ['Si ses parents sont d\'accord, il déménagera en septembre.', 'Если родители согласятся, он переедет в сентябре.']],
    },
    exercises: [
      type('Поставьте в futur simple', [
        ['je ___ (parler)', 'parlerai'], ['nous ___ (être)', 'serons'], ['ils ___ (avoir)', 'auront'], ['tu ___ (aller)', 'iras'], ['je ___ (faire)', 'ferai'], ['il ___ (venir)', 'viendra'],
      ]),
      choose('Условие с si', [
        g('Si tu ___ demain, nous irons au cinéma.', 'viens', ['viendras', 'viendrais']),
        g("S'il fait beau, nous ___ au parc.", 'irons', ['allons', 'irions']),
        g('Si vous ___ , je vous aiderai.', 'voulez', ['voudrez', 'voudriez']),
      ]),
      choose('dire или parler?', [
        g('Il ___ bonjour à son ami.', 'dit', ['parle', 'raconte']),
        g('Ils ___ français.', 'parlent', ['disent', 'racontent']),
        g('Vous ___ la vérité.', 'dites', ['disez', 'parlez']),
      ]),
      order('Соберите фразу', [
        ['Si tu viens nous irons au cinéma', 'Если ты придёшь, мы пойдём в кино'],
        ['Il habite au troisième étage', 'Он живёт на четвёртом этаже'],
      ]),
    ],
  },
  {
    n: 24,
    rules: [
      R('Ударные местоимения', 'moi, toi, lui, elle, nous, vous, eux, elles. После предлогов, после c\'est, в ответах без глагола и для выделения.', [
        ['Je pense à toi.', 'Я думаю о тебе.'], ["C'est lui.", 'Это он.'], ['Moi, je reste.', 'А я остаюсь.'],
      ]),
      R('Степени сравнения прилагательных', 'plus ... que — больше, aussi ... que — так же, moins ... que — меньше. Превосходная: le plus, la plus, les plus. bon → meilleur, le meilleur.', [
        ['Pierre est plus grand que Paul.', 'Пьер выше Поля.'], ["C'est le meilleur élève.", 'Это лучший ученик.'],
      ]),
      R('De перед прилагательным', 'Если прилагательное стоит перед существительным во множественном числе, des обычно заменяется на de.', [['Il a de beaux livres.', 'У него красивые книги.']]),
      R('Se — себя, себе', 'se означает и «себя», и «себе», и «друг друга».', [['Il se lave.', 'Он моется.'], ['Ils se parlent.', 'Они разговаривают друг с другом.']]),
      R('Faire в безличных оборотах', 'Погода и время суток: il fait beau, il fait froid, il fait nuit.', [['Il fait froid.', 'Холодно.']]),
      R('Participe présent', 'Причастие на -ant: основа от nous + -ant. Не изменяется.', [['les enfants jouant dans la cour', 'дети, играющие во дворе']]),
    ],
    text: {
      title: 'Каникулы на Корсике',
      lines: [['Autrefois, Danielle passait ses vacances en Corse.', 'Когда-то Даниель проводила каникулы на Корсике.'], ['Elle habitait chez ses grands-parents.', 'Она жила у бабушки и дедушки.'], ['Avec eux, elle allait pêcher.', 'С ними она ходила рыбачить.'], ['Le poisson frais était meilleur que tout.', 'Свежая рыба была вкуснее всего.']],
    },
    exercises: [
      choose('Ударное местоимение', [
        g('Je pense à ___ .', 'toi', ['te', 'tu']),
        g("C'est ___ qui l'a fait. (он)", 'lui', ['il', 'le']),
        g('Ils sont rentrés chez ___ .', 'eux', ['ils', 'leur']),
        g('___ , je reste ici.', 'Moi', ['Je', 'Me']),
      ]),
      type('Сравните', [
        ['Pierre est ___ grand que Paul. (выше)', 'plus'],
        ['Marie est ___ belle que sa sœur. (такая же)', 'aussi'],
        ["C'est le ___ élève de la classe. (лучший)", 'meilleur'],
        ['Ce film est ___ intéressant que le livre. (менее)', 'moins'],
      ]),
      choose('de или des?', [
        g('Il a ___ beaux livres.', 'de', ['des', 'les']),
        g('Il a ___ livres intéressants.', 'des', ['de', 'du']),
      ]),
      order('Соберите фразу', [
        ['Pierre est plus grand que Paul', 'Пьер выше Поля'],
        ['Je pense souvent à toi', 'Я часто думаю о тебе'],
      ]),
    ],
  },
  {
    n: 25,
    rules: [
      R('Passé simple', 'Книжное прошедшее время для рассказа. I группа: -ai, -as, -a, -âmes, -âtes, -èrent. II группа и многие III: -is, -it, -irent. Нужно запомнить: être — il fut, avoir — il eut, faire — il fit, venir — il vint.', [
        ['Il parla longtemps.', 'Он говорил долго.'], ['Ils finirent leur travail.', 'Они закончили работу.'],
      ]),
      R('Сравнение наречий', 'plus vite que, aussi vite que, moins vite que. bien → mieux, le mieux.', [['Elle chante mieux que sa sœur.', 'Она поёт лучше сестры.']]),
      R('Jouer à и jouer de', 'Игры и спорт — à, музыкальные инструменты — de.', [['jouer au tennis', 'играть в теннис'], ['jouer du piano', 'играть на пианино']]),
      R('Prier и demander', 'prier qn de faire qch — вежливо просить. demander à qn de faire qch — просить. dire à qn de faire qch — велеть.', [["Il m'a dit de venir.", 'Он велел мне прийти.']]),
      R('Avoir + существительное', 'avoir faim, soif, peur, honte, raison, tort, besoin — без артикля.', [["J'ai faim.", 'Я голоден.'], ['Tu as raison.', 'Ты прав.']]),
      R('Sans + инфинитив, faire + инфинитив', 'sans + инфинитив — «не делая». faire faire — «заставить, поручить сделать».', [['Il est parti sans dire au revoir.', 'Он ушёл, не попрощавшись.'], ['Il fait construire une maison.', 'Он строит себе дом.']]),
    ],
    text: {
      title: 'Уроки музыки',
      lines: [['Christophe donnait des leçons de piano.', 'Кристоф давал уроки игры на фортепиано.'], ['Une élève ne voulait pas travailler.', 'Одна ученица не хотела заниматься.'], ['Elle laissa tomber son mouchoir.', 'Она уронила платок.'], ['Christophe le ramassa sans dire un mot.', 'Кристоф поднял его, не сказав ни слова.']],
    },
    exercises: [
      choose('jouer à или jouer de?', [
        g('Il joue ___ piano.', 'du', ['au', 'le']),
        g('Il joue ___ football.', 'au', ['du', 'le']),
        g('Elle joue ___ guitare.', 'de la', ['à la', 'la']),
        g('Ils jouent ___ échecs.', 'aux', ['des', 'les']),
      ]),
      type('Поставьте в passé simple (il)', [
        ['parler → il ___', 'parla'], ['finir → il ___', 'finit'], ['être → il ___', 'fut'], ['avoir → il ___', 'eut'], ['faire → il ___', 'fit'],
      ]),
      choose('Выберите выражение', [
        g('«Я голоден»', "J'ai faim.", ['Je suis faim.', "J'ai la faim."]),
        g('«Ты прав»', 'Tu as raison.', ['Tu es raison.', 'Tu as la raison.']),
        g('Elle chante ___ que sa sœur. (лучше)', 'mieux', ['meilleur', 'plus bien']),
      ]),
      order('Соберите фразу', [
        ['Il est parti sans dire au revoir', 'Он ушёл, не попрощавшись'],
        ["Il m'a dit de venir", 'Он велел мне прийти'],
      ]),
    ],
  },
  {
    n: 26,
    rules: [
      R('Qui и que', 'Относительное qui — подлежащее придаточного (перед ним нет другого подлежащего). que — дополнение (после него идёт подлежащее).', [
        ["L'homme qui parle est mon père.", 'Человек, который говорит, — мой отец.'], ['Le livre que je lis est intéressant.', 'Книга, которую я читаю, интересная.'],
      ]),
      R('Отрицания', 'ne ... jamais — никогда, ne ... plus — больше не, ne ... rien — ничего, ne ... personne — никто, никого.', [
        ['Il ne fume plus.', 'Он больше не курит.'], ['Je ne vois personne.', 'Я никого не вижу.'],
      ]),
      R('Глаголы группы mettre', 'permettre, promettre, admettre спрягаются как mettre.', [['Il me permet de sortir.', 'Он разрешает мне выйти.']]),
      R('Gérondif', 'en + причастие на -ant: действие одновременно с главным.', [['Il lit en mangeant.', 'Он читает за едой.']]),
      R('Quelques и plusieurs', 'quelques — несколько (немного), plusieurs — несколько (немало). plusieurs не изменяется.', [['plusieurs amis', 'несколько друзей']]),
      R('Смысл зависит от места', 'un homme brave — храбрый человек, un brave homme — славный человек; un pauvre homme — несчастный, un homme pauvre — бедный; un ancien élève — бывший ученик.', []),
    ],
    text: {
      title: 'Тартарен в Африке',
      lines: [['Tartarin rêvait de la chasse au lion.', 'Тартарен мечтал об охоте на льва.'], ['Il partit pour l\'Afrique avec un fusil et un couteau.', 'Он уехал в Африку с ружьём и ножом.'], ['Les voyageurs qu\'il rencontra souriaient en le voyant.', 'Путешественники, которых он встретил, улыбались при виде его.'], ["Il n'a jamais tué de lion.", 'Он так и не убил ни одного льва.']],
    },
    exercises: [
      choose('qui или que?', [
        g('Le livre ___ je lis est intéressant.', 'que', ['qui', 'dont']),
        g("L'homme ___ parle est mon père.", 'qui', ['que', "qu'"]),
        g('La ville ___ nous visitons est belle.', 'que', ['qui', 'où']),
        g("C'est l'ami ___ m'aide.", 'qui', ['que', "qu'"]),
      ]),
      choose('Какое отрицание?', [
        g('Il ne voit ___ . (никого)', 'personne', ['rien', 'jamais']),
        g('Je ne fume ___ . (больше не)', 'plus', ['jamais', 'rien']),
        g('Il ne va ___ au cinéma. (никогда)', 'jamais', ['plus', 'personne']),
        g('Elle ne dit ___ . (ничего)', 'rien', ['personne', 'plus']),
      ]),
      type('Образуйте gérondif', [
        ['manger → en ___', 'mangeant'], ['lire → en ___', 'lisant'], ['partir → en ___', 'partant'], ['voir → en ___', 'voyant'],
      ]),
      order('Соберите фразу', [
        ['Le livre que je lis est intéressant', 'Книга, которую я читаю, интересная'],
        ['Il ne voit personne', 'Он никого не видит'],
      ]),
    ],
  },
  {
    n: 27,
    rules: [
      R('Plus-que-parfait', 'Предпрошедшее: действие раньше другого прошедшего. avoir или être в imparfait + причастие.', [
        ['Il était parti quand je suis arrivé.', 'Он уже ушёл, когда я пришёл.'], ["J'avais fini mon travail.", 'Я уже закончил работу.'],
      ]),
      R('Женский род существительных', '+e (ami → amie); -teur → -trice (acteur → actrice); -eur → -euse (vendeur → vendeuse); -ien → -ienne (musicien → musicienne).', []),
      R('Женский род прилагательных', '-f → -ve (actif → active), -eux → -euse, -er → -ère (cher → chère), особые: beau → belle, nouveau → nouvelle, vieux → vieille.', []),
      R('Глаголы на -uire', 'traduire, conduire, construire: je traduis, il traduit, nous traduisons, ils traduisent. Причастие: traduit.', [['Il traduit le texte.', 'Он переводит текст.']]),
      R('Pleuvoir и falloir', 'Безличные: il pleut — идёт дождь (прош. il a plu), il faut — надо (прош. il a fallu).', [['Il faut partir.', 'Надо уходить.']]),
      R('Aussi и non plus', '«Тоже» после утверждения — aussi, после отрицания — non plus.', [["J'aime ce film. — Moi aussi.", 'Мне нравится этот фильм. — Мне тоже.'], ["Je n'aime pas ce film. — Moi non plus.", 'Мне не нравится. — Мне тоже.']]),
      R('Местоимение en', 'en заменяет дополнение с de: «о нём, об этом, оттуда».', [["Il en parle souvent.", 'Он часто об этом говорит.']]),
    ],
    text: {
      title: 'Капитан Немо',
      lines: [['Le bateau avait disparu sous l\'eau.', 'Корабль исчез под водой.'], ['Le capitaine observait la mer avec sa longue-vue.', 'Капитан наблюдал за морем в подзорную трубу.'], ['Il avait donné un ordre à son équipage.', 'Он отдал приказ своему экипажу.'], ['Un homme était gravement blessé.', 'Один человек был тяжело ранен.'], ['Le capitaine ne pouvait pas le sauver.', 'Капитан не мог его спасти.']],
    },
    exercises: [
      choose('Plus-que-parfait', [
        g('Il ___ quand je suis arrivé. (уже ушёл)', 'était parti', ['est parti', 'avait parti']),
        g("J'___ fini mon travail. (уже)", 'avais', ['étais', 'ai']),
        g('Elle ___ arrivée avant nous.', 'était', ['avait', 'est']),
      ]),
      type('Женский род', [
        ['un acteur → une ___', 'actrice'], ['un musicien → une ___', 'musicienne'], ['un vendeur → une ___', 'vendeuse'], ['actif → ___', 'active'], ['nouveau → ___', 'nouvelle'], ['cher → ___', 'chère'],
      ]),
      choose('aussi или non plus?', [
        g("J'aime ce film. — Moi ___ .", 'aussi', ['non plus', 'même']),
        g("Je n'aime pas ce film. — Moi ___ .", 'non plus', ['aussi', 'pas plus']),
      ]),
      order('Соберите фразу', [
        ['Il était parti quand je suis arrivé', 'Он уже ушёл, когда я пришёл'],
        ['Il faut partir tout de suite', 'Надо уходить сразу'],
      ]),
    ],
  },
  {
    n: 28,
    rules: [
      R('Согласование времён', 'Если главный глагол в прошедшем, то в придаточном: одновременное действие — imparfait, предшествующее — plus-que-parfait, будущее — futur dans le passé.', [
        ["Il a dit qu'il était malade.", 'Он сказал, что болен.'], ["Il a dit qu'il avait vu ce film.", 'Он сказал, что видел этот фильм.'],
      ]),
      R('Futur dans le passé', 'Будущее с точки зрения прошлого: основа futur simple + окончания imparfait (-ais, -ait, -aient).', [["Il a dit qu'il viendrait demain.", 'Он сказал, что придёт завтра.']]),
      R('Наречия на -ment', 'Женский род прилагательного + -ment: lente → lentement. От прилагательных на гласную — от мужского: vrai → vraiment. -ent → -emment, -ant → -amment.', [
        ['évident → évidemment', 'очевидно'], ['courant → couramment', 'бегло'],
      ]),
      R('Глаголы на -aître', 'connaître, paraître, reconnaître: je connais, il connaît, nous connaissons, ils connaissent.', []),
      R('Apercevoir', "j'aperçois, il aperçoit, nous apercevons, ils aperçoivent. Причастие: aperçu.", [["J'ai aperçu un ami.", 'Я заметил друга.']]),
      R('La plupart, comme', 'la plupart des + сущ. — «большинство», глагол во множественном числе. comme — «в качестве».', [['La plupart des étudiants sont venus.', 'Большинство студентов пришли.'], ['Il travaille comme interprète.', 'Он работает переводчиком.']]),
    ],
    text: {
      title: 'Первая статья',
      lines: [['Georges voulait devenir journaliste.', 'Жорж хотел стать журналистом.'], ['Il a dit qu\'il écrirait un article.', 'Он сказал, что напишет статью.'], ['Le lendemain, il a aperçu son nom dans le journal.', 'На следующий день он увидел своё имя в газете.'], ['Son cœur battait très fort.', 'Его сердце сильно билось.']],
    },
    exercises: [
      choose('Согласование времён', [
        g("Il a dit qu'il ___ demain. (придёт)", 'viendrait', ['viendra', 'vient']),
        g("Il a dit qu'il ___ malade. (болен сейчас)", 'était', ['est', 'serait']),
        g("Il a dit qu'il ___ ce film. (уже видел)", 'avait vu', ['a vu', 'voyait']),
      ]),
      type('Образуйте наречие', [
        ['lent → ___', 'lentement'], ['rapide → ___', 'rapidement'], ['vrai → ___', 'vraiment'], ['évident → ___', 'évidemment'], ['courant → ___', 'couramment'],
      ]),
      choose('Выберите форму', [
        g('Ils ___ ce journaliste. (знают)', 'connaissent', ['connaîssent', 'connaitent']),
        g("J'___ un ami. (замечаю)", 'aperçois', ['apercevois', 'aperçoit']),
        g('La plupart des étudiants ___ là.', 'sont', ['est', 'ont']),
      ]),
      order('Соберите фразу', [
        ["Il a dit qu'il viendrait demain", 'Он сказал, что придёт завтра'],
        ['Il travaille comme interprète', 'Он работает переводчиком'],
      ]),
    ],
  },
  {
    n: 29,
    rules: [
      R('Частичный артикль', 'du, de la, de l\' — «немного, какое-то количество» неисчисляемого: хлеба, воды, супа. В отрицании и после слов количества — de.', [
        ['Je mange du pain.', 'Я ем хлеб.'], ["Il boit de l'eau.", 'Он пьёт воду.'], ['Je ne mange pas de viande.', 'Я не ем мяса.'],
      ]),
      R('Страдательный залог', 'être + причастие (согласуется с подлежащим). Кем — par; при чувствах и состояниях — de.', [
        ['Ce livre a été écrit par un étudiant.', 'Эта книга написана студентом.'], ['Il est aimé de tous.', 'Его все любят.'],
      ]),
      R('Особое множественное число', 'un œil — des yeux, monsieur — messieurs, madame — mesdames. Слова на -s, -x, -z не меняются: un prix — des prix.', []),
      R('Глаголы на -frir и -vrir', 'offrir, ouvrir, souffrir спрягаются в настоящем как I группа: j\'ouvre, il offre. Причастие: ouvert, offert.', [["J'ai ouvert la fenêtre.", 'Я открыл окно.']]),
      R('Devoir', 'je dois, il doit, nous devons, ils doivent. Причастие: dû. «Должен».', [['Je dois partir.', 'Я должен уйти.']]),
      R('Sans, avec, million', 'После sans артикля обычно нет: sans parapluie. avec + абстрактное существительное без артикля: avec plaisir. million — существительное: un million de.', [['un million d\'habitants', 'миллион жителей']]),
    ],
    text: {
      title: 'Хорошие манеры',
      lines: [['À table, on ne parle pas la bouche pleine.', 'За столом не говорят с полным ртом.'], ['On rompt le pain avec les mains.', 'Хлеб ломают руками.'], ['On ne met pas les coudes sur la table.', 'Локти на стол не ставят.'], ['On sert d\'abord les invités.', 'Сначала обслуживают гостей.'], ['Ces règles ont été inventées il y a longtemps.', 'Эти правила придуманы давно.']],
    },
    exercises: [
      choose('Частичный артикль', [
        g('Je mange ___ pain.', 'du', ['de la', 'des']),
        g('Il boit ___ eau.', "de l'", ['du', 'des']),
        g('Elle prend ___ soupe.', 'de la', ['du', 'des']),
        g('Je ne mange pas ___ viande.', 'de', ['de la', 'la']),
      ]),
      type('Поставьте в страдательный залог', [
        ['Un étudiant a écrit ce livre. → Ce livre a été ___ par un étudiant.', 'écrit'],
        ['Marie écrit la lettre. → La lettre est écrite ___ Marie.', 'par'],
        ['On a ouvert la porte. → La porte a été ___ .', 'ouverte'],
      ]),
      type('Поставьте devoir', [
        ['je ___', 'dois'], ['il ___', 'doit'], ['nous ___', 'devons'], ['ils ___', 'doivent'],
      ]),
      order('Соберите фразу', [
        ["Il boit de l'eau", 'Он пьёт воду'],
        ['Ce livre a été écrit par un étudiant', 'Эта книга написана студентом'],
      ]),
    ],
  },
];
