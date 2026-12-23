import { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'movie-tracker-movies'
const initialMovies = []

function loadMovies() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved === null) {
      return initialMovies
    }

    const data = JSON.parse(saved)

    const isValid =
      Array.isArray(data) &&
      data.every(
        (movie) =>
          movie !== null &&
          typeof movie === 'object' &&
          (typeof movie.id === 'number' || typeof movie.id === 'string') &&
          typeof movie.title === 'string' &&
          typeof movie.watched === 'boolean'
      )

    return isValid ? data : initialMovies
  } catch {
    return initialMovies
  }
}

function App() {
  const [movies, setMovies] = useState(loadMovies)
  const [newTitle, setNewTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(movies))
      setSaveError('')
    } catch {
      setSaveError('Не удалось сохранить список в браузере.')
    }
  }, [movies])

  function addMovie(event) {
    event.preventDefault()

    const title = newTitle.trim()

    if (title === '') {
      setError('Введите название фильма.')
      return
    }

    if (title.length > 100) {
      setError('Название должно быть не длиннее 100 символов.')
      return
    }

    const alreadyExists = movies.some(
      (movie) => movie.title.toLowerCase() === title.toLowerCase()
    )

    if (alreadyExists) {
      setError('Такой фильм уже есть в списке.')
      return
    }

    const movie = {
      id: crypto.randomUUID(),
      title,
      watched: false,
    }

    setMovies((currentMovies) => [...currentMovies, movie])
    setNewTitle('')
    setError('')
  }

  function deleteMovie(id) {
    setMovies((currentMovies) =>
      currentMovies.filter((movie) => movie.id !== id)
    )
  }

  function toggleWatched(id) {
    setMovies((currentMovies) =>
      currentMovies.map((movie) => {
        if (movie.id === id) {
          return { ...movie, watched: !movie.watched }
        }

        return movie
      })
    )
  }

  const watchedCount = movies.filter((movie) => movie.watched).length
  const plannedCount = movies.length - watchedCount

  const visibleMovies = movies.filter((movie) => {
    const matchesSearch = movie.title
      .toLowerCase()
      .includes(search.trim().toLowerCase())

    let matchesFilter = true

    if (filter === 'planned') {
      matchesFilter = !movie.watched
    } else if (filter === 'watched') {
      matchesFilter = movie.watched
    }

    return matchesSearch && matchesFilter
  })

  return (
    <main className="app">
      <header className="header">
        <h1>Мой кинотрекер</h1>
        <p>Список фильмов для просмотра</p>
      </header>

      <section className="stats" aria-label="Статистика фильмов">
        <div className="stat">
          <span className="stat-number">{movies.length}</span>
          <span className="stat-label">Всего фильмов</span>
        </div>

        <div className="stat">
          <span className="stat-number">{plannedCount}</span>
          <span className="stat-label">В планах</span>
        </div>

        <div className="stat">
          <span className="stat-number">{watchedCount}</span>
          <span className="stat-label">Просмотрено</span>
        </div>
      </section>

      <section className="panel" aria-labelledby="add-heading">
        <h2 id="add-heading">Добавить фильм</h2>

        <form className="add-form" onSubmit={addMovie}>
          <label className="sr-only" htmlFor="movie-title">
            Название фильма
          </label>

          <input
            id="movie-title"
            value={newTitle}
            onChange={(event) => {
              setNewTitle(event.target.value)
              setError('')
            }}
            placeholder="Название фильма"
            maxLength={100}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'add-error' : undefined}
          />

          <button className="button button-primary" type="submit">
            Добавить
          </button>
        </form>

        {error && (
          <p className="error" id="add-error" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="collection" aria-labelledby="collection-heading">
        <div className="section-heading">
          <h2 id="collection-heading">Мои фильмы</h2>
          <span className="results-count">
            Найдено: {visibleMovies.length}
          </span>
        </div>

        <div className="toolbar">
          <div className="filters" aria-label="Фильтр по статусу">
            <button
              type="button"
              className={`filter-button ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
              aria-pressed={filter === 'all'}
            >
              Все
            </button>

            <button
              type="button"
              className={`filter-button ${
                filter === 'planned' ? 'active' : ''
              }`}
              onClick={() => setFilter('planned')}
              aria-pressed={filter === 'planned'}
            >
              В планах
            </button>

            <button
              type="button"
              className={`filter-button ${
                filter === 'watched' ? 'active' : ''
              }`}
              onClick={() => setFilter('watched')}
              aria-pressed={filter === 'watched'}
            >
              Просмотрено
            </button>
          </div>

          <label className="sr-only" htmlFor="movie-search">
            Поиск по названию
          </label>

          <input
            className="search-input"
            id="movie-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск по названию"
          />
        </div>

        {saveError && (
          <p className="error" role="alert">
            {saveError}
          </p>
        )}

        <div className="movie-list">
          {visibleMovies.map((movie) => (
            <article className="movie-card" key={movie.id}>
              <div className="movie-info">
                <span
                  className={`badge ${
                    movie.watched ? 'badge-watched' : 'badge-planned'
                  }`}
                >
                  {movie.watched ? 'Просмотрено' : 'В планах'}
                </span>

                <h3>{movie.title}</h3>
                <p>Фильм</p>
              </div>

              <div className="movie-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => toggleWatched(movie.id)}
                  aria-label={`${
                    movie.watched
                      ? 'Вернуть в планы'
                      : 'Отметить просмотренным'
                  }: ${movie.title}`}
                >
                  {movie.watched ? 'Вернуть в планы' : 'Просмотрено'}
                </button>

                <button
                  className="button button-delete"
                  type="button"
                  onClick={() => deleteMovie(movie.id)}
                  aria-label={`Удалить фильм: ${movie.title}`}
                >
                  Удалить
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default App