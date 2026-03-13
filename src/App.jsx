import React, { useState } from 'react';
import exerciseData from '../exercises.json';

const STORAGE_KEY = 'back-exercises-progress-v1';

const routineMeta = {
  morning: {
    title: 'Утренняя рутина',
    description: 'Мобилизация, дыхание и активация, чтобы начать день ровно.'
  },
  evening: {
    title: 'Вечерняя рутина',
    description: 'Снять напряжение и вернуть подвижность после дня.'
  },
  optional: {
    title: 'Дополнительно',
    description: 'Используйте, когда хотите добавить анти-ротацию или перенос веса.'
  }
};

function readProgress() {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function writeProgress(progress) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function App() {
  const exercises = exerciseData.exercises;
  const todayKey = getTodayKey();

  const [selectedRoutine, setSelectedRoutine] = useState('morning');
  const [progress, setProgress] = useState(() => readProgress());

  const toggleComplete = (exerciseId) => {
    setProgress((current) => {
      const dayProgress = current[todayKey] ?? {};
      const next = {
        ...current,
        [todayKey]: {
          ...dayProgress,
          [exerciseId]: !dayProgress[exerciseId]
        }
      };

      writeProgress(next);
      return next;
    });
  };

  const todayProgress = progress[todayKey] ?? {};
  const visibleExercises = exercises
    .filter((exercise) => exercise.routine === selectedRoutine)
    .sort((left, right) => {
      const leftDone = Boolean(todayProgress[left.id]);
      const rightDone = Boolean(todayProgress[right.id]);

      if (leftDone === rightDone) {
        return 0;
      }

      return leftDone ? 1 : -1;
    });

  return (
    <div className="page-shell">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Ежедневный протокол</p>
          <h1>Упражнения для спины</h1>
          <p className="hero-text">
            Простой ежедневный трекер с упражнениями на утро, вечер и
            дополнительные дни, чтобы отмечать выполненное и держать рутину под рукой.
          </p>
        </div>
      </header>

      <section className="routine-toggle" aria-label="Выбор рутины">
        {Object.keys(routineMeta).map((routine) => (
          <button
            key={routine}
            className={selectedRoutine === routine ? 'toggle-button active' : 'toggle-button'}
            onClick={() => setSelectedRoutine(routine)}
            type="button"
          >
            {routineMeta[routine].title}
          </button>
        ))}
      </section>

      <main className="routine-grid">
        <section className="routine-column">
          <div className="routine-header">
            <div>
              <p className="routine-kicker">{selectedRoutine}</p>
              <h2>{routineMeta[selectedRoutine].title}</h2>
            </div>
            <span className="routine-count">{visibleExercises.length}</span>
          </div>
          <p className="routine-description">
            {routineMeta[selectedRoutine].description}
          </p>

          <div className="card-stack">
            {visibleExercises.length === 0 ? (
              <div className="empty-card">В этом разделе пока нет упражнений.</div>
            ) : (
              visibleExercises.map((exercise) => {
                const isDone = Boolean(todayProgress[exercise.id]);

                return (
                  <article
                    className={isDone ? 'exercise-card done' : 'exercise-card'}
                    key={exercise.id}
                  >
                    <div className="card-topline">
                      <h3>{exercise.name}</h3>
                      <button
                        className={isDone ? 'done-button active' : 'done-button'}
                        onClick={() => toggleComplete(exercise.id)}
                        type="button"
                      >
                        {isDone ? 'Выполнено сегодня' : 'Сделано сегодня'}
                      </button>
                    </div>

                    <p className="dosage">{exercise.dosage}</p>

                    <div className="card-section">
                      <h4>Помогает при</h4>
                      <ul>
                        {exercise.solves.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="card-section">
                      <h4>Техника</h4>
                      <ol>
                        {exercise.technique.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <p className="notes">
                      <strong>Примечание:</strong> {exercise.notes}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
