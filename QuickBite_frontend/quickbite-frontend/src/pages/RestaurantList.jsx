import { useEffect, useState } from "react";
import { getRestaurants } from "../api";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import "../styles/restaurants.css";
function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    getRestaurants()
      .then(res => setRestaurants(res.data))
      .catch(err => {
        console.error(err);
        alert("Failed to load restaurants");
      });
  }, []);
  const filteredRestaurants = restaurants.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <>
      <Header />
      <div className="restaurants-page">
        <div className="restaurants-container">
          <h1 className="page-title">Restaurants</h1>
          <p className="page-subtitle">
            Discover the best places to eat near you 🍽️
          </p>
          <input
            type="text"
            placeholder="Search restaurants..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <div className="restaurant-list">
            {filteredRestaurants.length === 0 ? (
              <p className="empty-text">No restaurants found 😕</p>
            ) : (
              filteredRestaurants.map(r => (
                <div key={r.id} className="restaurant-card">
                  <h3>{r.name}</h3>
                  <p>{r.description}</p>
                  <button
                    onClick={() => navigate(`/restaurants/${r.id}/menu`)}
                  >
                    View Menu →
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export default RestaurantList;
