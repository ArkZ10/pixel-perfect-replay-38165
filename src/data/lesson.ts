export interface ChineseEntry { hanzi: string; pinyin: string; meaning: string }
export interface DialogueLine extends ChineseEntry { speaker: string; lookup?: ChineseEntry[] }
export interface Exercise { id: string; tiles: string[]; answers: string[][]; meaning: string }
interface SectionBase { id: string; lesson_id: string; title: string; position: number }
export type Section = SectionBase & (
  | { type: 'dialogue'; content: { lines: DialogueLine[]; subtitle: string } }
  | { type: 'vocabulary'; content: { items: ChineseEntry[] } }
  | { type: 'grammar'; content: { explanation: string; pattern: string; examples: ChineseEntry[]; exercises: Exercise[] } }
);
const entry = (hanzi: string, pinyin: string, meaning: string): ChineseEntry => ({ hanzi, pinyin, meaning });
const vocabularyI = [entry('你', 'nǐ', 'you'), entry('好', 'hǎo', 'good; well'), entry('我', 'wǒ', 'I; me'), entry('喜歡', 'xǐhuān', 'to like'), entry('喝', 'hē', 'to drink'), entry('茶', 'chá', 'tea'), entry('呢', 'ne', 'follow-up question particle'), entry('也', 'yě', 'also; too')];
const vocabularyII = [entry('今天', 'jīntiān', 'today'), entry('忙', 'máng', 'busy'), entry('不', 'bù', 'not'), entry('很', 'hěn', 'very; quite'), entry('嗎', 'ma', 'yes–no question particle'), entry('是', 'shì', 'to be'), entry('學生', 'xuéshēng', 'student'), entry('他', 'tā', 'he; him')];
const line = (speaker: string, hanzi: string, pinyin: string, meaning: string, lookup?: ChineseEntry[]): DialogueLine => ({ speaker, hanzi, pinyin, meaning, ...(lookup ? { lookup } : {}) });
const base = (id: string, title: string, position: number): SectionBase => ({ id, title, position, lesson_id: 'lesson-01' });
function grammar(id: string, title: string, position: number, explanation: string, pattern: string, example: ChineseEntry, tiles: string[], answers: string[][], meaning: string): Section {
  return { ...base(id, title, position), type: 'grammar', content: { explanation, pattern, examples: [example], exercises: [{ id: `${id}-exercise`, tiles, answers, meaning }] } };
}
export const sections: Section[] = ([
  { ...base('dialogue-1', 'Dialogue I', 1), type: 'dialogue', content: { subtitle: 'A little conversation over tea', lines: [
    line('小明', '你好！', 'Nǐ hǎo!', 'Hello!', [entry('你好', 'nǐ hǎo', 'hello')]),
    line('小美', '你好！你喜歡喝茶嗎？', 'Nǐ hǎo! Nǐ xǐhuān hē chá ma?', 'Hello! Do you like drinking tea?', [entry('你好', 'nǐ hǎo', 'hello')]),
    line('小明', '我喜歡喝茶。你呢？', 'Wǒ xǐhuān hē chá. Nǐ ne?', 'I like drinking tea. How about you?'),
    line('小美', '我也喜歡喝茶。', 'Wǒ yě xǐhuān hē chá.', 'I like drinking tea, too.'),
  ] } },
  { ...base('vocabulary-1', 'Vocabulary I', 2), type: 'vocabulary', content: { items: vocabularyI } },
  { ...base('dialogue-2', 'Dialogue II', 3), type: 'dialogue', content: { subtitle: 'Getting to know each other', lines: [
    line('小美', '你今天忙不忙？', 'Nǐ jīntiān máng bù máng?', 'Are you busy today?'),
    line('小明', '我今天不忙。你呢？', 'Wǒ jīntiān bù máng. Nǐ ne?', 'I am not busy today. How about you?'),
    line('小美', '我很忙。你是學生嗎？', 'Wǒ hěn máng. Nǐ shì xuéshēng ma?', 'I am busy. Are you a student?'),
    line('小明', '我是學生。', 'Wǒ shì xuéshēng.', 'I am a student.'),
  ] } },
  { ...base('vocabulary-2', 'Vocabulary II', 4), type: 'vocabulary', content: { items: vocabularyII } },
  grammar('a-not-a', 'A-not-A Questions', 5, 'Repeat a verb or adjective with 不 between the two forms to ask a yes–no question. Do not add 嗎 to this question pattern.', 'Subject + verb / adjective + 不 + verb / adjective？', entry('你忙不忙？', 'Nǐ máng bù máng?', 'Are you busy?'), ['喜歡', '你', '茶', '不', '喜歡'], [['你', '喜歡', '不', '喜歡', '茶']], 'Do you like tea?'),
  grammar('ma-questions', 'Questions with 嗎', 6, 'Add 嗎 to the end of a statement to turn it into a yes–no question. The word order stays the same.', 'Statement + 嗎？', entry('你喜歡喝茶嗎？', 'Nǐ xǐhuān hē chá ma?', 'Do you like drinking tea?'), ['學生', '嗎', '你', '是'], [['你', '是', '學生', '嗎']], 'Are you a student?'),
  grammar('affirmative', 'Affirmative Answers', 7, 'Answer positively by repeating the main verb or adjective. You can include the subject, or leave it out when the context is clear.', '(Subject) + verb / adjective', entry('你是學生嗎？ — 我是學生。', 'Nǐ shì xuéshēng ma? — Wǒ shì xuéshēng.', 'Are you a student? — I am a student.'), ['茶', '喝', '我', '喜歡'], [['我', '喜歡', '喝', '茶']], 'I like drinking tea.'),
  grammar('negative', 'Negative Replies with 不', 8, 'Put 不 before the verb or adjective to make a negative reply. Before another fourth tone, 不 is pronounced bú.', 'Subject + 不 + verb / adjective', entry('我不喜歡喝茶。', 'Wǒ bù xǐhuān hē chá.', 'I do not like drinking tea.'), ['是', '學生', '不', '我'], [['我', '不', '是', '學生']], 'I am not a student.'),
  grammar('hen', 'Modification Marker 很', 9, '很 connects a subject to an adjective. In a neutral statement it often means simply “is,” rather than an emphatic “very.”', 'Subject + 很 + adjective', entry('他很好。', 'Tā hěn hǎo.', 'He is well.'), ['忙', '今天', '我', '很'], [['我', '今天', '很', '忙'], ['今天', '我', '很', '忙']], 'I am busy today.'),
  grammar('ne', 'Follow-up Questions with 呢', 10, 'Use 呢 after a person or topic to ask “How about…?” The rest of the question is understood from the conversation.', 'Subject / topic + 呢？', entry('我很忙。你呢？', 'Wǒ hěn máng. Nǐ ne?', 'I am busy. How about you?'), ['呢', '他'], [['他', '呢']], 'How about him?'),
] satisfies Section[]).sort((a, b) => a.position - b.position);
export const dictionary = [...vocabularyI, ...vocabularyII];

export interface WordSegment { text: string; entry?: ChineseEntry }
export function segmentWords(text: string, local: ChineseEntry[] = []): WordSegment[] {
  const entries = [...local, ...dictionary].filter((word, index, list) => list.findIndex(other => other.hanzi === word.hanzi) === index).sort((a, b) => b.hanzi.length - a.hanzi.length);
  const result: WordSegment[] = [];
  let offset = 0;
  while (offset < text.length) {
    const found = entries.find(word => text.startsWith(word.hanzi, offset));
    if (found) { result.push({ text: found.hanzi, entry: found }); offset += found.hanzi.length; }
    else { result.push({ text: text.slice(offset, offset + 1) }); offset++; }
  }
  return result;
}
export function checkExercise(exercise: Exercise, selected: number[]): boolean {
  const words = selected.map(index => exercise.tiles[index]);
  return exercise.answers.some(answer => answer.length === words.length && answer.every((word, index) => word === words[index]));
}