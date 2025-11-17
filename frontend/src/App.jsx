import Navbar from "./components/Navbar"
import Home from "./pages/Home"
import Product from "./pages/Product"
import { Routes,Route } from "react-router-dom"
import { useThemeStore } from "./store/useThemeStore"
import { Toaster } from "react-hot-toast";

function App() {
  const {theme} = useThemeStore()
  return (
    <div className="min-h-screen bg-base-200 transition-colors duration-300" data-theme={theme}>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home/>} >Home</Route>
        <Route path="/product/:id" element={<Product/>} >Product</Route>
      </Routes>
      
      {/* <Toaster position="top-center" reverseOrder={false} /> */}
    </div>
  )
}

export default App
