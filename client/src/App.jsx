import React, { use } from 'react'
import Sidebar from './components/Sidebar'
import { Route, Routes, useLocation } from 'react-router-dom'
import Chatbox from './components/Chatbox'
import Credits from './pages/Credits'
import Comunity from './pages/Comunity'
import { assets } from './assets/assets'
import './assets/prism.css'
import Loading from './pages/Loading'
import { useAppContext } from './context/AppContext'
import Login from './pages/Login'


const App = () => {

  const { user } = useAppContext()

  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { pathname } = useLocation()

  if (pathname === '/loading') {
    return <Loading />
  }
  return (
    <>
      {!isMenuOpen && <img src={assets.menu_icon} className='absolute top-3 right-3 w-8 h-8  cursor-pointer md:hidden not-dark:invert' onClick={() => setIsMenuOpen(true)} />}

      {user ? (<div className="bg-gradient-to-b from-white to-gray-100 dark:from-[#242124] dark:to-[#000000] dark:text-white">

        <div className='flex h-screen w-screen'>

          <Sidebar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
          <Routes>
            <Route path='/' element={<Chatbox />} />
            <Route path='/credits' element={<Credits />} />
            <Route path='/community-images' element={<Comunity />} />
          </Routes>
        </div>
      </div>) : (
        <div className='bg-gradient-to-b from-[#242124] to-[#000000] backdrop-opacity-60 flex items-center justify-center h-screen w-screen text-white '>
          {console.log(pathname)}
          <Login />
          {console.log('no user')}
        </div>
      )}

    </>
  )
}

export default App