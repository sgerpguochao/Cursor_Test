import { useState } from 'react'
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import Sidebar from './components/Sidebar'
import MobileSidebar from './components/MobileSidebar'
import ChatWindow from './components/ChatWindow'

function App() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true) // 默认打开

  return (
    <div className="dark h-screen flex overflow-hidden bg-gray-900 text-gray-100">
      {/* Desktop Sidebar */}
      {sidebarOpen && <Sidebar />}

      {/* Mobile Sidebar */}
      <MobileSidebar isOpen={mobileSidebarOpen} onClose={() => setMobileSidebarOpen(false)} />

      {/* Right chat area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Desktop Sidebar Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden md:flex absolute left-2 top-2 z-10 p-2 rounded-lg
                     bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-gray-100
                     border border-gray-700 transition-colors"
          title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>

        {/* Mobile Header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-800 bg-gray-900">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
            title="Open menu"
          >
            <Menu size={20} className="text-gray-300" />
          </button>
          <h1 className="text-sm font-semibold text-gray-100">云南水利水电技术学院</h1>
        </div>

        <ChatWindow />
      </div>
    </div>
  )
}

export default App
