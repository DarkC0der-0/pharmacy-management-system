"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  Cloud, 
  CloudRain, 
  Sun, 
  CloudSun, 
  CloudLightning, 
  CloudSnow, 
  Wind, 
  Loader2,
  MapPin
} from "lucide-react"
import { logger } from "@/lib/logger"

interface WeatherData {
  location: string
  temperature: number
  condition: string
  humidity: number
  windSpeed: number
  forecast: {
    day: string
    temperature: number
    condition: string
  }[]
}

interface WeatherWidgetProps {
  settings: {
    location: string
    unit: 'celsius' | 'fahrenheit'
    showForecast: boolean
  }
}

export default function WeatherWidget({ settings }: WeatherWidgetProps) {
  const { t } = useLanguage()
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from a weather API
        // For now, we'll generate mock data
        
        const conditions = ['sunny', 'partly_cloudy', 'cloudy', 'rainy', 'stormy', 'snowy', 'windy']
        const selectedCondition = conditions[Math.floor(Math.random() * conditions.length)]
        
        const mockData: WeatherData = {
          location: settings.location || 'New York, NY',
          temperature: Math.floor(Math.random() * 30) + 5, // 5-35°C
          condition: selectedCondition,
          humidity: Math.floor(Math.random() * 60) + 30, // 30-90%
          windSpeed: Math.floor(Math.random() * 30) + 5, // 5-35 km/h
          forecast: Array.from({ length: 5 }, (_, i) => {
            const dayCondition = conditions[Math.floor(Math.random() * conditions.length)]
            return {
              day: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
              temperature: Math.floor(Math.random() * 30) + 5,
              condition: dayCondition
            }
          })
        }
        
        setWeather(mockData)
      } catch (error) {
        logger.error("Failed to fetch weather data", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [settings.location])
  
  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny':
        return <Sun className="h-8 w-8 text-amber-500" />
      case 'partly_cloudy':
        return <CloudSun className="h-8 w-8 text-amber-400" />
      case 'cloudy':
        return <Cloud className="h-8 w-8 text-gray-400" />
      case 'rainy':
        return <CloudRain className="h-8 w-8 text-blue-400" />
      case 'stormy':
        return <CloudLightning className="h-8 w-8 text-purple-500" />
      case 'snowy':
        return <CloudSnow className="h-8 w-8 text-blue-200" />
      case 'windy':
        return <Wind className="h-8 w-8 text-gray-500" />
      default:
        return <Cloud className="h-8 w-8 text-gray-400" />
    }
  }
  
  const getSmallWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny':
        return <Sun className="h-4 w-4 text-amber-500" />
      case 'partly_cloudy':
        return <CloudSun className="h-4 w-4 text-amber-400" />
      case 'cloudy':
        return <Cloud className="h-4 w-4 text-gray-400" />
      case 'rainy':
        return <CloudRain className="h-4 w-4 text-blue-400" />
      case 'stormy':
        return <CloudLightning className="h-4 w-4 text-purple-500" />
      case 'snowy':
        return <CloudSnow className="h-4 w-4 text-blue-200" />
      case 'windy':
        return <Wind className="h-4 w-4 text-gray-500" />
      default:
        return <Cloud className="h-4 w-4 text-gray-400" />
    }
  }
  
  const getConditionText = (condition: string) => {
    return t(`weather.conditions.${condition}`)
  }
  
  const convertTemperature = (celsius: number) => {
    if (settings.unit === 'fahrenheit') {
      return Math.round((celsius * 9/5) + 32)
    }
    return Math.round(celsius)
  }
  
  const getTemperatureUnit = () => {
    return settings.unit === 'fahrenheit' ? '°F' : '°C'
  }
  
  if (isLoading || !weather) {
    return (
      <div className="flex items-center justify-center h-24">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <MapPin className="h-4 w-4 mr-1 text-primary" />
          <span className="font-medium">{weather.location}</span>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {getWeatherIcon(weather.condition)}
          <div className="ml-3">
            <div className="text-3xl font-bold">
              {convertTemperature(weather.temperature)}{getTemperatureUnit()}
            </div>
            <div className="text-sm text-muted-foreground">
              {getConditionText(weather.condition)}
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-sm text-muted-foreground">
            {t("weather.humidity")}: {weather.humidity}%
          </div>
          <div className="text-sm text-muted-foreground">
            {t("weather.wind")}: {weather.windSpeed} km/h
          </div>
        </div>
      </div>
      
      {settings.showForecast && (
        <div className="grid grid-cols-5 gap-2 mt-4 pt-4 border-t">
          {weather.forecast.map((day, index) => (
            <div key={index} className="text-center">
              <div className="text-xs font-medium">{day.day}</div>
              <div className="flex justify-center my-1">
                {getSmallWeatherIcon(day.condition)}
              </div>
              <div className="text-sm font-medium">
                {convertTemperature(day.temperature)}{getTemperatureUnit()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
