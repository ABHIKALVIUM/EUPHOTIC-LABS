import React, { useState, useEffect, useCallback } from 'react';
import DishCard from './components/DishCard';
import { useSocket } from './hooks/useSocket';

const API_BASE = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

export default function App() {
  const [dishes, setDishes] = useState([]);
  const [loadingIds, setLoadingIds] = useState(new Set());
  const [fetchError, setFetchError] = useState(null);
  const [liveFlash, setLiveFlash] = useState(null); 

  useEffect(() => {
    fetch(`${API_BASE}/api/dishes`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setDishes)
      .catch((err) => setFetchError(err.message));
  }, []);
const handleDishUpdated = useCallback((updatedDish) => {
    setDishes((prev) =>
      prev.map((d) => (d.dishId === updatedDish.dishId ? updatedDish : d))
    );

    setLiveFlash(updatedDish.dishId);
    setTimeout(() => setLiveFlash(null), 1500);
  }, []);

  useSocket('dish:updated', handleDishUpdated);

  const handleToggle = useCallback(async (dishId) => {
    setLoadingIds((prev) => new Set(prev).add(dishId));

    setDishes((prev) =>
      prev.map((d) =>
        d.dishId === dishId ? { ...d, isPublished: !d.isPublished } : d
      )
    );

    try {
      const res = await fetch(`${API_BASE}/api/dishes/${dishId}/toggle`, {
        method: 'PATCH',
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }

      const updated = await res.json();
      setDishes((prev) =>
        prev.map((d) => (d.dishId === updated.dishId ? updated : d))
      );
    } catch (err) {
      console.error('Toggle failed:', err.message);
      setDishes((prev) =>
        prev.map((d) =>
          d.dishId === dishId ? { ...d, isPublished: !d.isPublished } : d
        )
      );
      alert(`Failed to toggle dish: ${err.message}`);
    } finally {
      setLoadingIds((prev) => {
        const next = new Set(prev);
        next.delete(dishId);
        return next;
      });
    }
  }, []);

  const publishedCount = dishes.filter((d) => d.isPublished).length;
  const unpublishedCount = dishes.length - publishedCount;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title-group">
            <span className="header-icon">🍽️</span>
            <div>
              <h1 className="header-title">Dish Dashboard</h1>
              <p className="header-subtitle">Manage your menu in real time</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat">
              <span className="stat-value stat-value--published">{publishedCount}</span>
              <span className="stat-label">Published</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-value stat-value--unpublished">{unpublishedCount}</span>
              <span className="stat-label">Unpublished</span>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        {fetchError && (
          <div className="error-banner" role="alert">
            ⚠️ Could not load dishes: {fetchError}. Is the server running?
          </div>
        )}

        {!fetchError && dishes.length === 0 && (
          <div className="loading-state">Loading dishes…</div>
        )}

        <div className="dish-grid">
          {dishes.map((dish) => (
            <div
              key={dish.dishId}
              className={`card-wrapper ${liveFlash === dish.dishId ? 'card-wrapper--flash' : ''}`}
            >
              <DishCard
                dish={dish}
                loading={loadingIds.has(dish.dishId)}
                onToggle={handleToggle}
              />
            </div>
          ))}
        </div>
      </main>

      <footer className="app-footer">
        <p>Real-time updates via PostgreSQL LISTEN/NOTIFY → Socket.IO</p>
      </footer>
    </div>
  );
}
