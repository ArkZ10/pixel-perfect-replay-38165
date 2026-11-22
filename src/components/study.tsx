import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, GraduationCap, Layers, Menu, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { checkExercise, sections, segmentWords, type ChineseEntry, type DialogueLine, type Exercise, type Section } from '@/data/lesson';
import teaAsset from '@/assets/chinese-tea.asset.json';

function LookupWord({ word }: { word: ChineseEntry }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hide = () => { timer.current = setTimeout(() => setOpen(false), 120); };
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild><Button variant="word" onMouseEnter={event => { if (window.matchMedia('(hover: hover)').matches && event.buttons === 0) show(); }} onMouseLeave={() => { if (window.matchMedia('(hover: hover)').matches) hide(); }} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) show(); }} aria-label={`Look up ${word.hanzi}`}>{word.hanzi}</Button></PopoverTrigger>
    <PopoverContent className="lookup-popup" side="top" sideOffset={10} collisionPadding={16} onOpenAutoFocus={event => event.preventDefault()} onCloseAutoFocus={event => event.preventDefault()} onMouseEnter={show} onMouseLeave={hide}>
      <span className="lookup-hanzi" lang="zh-Hant">{word.hanzi}</span><span className="lookup-pinyin">{word.pinyin}</span><span className="lookup-meaning">{word.meaning}</span>
    </PopoverContent>
  </Popover>;
}

function ChineseSentence({ line }: { line: DialogueLine }) {
  return <div className="dialogue-hanzi" lang="zh-Hant">{segmentWords(line.hanzi, line.lookup).map((segment, index) => segment.entry ? <LookupWord key={index} word={segment.entry} /> : <span key={index}>{segment.text}</span>)}</div>;
}

function Dialogue({ section, pinyin, english }: { section: Extract<Section, { type: 'dialogue' }>; pinyin: boolean; english: boolean }) {
  return <div className="dialogue-lines">{section.content.lines.map((line, index) => <div className="dialogue-line" key={index}>
    <div className={`speaker-avatar speaker-${index % 2}`} lang="zh-Hant">{index % 2 === 0 ? '明' : '美'}</div>
    <div className="line-content"><div className="speaker-name">{line.speaker}<span>{line.speaker === '小明' ? 'Xiǎo Míng' : 'Xiǎo Měi'}</span></div>
      <ChineseSentence line={line} />
      {pinyin && <p className="sentence-pinyin">{line.pinyin}</p>}
      {english && <p className="sentence-meaning">{line.meaning}</p>}
    </div>
    <span className="line-number">{String(index + 1).padStart(2, '0')}</span>
  </div>)}</div>;
}

function Vocabulary({ section }: { section: Extract<Section, { type: 'vocabulary' }> }) {
  const [view, setView] = useState<'cards' | 'list'>('cards');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [search, setSearch] = useState('');
  const items = section.content.items;
  const card = items[index];
  const move = (delta: number) => { setIndex(current => (current + delta + items.length) % items.length); setFlipped(false); };
  const filtered = items.filter(item => `${item.hanzi} ${item.pinyin} ${item.meaning}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="vocabulary-content">
    <div className="vocabulary-toolbar"><div className="segmented-control" aria-label="Vocabulary view"><Button variant="ghost" onClick={() => setView('cards')} aria-pressed={view === 'cards'}><Layers />Flashcards</Button><Button variant="ghost" onClick={() => setView('list')} aria-pressed={view === 'list'}><Search />Word list</Button></div><span className="small-muted">{items.length} words</span></div>
    {view === 'cards' && card ? <div className="flashcard-layout">
      <Button variant="outline" size="icon" aria-label={`Previous card in ${section.title}`} title="Previous card" onClick={() => move(-1)}><ArrowLeft /></Button>
      <div className="flashcard-center"><Button variant="ghost" className={`flashcard ${flipped ? 'is-flipped' : ''}`} onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Hide card meaning' : 'Reveal card meaning'}>
        <span className="card-eyebrow">{flipped ? 'MEANING' : 'TRADITIONAL CHINESE'}</span><span className="card-hanzi" lang="zh-Hant">{card.hanzi}</span>
        {flipped ? <span className="card-answer"><span>{card.pinyin}</span><span>{card.meaning}</span></span> : <RotateCcw className="card-flip-icon" />}
      </Button><div className="card-counter"><span>{String(index + 1).padStart(2, '0')}</span><span>/</span><span>{String(items.length).padStart(2, '0')}</span></div></div>
      <Button variant="outline" size="icon" aria-label={`Next card in ${section.title}`} title="Next card" onClick={() => move(1)}><ArrowRight /></Button>
    </div> : <div className="word-list"><label className="search-field"><Search size={17} /><input aria-label={`Search ${section.title}`} placeholder="Search hanzi, pinyin, or meaning…" value={search} onChange={event => setSearch(event.target.value)} /></label>
      <div className="word-list-head"><span>WORD</span><span>PINYIN</span><span>MEANING</span></div>{filtered.map(item => <div className="word-list-row" key={item.hanzi}><span lang="zh-Hant">{item.hanzi}</span><span>{item.pinyin}</span><span>{item.meaning}</span></div>)}{filtered.length === 0 && <p className="empty-result">No matching words.</p>}
    </div>}
  </div>;
}

function Rearrangement({ exercise }: { exercise: Exercise }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null);
  const update = (next: number[]) => { setSelected(next); setResult(null); };
  return <div className="exercise">
    <div className="exercise-label"><Sparkles size={15} /> PUT IT INTO PRACTICE</div>
    <p className="exercise-prompt">{exercise.meaning}</p>
    <div className="answer-area" aria-label="Your sentence">{selected.length === 0 ? <span className="answer-placeholder">Your sentence</span> : selected.map(index => <Button key={index} variant="tile" onClick={() => update(selected.filter(item => item !== index))} aria-label={`Remove ${exercise.tiles[index]}`}><span lang="zh-Hant">{exercise.tiles[index]}</span><X size={12} /></Button>)}</div>
    <div className="available-tiles" aria-label="Available words">{exercise.tiles.map((tile, index) => <Button variant="tile" key={index} disabled={selected.includes(index)} onClick={() => update([...selected, index])} aria-label={`Select ${tile}, tile ${index + 1}`}><span lang="zh-Hant">{tile}</span></Button>)}</div>
    <div className="exercise-actions"><Button onClick={() => setResult(checkExercise(exercise, selected) ? 'correct' : 'incorrect')} disabled={selected.length === 0}><Check />Check answer</Button><Button variant="ghost" onClick={() => update([])}><RotateCcw />Reset</Button>
    {result && <p role="status" className={`exercise-result ${result}`}>{result === 'correct' ? 'Correct! Nicely done.' : 'Not quite. Try another word order.'}</p>}</div>
  </div>;
}

function Grammar({ section }: { section: Extract<Section, { type: 'grammar' }> }) {
  return <div className="grammar-content"><p className="grammar-explanation">{section.content.explanation}</p><div className="sentence-pattern"><span>SENTENCE PATTERN</span><p>{section.content.pattern}</p></div>
    <div className="worked-examples">{section.content.examples.map(example => <div key={example.hanzi}><p lang="zh-Hant">{example.hanzi}</p><p>{example.pinyin}</p><p>{example.meaning}</p></div>)}</div>
    {section.content.exercises.map(exercise => <Rearrangement key={exercise.id} exercise={exercise} />)}
  </div>;
}

export function StudyPage() {
  const [pinyin, setPinyin] = useState(true);
  const [english, setEnglish] = useState(true);
  const [active, setActive] = useState('dialogue-1');
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id); }, { rootMargin: '-15% 0px -65% 0px' });
    document.querySelectorAll('.lesson-section').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  const goTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); setActive(id); setMenu(false); };
  return <div className="study-app">
    {menu && <div className="mobile-backdrop" onClick={() => setMenu(false)} />}
    <aside className={`study-sidebar ${menu ? 'is-open' : ''}`}>
      <a href="/" className="brand" aria-label="ABChinese home"><span className="brand-mark" lang="zh-Hant">文</span><span>AB<span className="brand-accent">Chinese</span></span></a>
      <div className="sidebar-course"><span className="overline">YOUR CLASSROOM</span><p>Everyday Chinese</p><span>Traditional Chinese · Beginner</span></div>
      <div className="lesson-selector"><span className="lesson-icon"><BookOpen size={18} /></span><div><span>LESSON 01</span><p>Getting acquainted</p></div></div>
      <nav aria-label="Lesson sections"><span className="nav-group-label">CONVERSATION & VOCABULARY</span>{sections.slice(0, 4).map(section => <Button key={section.id} variant="navigation" aria-current={active === section.id ? 'location' : undefined} onClick={() => goTo(section.id)}><span className="nav-number">{String(section.position).padStart(2, '0')}</span><span>{section.title}</span>{active === section.id && <span className="active-dot" />}</Button>)}
      <span className="nav-group-label grammar-nav-label">GRAMMAR & PRACTICE</span>{sections.slice(4).map(section => <Button key={section.id} variant="navigation" aria-current={active === section.id ? 'location' : undefined} onClick={() => goTo(section.id)}><span className="nav-number">{String(section.position).padStart(2, '0')}</span><span>{section.title}</span></Button>)}</nav>
      <div className="sidebar-bottom"><span className="sample-dot" />Sample lesson<span className="version">01 / 01</span></div>
    </aside>
    <div className="study-body"><header className="study-header"><div className="breadcrumbs"><Button className="mobile-menu" size="icon" variant="ghost" aria-label="Open lesson menu" onClick={() => setMenu(!menu)}><Menu /></Button><span className="desktop-breadcrumb">My classroom</span><ChevronRight className="desktop-breadcrumb" size={14} /><span>Lesson 01</span><ChevronRight size={14} /><strong>Getting acquainted</strong></div><span className="level-badge"><GraduationCap size={16} /> Beginner</span></header>
      <main className="study-main"><div className="lesson-introduction"><div><div className="intro-eyebrow"><span>LESSON 01</span><span className="intro-divider" /><span>日常中文</span></div><h1>Getting acquainted<span lang="zh-Hant">認識你，很高興。</span></h1><p>A first hello. A cup of tea. A little Chinese.</p><div className="lesson-meta"><span><BookOpen size={14} />2 dialogues</span><span><Layers size={14} />16 words</span><span><Sparkles size={14} />6 grammar topics</span></div></div><div className="intro-image"><img src={teaAsset.url} alt="A Chinese clay teapot and two cups of tea" /><span lang="zh-Hant">一起喝茶吧。</span></div></div>
      <div className="sample-notice"><span className="sample-label">SAMPLE CONTENT</span><span>Lesson 01 · Getting acquainted</span></div>
      {sections.map(section => <section key={section.id} id={section.id} className={`lesson-section ${section.type}-section`} aria-labelledby={`${section.id}-title`}>
        <div className="section-heading"><div className="section-title-group"><span className="section-number">{String(section.position).padStart(2, '0')}</span><div><h2 id={`${section.id}-title`}>{section.title}</h2>{section.type === 'dialogue' && <p>{section.content.subtitle}</p>}</div></div>
        {section.type === 'dialogue' && <div className="translation-toggles"><label><Switch checked={pinyin} onCheckedChange={setPinyin} aria-label={`Show pinyin for ${section.title}`} />Pinyin</label><label><Switch checked={english} onCheckedChange={setEnglish} aria-label={`Show English for ${section.title}`} />English</label></div>}
        {section.type === 'grammar' && <span className="grammar-tag">GRAMMAR</span>}</div>
        {section.type === 'dialogue' ? <Dialogue section={section} pinyin={pinyin} english={english} /> : section.type === 'vocabulary' ? <Vocabulary section={section} /> : <Grammar section={section} />}
      </section>)}
      <footer className="lesson-footer"><span className="brand-mark small" lang="zh-Hant">文</span><span>One conversation at a time.</span><Button variant="ghost" onClick={() => goTo('dialogue-1')}>Back to Dialogue I<ArrowRight /></Button></footer>
      </main>
    </div>
  </div>;
}