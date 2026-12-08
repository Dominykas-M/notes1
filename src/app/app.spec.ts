import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { NotesService } from './notes.service';

describe('Notes app', () => {
  beforeEach(() => localStorage.clear());

  async function setup() {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const submit = async (title: string, text: string) => {
      const t = el.querySelector<HTMLInputElement>('#note-title')!;
      const x = el.querySelector<HTMLTextAreaElement>('#note-text')!;
      t.value = title; t.dispatchEvent(new Event('input'));
      x.value = text; x.dispatchEvent(new Event('input'));
      await fixture.whenStable(); // let change detection run between typing and submit, as in a real browser
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
      await fixture.whenStable(); // ngModel writes back to the DOM one tick later
    };
    return { fixture, el, submit, cards: () => [...el.querySelectorAll('.note')] };
  }

  it('shows empty state and rejects blank notes', async () => {
    const { el, submit, cards } = await setup();
    expect(el.querySelector('.empty')?.textContent).toContain('No notes yet');
    await submit('  ', '  ');
    expect(cards().length).toBe(0);
    expect(el.querySelector('.error')?.textContent).toContain('Write a title');
  });

  it('adds notes newest first, keeps text safe, clears form, deletes', async () => {
    const { fixture, el, submit, cards } = await setup();
    await submit('First', 'line1\nline2');
    await submit('<img src=x onerror=alert(1)>', '');
    expect(cards().length).toBe(2);
    expect(cards()[0].querySelector('h3')?.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(cards()[0].querySelector('img')).toBeNull();
    expect(cards()[1].querySelector('p')?.textContent).toBe('line1\nline2');
    expect(el.querySelector<HTMLInputElement>('#note-title')!.value).toBe('');
    expect(el.querySelector('.error')?.textContent).toBe('');

    (cards()[0].querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(cards().length).toBe(1);
    expect(JSON.parse(localStorage.getItem('notes')!).length).toBe(1);
  });

  it('loads saved notes on start and survives corrupted data', () => {
    localStorage.setItem('notes', JSON.stringify([{ id: 'a', title: 'Saved', text: '', createdAt: 1 }]));
    expect(new NotesService().notes()[0].title).toBe('Saved');
    localStorage.setItem('notes', '{bad json');
    expect(new NotesService().notes()).toEqual([]);
  });
});
