import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Footer from "./components/Footer";
import CustomCursor from "./components/CustomCursor";
import PortfolioMotion from "./components/PortfolioMotion";
import IntroLoader from "./components/IntroLoader";

function App() {
  return (
    <div className="portfolio">
      <IntroLoader />
      <div className="scroll-progress" aria-hidden="true"><span /></div>
      <CustomCursor />
      <PortfolioMotion />
      <Navbar />
      <Home />
      <Footer />
    </div>
  );
}

export default App;