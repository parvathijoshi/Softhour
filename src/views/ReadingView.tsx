import { useState, type FormEvent } from 'react';
import { BookOpen, Check, Plus, Trash2 } from 'lucide-react';
import { usePlanner } from '../state/planner';
import { Modal } from '../components/Modal';
import { BookCover } from '../components/BookCover';

function AddBookModal({ onClose }: { onClose: () => void }) {
  const { addBook } = usePlanner();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [pages, setPages] = useState('300');
  const [status, setStatus] = useState<'want' | 'reading'>('want');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Every book needs a title.');
      return;
    }
    const total = Number(pages);
    if (!Number.isFinite(total) || total < 1) {
      setError('Page count should be at least 1.');
      return;
    }
    addBook({ title, author, totalPages: total, status });
    onClose();
  };

  return (
    <Modal title="Add a book" subtitle="For the nightstand, the tote bag, or someday soon." onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Title</span>
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Secret Garden"
            maxLength={70}
            autoFocus
          />
        </label>
        <div className="field-row">
          <label className="field">
            <span className="field-label">Author</span>
            <input
              className="input"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Frances Hodgson Burnett"
              maxLength={50}
            />
          </label>
          <label className="field field-narrow">
            <span className="field-label">Pages</span>
            <input
              className="input"
              type="number"
              min={1}
              step={1}
              value={pages}
              onChange={(e) => setPages(e.target.value)}
            />
          </label>
        </div>
        <div className="field">
          <span className="field-label">Shelf</span>
          <div className="seg" role="group" aria-label="Shelf">
            <button
              type="button"
              className={`seg-btn ${status === 'want' ? 'is-active' : ''}`}
              onClick={() => setStatus('want')}
              aria-pressed={status === 'want'}
            >
              Up next
            </button>
            <button
              type="button"
              className={`seg-btn ${status === 'reading' ? 'is-active' : ''}`}
              onClick={() => setStatus('reading')}
              aria-pressed={status === 'reading'}
            >
              Reading now
            </button>
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Add to shelf
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function ReadingView() {
  const { data, advanceBook, finishBook, startBook, removeBook } = usePlanner();
  const [addOpen, setAddOpen] = useState(false);

  const reading = data.books.filter((b) => b.status === 'reading');
  const want = data.books.filter((b) => b.status === 'want');
  const finished = data.books.filter((b) => b.status === 'finished');

  return (
    <div className="view-stack">
      <header className="view-head">
        <div>
          <h1 className="view-title display">Reading list</h1>
          <p className="view-sub">
            A few pages at a time — {reading.length} open, {want.length} waiting, {finished.length}{' '}
            finished.
          </p>
        </div>
        <div className="view-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} aria-hidden="true" /> Add a book
          </button>
        </div>
      </header>

      <section className="reading-section" aria-label="Reading now">
        <header className="section-head">
          <h2 className="section-title display">Reading now</h2>
        </header>
        {reading.length === 0 ? (
          <div className="card empty empty-sm">
            <p className="empty-title display">Nothing open right now.</p>
            <p className="empty-text">Start a book from “Up next” and it will land here.</p>
          </div>
        ) : (
          <div className="reading-grid">
            {reading.map((book) => {
              const pct = Math.min(1, book.currentPage / book.totalPages);
              return (
                <article key={book.id} className="card book-card">
                  <BookCover book={book} size="lg" />
                  <div className="book-card-info">
                    <p className="book-kicker">Reading now</p>
                    <h3 className="book-title display">{book.title}</h3>
                    <p className="book-author">{book.author}</p>

                    <div className="book-progress">
                      <div
                        className="meter"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={book.totalPages}
                        aria-valuenow={book.currentPage}
                        aria-label={`${book.title} reading progress`}
                      >
                        <span className="meter-fill" style={{ width: `${pct * 100}%` }} />
                      </div>
                      <p className="book-pages">
                        <strong>{book.currentPage}</strong> of {book.totalPages} pages ·{' '}
                        {Math.round(pct * 100)}%
                      </p>
                    </div>

                    <div className="book-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => advanceBook(book.id, 10)}
                        disabled={book.currentPage >= book.totalPages}
                      >
                        <Plus size={14} aria-hidden="true" /> 10 pages
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => finishBook(book.id)}
                      >
                        <Check size={14} aria-hidden="true" /> Finish
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger book-del"
                        onClick={() => removeBook(book.id)}
                        aria-label={`Remove ${book.title}`}
                        title="Remove book"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="reading-section" aria-label="Up next">
        <header className="section-head">
          <h2 className="section-title display">Up next</h2>
          <span className="section-count">
            {want.length} waiting on the shelf
          </span>
        </header>
        {want.length === 0 ? (
          <div className="card empty empty-sm">
            <p className="empty-title display">The shelf is wide open.</p>
            <p className="empty-text">Add a book you have been meaning to read.</p>
          </div>
        ) : (
          <div className="card want-list">
            {want.map((book) => (
              <div key={book.id} className="want-row">
                <BookCover book={book} size="xs" />
                <div className="want-info">
                  <p className="want-title display">{book.title}</p>
                  <p className="want-author">
                    {book.author} · {book.totalPages} pages
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => startBook(book.id)}
                >
                  <BookOpen size={14} aria-hidden="true" /> Start reading
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  onClick={() => removeBook(book.id)}
                  aria-label={`Remove ${book.title}`}
                  title="Remove book"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="reading-section" aria-label="Finished">
        <header className="section-head">
          <h2 className="section-title display">Finished</h2>
          <span className="section-count">
            {finished.length} {finished.length === 1 ? 'book' : 'books'} completed
          </span>
        </header>
        {finished.length === 0 ? (
          <div className="card empty empty-sm">
            <p className="empty-title display">No finished books yet.</p>
            <p className="empty-text">The first one always feels the sweetest.</p>
          </div>
        ) : (
          <div className="finished-grid">
            {finished.map((book) => (
              <article key={book.id} className="card finished-card">
                <BookCover book={book} size="sm" />
                <div className="finished-info">
                  <p className="finished-title display">{book.title}</p>
                  <p className="finished-author">{book.author}</p>
                  <p className="finished-meta">
                    <Check size={13} strokeWidth={2.6} aria-hidden="true" /> Finished ·{' '}
                    {book.totalPages} pages
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  onClick={() => removeBook(book.id)}
                  aria-label={`Remove ${book.title}`}
                  title="Remove book"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {addOpen && <AddBookModal onClose={() => setAddOpen(false)} />}
    </div>
  );
}
