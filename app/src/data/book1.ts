// «Учебник», introductory course: lessons 1-16 (sounds, reading rules, first grammar).
import { g } from './lessonTypes.ts';
import { R, choose, order, type, type BookLesson } from './bookTypes.ts';

export const BOOK_INTRO: BookLesson[] = [
  {
    n: 1, sound: 'Гласный [a]; согласные [r], [l], [f], [v], [k], [g], [t], [d], [s], [z]',
    reading: [
      '[a] — открытый гласный: рот раскрыт широко, язык лежит плоско, кончик у нижних зубов.',
      '[l] мягче русского «л», но без смягчения; [r] — картавое, образуется у маленького язычка.',
      '[f], [v], [k], [t], [s] произносятся энергичнее русских и не смягчаются перед гласными.',
      'th читается как [t]: Marthe. Конечная e не читается: madame. Конечная l обычно читается: Pascal.',
      'c перед e, i, y читается [s], в остальных случаях [k]: place, carte.',
      'Ударение во французском всегда на последнем слоге. Гласный под ударением перед конечными r, v, z, ʒ становится долгим: gare [ga:r].',
    ],
    drill: ['la gare', 'la place', 'la carte', 'la salade', 'la cravate', 'madame', 'Pascal', 'Marthe', 'la cave', 'la page'],
    rules: [
      R('Порядок слов', 'Во французском предложении порядок прямой: сначала подлежащее, потом сказуемое, потом остальное.', [
        ['Marthe va à la gare.', 'Марта идёт на вокзал.'], ['Agathe parle à sa camarade.', 'Агата разговаривает с подругой.'],
      ]),
      R('Самостоятельные и служебные слова', 'Самостоятельные слова — существительное, глагол, прилагательное, наречие, числительное — сами бывают членами предложения. Служебные — артикль, предлог, союз, местоименные прилагательные — только помогают им.', [
        ['la gare', 'вокзал (артикль + существительное)'], ['à la gare', 'на вокзал (предлог + артикль + существительное)'],
      ]),
      R('Артикль la', 'Артикль — служебное слово перед существительным: показывает род, число и определённость. la — определённый артикль женского рода единственного числа.', [
        ['la gare', 'вокзал'], ['la place', 'площадь'],
      ]),
      R('Когда артикля нет', 'Артикль не ставится, если перед словом стоит притяжательное прилагательное (sa — его, её, своя), и перед именами людей.', [
        ['sa camarade', 'его (её) подруга'], ['Marthe', 'Марта'],
      ]),
    ],
    text: {
      title: 'На вокзале',
      lines: [['Marthe va à la gare.', 'Марта идёт на вокзал.'], ['Pascal va à la gare.', 'Паскаль идёт на вокзал.'], ['Agathe parle à sa camarade.', 'Агата разговаривает с подругой.'], ['Madame Arnal va à sa place.', 'Мадам Арналь идёт на своё место.']],
    },
    exercises: [
      choose('Разделите фразу на ритмические группы', [
        g('Madame Arnal va à la gare.', 'Madame Arnal | va à la gare', ['Madame | Arnal va | à la gare', 'Madame Arnal va | à la gare']),
        g('Agathe parle à sa camarade.', 'Agathe | parle à sa camarade', ['Agathe parle | à sa camarade', 'Agathe parle à | sa camarade']),
        g('Pascal va à sa place.', 'Pascal | va à sa place', ['Pascal va | à sa place', 'Pascal va à | sa place']),
      ]),
      choose('Долгий или краткий [a]?', [
        g('la gare', 'долгий', ['краткий'], 'Под ударением перед конечным [r] гласный долгий'),
        g('la cave', 'долгий', ['краткий'], 'Перед конечным [v] гласный долгий'),
        g('la page', 'долгий', ['краткий'], 'Перед конечным [ʒ] гласный долгий'),
        g('la place', 'краткий', ['долгий'], 'Перед [s] долготы нет'),
        g('la salade', 'краткий', ['долгий'], 'Перед [d] долготы нет'),
        g('la carte', 'краткий', ['долгий'], 'r не конечный звук: после него ещё [t]'),
      ]),
    ],
  },
  {
    n: 2, sound: 'Гласный [ɛ]; согласные [ʃ], [ʒ], [p], [b], [m], [n]',
    reading: [
      '[ɛ] — открытое «э»: рот приоткрыт, кончик языка у нижних зубов.',
      'è, ê, ai и e перед двумя согласными или перед произносимой конечной согласной читаются [ɛ]: mère, tête, veste, belle.',
      'ch читается [ʃ] (ш): chaise. g перед e, i, y и j читаются [ʒ] (ж): beige.',
      '[p], [t], [k] произносятся без придыхания, [b], [d], [g] — звонко, в том числе на конце слова.',
      'Слог открытый, если кончается гласным (ma-), закрытый — если согласным (ves-). Французы делят слова так, чтобы слоги были открытыми: ma-la-de.',
      'Историческая долгота: ê и ai перед произносимой согласной звучат долго: tête, fête.',
    ],
    drill: ['la mère', 'la tête', 'la veste', 'la chaise', 'beige', 'belle', 'la fête', 'la neige', 'la crème', 'la reine'],
    rules: [
      R('Ma, ta, sa и cette', 'Перед существительными женского рода: ma — моя, ta — твоя, sa — его, её, своя, cette — эта. Артикль с ними не ставится.', [
        ['ma mère', 'моя мать'], ['ta veste', 'твоя куртка'], ['cette salle', 'этот зал'],
      ]),
      R('Глагол être', 'être — «быть». В 3-м лице единственного числа: elle est, il est. По-русски связка обычно опускается.', [
        ['Claire est malade.', 'Клер больна.'], ['La salle est claire.', 'Зал светлый.'],
      ]),
      R('Глагол avoir в 3-м лице', 'elle a — «у неё есть». Также в выражении avoir mal à — «болеть (о части тела)».', [
        ['Elle a mal à la tête.', 'У неё болит голова.'],
      ]),
      R("Оборот c'est", "c'est — «это». В вопросе порядок меняется: est-ce ...?", [
        ["C'est Claire.", 'Это Клер.'], ['Est-ce Claire?', 'Это Клер?'],
      ]),
    ],
    text: {
      title: 'Клер',
      lines: [["C'est Claire.", 'Это Клер.'], ['Claire est malade.', 'Клер больна.'], ['Elle a mal à la tête.', 'У неё болит голова.'], ['Sa mère est belle.', 'Её мать красивая.'], ['Marcel met sa veste beige.', 'Марсель надевает свою бежевую куртку.'], ['Cette salle est très claire.', 'Этот зал очень светлый.']],
    },
    exercises: [
      choose('Разделите фразу на ритмические группы', [
        g('Marcel met sa veste beige.', 'Marcel | met sa veste beige', ['Marcel met | sa veste | beige', 'Marcel met sa | veste beige']),
        g('Cette salle est très claire.', 'Cette salle | est très claire', ['Cette | salle est | très claire', 'Cette salle est | très | claire']),
        g('Claire traverse la place.', 'Claire | traverse la place', ['Claire traverse | la place', 'Claire | traverse | la | place']),
      ]),
      choose('Как здесь записан звук [ɛ]?', [
        g('la mère', 'è', ['ê', 'ai']),
        g('la tête', 'ê', ['è', 'e + две согласные']),
        g('la veste', 'e + две согласные', ['è', 'ai']),
        g('la chaise', 'ai', ['ê', 'è']),
        g('belle', 'e + две согласные', ['ai', 'ê']),
      ]),
      choose('Как разделить на слоги?', [
        g('malade', 'ma-la-de', ['mal-a-de', 'ma-lad-e']),
        g('cabaret', 'ca-ba-ret', ['cab-a-ret', 'ca-bar-et']),
        g('espèce', 'es-pè-ce', ['e-spè-ce', 'esp-è-ce']),
        g('cavalcade', 'ca-val-ca-de', ['cav-al-cade', 'ca-va-lca-de']),
      ]),
      choose('Долгий или краткий гласный?', [
        g('la mère', 'долгий', ['краткий'], 'Перед конечным [r]'),
        g('la tête', 'долгий', ['краткий'], 'Историческая долгота: ê'),
        g('la fête', 'долгий', ['краткий'], 'Историческая долгота: ê'),
        g('la veste', 'краткий', ['долгий'], 'Перед [st] долготы нет'),
        g('belle', 'краткий', ['долгий'], 'Перед [l] долготы нет'),
      ]),
      type('Ответьте утвердительно', [
        ["Est-ce ta veste? — Oui, c'est ___ veste.", 'ma'],
        ["Est-ce sa mère? — Oui, c'est ___ mère.", 'sa'],
        ["Est-ce ma chaise? — Oui, c'est ___ chaise.", 'ta'],
        ["Est-ce Claire? — Oui, ___ Claire.", "c'est"],
      ]),
      order('Составьте вопрос с est-ce', [
        ['Est-ce ta table', 'Это твой стол?'],
        ['Est-ce sa chaise', 'Это его стул?'],
        ['Est-ce ma place', 'Это моё место?'],
        ['Est-ce ta mère', 'Это твоя мать?'],
        ['Est-ce sa femme', 'Это его жена?'],
      ]),
      order('Переведите', [
        ["C'est ma table", 'Это мой стол'],
        ['Adèle va à sa place', 'Адель идёт на своё место'],
        ['Claire parle à sa mère', 'Клер разговаривает со своей матерью'],
        ['Marthe traverse la place', 'Марта переходит площадь'],
        ['Adèle est malade', 'Адель больна'],
        ['Elle a mal à la tête', 'У неё болит голова'],
        ['Cette femme est très belle', 'Эта женщина очень красивая'],
        ['Sa veste est beige', 'Его куртка бежевая'],
      ]),
    ],
  },
  {
    n: 3, sound: 'Гласный [e]',
    reading: [
      '[e] — закрытое «э»: губы растянуты, рот почти закрыт, язык у нижних зубов.',
      'é, а также -er, -ez на конце слова и союз et читаются [e]: répéter, assez, et.',
      'Конечные s, z и t обычно не читаются: les, chez, part.',
      'c на конце после согласной или чистой гласной читается [k]: avec, parc.',
      'Связывание: конечная s перед гласной звучит как [z]: les_élèves.',
    ],
    drill: ['répéter', 'préparer', 'assez', 'chez', 'les élèves', 'mes amis', 'après', 'très', 'avec', 'elle part', 'le café', 'la clé'],
    rules: [
      R('Глаголы I группы', 'Все глаголы делятся на три группы. Самая большая — I группа: глаголы на -er (parler, fermer). Окончания: il, elle — -e; ils, elles — -ent (не читается).', [
        ['elle parle', 'она говорит'], ['elles parlent', 'они говорят'],
      ]),
      R('Повелительное наклонение', 'Просьба или приказ: обращение на «ты» — окончание -e, на «вы» — -ez.', [
        ['Répète!', 'Повтори!'], ['Répétez!', 'Повторите!'],
      ]),
      R('Множественное число', 'Большинство существительных получают на конце -s, которое не читается. Во множественном числе: les, mes, tes, ses, ces — для обоих родов.', [
        ['la place — les places', 'площадь — площади'], ['ma chaise — mes chaises', 'мой стул — мои стулья'],
      ]),
      R('Chez', 'chez употребляется только с людьми: «к кому-то» или «у кого-то».', [
        ['Elle va chez sa mère.', 'Она идёт к своей матери.'], ['Elle reste chez Thérèse.', 'Она остаётся у Терезы.'],
      ]),
    ],
    text: {
      title: 'Тереза',
      lines: [['Thérèse va chez sa mère.', 'Тереза идёт к своей матери.'], ['Sa mère part.', 'Её мать уезжает.'], ['Elle va à Rennes.', 'Она едет в Ренн.'], ['Thérèse part avec sa mère.', 'Тереза уезжает с матерью.'], ['Les élèves répètent les verbes.', 'Ученики повторяют глаголы.']],
    },
    exercises: [
      choose('Разделите фразу на ритмические группы', [
        g('Les élèves répètent les verbes.', 'Les élèves | répètent les verbes', ['Les | élèves répètent | les verbes', 'Les élèves répètent | les | verbes']),
        g('Thérèse va chez sa mère.', 'Thérèse | va chez sa mère', ['Thérèse va | chez sa | mère', 'Thérèse va chez | sa mère']),
      ]),
      choose('Как здесь записан звук [e]?', [
        g('répéter (первый слог)', 'é', ['-er', '-ez']),
        g('assez', '-ez', ['é', '-er']),
        g('préparer (последний слог)', '-er', ['é', '-ez']),
        g('et', 'et', ['é', '-er']),
      ]),
      choose('[e] или [ɛ]?', [
        g('répète — последний гласный', '[ɛ]', ['[e]'], 'è — открытый звук'),
        g('répéter — последний гласный', '[e]', ['[ɛ]'], '-er на конце — закрытый'),
        g('chercher — первый гласный', '[ɛ]', ['[e]'], 'e перед двумя согласными — открытый'),
        g('année — последний гласный', '[e]', ['[ɛ]'], 'é — закрытый'),
        g('appelle — второй гласный', '[ɛ]', ['[e]'], 'e перед ll — открытый'),
      ]),
      type('Напишите глагол в инфинитиве', [
        ['elle cherche → ___', 'chercher'], ['elle reste → ___', 'rester'], ['elle marche → ___', 'marcher'], ['elle répète → ___', 'répéter'], ['elle prépare → ___', 'préparer'],
      ]),
      type('Напишите «она» и «они»', [
        ['parler → elle ___', 'parle'], ['parler → elles ___', 'parlent'], ['chercher → elle ___', 'cherche'], ['chercher → elles ___', 'cherchent'], ['aimer → elles ___', 'aiment'],
      ]),
      type('Повелительное наклонение', [
        ['parler → (ты) ___ !', 'parle'], ['parler → (вы) ___ !', 'parlez'], ['fermer → (ты) ___ !', 'ferme'], ['fermer → (вы) ___ !', 'fermez'], ['marcher → (вы) ___ !', 'marchez'],
      ]),
      type('Поставьте во множественное число', [
        ['la gare → ___', 'les gares'], ['sa table → ___', 'ses tables'], ['ma chaise → ___', 'mes chaises'], ['ta camarade → ___', 'tes camarades'], ['cette place → ___', 'ces places'], ['la salle → ___', 'les salles'],
      ]),
      order('Переведите', [
        ['Marthe parle à ses élèves', 'Марта разговаривает со своими учениками'],
        ['Adèle parlez à cette femme', 'Адель, поговорите с этой женщиной'],
        ['Thérèse part chez sa mère', 'Тереза уезжает к своей матери'],
        ['Marcel part avec sa femme', 'Марсель уезжает со своей женой'],
        ['Thérèse reste avec Claire', 'Тереза, останься с Клер'],
        ['Adèle et Marthe cherchent Thérèse', 'Адель и Марта ищут Терезу'],
        ['Elle cherche sa place', 'Она ищет своё место'],
      ]),
    ],
  },
  {
    n: 4, sound: 'Гласный [i]; полугласный [j]',
    reading: [
      'i, y, î читаются [i]: ville, dîner.',
      'i перед гласной читается [j]: pianiste.',
      'ill после согласной и il, ill после гласной читаются [j]: famille, travail. Но ville, mille — [il].',
      'h никогда не читается.',
    ],
    rules: [
      R('Неопределённый артикль des', 'des — неопределённый артикль множественного числа: «какие-то, несколько».', [
        ['Il fait des exercices.', 'Он делает упражнения.'],
      ]),
      R('Имена собственные', 'Перед именами людей и названиями городов артикль не ставится.', [
        ['Elise habite Paris.', 'Элиза живёт в Париже.'],
      ]),
      R('Глаголы III группы: он и они', 'У многих глаголов III группы в 3-м лице разные основы в единственном и множественном числе.', [
        ['il lit — ils lisent', 'он читает — они читают'], ['il écrit — ils écrivent', 'он пишет — они пишут'],
        ['il dit — ils disent', 'он говорит — они говорят'], ['il prend — ils prennent', 'он берёт — они берут'],
      ]),
      R('Вопрос к подлежащему', 'О человеке спрашивают qui — «кто». Порядок слов прямой.', [
        ['Qui habite Paris?', 'Кто живёт в Париже?'],
      ]),
    ],
    text: {
      title: 'Семья Паскаль',
      lines: [["C'est madame Pascal.", 'Это мадам Паскаль.'], ['Elise, sa fille cadette, habite Paris.', 'Элиза, её младшая дочь, живёт в Париже.'], ['Mireille, sa fille aînée, est mariée.', 'Мирей, её старшая дочь, замужем.'], ['Elle habite Marseille avec sa famille.', 'Она живёт в Марселе со своей семьёй.']],
    },
    exercises: [
      choose('Он или они?', [
        g('Michel ___ vite. (читает)', 'lit', ['lisent', 'lis']),
        g('Les élèves ___ la dictée. (пишут)', 'écrivent', ['écrit', 'écrivez']),
        g('Ils ___ : «Merci». (говорят)', 'disent', ['dit', 'dites']),
        g('Elle ___ les cahiers. (берёт)', 'prend', ['prennent', 'prenez']),
      ]),
      type('Задайте вопрос к подлежащему', [
        ['Elise habite Paris. → ___ habite Paris?', 'qui'],
        ['Pierre travaille à la mairie. → ___ travaille à la mairie?', 'qui'],
        ['Brigitte fait ___ exercices. (какие-то)', 'des'],
      ]),
      order('Соберите фразу', [
        ['Elise habite Paris', 'Элиза живёт в Париже'],
        ['Pierre travaille à la mairie', 'Пьер работает в мэрии'],
        ['Les élèves ferment les livres', 'Ученики закрывают книги'],
      ]),
    ],
  },
  {
    n: 5, sound: 'Гласный [œ] и беглое [ə]',
    reading: [
      'eu и œu перед произносимой согласной читаются [œ]: fleur, sœur.',
      'e в коротких словах (je, le, de, ce) и в открытом безударном слоге — беглое [ə]: regarder.',
      'j читается [ʒ]; конечная f читается: neuf; конечная r обычно читается: fleur, но не в -er: demeurer.',
      'Конечная d не читается: pied. ph читается [f].',
    ],
    rules: [
      R('Притяжательные прилагательные', 'Владелец определяет форму: mon, ma, mes — мой; ton, ta, tes — твой; son, sa, ses — его, её; leur, leurs — их. Русскому «свой» соответствует форма того же лица, что и владелец.', [
        ['Je parle à ma sœur.', 'Я разговариваю со своей сестрой.'], ['Ils écrivent à leur mère.', 'Они пишут своей матери.'],
      ]),
      R('Элизия', 'Перед гласной или немым h короткие слова теряют гласную: le, la → l\'; je → j\'; ne → n\'; de → d\'.', [
        ["l'élève, l'heure", 'ученик, час'], ["j'aime", 'я люблю'],
      ]),
      R('Профессия без артикля', 'После être профессия или должность идёт без артикля.', [
        ['Michel est architecte.', 'Мишель архитектор.'],
      ]),
      R('Отрицание ne ... pas', 'ne ставится перед глаголом, pas после.', [
        ['Je ne travaille pas.', 'Я не работаю.'], ["Ils n'aiment pas.", 'Они не любят.'],
      ]),
      R('Предлоги de и à', 'de передаёт принадлежность (родительный падеж). à — место, направление, время и кому-то (дательный падеж).', [
        ['le cahier de ma sœur', 'тетрадь моей сестры'], ['Il va à la gare à six heures.', 'Он идёт на вокзал в шесть часов.'],
      ]),
    ],
    text: {
      title: 'Пьер и Мари',
      lines: [['Pierre et sa sœur Marie habitent Lille.', 'Пьер и его сестра Мари живут в Лилле.'], ['Leur père est architecte.', 'Их отец архитектор.'], ['Leur mère ne travaille pas.', 'Их мать не работает.'], ['Pierre est aviateur.', 'Пьер лётчик.'], ['Marie travaille à la clinique.', 'Мари работает в клинике.']],
    },
    exercises: [
      choose('Притяжательное прилагательное', [
        g('Elle déjeune avec ___ fille. (своей)', 'sa', ['son', 'leur']),
        g('Ils déjeunent avec ___ fille. (своей)', 'leur', ['leurs', 'sa']),
        g('Pierre aime ___ ville natale.', 'sa', ['son', 'ses']),
        g('Je parle à ___ sœur. (своей)', 'ma', ['sa', 'mon']),
      ]),
      type('Поставьте в отрицательную форму', [
        ['Je travaille. → Je ___ travaille ___ .', 'ne pas|ne ... pas', 'ne перед глаголом, pas после'],
        ['Elle est mariée. → Elle ___ mariée.', "n'est pas"],
        ['Ils aiment ces fleurs. → Ils ___ ces fleurs.', "n'aiment pas"],
        ['Prenez ces livres! → ___ ces livres!', 'ne prenez pas'],
      ]),
      type('Артикль le, la или l\'', [
        ['___ heure', "l'"], ['___ père', 'le'], ['___ fleur', 'la'], ['___ élève', "l'"], ['___ page', 'la'],
      ]),
      order('Соберите фразу', [
        ['Leur père est architecte', 'Их отец архитектор'],
        ['Je vais à la fabrique à pied', 'Я иду на фабрику пешком'],
        ['Elle ne travaille pas', 'Она не работает'],
      ]),
    ],
  },
  {
    n: 6, sound: 'Гласный [ø]',
    reading: [
      'eu и œu на конце слова или перед непроизносимой согласной читаются закрыто [ø]: deux, vieux.',
      'eu перед [z] тоже [ø]: sérieuse.',
      'Конечная x не читается: deux. В six и dix — [s], при связывании — [z]: deux amis.',
      'neuf heures — f звучит как [v].',
    ],
    rules: [
      R('Который час', 'Время называют безличным оборотом il est. Половина — et demie, четверть — et quart.', [
        ['Quelle heure est-il?', 'Который час?'], ['Il est deux heures.', 'Два часа.'], ['Il est sept heures et demie.', 'Половина восьмого.'],
      ]),
      R('Прилагательное', 'Прилагательное согласуется с существительным в роде и числе. Женский род обычно +e, множественное +s. Особые формы: -eux → -euse, vieux → vieille.', [
        ['Pierre est sérieux. Marthe est sérieuse.', 'Пьер серьёзный. Марта серьёзная.'], ['des fleurs bleues', 'синие цветы'],
      ]),
    ],
    text: {
      title: 'Месье Матьё',
      lines: [["Monsieur Mathieu n'est pas jeune.", 'Месье Матьё немолод.'], ['Il habite avec sa fille.', 'Он живёт с дочерью.'], ['À sept heures, il est déjà levé.', 'В семь часов он уже на ногах.'], ['Il lit près de la fenêtre.', 'Он читает у окна.'], ['Sa fille travaille à la pharmacie.', 'Его дочь работает в аптеке.']],
    },
    exercises: [
      choose('Согласуйте прилагательное', [
        g('Marie est ___ .', 'heureuse', ['heureux', 'heureuses']),
        g('Ce monsieur est ___ .', 'vieux', ['vieille', 'vieilles']),
        g("J'aime ces fleurs ___ .", 'bleues', ['bleu', 'bleus']),
        g('Elle a les cheveux ___ .', 'frisés', ['frisée', 'frisé']),
      ]),
      type('Напишите время по-французски', [
        ['2:00 → Il est ___ .', 'deux heures'],
        ['10:00 → Il est ___ .', 'dix heures'],
        ['7:30 → Il est sept heures ___ .', 'et demie'],
        ['Который час? → ___ ?', 'quelle heure est-il'],
      ]),
      order('Соберите фразу', [
        ['Il est sept heures et demie', 'Половина восьмого'],
        ['Elle a les yeux gris', 'У неё серые глаза'],
        ['Il ne peut pas vivre seul', 'Он не может жить один'],
      ]),
    ],
  },
  {
    n: 7, sound: 'Гласный [y]',
    reading: [
      'u и û читаются [y] — губы как для «у», язык как для «и»: rue, revue.',
      'qu читается [k]: qu\'est-ce que.',
      'Связывание: les_études — [z].',
    ],
    rules: [
      R("C'est un..., c'est une...", "После c'est при первом упоминании ставят неопределённый артикль: un (м. р.), une (ж. р.).", [
        ["Qu'est-ce que c'est? — C'est une revue.", 'Что это? — Это журнал.'],
      ]),
      R('Глагол на «ты»', 'tu — «ты». I группа: окончание -es; III группа: -s (обе не читаются).', [
        ['tu étudies', 'ты учишься'], ['tu écris, tu lis', 'ты пишешь, ты читаешь'],
      ]),
      R('Национальность', 'После être национальность пишется со строчной буквы и без артикля.', [
        ['Il est russe.', 'Он русский.'],
      ]),
      R('Вопрос', 'Вопрос можно задать интонацией, оборотом est-ce que или инверсией (глагол-местоимение).', [
        ['Tu fumes?', 'Ты куришь?'], ['Est-ce que tu fumes?', 'Ты куришь?'], ['Fumes-tu?', 'Ты куришь?'],
      ]),
    ],
    text: {
      title: 'Студентка',
      lines: [['Tu es étudiante?', 'Ты студентка?'], ["Oui, j'étudie à l'université.", 'Да, я учусь в университете.'], ["J'étudie la littérature russe.", 'Я изучаю русскую литературу.'], ['Ma rue est large.', 'Моя улица широкая.']],
    },
    exercises: [
      choose('Выберите форму', [
        g('Tu ___ le russe. (изучаешь)', 'étudies', ['étudie', 'étudiez']),
        g('Tu ___ vite. (пишешь)', 'écris', ['écrit', 'écrivez']),
        g('Il est ___ . (русский)', 'russe', ['un russe', 'le russe']),
        g("Qu'est-ce que c'est? — C'est ___ usine.", 'une', ['un', 'des']),
      ]),
      type('Ответьте отрицательно', [
        ["Est-ce une rue? → Non, ce ___ une rue.", "n'est pas"],
        ['Tu fumes? → Non, je ___ .', 'ne fume pas'],
        ['Est-ce une revue? → Non, ce ___ une revue.', "n'est pas"],
      ]),
      order('Соберите вопрос', [
        ['Est-ce que tu fumes', 'Ты куришь?'],
        ["Qu'est-ce que c'est", 'Что это?'],
        ["J'étudie à l'université", 'Я учусь в университете'],
      ]),
    ],
  },
  {
    n: 8, sound: 'Гласный [ɔ]',
    reading: [
      'o перед произносимой согласной читается открыто [ɔ]: porte, note, école.',
      'Двойные согласные читаются как одна: pomme, sonne, donne.',
    ],
    rules: [
      R('Вопрос к прямому дополнению', 'О предмете спрашивают que (с инверсией) или qu\'est-ce que (с прямым порядком).', [
        ['Que donne-t-il?', 'Что он даёт?'], ["Qu'est-ce qu'il donne?", 'Что он даёт?'],
      ]),
      R('Слитный артикль du, des', 'de сливается с le и les: de + le = du, de + les = des. С la и l\' не сливается.', [
        ['le livre du professeur', 'книга преподавателя'], ['les notes des élèves', 'отметки учеников'], ["la porte de l'école", 'дверь школы'],
      ]),
      R('Notre, votre', 'notre — наш, votre — ваш (для единственного числа).', [
        ['notre professeur', 'наш преподаватель'], ['votre école', 'ваша школа'],
      ]),
    ],
    text: {
      title: 'В школе',
      lines: [['Le professeur donne une note.', 'Преподаватель ставит отметку.'], ["C'est une bonne note.", 'Это хорошая отметка.'], ['On sonne à la porte.', 'В дверь звонят.'], ["C'est le livre du professeur.", 'Это книга преподавателя.']],
    },
    exercises: [
      choose('du, des или de l\'?', [
        g("C'est le livre ___ professeur.", 'du', ['de le', 'des']),
        g('les cahiers ___ élèves', 'des', ['de les', 'du']),
        g('la porte ___ école', "de l'", ['du', 'des']),
        g('la note ___ élève (одного)', "de l'", ['du', 'des']),
      ]),
      type('Вставьте que или qu\'est-ce que', [
        ['___ veut-elle?', 'que'],
        ['___ elle veut?', "qu'est-ce qu'"],
        ['___ tu donnes à Paul?', "qu'est-ce que"],
      ]),
      order('Соберите фразу', [
        ['Je veux une pomme', 'Я хочу яблоко'],
        ['Notre professeur donne une note', 'Наш преподаватель ставит отметку'],
        ["C'est le livre du professeur", 'Это книга преподавателя'],
      ]),
    ],
  },
  {
    n: 9, sound: 'Гласный [o]',
    reading: [
      'o на конце слова или перед [z], ô, au, eau читаются закрыто [o]: métro, rose, haut, beau.',
      'Конечная p обычно не читается: trop. z читается [z]: quatorze.',
    ],
    rules: [
      R('Слитный артикль au, aux', 'à сливается с le и les: à + le = au, à + les = aux.', [
        ['Venez au tableau.', 'Идите к доске.'], ['Il parle aux élèves.', 'Он говорит с учениками.'],
      ]),
      R('Безличные обороты', 'il faut — «надо», il fait + прилагательное — о погоде.', [
        ['Il faut copier ces mots.', 'Надо переписать эти слова.'], ['Il fait chaud.', 'Тепло (жарко).'],
      ]),
      R('Местоимения le, la, les', 'Заменяют прямое дополнение и стоят перед глаголом. Перед гласной — l\'.', [
        ['Il copie les mots. — Il les copie.', 'Он переписывает слова. — Он их переписывает.'],
      ]),
      R('Jusque', 'jusque — «до». Перед гласной: jusqu\'.', [
        ["Il va à pied jusqu'à l'usine.", 'Он идёт пешком до завода.'],
      ]),
    ],
    text: {
      title: 'Семья Дюваль',
      lines: [['Roger se lève tôt.', 'Роже встаёт рано.'], ['S\'il fait beau, il va à pied à l\'usine.', 'Если погода хорошая, он идёт на завод пешком.'], ["Sa fille va à l'école maternelle.", 'Его дочь ходит в детский сад.'], ['Après le dîner, ils regardent la télé.', 'После ужина они смотрят телевизор.']],
    },
    exercises: [
      choose('au или aux?', [
        g('Paul, venez ___ tableau.', 'au', ['aux', 'à le']),
        g('Il parle ___ élèves.', 'aux', ['au', 'à les']),
        g('Elle va ___ bureau.', 'au', ['aux', 'à la']),
        g('Ils jouent ___ football.', 'au', ['aux', 'du']),
      ]),
      type('Замените дополнение местоимением', [
        ['Il copie les mots. → Il ___ copie.', 'les'],
        ['Je corrige la faute. → Je ___ corrige.', 'la'],
        ['Il relit le texte. → Il ___ relit.', 'le'],
        ["J'aime cette chemise. → Je ___ aime.", "l'"],
      ]),
      order('Соберите фразу', [
        ['Il fait très chaud', 'Очень жарко'],
        ['Il faut copier ces mots', 'Надо переписать эти слова'],
        ['Je ne veux pas cette chemise', 'Я не хочу эту рубашку'],
      ]),
    ],
  },
  {
    n: 10, sound: 'Гласный [u]; согласный [ŋ]',
    reading: [
      'ou, où, oû читаются [u]: vous, où, août.',
      'ou перед гласной — [w]: jouer.',
      'Во французском ударение всегда на последнем слоге слова или ритмической группы.',
    ],
    rules: [
      R('Глагол на «вы»', 'vous — «вы». У глаголов I группы окончание -ez. Особые формы: vous êtes, vous faites, vous dites.', [
        ['vous travaillez', 'вы работаете'], ['vous allez', 'вы идёте'],
      ]),
      R('Où и d\'où', 'où — «где, куда», d\'où — «откуда».', [
        ['Où allez-vous?', 'Куда вы идёте?'], ["D'où reviennent-ils?", 'Откуда они возвращаются?'],
      ]),
      R('Tout, toute, tous, toutes', '«Весь» согласуется с существительным и стоит перед артиклем.', [
        ['toute la ville', 'весь город'], ['tous les jours', 'каждый день'],
      ]),
    ],
    text: {
      title: 'Матч',
      lines: [['Maurice habite Toulouse.', 'Морис живёт в Тулузе.'], ['Il aime le football.', 'Он любит футбол.'], ['Presque chaque jour, il va au stade.', 'Почти каждый день он ходит на стадион.'], ['Toute la ville est au stade.', 'Весь город на стадионе.'], ["L'équipe de sa ville gagne le match.", 'Команда его города выигрывает матч.']],
    },
    exercises: [
      choose('Выберите слово', [
        g('___ allez-vous?', 'Où', ['Qui', 'Que']),
        g('___ reviennent-ils? (откуда)', "D'où", ['Où', 'De qui']),
        g('___ la ville est au stade.', 'Toute', ['Tout', 'Tous']),
        g('Ils jouent ___ les jours.', 'tous', ['tout', 'toutes']),
      ]),
      type('Поставьте глагол в форму «вы»', [
        ['écouter → vous ___', 'écoutez'],
        ['travailler → vous ___', 'travaillez'],
        ['aller → vous ___', 'allez'],
        ['apporter → vous ___', 'apportez'],
      ]),
      order('Соберите фразу', [
        ['Où allez-vous ce soir', 'Куда вы идёте сегодня вечером?'],
        ['Ils jouent au football', 'Они играют в футбол'],
        ['Toute la ville est au stade', 'Весь город на стадионе'],
      ]),
    ],
  },
  {
    n: 11, sound: 'Носовой гласный [ɔ̃]',
    reading: [
      'on и om в конце слова или перед согласной (кроме n, m) читаются носовым [ɔ̃]: bon, nom, long.',
      'Перед гласной или удвоенной n носового звука нет: bonne.',
      'p перед t в середине слова часто не читается: compter.',
    ],
    rules: [
      R("C'est и ce sont", "c'est — перед единственным числом, ce sont — перед множественным.", [
        ["C'est ma montre.", 'Это мои часы.'], ['Ce sont mes photos.', 'Это мои фотографии.'],
      ]),
      R('Местоимение on', 'on — «кто-то, люди, мы». Глагол стоит в 3-м лице единственного числа.', [
        ['On sonne.', 'Звонят.'], ['On va au cinéma?', 'Пойдём в кино?'],
      ]),
      R('Настоящее время I группы', 'Окончания: je -e, tu -es, il -e, nous -ons, vous -ez, ils -ent.', [
        ['nous parlons', 'мы говорим'], ['vous parlez', 'вы говорите'],
      ]),
      R('Повелительное наклонение', 'Три формы: на «ты», «мы» и «вы». У I группы на «ты» нет -s.', [
        ['Compte!', 'Считай!'], ['Comptons!', 'Давайте считать!'], ['Comptez!', 'Считайте!'],
      ]),
    ],
    text: {
      title: 'На уроке',
      lines: [['Nous sommes jeudi.', 'Сегодня четверг.'], ['On sonne, le professeur arrive.', 'Звонок, приходит преподаватель.'], ['Nous lisons et nous écrivons.', 'Мы читаем и пишем.'], ['Le professeur nous pose des questions.', 'Преподаватель задаёт нам вопросы.'], ['Nous faisons des progrès.', 'Мы делаем успехи.']],
    },
    exercises: [
      choose("C'est или ce sont?", [
        g('___ mes photos.', 'Ce sont', ["C'est", 'Ce est']),
        g('___ ma montre.', "C'est", ['Ce sont', 'Sont']),
        g('___ nos amis.', 'Ce sont', ["C'est", 'Ils est']),
        g('___ le pont.', "C'est", ['Ce sont', 'Sont']),
      ]),
      type('Поставьте глагол в форму «мы»', [
        ['traverser → nous ___', 'traversons'],
        ['lire → nous ___', 'lisons'],
        ['faire → nous ___', 'faisons'],
        ['répondre → nous ___', 'répondons'],
        ['dire → nous ___', 'disons'],
      ]),
      order('Соберите фразу', [
        ['Ce sont les photos de nos amis', 'Это фотографии наших друзей'],
        ['Nous traversons le pont', 'Мы переходим мост'],
        ['On va au cinéma ce soir', 'Пойдём сегодня вечером в кино'],
      ]),
    ],
  },
  {
    n: 12, sound: 'Носовой гласный [ɛ̃]',
    reading: [
      'in, im, ain, aim, ein, yn в конце слова или перед согласной читаются носовым [ɛ̃]: vingt, demain, peintre.',
      'ien читается [jɛ̃]: bien, il vient.',
    ],
    rules: [
      R('Притяжательные: полная таблица', 'mon, ton, son — перед мужским родом и перед женским словом на гласную; ma, ta, sa — женский род; mes, tes, ses — множественное число. notre, votre, leur — ед. ч.; nos, vos, leurs — мн. ч.', [
        ['son école', 'его (её) школа'], ['leurs amis', 'их друзья'],
      ]),
      R('Указательные: ce, cet, cette, ces', 'ce — м. р., cet — м. р. перед гласной и немым h, cette — ж. р., ces — мн. ч.', [
        ['ce livre, cet élève', 'эта книга, этот ученик'], ['cette année, ces amis', 'этот год, эти друзья'],
      ]),
      R('Глаголы venir, lire, écrire', 'venir: je viens, il vient, nous venons, vous venez, ils viennent. lire: nous lisons. écrire: nous écrivons.', [
        ['Elles viennent du magasin.', 'Они идут из магазина.'],
      ]),
    ],
    text: {
      title: 'Ален',
      lines: [['Alain étudie à la Faculté de médecine.', 'Ален учится на медицинском факультете.'], ['Cette année, il termine ses études.', 'В этом году он заканчивает учёбу.'], ['Il va devenir médecin.', 'Он станет врачом.'], ['Sa sœur revient mardi.', 'Его сестра возвращается во вторник.']],
    },
    exercises: [
      choose('ce, cet, cette или ces?', [
        g('___ élève travaille bien.', 'Cet', ['Ce', 'Cette']),
        g('___ année, il termine ses études.', 'Cette', ['Cet', 'Ce']),
        g('___ peintre est célèbre.', 'Ce', ['Cet', 'Cette']),
        g("J'aime ___ fleurs.", 'ces', ['cet', 'cette']),
      ]),
      type('Вставьте son, sa или ses', [
        ['Il parle à ___ amis.', 'ses'],
        ['Elle aime ___ école.', 'son', 'Перед гласной в женском роде — son'],
        ['Il prépare ___ examen.', 'son'],
        ['Elle téléphone à ___ sœur.', 'sa'],
      ]),
      order('Соберите фразу', [
        ['Il va devenir médecin', 'Он станет врачом'],
        ['Cet élève travaille bien', 'Этот ученик хорошо учится'],
        ['Les jeunes filles viennent du magasin', 'Девушки идут из магазина'],
      ]),
    ],
  },
  {
    n: 13, sound: 'Носовой гласный [œ̃]',
    reading: [
      'un и um в конце слова или перед согласной читаются [œ̃]: un, brun, lundi. Сейчас часто звучат как [ɛ̃].',
      'Связывание после un: un_ami — [n].',
    ],
    rules: [
      R('Неопределённый артикль', 'un — м. р., une — ж. р., des — мн. ч. Употребляется, когда предмет упоминается впервые или «какой-то, один из».', [
        ["J'ai un dictionnaire.", 'У меня есть словарь.'], ['Ce sont des articles.', 'Это статьи.'],
      ]),
      R('Il y a', 'il y a — «есть, имеется, находится». Вопрос: y a-t-il? qu\'y a-t-il? Отрицание: il n\'y a pas de.', [
        ['Sur la table il y a des livres.', 'На столе лежат книги.'], ["Il n'y a pas de dictionnaire.", 'Словаря нет.'],
      ]),
      R('Глагол aller', 'je vais, tu vas, il va, nous allons, vous allez, ils vont.', [
        ['Nous allons au Louvre.', 'Мы идём в Лувр.'],
      ]),
      R('Глаголы как venir: tenir', 'tenir (держать) спрягается как venir: je tiens, il tient, ils tiennent.', [
        ['Elle tient un livre.', 'Она держит книгу.'],
      ]),
    ],
    text: {
      title: 'Дедушка на пенсии',
      lines: [['Monsieur Ferrand est à la retraite.', 'Месье Ферран на пенсии.'], ['Il a un jardin.', 'У него есть сад.'], ['Il adore jardiner et pêcher.', 'Он обожает возиться в саду и рыбачить.'], ['Lundi, c\'est son anniversaire.', 'В понедельник его день рождения.'], ['Chacun lui offre un cadeau.', 'Каждый дарит ему подарок.']],
    },
    exercises: [
      choose('un, une или des?', [
        g("J'ai ___ dictionnaire.", 'un', ['une', 'des']),
        g('Il y a ___ serviette sur la table.', 'une', ['un', 'des']),
        g('Ce sont ___ articles.', 'des', ['un', 'une']),
        g("C'est ___ chapeau brun.", 'un', ['une', 'des']),
      ]),
      type('Проспрягайте aller', [
        ['je ___', 'vais'], ['tu ___', 'vas'], ['nous ___', 'allons'], ['vous ___', 'allez'], ['ils ___', 'vont'],
      ]),
      order('Соберите фразу', [
        ['Il y a des livres sur la table', 'На столе лежат книги'],
        ["Qu'y a-t-il dans ta serviette", 'Что у тебя в портфеле?'],
        ['Nous allons au Louvre', 'Мы идём в Лувр'],
      ]),
    ],
  },
  {
    n: 14, sound: 'Гласные [a] и [ɑ]; носовой [ɑ̃]',
    reading: [
      'an, am, en, em в конце слова или перед согласной читаются носовым [ɑ̃]: grand, chambre, souvent.',
      'â и a перед [z] звучат глубже [ɑ]: pâte, base.',
      'Окончание -ent глаголов не читается: ils parlent.',
    ],
    rules: [
      R('Наречия y и en', 'y — «туда, там» (вместо à + место), en — «оттуда» (вместо de + место). Стоят перед глаголом.', [
        ["Tu vas à Paris? — Oui, j'y vais.", 'Ты едешь в Париж? — Да, еду туда.'], ['Il revient de Lyon? — Oui, il en revient.', 'Он возвращается из Лиона? — Да, оттуда.'],
      ]),
      R('Quand и comment', 'quand — «когда», comment — «как».', [
        ['Quand rentres-tu?', 'Когда ты вернёшься?'], ['Comment allez-vous?', 'Как поживаете?'],
      ]),
      R('Глагол faire', 'je fais, tu fais, il fait, nous faisons, vous faites, ils font.', [
        ['Nous faisons nos exercices.', 'Мы делаем упражнения.'],
      ]),
    ],
    text: {
      title: 'Квартира переводчика',
      lines: [['Jean est interprète.', 'Жан — переводчик.'], ['Son appartement est confortable.', 'Его квартира удобная.'], ['Il se compose de trois pièces.', 'Она состоит из трёх комнат.'], ['Jean va souvent en mission.', 'Жан часто ездит в командировки.'], ['Quand il rentre, il range ses affaires.', 'Когда он возвращается, он убирает вещи.']],
    },
    exercises: [
      choose('y или en?', [
        g("Tu vas au stade? — Oui, j'___ vais.", 'y', ['en', 'le']),
        g('Il revient de Paris? — Oui, il ___ revient.', 'en', ['y', 'le']),
        g('Elle est à la maison? — Oui, elle ___ est.', 'y', ['en', 'la']),
        g('Tu sors du magasin? — Oui, j\'___ sors.', 'en', ['y', 'le']),
      ]),
      type('Проспрягайте faire', [
        ['je ___', 'fais'], ['il ___', 'fait'], ['nous ___', 'faisons'], ['vous ___', 'faites'], ['ils ___', 'font'],
      ]),
      order('Соберите фразу', [
        ["L'appartement se compose de trois pièces", 'Квартира состоит из трёх комнат'],
        ['Comment allez-vous aujourd\'hui', 'Как вы сегодня поживаете?'],
        ['Quand rentres-tu à la maison', 'Когда ты вернёшься домой?'],
      ]),
    ],
  },
  {
    n: 15, sound: 'Полугласный [w]',
    reading: [
      'oi читается [wa]: voir, noir, toi.',
      'oin читается [wɛ̃]: loin, coin.',
      'ou перед гласной — [w]: oui.',
    ],
    rules: [
      R('Cela (ça)', 'cela — «это»; в разговоре ça.', [
        ['Cela m\'intéresse.', 'Это меня интересует.'], ["Ça, c'est sûr.", 'Это уж точно.'],
      ]),
      R('После отрицания — de', 'В отрицании un, une, des перед прямым дополнением заменяются на de (d\').', [
        ["J'ai une cravate. — Je n'ai pas de cravate.", 'У меня есть галстук. — У меня нет галстука.'], ["Il n'a pas d'allumettes.", 'У него нет спичек.'],
      ]),
      R('Наречия количества + de', 'После beaucoup, peu, assez, trop, combien ставится de без артикля.', [
        ['beaucoup de livres', 'много книг'], ["Combien d'enfants avez-vous?", 'Сколько у вас детей?'],
      ]),
      R('Глагол avoir', "j'ai, tu as, il a, nous avons, vous avez, ils ont.", [
        ['Nous avons un appartement.', 'У нас есть квартира.'],
      ]),
    ],
    text: {
      title: 'Вечером',
      lines: [['Ce soir, je dois choisir une cravate.', 'Сегодня вечером мне надо выбрать галстук.'], ["J'ai un costume noir.", 'У меня чёрный костюм.'], ["Je n'ai pas de cravate noire.", 'У меня нет чёрного галстука.'], ['Mon frère a beaucoup de cravates.', 'У брата много галстуков.'], ['Il me prête une cravate.', 'Он одалживает мне галстук.']],
    },
    exercises: [
      choose('de или des?', [
        g("Je n'ai pas ___ allumettes.", "d'", ['des', 'les']),
        g('Il a beaucoup ___ livres.', 'de', ['des', 'les']),
        g('Il y a ___ livres sur la table.', 'des', ['de', 'du']),
        g('Combien ___ enfants avez-vous?', "d'", ['des', 'les']),
      ]),
      type('Проспрягайте avoir', [
        ["j'___", 'ai'], ['tu ___', 'as'], ['il ___', 'a'], ['nous ___', 'avons'], ['vous ___', 'avez'], ['ils ___', 'ont'],
      ]),
      type('Поставьте в отрицательную форму', [
        ["J'ai une cravate. → Je n'ai pas ___ cravate.", 'de'],
        ["Il a des enfants. → Il n'a pas ___ enfants.", "d'"],
        ["Nous avons un briquet. → Nous n'avons pas ___ briquet.", 'de'],
      ]),
      order('Соберите фразу', [
        ['Il a beaucoup de livres', 'У него много книг'],
        ["Je n'ai pas de cravate noire", 'У меня нет чёрного галстука'],
        ['Cela ne m\'intéresse pas', 'Меня это не интересует'],
      ]),
    ],
  },
  {
    n: 16, sound: 'Полугласный [ɥ]',
    reading: [
      'u перед гласной читается [ɥ] — короткое «ю»: huit, nuit, je suis, essuyer.',
      'y между гласными равно двум i: essuyer [e-sɥi-je].',
    ],
    rules: [
      R('Местоимение en', 'en заменяет существительное с des, de или с числительным и стоит перед глаголом. Числительное остаётся после глагола.', [
        ["Tu as des fruits? — Oui, j'en ai.", 'У тебя есть фрукты? — Да, есть.'], ['Il a deux frères? — Oui, il en a deux.', 'У него два брата? — Да, два.'],
      ]),
      R('Числительные', '1 un, 2 deux, 3 trois, 4 quatre, 5 cinq, 6 six, 7 sept, 8 huit, 9 neuf, 10 dix, 11 onze, 12 douze, 13 treize, 14 quatorze, 15 quinze, 16 seize, 17 dix-sept, 18 dix-huit, 19 dix-neuf, 20 vingt. Возраст: avoir ... ans.', [
        ['Il a vingt-huit ans.', 'Ему двадцать восемь лет.'],
      ]),
      R('Глагол être', 'je suis, tu es, il est, nous sommes, vous êtes, ils sont.', [
        ['Nous sommes pressés.', 'Мы спешим.'],
      ]),
      R('Глагол mettre', 'je mets, tu mets, il met, nous mettons, vous mettez, ils mettent. Значит «класть, ставить, надевать».', [
        ['Je mets ma veste.', 'Я надеваю куртку.'],
      ]),
    ],
    text: {
      title: 'Журналист',
      lines: [['Robert a vingt-huit ans.', 'Роберу двадцать восемь лет.'], ['Il est journaliste de radio.', 'Он журналист на радио.'], ['Il a toujours beaucoup de travail.', 'У него всегда много работы.'], ['Il rencontre beaucoup de gens.', 'Он встречается со многими людьми.'], ['Son métier est passionnant.', 'Его профессия увлекательная.']],
    },
    exercises: [
      choose('Выберите форму', [
        g("Tu as des fruits? — Oui, j'___ ai.", 'en', ['y', 'les']),
        g('Nous ___ pressés.', 'sommes', ['êtes', 'sont']),
        g('Vous ___ journaliste?', 'êtes', ['sommes', 'est']),
        g('Ils ___ leurs livres ici.', 'mettent', ['mets', 'mettez']),
      ]),
      type('Напишите числа словами', [
        ['8 → ___', 'huit'], ['12 → ___', 'douze'], ['15 → ___', 'quinze'], ['18 → ___', 'dix-huit'], ['20 → ___', 'vingt'],
      ]),
      type('Ответьте с en', [
        ["Tu as des enfants? — Oui, j'___ ai deux.", 'en'],
        ["Il y a des fruits? — Oui, il y ___ a.", 'en'],
        ["Vous avez des livres? — Oui, nous ___ avons.", 'en'],
      ]),
      order('Соберите фразу', [
        ['Il a vingt-huit ans', 'Ему двадцать восемь лет'],
        ["Excusez-moi, je suis pressé", 'Извините, я спешу'],
        ["Oui, j'en ai deux", 'Да, у меня их два'],
      ]),
    ],
  },
];
