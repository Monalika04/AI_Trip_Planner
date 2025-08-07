import React, { useState, useCallback, useEffect } from 'react';
import AsyncSelect from 'react-select/async';
import axios from 'axios';
import debounce from 'lodash.debounce';
import Header from '@/components/ui/custom/Header';
import { SelectBudgetOptions, SelectTravelsList } from '@/constants/options';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { generateTripPlan } from '@/services/AiModal';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { FaGoogle } from "react-icons/fa";
import { useGoogleLogin } from '@react-oauth/google';

const CreateTrip = () => {
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [formData, setFormData] = useState({});
  const [tripPlan, setTripPlan] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const handleInputChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getUserProfile = async (tokenInfo) => {
    try {
      const res = await axios.get('https://www.googleapis.com/oauth2/v1/userinfo', {
        headers: {
          Authorization: `Bearer ${tokenInfo?.access_token}`,
          Accept: 'application/json',
        },
      });
      localStorage.setItem('user', JSON.stringify(res.data));
      setOpenDialog(false);
      toast.success(`Welcome, ${res.data.name}`);
    } catch (error) {
      console.error('User info fetch error:', error);
      toast.error('Login failed. Please try again.');
    }
  };

  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => getUserProfile(tokenResponse),
    onError: (error) => {
      console.error('Login error:', error);
      toast.error('Login failed. Please try again.');
    }
  });

  const placeTypesAllowed = [
    'city', 'town', 'village', 'hamlet', 'municipality', 'locality', 'administrative'
  ];

  const fetchPlaces = async (inputValue) => {
    if (!inputValue || inputValue.length < 3) return [];
    try {
      const response = await axios.get('https://nominatim.openstreetmap.org/search', {
        params: {
          q: inputValue,
          format: 'json',
          addressdetails: 1,
          limit: 5,
        },
      });
      return response.data
        .filter((place) => placeTypesAllowed.includes(place.type))
        .map((place) => ({
          label: place.display_name,
          value: place,
        }));
    } catch (error) {
      console.error('Error loading locations:', error);
      return [];
    }
  };

  const debouncedLoadOptions = useCallback(
    debounce((inputValue, callback) => {
      fetchPlaces(inputValue).then(callback);
    }, 500),
    []
  );

  const onGenerateTrip = async () => {
    const user = localStorage.getItem('user');
    if (!user) {
      setOpenDialog(true);
      return;
    }

    const { location, days, budget, traveller } = formData;
    const numDays = parseInt(days || 0);

    if (!location || !days || !budget || !traveller) {
      toast.error('Please fill in all fields before generating your trip.');
      return;
    }

    if (numDays > 5) {
      toast.error('Trip cannot exceed 5 days.');
      return;
    }

    const toastId = toast.loading('Generating your trip plan...');

    try {
      const payload = {
        location: location.label,
        days,
        budget,
        traveller,
      };

      const result = await generateTripPlan(payload);
      setTripPlan(result || 'No trip plan generated.');
      toast.success('Trip generated successfully!', { id: toastId });
    } catch (err) {
      toast.error('Failed to generate trip.', { id: toastId });
      console.error('Gemini API error:', err);
    }
  };

  return (
    <div>
      <Header />
      <div className="sm:px-10 md:px-32 lg:px-56 xl:px-72 px-5 mt-10">
        <h2 className="text-3xl font-bold mb-2">Tell us your travel preferences</h2>
        <p className="mt-3 text-gray-600">
          Just provide some basic information, and our trip planner will generate a customized itinerary based on your preferences.
        </p>

        <div className="mt-10">
          <h2 className="text-xl font-medium my-3">What is your destination of choice?</h2>
          <AsyncSelect
            cacheOptions
            loadOptions={debouncedLoadOptions}
            defaultOptions={false}
            placeholder="Start typing a city or place..."
            isClearable
            onChange={(option) => {
              setSelectedPlace(option);
              handleInputChange('location', option);
            }}
          />
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-medium my-3">How many days are you planning your trip?</h2>
          <input
            type="number"
            min="1"
            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring focus:border-blue-400"
            placeholder="Enter number of days"
            value={formData?.days || ''}
            onChange={(e) => handleInputChange('days', e.target.value)}
          />
        </div>

        <div className="mt-6">
          <h2 className='text-xl my-3 font-medium'>What is Your Budget</h2>
          <div className='grid grid-cols-3 gap-5 mt-5'>
            {SelectBudgetOptions.map((item, index) => (
              <div
                key={index}
                onClick={() => handleInputChange('budget', item.title)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg ${formData?.budget === item.title ? 'shadow-lg border-black' : ''}`}
              >
                <h2 className='text-4xl'>{item.icon}</h2>
                <h2 className='font-bold text-lg'>{item.title}</h2>
                <h2 className='text-sm text-gray-500'>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h2 className='text-xl my-3 font-medium'>Who do you plan on traveling with on your next adventure?</h2>
          <div className='grid grid-cols-3 gap-5 mt-5'>
            {SelectTravelsList.map((item, index) => (
              <div
                key={index}
                onClick={() => handleInputChange('traveller', item.people)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg ${formData?.traveller === item.people ? 'shadow-lg border-black' : ''}`}
              >
                <h2 className='text-4xl'>{item.icon}</h2>
                <h2 className='font-bold text-lg'>{item.title}</h2>
                <h2 className='text-sm text-gray-500'>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>

        <div className='my-10 flex justify-end'>
          <Button onClick={onGenerateTrip}>Generate Trip</Button>
        </div>

        {tripPlan && (
          <pre className='whitespace-pre-wrap bg-gray-100 p-4 rounded-md mt-5 max-h-[500px] overflow-y-auto'>
            {tripPlan}
          </pre>
        )}

        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogDescription>
                <img src='/logo.svg' alt='Logo' />
                <h2 className='font-bold text-lg mt-7'>Sign In With Google Account</h2>
                <p>Sign in to the App with Google authentication securely</p>
                <Button onClick={login} className='w-full mt-5 flex gap-4 items-center'>
                  <FaGoogle className='h-7 w-7' /> Sign In With Google
                </Button>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default CreateTrip;
