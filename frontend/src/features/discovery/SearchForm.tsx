import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function SearchForm({
  initialQuery = '',
  onSearch,
}: {
  initialQuery?: string;
  onSearch?: (query: string) => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    navigate(`/events${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ''}`);
  }

  return (
    <form className="search-panel" onSubmit={submit}>
      <label>
        <span className="sr-only">Search events</span>
        <input
          name="query"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events, artists, or venues..."
        />
      </label>
      <button className="button-primary" type="submit">
        Search events
      </button>
    </form>
  );
}
