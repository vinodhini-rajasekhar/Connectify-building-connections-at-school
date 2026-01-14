import './App.css'
import { Card } from "@/components/ui/card"
// import { SidebarProvider } from './components/ui/sidebar'
// import Sidebar from './components/custom-sidebar'
import useGlobalStore from './store/store'
import ErrorOverlay from './model-cards/error-overlay'
import { Routes, Route } from "react-router-dom";
import Home from './pages/Home'
import Results from './pages/Results'
import Chat from './pages/Chat'
import MemoryWall from './pages/MemoryWall'
import { BrowserRouter } from "react-router-dom";
import ConnectifyLogo from './components/ConnectifyLogo'

function App() {
  const error = useGlobalStore(state => state.error);
  console.log("Error: ", error);

  return (
    <BrowserRouter>
    <>
    <div>
      {/* <SidebarProvider> */}
      {/* <Sidebar> */}

      <ErrorOverlay />
      
        <Card className="grid grid-cols-3 grid-gap-4 title-section-bg border-b-2 border-purple-300/50 shadow-xl relative overflow-hidden">
          <div className="col-span-1" />
          <div className="header p-6 text-center relative z-10 flex items-center justify-center">
            <ConnectifyLogo />
          </div>
        </Card>
        <div className="min-h-screen">      
          <main className="flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/results" element={<Results />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/memory-wall" element={<MemoryWall />} />
            {/* Add a catch-all for 404 */}
            <Route path="*" element={<h2>404 - Page Not Found</h2>} />
          </Routes>
          </main>
        </div>
    {/* </Sidebar> */}
    {/* </SidebarProvider> */}
    </div>
    
      
    </>
    </BrowserRouter>
  )
}

export default App
