import "../styles/hero.css";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-inner">

        {/* LEFT */}
        <div className="hero-left">
          <h1>
            Delicious food,<br />
            delivered fast 🚀
          </h1>

          <p>
            Order from top restaurants near you.<br />
            Fresh, hot, and right at your doorstep.
          </p>

          <div className="hero-buttons">
            <button className="primary-btn">Explore Restaurants</button>
            <button className="secondary-btn">Get Started</button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="hero-right">
          <img
            src="https://images.unsplash.com/photo-1600891964599-f61ba0e24092"
            alt="Food"
          />
        </div>

      </div>
    </section>
  );
}

export default Hero;
