function Navigation({ activePage, setActivePage }) {
  const pages = [
    { name: "Dashboard", icon: "🏠" },
    { name: "Trip Details", icon: "✈️" },
    { name: "Budget", icon: "💰" },
    { name: "Add Plan", icon: "➕" },
    { name: "Itinerary", icon: "📋" },
    { name: "Calendar", icon: "📅" },
    { name: "Weather", icon: "🌤️" },
    { name: "Fuel", icon: "⛽" },
    { name: "Currency", icon: "💱" },
  ];

  return (
    <nav className="navigation">
      {pages.map((page) => (
        <button
          key={page.name}
          className={activePage === page.name ? "active" : ""}
          onClick={() => setActivePage(page.name)}
        >
          <span className="nav-icon">{page.icon}</span>
          {page.name}
        </button>
      ))}
    </nav>
  );
}

export default Navigation;
