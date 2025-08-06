import React from 'react'
import { Button } from '../button'
import { useNavigate } from 'react-router-dom'

const Header = () => {
  const navigate = useNavigate()

  return (
    <header className='flex items-center justify-between px-6 py-3 shadow-md sticky top-0 bg-white z-50'>
      <div className='flex items-center gap-2 cursor-pointer' onClick={() => navigate('/')}>
        <img src="/logo.svg" alt="AI Trip Planner" className="h-10" />

      </div>
      <Button onClick={() => alert('Coming soon...')}>Sign In</Button>
    </header>
  )
}

export default Header
