// Grammar topics, part 2: verbs, conjugation, tenses.
import { ex, formula, h, p, rule, table, timeline, tip, type GrammarSection } from '../grammar.ts';

const PERSONS = ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'];
/** A two-column conjugation table: person and form. */
const conj = (forms: string[], head = 'présent') => table(['', head], ...forms.map((f, i) => [PERSONS[i], f]));

export const VERBS: GrammarSection = {
  title: 'Глаголы',
  icon: 'flash',
  topics: [
    {
      id: 'verbs', title: 'Французские глаголы', fr: 'Les verbes', icon: 'flash', word: 'parler',
      blocks: [
        p('Глаголы делятся на три группы. От группы зависит, как глагол спрягается.'),
        table(['группа', 'инфинитив', 'пример'],
          ['1', '-er', 'parler, aimer'],
          ['2', '-ir (nous -issons)', 'finir, choisir'],
          ['3', 'остальные', 'faire, prendre, voir']),
        rule('Первая группа самая большая и самая правильная. Исключение: aller, он из третьей.'),
        h('Два главных глагола'),
        p('être и avoir нужны везде: и сами по себе, и для сложных времён.'),
        table(['', 'être', 'avoir'], ['je', 'suis', 'ai'], ['tu', 'es', 'as'], ['il / elle', 'est', 'a'], ['nous', 'sommes', 'avons'], ['vous', 'êtes', 'avez'], ['ils / elles', 'sont', 'ont']),
      ],
      quiz: [
        { q: 'К какой группе относится «choisir»?', a: '2', o: ['1', '3'], hint: 'nous choisissons: вторая группа.' },
        { q: 'К какой группе относится «aller»?', a: '3', o: ['1', '2'], hint: 'aller кончается на -er, но спрягается неправильно.' },
        { q: 'Nous … français.', a: 'sommes', o: ['avons', 'êtes'] },
      ],
    },
    {
      id: 'conjugation', title: 'Спряжение глаголов', fr: 'La conjugaison', icon: 'git-branch', word: 'je parle',
      blocks: [
        p('Чтобы проспрягать глагол, отбросьте окончание инфинитива и добавьте окончание лица.'),
        h('1 группа: parler'),
        formula('parl-', '-e, -es, -e, -ons, -ez, -ent'),
        conj(['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent']),
        tip('-e, -es, -ent не читаются: parle, parles, parlent звучат одинаково.'),
        h('2 группа: finir'),
        formula('fin-', '-is, -is, -it, -issons, -issez, -issent'),
        conj(['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent']),
        h('3 группа'),
        p('Каждый глагол надо учить отдельно, но многие похожи между собой.'),
        table(['', 'aller', 'faire', 'prendre'],
          ['je', 'vais', 'fais', 'prends'], ['tu', 'vas', 'fais', 'prends'], ['il / elle', 'va', 'fait', 'prend'],
          ['nous', 'allons', 'faisons', 'prenons'], ['vous', 'allez', 'faites', 'prenez'], ['ils / elles', 'vont', 'font', 'prennent']),
      ],
      quiz: [
        { q: 'Vous … (parler)', a: 'parlez', o: ['parlons', 'parlent'] },
        { q: 'Ils … (finir)', a: 'finissent', o: ['finent', 'finisent'] },
        { q: 'Nous … (aller)', a: 'allons', o: ['vont', 'allez'] },
        { q: 'Vous … (faire)', a: 'faites', o: ['faisez', 'fait'] },
      ],
    },
    {
      id: 'voir', title: 'Глагол voir', fr: 'Voir — видеть', icon: 'eye', word: 'je vois',
      blocks: [
        conj(['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient']),
        table(['время', 'форма'], ['passé composé', 'j\'ai vu'], ['imparfait', 'je voyais'], ['futur simple', 'je verrai']),
        ex(['Je vois la mer.', 'Я вижу море.'], ['On se voit demain ?', 'Увидимся завтра?'], ['Nous verrons.', 'Посмотрим.']),
      ],
      quiz: [
        { q: 'Nous … la tour Eiffel.', a: 'voyons', o: ['voions', 'voyez'] },
        { q: 'Hier, j\'ai … un film.', a: 'vu', o: ['voi', 'vois'] },
        { q: 'Demain, tu … (futur)', a: 'verras', o: ['voiras', 'voyeras'] },
      ],
    },
    {
      id: 'vouloir', title: 'Глагол vouloir', fr: 'Vouloir — хотеть', icon: 'heart', word: 'je veux',
      blocks: [
        conj(['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent']),
        table(['время', 'форма'], ['passé composé', 'j\'ai voulu'], ['futur simple', 'je voudrai'], ['вежливо', 'je voudrais']),
        rule('Je voudrais звучит вежливее, чем je veux. Так просят в магазине и кафе.'),
        ex(['Je voudrais un café.', 'Я бы хотел кофе.'], ['Tu veux venir ?', 'Хочешь прийти?'], ['Ils veulent partir.', 'Они хотят уехать.']),
      ],
      quiz: [
        { q: 'Ils … dormir.', a: 'veulent', o: ['voulent', 'veut'] },
        { q: 'Вежливо: Je … un thé.', a: 'voudrais', o: ['veux', 'voulais'] },
        { q: 'Vous … du pain ?', a: 'voulez', o: ['veulez', 'voulons'] },
      ],
    },
    {
      id: 'savoir', title: 'Глагол savoir', fr: 'Savoir — знать, уметь', icon: 'bulb', word: 'je sais',
      blocks: [
        conj(['sais', 'sais', 'sait', 'savons', 'savez', 'savent']),
        table(['время', 'форма'], ['passé composé', 'j\'ai su'], ['futur simple', 'je saurai']),
        rule('savoir + инфинитив значит «уметь»: Je sais nager. Знакомство с человеком или местом передаёт connaître.'),
        ex(['Je ne sais pas.', 'Я не знаю.'], ['Tu sais conduire ?', 'Ты умеешь водить?'], ['Je connais Paris.', 'Я знаю Париж.']),
      ],
      quiz: [
        { q: 'Elle … nager.', a: 'sait', o: ['sais', 'connaît'] },
        { q: 'Je … bien cette ville.', a: 'connais', o: ['sais', 'savons'], hint: 'Город знают через connaître.' },
        { q: 'Vous … où il habite ?', a: 'savez', o: ['savons', 'sait'] },
      ],
    },
    {
      id: 'dormir', title: 'Глагол dormir', fr: 'Dormir — спать', icon: 'moon', word: 'je dors',
      blocks: [
        p('В единственном числе согласная основы исчезает: dor-s. Так же спрягаются partir, sortir, sentir, servir.'),
        conj(['dors', 'dors', 'dort', 'dormons', 'dormez', 'dorment']),
        table(['время', 'форма'], ['passé composé', 'j\'ai dormi'], ['futur simple', 'je dormirai']),
        ex(['Le bébé dort.', 'Малыш спит.'], ['Tu as bien dormi ?', 'Ты хорошо спал?'], ['Je pars demain.', 'Я уезжаю завтра.']),
      ],
      quiz: [
        { q: 'Il … déjà.', a: 'dort', o: ['dorme', 'dormit'] },
        { q: 'Nous … à huit heures (partir).', a: 'partons', o: ['parts', 'partissons'] },
        { q: 'J\'ai bien …', a: 'dormi', o: ['dormu', 'dort'] },
      ],
    },
    {
      id: 'reflexive-verbs', title: 'Возвратные глаголы', fr: 'Les verbes pronominaux', icon: 'sync', word: 'se laver',
      blocks: [
        p('Действие направлено на себя или друг на друга. Перед глаголом стоит местоимение, как русское -ся.'),
        table(['', 'se laver'], ['je', 'me lave'], ['tu', 'te laves'], ['il / elle', 'se lave'], ['nous', 'nous lavons'], ['vous', 'vous lavez'], ['ils / elles', 'se lavent']),
        rule('В passé composé возвратные глаголы всегда с être: Je me suis levé(e).'),
        ex(['Je me lève à 7 heures.', 'Я встаю в 7 часов.'], ['Ils s\'aiment.', 'Они любят друг друга.'], ['Elle s\'est habillée.', 'Она оделась.'], ['Je ne me couche pas tard.', 'Я не ложусь поздно.']),
        tip('Русское -ся не всегда совпадает: se promener — гулять, se souvenir — помнить.'),
      ],
      quiz: [
        { q: 'Nous … levons tôt.', a: 'nous', o: ['se', 'vous'] },
        { q: 'Hier, elle s\'… couchée tard.', a: 'est', o: ['a', 'ai'], hint: 'Возвратные глаголы спрягаются с être.' },
        { q: 'Tu … appelles comment ?', a: 't\'', o: ['s\'', 'm\''] },
      ],
    },
    {
      id: 'past-participle', title: 'Причастие прошедшего времени', fr: 'Le participe passé', icon: 'checkmark-done', word: 'parlé · fini',
      blocks: [
        p('Нужно для сложных времён и пассивного залога.'),
        table(['группа', 'окончание', 'пример'], ['1', '-é', 'parler → parlé'], ['2', '-i', 'finir → fini'], ['3', 'разные', 'voir → vu']),
        h('Частые неправильные'),
        table(['инфинитив', 'причастие'], ['être', 'été'], ['avoir', 'eu'], ['faire', 'fait'], ['prendre', 'pris'], ['mettre', 'mis'], ['dire', 'dit'], ['écrire', 'écrit'], ['venir', 'venu'], ['pouvoir', 'pu'], ['ouvrir', 'ouvert']),
        h('Согласование'),
        rule('С être причастие согласуется с подлежащим: elle est partie, ils sont venus. С avoir обычно не согласуется.'),
      ],
      quiz: [
        { q: 'prendre → …', a: 'pris', o: ['prendu', 'prené'] },
        { q: 'Elles sont …', a: 'arrivées', o: ['arrivé', 'arrivés'], hint: 'С être согласование: ж. р., мн. ч.' },
        { q: 'faire → …', a: 'fait', o: ['faisé', 'fai'] },
      ],
    },
    {
      id: 'passive-voice', title: 'Пассивный залог', fr: 'La voix passive', icon: 'swap-horizontal', word: 'est fait par',
      blocks: [
        p('Подлежащее не делает действие, а испытывает его на себе.'),
        formula('être', 'participe passé', 'par …'),
        ex(['Le chat mange la souris.', 'Кошка ест мышь.'], ['La souris est mangée par le chat.', 'Мышь съедена кошкой.']),
        rule('Время показывает глагол être, причастие согласуется с подлежащим.'),
        table(['время', 'пример'], ['présent', 'la lettre est écrite'], ['passé composé', 'la lettre a été écrite'], ['futur simple', 'la lettre sera écrite']),
        tip('С чувствами вместо par часто ставят de: Il est aimé de tous.'),
      ],
      quiz: [
        { q: 'Le gâteau … par ma mère.', a: 'est préparé', o: ['a préparé', 'est préparée'] },
        { q: 'La maison a … construite en 1990.', a: 'été', o: ['est', 'eu'] },
        { q: 'Il est respecté … ses collègues.', a: 'de', o: ['à', 'en'], hint: 'С чувствами: de.' },
      ],
    },
  ],
};

export const TENSES: GrammarSection = {
  title: 'Времена',
  icon: 'time',
  topics: [
    {
      id: 'present', title: 'Настоящее время', fr: 'Le présent', icon: 'today', word: 'je parle',
      blocks: [
        timeline({ label: 'présent', at: 0.5, on: true }),
        p('Действие сейчас, привычка или общая истина. Русскому «я говорю» и «я сейчас говорю» соответствует одна форма.'),
        ex(['Je parle français.', 'Я говорю по-французски.'], ['Il travaille le samedi.', 'Он работает по субботам.'], ['L\'eau bout à 100 degrés.', 'Вода кипит при 100 градусах.']),
        rule('Чтобы подчеркнуть, что действие идёт прямо сейчас: être en train de + инфинитив.'),
        ex(['Je suis en train de lire.', 'Я как раз читаю.']),
        tip('Окончания по группам: в теме «Спряжение глаголов».'),
      ],
      quiz: [
        { q: 'Tu … (aimer) le café ?', a: 'aimes', o: ['aime', 'aimez'] },
        { q: 'Ils … (choisir) un film.', a: 'choisissent', o: ['choisent', 'choisirent'] },
        { q: 'Я как раз ем: Je suis … manger.', a: 'en train de', o: ['en train', 'pour'] },
      ],
    },
    {
      id: 'past-tenses', title: 'Прошедшие времена', fr: 'Les temps du passé', icon: 'arrow-undo', word: 'hier',
      blocks: [
        timeline({ label: 'plus-que-parfait', at: 0.08 }, { label: 'imparfait', at: 0.2 }, { label: 'passé composé', at: 0.32, on: true }, { label: 'passé récent', at: 0.43 }),
        p('В разговоре чаще всего нужны три времени. Остальные встречаются в книгах.'),
        table(['время', 'зачем', 'пример'],
          ['passé composé', 'законченное действие', 'j\'ai mangé'],
          ['imparfait', 'фон, привычка, описание', 'je mangeais'],
          ['plus-que-parfait', 'раньше другого прошлого', 'j\'avais mangé'],
          ['passé récent', 'только что', 'je viens de manger'],
          ['passé simple', 'литература', 'il mangea']),
        rule('Passé composé отвечает «что случилось?», imparfait — «как было?».'),
        ex(['Il pleuvait quand je suis sorti.', 'Шёл дождь, когда я вышел.']),
      ],
      quiz: [
        { q: 'Je … de finir (только что).', a: 'viens', o: ['vais', 'suis'] },
        { q: 'Quand j\'étais petit, je … beaucoup.', a: 'lisais', o: ['ai lu', 'lirai'], hint: 'Привычка в прошлом: imparfait.' },
        { q: 'Hier, nous … au cinéma.', a: 'sommes allés', o: ['allions', 'avons allé'] },
      ],
    },
    {
      id: 'passe-compose', title: 'Passé composé', fr: 'Le passé composé', icon: 'checkmark-circle', word: 'j\'ai parlé',
      blocks: [
        timeline({ label: 'passé composé', at: 0.3, on: true }),
        p('Главное разговорное прошедшее: законченное действие, результат.'),
        formula('avoir / être', 'participe passé'),
        conj(['ai parlé', 'as parlé', 'a parlé', 'avons parlé', 'avez parlé', 'ont parlé'], 'parler'),
        h('С être'),
        rule('Глаголы движения и состояния (aller, venir, partir, arriver, entrer, sortir, monter, descendre, naître, mourir, rester, tomber) и все возвратные.'),
        ex(['Je suis allé(e) à Paris.', 'Я ездил(а) в Париж.'], ['Elle est née en 2000.', 'Она родилась в 2000 году.'], ['Nous avons fini.', 'Мы закончили.']),
        tip('Отрицание обнимает вспомогательный глагол: Je n\'ai pas vu.'),
      ],
      quiz: [
        { q: 'Elle … partie hier.', a: 'est', o: ['a', 'était'] },
        { q: 'Nous … mangé une pizza.', a: 'avons', o: ['sommes', 'ont'] },
        { q: 'Je n\'… pas compris.', a: 'ai', o: ['suis', 'as'] },
        { q: 'Ils sont … (venir)', a: 'venus', o: ['venu', 'venis'] },
      ],
    },
    {
      id: 'imparfait', title: 'Imparfait', fr: 'L\'imparfait', icon: 'hourglass', word: 'j\'étais',
      blocks: [
        timeline({ label: 'imparfait', at: 0.18, on: true }, { label: 'imparfait', at: 0.38 }),
        p('Незаконченное прошедшее: описание, фон, привычка, «бывало».'),
        rule('Основа берётся от формы nous в présent без -ons, окончания одни для всех глаголов.'),
        formula('nous parl-ons', '-ais, -ais, -ait, -ions, -iez, -aient'),
        conj(['parlais', 'parlais', 'parlait', 'parlions', 'parliez', 'parlaient'], 'parler'),
        tip('Единственное исключение: être → j\'étais.'),
        ex(['Il faisait beau.', 'Была хорошая погода.'], ['Avant, je jouais au tennis.', 'Раньше я играл в теннис.'], ['Elle lisait quand il est entré.', 'Она читала, когда он вошёл.']),
      ],
      quiz: [
        { q: 'Nous … (finir)', a: 'finissions', o: ['finions', 'finissons'], hint: 'Основа от nous finiss-ons.' },
        { q: 'Tu … (être) fatigué.', a: 'étais', o: ['êtais', 'es'] },
        { q: 'Ils … (avoir) un chien.', a: 'avaient', o: ['avait', 'ont eu'] },
      ],
    },
    {
      id: 'future-tenses', title: 'Будущие времена', fr: 'Les temps du futur', icon: 'arrow-redo', word: 'demain',
      blocks: [
        timeline({ label: 'futur proche', at: 0.6 }, { label: 'futur simple', at: 0.8, on: true }, { label: 'futur antérieur', at: 0.7 }),
        table(['время', 'зачем', 'пример'],
          ['futur proche', 'скоро, уже решено', 'je vais partir'],
          ['futur simple', 'будущее вообще, обещания', 'je partirai'],
          ['futur antérieur', 'раньше другого будущего', 'je serai parti']),
        rule('В разговоре чаще звучит futur proche, в письме и в планах на далёкое будущее — futur simple.'),
        ex(['Ce soir, je vais regarder un film.', 'Вечером я буду смотреть фильм.'], ['Un jour, je visiterai le Japon.', 'Однажды я поеду в Японию.']),
      ],
      quiz: [
        { q: 'Attention, tu … tomber !', a: 'vas', o: ['seras', 'iras'], hint: 'Вот-вот случится: futur proche.' },
        { q: 'Quand j\'aurai fini, je … (sortir).', a: 'sortirai', o: ['sors', 'sortais'] },
        { q: 'Какое время: je serai parti?', a: 'futur antérieur', o: ['futur simple', 'futur proche'] },
      ],
    },
    {
      id: 'futur-proche', title: 'Futur proche', fr: 'Le futur proche', icon: 'walk', word: 'je vais',
      blocks: [
        timeline({ label: 'futur proche', at: 0.62, on: true }),
        p('Ближайшее будущее: «собираюсь», «сейчас сделаю».'),
        formula('aller (présent)', 'инфинитив'),
        conj(['vais manger', 'vas manger', 'va manger', 'allons manger', 'allez manger', 'vont manger'], 'manger'),
        ex(['Il va pleuvoir.', 'Сейчас пойдёт дождь.'], ['Nous allons partir.', 'Мы скоро уезжаем.']),
        tip('Отрицание вокруг aller: Je ne vais pas sortir.'),
      ],
      quiz: [
        { q: 'Ils … acheter une voiture.', a: 'vont', o: ['vais', 'allons'] },
        { q: 'Je ne … pas venir.', a: 'vais', o: ['viens', 'vas'] },
        { q: 'Vous … voir.', a: 'allez', o: ['allons', 'vont'] },
      ],
    },
    {
      id: 'futur-simple', title: 'Futur simple', fr: 'Le futur simple', icon: 'rocket', word: 'je parlerai',
      blocks: [
        timeline({ label: 'futur simple', at: 0.82, on: true }),
        rule('К инфинитиву добавляются окончания -ai, -as, -a, -ons, -ez, -ont. У глаголов на -re конечное e выпадает.'),
        conj(['parlerai', 'parleras', 'parlera', 'parlerons', 'parlerez', 'parleront'], 'parler'),
        ex(['prendre → je prendrai', 'я возьму']),
        h('Особая основа'),
        table(['инфинитив', 'основа'], ['être', 'ser-'], ['avoir', 'aur-'], ['aller', 'ir-'], ['faire', 'fer-'], ['venir', 'viendr-'], ['pouvoir', 'pourr-'], ['voir', 'verr-'], ['vouloir', 'voudr-']),
        tip('После quand о будущем тоже futur: Quand je serai grand…'),
      ],
      quiz: [
        { q: 'Demain, nous … (être) à Lyon.', a: 'serons', o: ['êtrons', 'sommes'] },
        { q: 'Tu … (faire) tes devoirs.', a: 'feras', o: ['fairas', 'fais'] },
        { q: 'Ils … (aller) en France.', a: 'iront', o: ['alleront', 'vont'] },
      ],
    },
    {
      id: 'futur-anterieur', title: 'Futur antérieur', fr: 'Le futur antérieur', icon: 'flag', word: 'j\'aurai fini',
      blocks: [
        timeline({ label: 'futur antérieur', at: 0.68, on: true }, { label: 'futur simple', at: 0.85 }),
        p('Действие закончится раньше другого действия в будущем.'),
        formula('avoir / être (futur simple)', 'participe passé'),
        conj(['aurai fini', 'auras fini', 'aura fini', 'aurons fini', 'aurez fini', 'auront fini'], 'finir'),
        ex(['Quand tu arriveras, j\'aurai préparé le dîner.', 'Когда ты придёшь, я уже приготовлю ужин.'], ['Elle sera partie avant midi.', 'Она уедет до полудня.']),
      ],
      quiz: [
        { q: 'Dès que j\'… fini, je t\'appelle.', a: 'aurai', o: ['ai', 'avais'] },
        { q: 'Ils … arrivés avant nous.', a: 'seront', o: ['auront', 'sont'] },
        { q: 'Что выражает futur antérieur?', a: 'действие раньше другого будущего', o: ['действие прямо сейчас', 'привычку в прошлом'] },
      ],
    },
  ],
};
