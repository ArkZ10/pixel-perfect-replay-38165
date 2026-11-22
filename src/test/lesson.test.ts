import { describe, expect, it } from 'vitest';
import { checkExercise, sections, segmentWords, type Exercise } from '@/data/lesson';

describe('Local study content', () => {
  it('keeps all ten sections in the requested order', () => {
    expect(sections.map(section => section.title)).toEqual(['Dialogue I', 'Vocabulary I', 'Dialogue II', 'Vocabulary II', 'A-not-A Questions', 'Questions with 嗎', 'Affirmative Answers', 'Negative Replies with 不', 'Modification Marker 很', 'Follow-up Questions with 呢']);
  });
  it('keeps 喜歡 together with its full lookup entry', () => {
    const segments = segmentWords('我喜歡喝茶。');
    expect(segments.find(segment => segment.text === '喜歡')?.entry).toEqual({ hanzi: '喜歡', pinyin: 'xǐhuān', meaning: 'to like' });
    expect(segments.some(segment => segment.text === '喜' || segment.text === '歡')).toBe(false);
  });
  it('gives sentence-specific meanings precedence', () => {
    expect(segmentWords('好。', [{ hanzi: '好', pinyin: 'hǎo', meaning: 'okay' }])[0]?.entry?.meaning).toBe('okay');
  });
  it('leaves punctuation and unknown words as plain text', () => {
    expect(segmentWords('龍。')).toEqual([{ text: '龍' }, { text: '。' }]);
  });
  it('handles repeated tiles independently', () => {
    const section = sections.find(item => item.id === 'a-not-a');
    if (section?.type !== 'grammar') throw new Error('Missing grammar');
    const exercise = section.content.exercises[0];
    if (!exercise) throw new Error('Missing exercise');
    expect(checkExercise(exercise, [1, 0, 3, 4, 2])).toBe(true);
    expect(checkExercise(exercise, [1, 0, 3, 2])).toBe(false);
  });
  it('accepts multiple valid word orders and rejects invalid ones', () => {
    const exercise: Exercise = { id: 'test', tiles: ['忙', '今天', '我', '很'], answers: [['我', '今天', '很', '忙'], ['今天', '我', '很', '忙']], meaning: 'I am busy today.' };
    expect(checkExercise(exercise, [2, 1, 3, 0])).toBe(true);
    expect(checkExercise(exercise, [1, 2, 3, 0])).toBe(true);
    expect(checkExercise(exercise, [3, 0, 2, 1])).toBe(false);
  });
  it('keeps vocabulary decks separate', () => {
    const decks = sections.filter(section => section.type === 'vocabulary');
    expect(decks).toHaveLength(2);
    expect(decks[0]?.content.items.map(item => item.hanzi)).toContain('喜歡');
    expect(decks[1]?.content.items.map(item => item.hanzi)).toContain('學生');
  });
});