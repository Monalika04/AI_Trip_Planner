import React from 'react'
import { Button } from '../button'
import { Link } from 'react-router-dom'


const Hero = () => {


  return (
    <div className='flex flex-col items-center gap-6 px-4 py-16 text-center'>
      <h1 className='font-extrabold text-4xl md:text-6xl leading-tight'>
        <span className='text-red-500'>Discover Your Next Adventure with</span><br />
        <span className='text-black'>AI: Personalized Itineraries at Your Fingertips</span>
      </h1>
      <p className='text-lg md:text-xl text-gray-600 max-w-2xl'>
        Your personal trip planner and travel curator, creating custom itineraries tailored to your interests and budget.
      </p>
      <Link to={'/create-trip'}>
      <Button >
        Get Started – It’s Free
      </Button>
      </Link>
    </div>
  )
}

export default Hero
