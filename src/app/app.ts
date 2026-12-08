import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotesService } from './notes.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly notesService = inject(NotesService);
  protected title = '';
  protected text = '';
  protected error = '';

  protected add(): void {
    const title = this.title.trim();
    const text = this.text.trim();
    if (!title && !text) {
      this.error = 'Write a title or some text first.';
      return;
    }
    this.error = '';
    this.notesService.addNote(title, text);
    this.title = '';
    this.text = '';
  }
}
