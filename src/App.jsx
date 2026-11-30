import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Footer from "./components/Footer";
import CustomCursor from "./components/CustomCursor";
import PortfolioMotion from "./components/PortfolioMotion";

function App() {
  return (
    <div className="portfolio">
      <CustomCursor />
      <PortfolioMotion />
      <Navbar />
      <Home />
      <Footer />
    </div>
  );
}

export default App;