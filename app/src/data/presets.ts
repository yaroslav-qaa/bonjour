import base from './cards.json';
import extra from './extra.json';
import type { Card, CardSet } from '../logic';

// Names, topics and levels for the built-in sets. Set ids match cards.json of the web app,
// so progress keys ("fr|ru") stay the same.
type Meta = { title: string; topic: string; level: 'A1' | 'A2' };
const META: Record<number, Meta> = {
  1: { title: 'Приветствия и вежливость', topic: 'Основы', level: 'A1' },
  2: { title: 'Семья и люди', topic: 'Люди', level: 'A1' },
  3: { title: 'Être, avoir, aller', topic: 'Грамматика', level: 'A1' },
  4: { title: 'Числа 0–20', topic: 'Основы', level: 'A1' },
  5: { title: 'Дни недели', topic: 'Время', level: 'A1' },
  6: { title: 'Месяцы', topic: 'Время', level: 'A1' },
  7: { title: 'Времена года', topic: 'Время', level: 'A1' },
  8: { title: 'Погода', topic: 'Природа', level: 'A1' },
  9: { title: 'Время суток', topic: 'Время', level: 'A1' },
  10: { title: 'Вопросительные слова', topic: 'Грамматика', level: 'A1' },
  11: { title: 'Личные местоимения', topic: 'Грамматика', level: 'A1' },
  12: { title: 'Указательные и притяжательные', topic: 'Грамматика', level: 'A1' },
  13: { title: 'Предлоги места', topic: 'Грамматика', level: 'A1' },
  14: { title: 'Страна, язык, профессия', topic: 'Люди', level: 'A1' },
  15: { title: 'Продукты', topic: 'Еда', level: 'A1' },
  16: { title: 'Город', topic: 'Город', level: 'A1' },
  17: { title: 'Квартира', topic: 'Дом', level: 'A1' },
  18: { title: 'Одежда', topic: 'Покупки', level: 'A1' },
  19: { title: 'Тело', topic: 'Здоровье', level: 'A1' },
  20: { title: 'Досуг и хобби', topic: 'Досуг', level: 'A1' },
  21: { title: 'Погода и прилагательные', topic: 'Описание', level: 'A1' },
  22: { title: 'Частые глаголы 1', topic: 'Глаголы', level: 'A2' },
  23: { title: 'Частые глаголы 2', topic: 'Глаголы', level: 'A2' },
  24: { title: 'Когда: наречия времени', topic: 'Время', level: 'A2' },
  25: { title: 'Месяцы и сезоны (повторение)', topic: 'Время', level: 'A2' },
  26: { title: 'Родственники и знакомые', topic: 'Люди', level: 'A2' },
  27: { title: 'Работа и офис', topic: 'Работа', level: 'A2' },
  28: { title: 'Задачи и команда', topic: 'Работа', level: 'A2' },
  29: { title: 'Общение и тексты', topic: 'Работа', level: 'A2' },
  30: { title: 'Направления и связки', topic: 'Город', level: 'A2' },
  31: { title: 'Характер и качества', topic: 'Описание', level: 'A2' },
  32: { title: 'Как часто', topic: 'Время', level: 'A2' },
  33: { title: 'Вежливые фразы', topic: 'Основы', level: 'A2' },
  34: { title: 'Фразы о себе', topic: 'Основы', level: 'A2' },
  35: { title: 'Притяжательные местоимения', topic: 'Грамматика', level: 'A2' },
  36: { title: 'Здоровье', topic: 'Здоровье', level: 'A2' },
  37: { title: 'Покупки и цены', topic: 'Покупки', level: 'A2' },
  38: { title: 'Дом: комнаты и части', topic: 'Дом', level: 'A2' },
  39: { title: 'Посуда и предметы', topic: 'Дом', level: 'A2' },
  40: { title: 'Продукты 2', topic: 'Еда', level: 'A2' },
  41: { title: 'Дорога по городу', topic: 'Город', level: 'A2' },
  42: { title: 'Погода и сезоны (повторение)', topic: 'Природа', level: 'A2' },
  101: { title: 'Кафе и ресторан', topic: 'Еда', level: 'A1' },
  102: { title: 'Транспорт и поездки', topic: 'Город', level: 'A1' },
  103: { title: 'Цвета', topic: 'Описание', level: 'A1' },
  104: { title: 'Животные и природа', topic: 'Природа', level: 'A1' },
  105: { title: 'Чувства и мнения', topic: 'Описание', level: 'A2' },
};

export const TOPICS = ['Основы', 'Грамматика', 'Время', 'Люди', 'Еда', 'Город', 'Дом', 'Покупки', 'Здоровье', 'Работа', 'Досуг', 'Описание', 'Природа', 'Глаголы'];

type RawSet = { id: number; cards: Card[] };

export const PRESETS: CardSet[] = ([...base, ...extra] as RawSet[]).map((s) => {
  const m = META[s.id] ?? { title: 'Набор ' + s.id, topic: 'Основы', level: 'A1' as const };
  return { id: String(s.id), title: m.title, topic: m.topic, level: m.level, custom: false, cards: s.cards };
});
