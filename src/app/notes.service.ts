import { Injectable, signal } from '@angular/core';

export interface Note {
  id: string;
  title: string;
  text: string;
  createdAt: number;
}

const STORAGE_KEY = 'notes';

@Injectable({ providedIn: 'root' })
export class NotesService {
  readonly notes = signal<Note[]>(this.loadNotes());

  loadNotes(): Note[] {
    try {
      const notes = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(notes) ? notes.sort((a, b) => b.createdAt - a.createdAt) : [];
    } catch {
      return [];
    }
  }

  saveNotes(notes: Note[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    this.notes.set(notes);
  }

  addNote(title: string, text: string): void {
    const note: Note = { id: crypto.randomUUID(), title, text, createdAt: Date.now() };
    this.saveNotes([note, ...this.notes()]);
  }

  deleteNote(id: string): void {
    this.saveNotes(this.notes().filter(note => note.id !== id));
  }
}
