"use client"

import React, { useState, useEffect, useRef, KeyboardEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { useSession } from "next-auth/react"
import { Activity, AlertTriangle, Bell, Check, CheckCircle, ChevronLeft, ChevronRight, Database, Download, HelpCircle, KeyRound, Laptop, Lightbulb, Moon, Palette, Save, Search, Settings, Shield, Sun, Upload, User } from "lucide-react"
import { useTheme } from "next-themes"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

// Types
interface FormErrors {
  profile: {
    name: string
    email: string
    phone: string
  }
}

interface ActivityLogEntry {
  id: number
  type: string
  description: string
  timestamp: string
  ip: string
  device: string
}


export default function SettingsPage() {
  const { toast } = useToast()
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()
  
  // Apply font size to body element
  useEffect(() => {
    const applyFontSize = () => {
      const savedPreferences = localStorage.getItem('pharmacyPreferences')
      if (savedPreferences) {
        try {
          const parsedPreferences = JSON.parse(savedPreferences)
          if (parsedPreferences.appearance && parsedPreferences.appearance.fontSize) {
            document.documentElement.classList.remove('text-sm', 'text-base', 'text-lg')
            
            switch(parsedPreferences.appearance.fontSize) {
              case 'small':
                document.documentElement.classList.add('text-sm')
                break
              case 'medium':
                document.documentElement.classList.add('text-base')
                break
              case 'large':
                document.documentElement.classList.add('text-lg')
                break
              default:
                document.documentElement.classList.add('text-base')
            }
          }
        } catch (error) {
          console.error('Failed to parse saved preferences for font size:', error)
        }
      }
    }
    
    applyFontSize()
  }, [])
  
  // Tab state management
  const [activeTab, setActiveTab] = useState("profile")
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false)
  const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false)
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false)
  
  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  
  // Password change errors
  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  
  // Loading and success states
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  
  // Form validation states
  const [formErrors, setFormErrors] = useState<FormErrors>({
    profile: {
      name: "",
      email: "",
      phone: ""
    }
  })
  
  // User preferences state
  const [preferences, setPreferences] = useState({
    notifications: {
      email: true,
      browser: true,
      lowStock: true,
      expiryAlerts: true,
      soundNotifications: true,
    },
    appearance: {
      theme: "system",
      fontSize: "medium",
      compactMode: false,
      highContrast: false,
    },
    security: {
      twoFactorAuth: false,
      sessionTimeout: "30",
    },
  })
  
  // State for profile settings
  const [profile, setProfile] = useState({
    name: session?.user?.name || "",
    email: session?.user?.email || "",
    phone: "",
    language: "en",
  })
  
  // State for notification preview
  const [showNotificationPreview, setShowNotificationPreview] = useState(false)
  const [previewType, setPreviewType] = useState("success")
  
  // Activity log state
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([
    { id: 1, type: "login", description: "Successful login", timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), ip: "192.168.1.1", device: "Chrome / macOS" },
    { id: 2, type: "settings", description: "Updated profile information", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), ip: "192.168.1.1", device: "Chrome / macOS" },
    { id: 3, type: "security", description: "Password changed", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), ip: "192.168.1.1", device: "Chrome / macOS" },
    { id: 4, type: "login", description: "Successful login", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), ip: "192.168.1.1", device: "Safari / iOS" },
    { id: 5, type: "settings", description: "Updated notification preferences", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), ip: "192.168.1.1", device: "Safari / iOS" },
    { id: 6, type: "security", description: "Two-factor authentication enabled", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), ip: "192.168.1.1", device: "Chrome / macOS" },
  ])
  
  // Activity log filter state
  const [activityFilter, setActivityFilter] = useState("all")
  
  // Settings search functionality
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Array<{section: string, setting: string, description: string}>>([])
  
  // Profile completeness calculation
  const calculateProfileCompleteness = () => {
    let completed = 0;
    let total = 4; // name, email, phone, language
    
    if (profile.name) completed++;
    if (profile.email) completed++;
    if (profile.phone) completed++;
    if (profile.language) completed++;
    
    return Math.floor((completed / total) * 100);
  }
  
  // Guided tour state
  const [showGuidedTour, setShowGuidedTour] = useState(false)
  const [currentTourStep, setCurrentTourStep] = useState(0)
  
  // Tour steps
  const tourSteps = [
    { 
      target: "profile", 
      title: "Profile Settings", 
      content: "Update your personal information and language preferences here. Complete your profile to improve your experience and enable all features.",
      iconName: "User"
    },
    { 
      target: "notifications", 
      title: "Notification Settings", 
      content: "Control how and when you receive notifications about important events. You can enable email, browser, and specific alerts for inventory and expiry dates.",
      iconName: "Bell"
    },
    { 
      target: "appearance", 
      title: "Appearance Settings", 
      content: "Customize the look and feel of your pharmacy dashboard. Choose between light, dark, or system theme, adjust font size, and enable accessibility features.",
      iconName: "Palette"
    },
    { 
      target: "security", 
      title: "Security Settings", 
      content: "Manage your account security options including two-factor authentication and session timeout. Enhance your account protection with additional security layers.",
      iconName: "Shield"
    },
    { 
      target: "backup", 
      title: "Backup & Restore", 
      content: "Export your settings to a file or import settings from a previous backup. This ensures you never lose your configuration when switching devices.",
      iconName: "Database"
    },
    { 
      target: "activity", 
      title: "Activity Log", 
      content: "View and manage your account activity history and access advanced settings. Track login attempts, setting changes, and security events for your account.",
      iconName: "Activity"
    },
  ]
  
  // Advanced settings state
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false)
  const [advancedSettings, setAdvancedSettings] = useState({
    apiAccess: false,
    developerMode: false,
    experimentalFeatures: false,
    dataRetentionDays: "90",
    logLevel: "error"
  })
  
  // Search settings functionality
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    // Define searchable settings
    const allSettings = [
      { section: "profile", setting: "name", description: "Your full name" },
      { section: "profile", setting: "email", description: "Your email address" },
      { section: "profile", setting: "phone", description: "Your phone number" },
      { section: "profile", setting: "language", description: "Your preferred language" },
      { section: "notifications", setting: "email", description: "Email notifications" },
      { section: "notifications", setting: "browser", description: "Browser notifications" },
      { section: "notifications", setting: "lowStock", description: "Low stock alerts" },
      { section: "notifications", setting: "expiryAlerts", description: "Expiry alerts" },
      { section: "notifications", setting: "soundNotifications", description: "Sound notifications" },
      { section: "appearance", setting: "theme", description: "Theme preference" },
      { section: "appearance", setting: "fontSize", description: "Font size" },
      { section: "appearance", setting: "compactMode", description: "Compact mode" },
      { section: "appearance", setting: "highContrast", description: "High contrast mode" },
      { section: "security", setting: "twoFactorAuth", description: "Two-factor authentication" },
      { section: "security", setting: "sessionTimeout", description: "Session timeout" },
      { section: "backup", setting: "export", description: "Export settings" },
      { section: "backup", setting: "import", description: "Import settings" },
      { section: "advanced", setting: "apiAccess", description: "API access" },
      { section: "advanced", setting: "developerMode", description: "Developer mode" },
      { section: "advanced", setting: "experimentalFeatures", description: "Experimental features" },
      { section: "advanced", setting: "dataRetentionDays", description: "Data retention period" },
      { section: "advanced", setting: "logLevel", description: "Log level" },
    ];
    
    // Filter settings based on query
    const results = allSettings.filter(item => {
      const lowerQuery = query.toLowerCase();
      return (
        item.setting.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery) ||
        item.section.toLowerCase().includes(lowerQuery)
      );
    });
    
    setSearchResults(results);
  }
  
  // Handle preference changes
  const handlePreferenceChange = (category: 'notifications' | 'appearance' | 'security', setting: string, value: any) => {
    // Update preferences state
    setPreferences(prev => {
      const updatedPrefs = {
        ...prev,
        [category]: {
          ...prev[category],
          [setting]: value
        }
      }
      return updatedPrefs
    })
    
    // Apply theme change immediately when theme preference changes
    if (category === "appearance" && setting === "theme") {
      // Update the theme using next-themes
      setTheme(value as 'light' | 'dark' | 'system')
      
      // Save to localStorage immediately for theme changes
      const updatedPreferences = {
        ...preferences,
        appearance: {
          ...preferences.appearance,
          theme: value
        }
      }
      localStorage.setItem('pharmacyPreferences', JSON.stringify(updatedPreferences))
    }
  }
  
  // Sync theme state with preferences on component mount
  useEffect(() => {
    if (theme && theme !== "system") {
      setPreferences(prev => ({
        ...prev,
        appearance: {
          ...prev.appearance,
          theme: theme as "light" | "dark" | "system",
        },
      }))
    }
  }, [theme])
  
  // Handle profile changes with validation
  const handleProfileChange = (field: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      [field]: value,
    }))
    
    // Validate fields
    validateField(field, value)
  }
  
  // Validate field with appropriate regex
  const validateField = (field: string, value: string) => {
    let error = ""
    
    switch (field) {
      case "name":
        if (!value.trim()) {
          error = "Name is required"
        } else if (value.length < 2) {
          error = "Name must be at least 2 characters"
        }
        break
      case "email":
        if (!value.trim()) {
          error = "Email is required"
        } else if (!/^\S+@\S+\.\S+$/.test(value)) {
          error = "Invalid email format"
        }
        break
      case "phone":
        if (value.trim() && !/^[\d\+\-\(\)\s]{10,15}$/.test(value)) {
          error = "Invalid phone format"
        }
        break
    }
    
    // Update form errors
    setFormErrors(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: error
      }
    }))
    
    return error === ""
  }
  
  // Validate all fields before saving
  const validateForm = () => {
    // Only validate profile fields when on profile tab
    if (activeTab === 'profile') {
      const nameValid = validateField("name", profile.name)
      const emailValid = validateField("email", profile.email)
      const phoneValid = validateField("phone", profile.phone)
      return nameValid && emailValid && phoneValid
    }
    
    // For other tabs, no validation needed
    return true
  }

  // Add new activity to the log
  const addActivityLog = (type: string, description: string) => {
    const newActivity = {
      id: Date.now(),
      type,
      description,
      timestamp: new Date().toISOString(),
      ip: "192.168.1.1", // In a real app, this would be the actual IP
      device: `${navigator.userAgent.includes("Chrome") ? "Chrome" : "Browser"} / ${navigator.platform}`
    }
    
    // Update state with new activity
    setActivityLog(prev => [newActivity, ...prev])
    
    // Store in localStorage
    try {
      const existingLogs = JSON.parse(localStorage.getItem('activityLogs') || '[]')
      localStorage.setItem('activityLogs', JSON.stringify([newActivity, ...existingLogs]))
    } catch (error) {
      console.error('Error saving activity log', error)
    }
  }

  // Apply font size based on current preferences
  const applyFontSize = (fontSize: string) => {
    document.documentElement.classList.remove('text-sm', 'text-base', 'text-lg')
    
    switch(fontSize) {
      case 'small':
        document.documentElement.classList.add('text-sm')
        break
      case 'medium':
        document.documentElement.classList.add('text-base')
        break
      case 'large':
        document.documentElement.classList.add('text-lg')
        break
      default:
        document.documentElement.classList.add('text-base')
    }
  }
  
  // Apply compact mode setting
  const applyCompactMode = (enabled: boolean) => {
    if (enabled) {
      document.documentElement.classList.add('compact-mode')
    } else {
      document.documentElement.classList.remove('compact-mode')
    }
  }
  
  // Apply high contrast setting
  const applyHighContrast = (enabled: boolean) => {
    if (enabled) {
      document.documentElement.classList.add('high-contrast')
    } else {
      document.documentElement.classList.remove('high-contrast')
    }
  }
  
  // Apply all appearance settings
  const applyAppearanceSettings = () => {
    // Apply theme
    if (preferences.appearance.theme) {
      setTheme(preferences.appearance.theme)
    }
    
    // Apply font size
    if (preferences.appearance.fontSize) {
      applyFontSize(preferences.appearance.fontSize)
    }
    
    // Apply compact mode
    applyCompactMode(preferences.appearance.compactMode)
    
    // Apply high contrast
    applyHighContrast(preferences.appearance.highContrast)
  }

  // Save settings with animation feedback
  const saveSettings = () => {
    // Validate form before saving
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form before saving.",
        variant: "destructive"
      })
      return
    }

    // Reset success state
    setSaveSuccess(false)
    // Show loading state
    setIsSaving(true)

    // Simulate API call with a timeout
    setTimeout(() => {
      // In a real app, this would save to the database
      setIsSaving(false)
      setSaveSuccess(true)

      // Apply appearance settings immediately
      if (activeTab === 'appearance') {
        applyAppearanceSettings()
      }

      // Save preferences to localStorage
      localStorage.setItem('pharmacyPreferences', JSON.stringify(preferences))

      // Record activity based on active tab
      switch(activeTab) {
        case 'profile':
          addActivityLog('settings', 'Updated profile information')
          break
        case 'notifications':
          addActivityLog('settings', 'Updated notification preferences')
          break
        case 'appearance':
          addActivityLog('settings', 'Changed appearance settings')
          break
        case 'security':
          addActivityLog('security', 'Updated security settings')
          break
        case 'backup':
          addActivityLog('settings', 'Modified backup settings')
          break
        default:
          addActivityLog('settings', 'Updated settings')
      }

      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      })

      // Reset success state after animation completes
      setTimeout(() => {
        setSaveSuccess(false)
      }, 2000)
    }, 1000)
  }

  // Handle password change
  const handleChangePassword = () => {
    setShowChangePasswordDialog(true)
  }
  
  // Handle password form submission
  const handlePasswordSubmit = () => {
    // Reset errors
    setPasswordErrors({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    })
    
    // Validate
    let isValid = true
    const errors = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    }
    
    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required"
      isValid = false
    }
    
    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required"
      isValid = false
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters"
      isValid = false
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match"
      isValid = false
    }
    
    if (!isValid) {
      setPasswordErrors(errors)
      return
    }
    
    // Simulate API call
    toast({
      title: "Password Changed",
      description: "Your password has been updated successfully."
    })
    
    // Log activity
    addActivityLog('security', 'Password changed')
    
    // Reset form and close dialog
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    })
    setShowChangePasswordDialog(false)
  }
  
  // Handle account deletion
  const handleDeleteAccount = () => {
    setShowDeleteAccountDialog(true)
  }
  
  // Confirm account deletion
  const confirmDeleteAccount = () => {
    // Simulate API call
    toast({
      title: "Account Deleted",
      description: "Your account has been scheduled for deletion.",
      variant: "destructive"
    })
    
    // Log activity
    addActivityLog('security', 'Account deletion requested')
    
    // Close dialog
    setShowDeleteAccountDialog(false)
  }
  
  // Handle keyboard shortcuts
  const handleKeyboardShortcut = (e: globalThis.KeyboardEvent) => {
    // Only process if Ctrl/Cmd key is pressed
    // Check for keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case "s":
          e.preventDefault()
          if (!isSaving) saveSettings()
          break
        case "1":
          e.preventDefault()
          setActiveTab("profile")
          break
        case "2":
          e.preventDefault()
          setActiveTab("notifications")
          break
        case "3":
          e.preventDefault()
          setActiveTab("appearance")
          break
        case "4":
          e.preventDefault()
          setActiveTab("security")
          break
        case "5":
          e.preventDefault()
          setActiveTab("backup")
          break
        case "6":
          e.preventDefault()
          setActiveTab("activity")
          break
        case "?":
          e.preventDefault()
          setShowKeyboardShortcuts(prev => !prev)
          break
      }
    } else if (e.key === "Escape") {
      setShowKeyboardShortcuts(false)
    }
  }

  // Add keyboard event listener
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => handleKeyboardShortcut(e);
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [])  // No dependencies needed as handleKeyboardShortcut is defined in the component
  
  // Initialize appearance settings from localStorage on component mount
  useEffect(() => {
    const savedPreferences = localStorage.getItem('pharmacyPreferences')
    if (savedPreferences) {
      try {
        const parsedPreferences = JSON.parse(savedPreferences)
        setPreferences(parsedPreferences)

        // Apply all appearance settings if they exist
        if (parsedPreferences.appearance) {
          // Apply theme
          if (parsedPreferences.appearance.theme) {
            setTheme(parsedPreferences.appearance.theme)
          }
          
          // Apply font size
          if (parsedPreferences.appearance.fontSize) {
            applyFontSize(parsedPreferences.appearance.fontSize)
          }
          
          // Apply compact mode
          applyCompactMode(parsedPreferences.appearance.compactMode)
          
          // Apply high contrast
          applyHighContrast(parsedPreferences.appearance.highContrast)
        }
      } catch (error) {
        console.error('Failed to parse saved preferences:', error)
      }
    }
  }, [setTheme])

// Show guided tour for first-time users
useEffect(() => {
  // In a real app, you would check if this is the user's first visit
  // For demo purposes, we'll use localStorage
  const hasSeenTour = localStorage.getItem('hasSeenSettingsTour')

  if (!hasSeenTour) {
    // Wait a moment before showing the tour
    const timer = setTimeout(() => {
      setShowGuidedTour(true)
      // Set active tab to profile for the tour
      setActiveTab('profile')
    }, 1000)
    
    return () => clearTimeout(timer)
  }
}, [setShowGuidedTour, setActiveTab])

  // Handle next step in guided tour
  const handleNextTourStep = () => {
    if (currentTourStep < tourSteps.length - 1) {
      setCurrentTourStep(prev => prev + 1)
      setTimeout(() => {
        setActiveTab(tourSteps[currentTourStep + 1].target)
      }, 100)
    } else {
      // End of tour with success toast
      setShowGuidedTour(false)
      localStorage.setItem('hasSeenSettingsTour', 'true')
      toast({
        title: "Tour Completed",
        description: "You can access the tour anytime from the Help button.",
        variant: "default",
      })
      // Add activity log entry for completing the tour
      addActivityLog('settings', 'Completed guided tour')
    }
  }
  
  const handlePrevTourStep = () => {
    if (currentTourStep > 0) {
      setCurrentTourStep(prev => prev - 1)
      setActiveTab(tourSteps[currentTourStep - 1].target)
    }
  }
  
  const handleSkipTour = () => {
    setShowGuidedTour(false)
    localStorage.setItem('hasSeenSettingsTour', 'true')
  }
  
  // Export settings as JSON file
  const exportSettings = () => {
    setIsExporting(true)
    
    setTimeout(() => {
      try {
        // Combine all settings into one object
        const allSettings = {
          profile,
          preferences,
          security: preferences.security
        }
        
        // Convert to JSON string
        const jsonString = JSON.stringify(allSettings, null, 2)
        
        // Create a blob and download link
        const blob = new Blob([jsonString], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `pharmacy-settings-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        toast({
          title: "Settings exported",
          description: "Your settings have been exported successfully.",
        })
      } catch (error) {
        toast({
          title: "Export failed",
          description: "There was an error exporting your settings.",
          variant: "destructive"
        })
      } finally {
        setIsExporting(false)
      }
    }, 800)
  }
  
  // Import settings from JSON file
  const importSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    
    setIsImporting(true)
    
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const importedSettings = JSON.parse(content)
        
        // Validate the imported data structure
        if (importedSettings.profile && importedSettings.preferences && importedSettings.security) {
          // Update all settings
          setProfile(importedSettings.profile)
          setPreferences(importedSettings.preferences)
          // Update theme if it exists in imported settings
          if (importedSettings.preferences.appearance.theme) {
            setTheme(importedSettings.preferences.appearance.theme)
          }
          
          toast({
            title: "Settings imported",
            description: "Your settings have been imported successfully.",
          })
        } else {
          throw new Error("Invalid settings format")
        }
      } catch (error) {
        toast({
          title: "Import failed",
          description: "The selected file contains invalid settings data.",
          variant: "destructive"
        })
      } finally {
        setIsImporting(false)
        // Reset the file input
        event.target.value = ''
      }
    }
    
    reader.onerror = () => {
      toast({
        title: "Import failed",
        description: "There was an error reading the file.",
        variant: "destructive"
      })
      setIsImporting(false)
      // Reset the file input
      event.target.value = ''
    }
    
    reader.readAsText(file)
  }

  return (
    <div className="container mx-auto py-4 md:py-8 px-4 md:px-6 space-y-4 md:space-y-6">
      <motion.div 
        className="mb-8 p-6 bg-gradient-to-r from-background to-background/50 rounded-lg border border-primary/10 shadow-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">Settings</h1>
          <p className="text-muted-foreground mt-2">
            Customize your experience and manage your account
          </p>
        </motion.div>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex justify-end mb-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-2"
                  onClick={() => setShowGuidedTour(true)}
                >
                  <HelpCircle className="h-4 w-4" />
                  Help
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Start guided tour</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="mb-6 relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Search settings..." 
              className="pl-10 pr-4" 
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchQuery && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0" 
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults([]);
                }}
              >
                <span className="sr-only">Clear</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </Button>
            )}
          </div>
          
          {searchResults.length > 0 && (
            <motion.div 
              className="absolute z-10 mt-1 w-full bg-card shadow-lg rounded-md border overflow-hidden"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="p-2 max-h-[300px] overflow-y-auto">
                {searchResults.map((result, index) => (
                  <Button
                    key={`${result.section}-${result.setting}-${index}`}
                    variant="ghost"
                    className="w-full justify-start text-left mb-1 last:mb-0"
                    onClick={() => {
                      setActiveTab(result.section);
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                  >
                    <div>
                      <div className="font-medium">{result.description}</div>
                      <div className="text-xs text-muted-foreground capitalize">{result.section}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="overflow-x-auto pb-2">
          <TabsList className="mb-4 md:mb-8 w-auto min-w-max">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <TabsTrigger value="profile" className="flex items-center gap-2 transition-all duration-300 hover:bg-primary/10">
                <motion.div
                  whileHover={{ rotate: [0, -10, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  <User className="h-4 w-4" />
                </motion.div>
                Profile
              </TabsTrigger>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <TabsTrigger value="notifications" className="flex items-center gap-2 transition-all duration-300 hover:bg-primary/10">
                <motion.div
                  whileHover={{ rotate: [0, -10, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  <Bell className="h-4 w-4" />
                </motion.div>
                Notifications
              </TabsTrigger>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <TabsTrigger value="appearance" className="flex items-center gap-2 transition-all duration-300 hover:bg-primary/10">
                <motion.div
                  whileHover={{ rotate: [0, -10, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  <Palette className="h-4 w-4" />
                </motion.div>
                Appearance
              </TabsTrigger>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <TabsTrigger value="security" className="flex items-center gap-2 transition-all duration-300 hover:bg-primary/10">
                <motion.div
                  whileHover={{ rotate: [0, -10, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  <Shield className="h-4 w-4" />
                </motion.div>
                Security
              </TabsTrigger>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <TabsTrigger value="backup" className="flex items-center gap-2 transition-all duration-300 hover:bg-primary/10">
                <motion.div
                  whileHover={{ rotate: [0, -10, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  <Database className="h-4 w-4" />
                </motion.div>
                Backup & Restore
              </TabsTrigger>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <TabsTrigger value="activity" className="flex items-center gap-2 transition-all duration-300 hover:bg-primary/10">
                <motion.div
                  whileHover={{ rotate: [0, -10, 0] }}
                  transition={{ duration: 0.3 }}
                >
                  <Activity className="h-4 w-4" />
                </motion.div>
                Activity Log
              </TabsTrigger>
            </motion.div>
          </TabsList>
          </div>
        
        <AnimatePresence mode="wait">
          {showGuidedTour && (
            <motion.div 
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              key="guided-tour-modal"
            >
              <motion.div 
                className="bg-card border-2 border-primary/30 rounded-lg shadow-lg max-w-md w-full overflow-hidden"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", damping: 15 }}
              >
                <div className="relative">
                  {/* Progress bar */}
                  <div className="h-1 bg-primary/20 w-full">
                    <motion.div 
                      className="h-full bg-primary" 
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentTourStep + 1) / tourSteps.length) * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        {tourSteps[currentTourStep].iconName === "User" && <User className="h-5 w-5 text-primary" />}
                        {tourSteps[currentTourStep].iconName === "Bell" && <Bell className="h-5 w-5 text-primary" />}
                        {tourSteps[currentTourStep].iconName === "Palette" && <Palette className="h-5 w-5 text-primary" />}
                        {tourSteps[currentTourStep].iconName === "Shield" && <Shield className="h-5 w-5 text-primary" />}
                        {tourSteps[currentTourStep].iconName === "Database" && <Database className="h-5 w-5 text-primary" />}
                        {tourSteps[currentTourStep].iconName === "Activity" && <Activity className="h-5 w-5 text-primary" />}
                        {tourSteps[currentTourStep].title}
                      </h3>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0" 
                        onClick={handleSkipTour}
                      >
                        <span className="sr-only">Close</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </Button>
                    </div>
                    
                    <div className="space-y-4 mb-6">
                      <p className="text-muted-foreground">
                        {tourSteps[currentTourStep].content}
                      </p>
                      <div className="p-3 bg-muted/50 rounded-lg border border-primary/20">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <Lightbulb className="h-4 w-4 text-yellow-500" />
                          <span>Tip:</span>
                        </div>
                        <p className="text-sm mt-1">
                          {currentTourStep === 0 && "Complete your profile to unlock all features and personalize your experience."}
                          {currentTourStep === 1 && "You can test notifications using the preview feature before enabling them."}
                          {currentTourStep === 2 && "The system theme automatically adjusts based on your device preferences."}
                          {currentTourStep === 3 && "Two-factor authentication adds an extra layer of security to your account."}
                          {currentTourStep === 4 && "Regular backups ensure you never lose your important settings."}
                          {currentTourStep === 5 && "The activity log helps you monitor for any suspicious account activity."}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          onClick={handlePrevTourStep} 
                          disabled={currentTourStep === 0}
                          className="flex items-center gap-1"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={handleSkipTour}
                          className="text-muted-foreground"
                        >
                          Skip Tour
                        </Button>
                      </div>
                      
                      <Button 
                        onClick={handleNextTourStep}
                        className="flex items-center gap-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary transition-all duration-300"
                      >
                        {currentTourStep === tourSteps.length - 1 ? "Finish" : "Next"}
                        {currentTourStep !== tourSteps.length - 1 && <ChevronRight className="h-4 w-4" />}
                        {currentTourStep === tourSteps.length - 1 && <Check className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
          
          {showKeyboardShortcuts && (
            <motion.div 
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowKeyboardShortcuts(false)}
            >
              <motion.div 
                className="bg-card border rounded-lg shadow-lg max-w-md w-full p-6 space-y-4"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", damping: 15 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <KeyRound className="h-5 w-5 text-primary" />
                    Keyboard Shortcuts
                  </h2>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setShowKeyboardShortcuts(false)}>
                    <span className="sr-only">Close</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </Button>
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="font-medium">Ctrl/⌘ + S</div>
                    <div>Save settings</div>
                    
                    <div className="font-medium">Ctrl/⌘ + 1</div>
                    <div>Go to Profile tab</div>
                    
                    <div className="font-medium">Ctrl/⌘ + 2</div>
                    <div>Go to Notifications tab</div>
                    
                    <div className="font-medium">Ctrl/⌘ + 3</div>
                    <div>Go to Appearance tab</div>
                    
                    <div className="font-medium">Ctrl/⌘ + 4</div>
                    <div>Go to Security tab</div>
                    
                    <div className="font-medium">Ctrl/⌘ + 5</div>
                    <div>Go to Backup & Restore tab</div>
                    
                    <div className="font-medium">Shift + ?</div>
                    <div>Show/hide keyboard shortcuts</div>
                    
                    <div className="font-medium">Esc</div>
                    <div>Close dialogs</div>
                  </div>
                </div>
                <div className="pt-2">
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => setShowKeyboardShortcuts(false)}
                  >
                    Close
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <TabsContent value="profile">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-2 border-primary/10 hover:border-primary/30 shadow-md hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    initial={{ rotate: -10 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <User className="h-5 w-5 text-primary" />
                  </motion.div>
                  Profile Settings
                </CardTitle>
                <CardDescription>
                  Manage your personal information and preferences
                </CardDescription>
              </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Input 
                    id="name" 
                    value={profile.name} 
                    onChange={(e) => handleProfileChange("name", e.target.value)}
                    className={`border-primary/20 focus:border-primary transition-all duration-300 ${formErrors.profile.name ? "border-destructive" : ""}`} 
                  />
                  {formErrors.profile.name && (
                    <p className="text-destructive text-sm mt-1">{formErrors.profile.name}</p>
                  )}
                </motion.div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Input 
                    id="email" 
                    type="email" 
                    value={profile.email} 
                    onChange={(e) => handleProfileChange("email", e.target.value)}
                    className={`border-primary/20 focus:border-primary transition-all duration-300 ${formErrors.profile.email ? "border-destructive" : ""}`} 
                  />
                  {formErrors.profile.email && (
                    <p className="text-destructive text-sm mt-1">{formErrors.profile.email}</p>
                  )}
                </motion.div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Input 
                    id="phone" 
                    type="tel" 
                    value={profile.phone} 
                    onChange={(e) => handleProfileChange("phone", e.target.value)}
                    className={`border-primary/20 focus:border-primary transition-all duration-300 ${formErrors.profile.phone ? "border-destructive" : ""}`} 
                  />
                  {formErrors.profile.phone && (
                    <p className="text-destructive text-sm mt-1">{formErrors.profile.phone}</p>
                  )}
                </motion.div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Select 
                    value={profile.language} 
                    onValueChange={(value) => handleProfileChange("language", value)}
                  >
                  <SelectTrigger id="language">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                  </SelectContent>
                </Select>
                </motion.div>
              </div>
            </CardContent>
            <CardFooter>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={saveSettings} 
                  className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary transition-all duration-300"
                >
                  <motion.div
                    animate={{ rotate: [0, 15, 0] }}
                    transition={{ duration: 0.5, repeat: 0 }}
                  >
                    <Save className="h-4 w-4" />
                  </motion.div>
                  Save Changes
                </Button>
              </motion.div>
            </CardFooter>
          </Card>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="notifications">
          <motion.div
            key="notifications-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-2 border-primary/10 hover:border-primary/30 shadow-md hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    initial={{ rotate: -10 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Bell className="h-5 w-5 text-primary" />
                  </motion.div>
                  Notification Settings
                </CardTitle>
                <CardDescription>
                  Configure how and when you receive notifications
                </CardDescription>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="email-notifications">Email Notifications</Label>
                        <Switch id="email-notifications" checked={preferences.notifications.email} onCheckedChange={(checked) => handlePreferenceChange("notifications", "email", checked)} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications via email
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="browser-notifications">Browser Notifications</Label>
                        <Switch id="browser-notifications" checked={preferences.notifications.browser} onCheckedChange={(checked) => handlePreferenceChange("notifications", "browser", checked)} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications in your browser
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="low-stock-alerts">Low Stock Alerts</Label>
                        <Switch id="low-stock-alerts" checked={preferences.notifications.lowStock} onCheckedChange={(checked) => handlePreferenceChange("notifications", "lowStock", checked)} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Get notified when inventory items are running low
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="expiry-alerts">Expiry Alerts</Label>
                        <Switch id="expiry-alerts" checked={preferences.notifications.expiryAlerts} onCheckedChange={(checked) => handlePreferenceChange("notifications", "expiryAlerts", checked)} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Get notified about products nearing expiration
                      </p>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <h3 className="text-lg font-medium mb-3 flex items-center gap-2">
                      <Bell className="h-4 w-4 text-primary" />
                      Notification Preview
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Preview how notifications will appear on your device
                    </p>
                    
                    <div className="flex flex-wrap gap-3 mb-4">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className={previewType === "success" ? "border-primary bg-primary/10" : ""}
                        onClick={() => setPreviewType("success")}
                      >
                        Success
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className={previewType === "error" ? "border-destructive bg-destructive/10" : ""}
                        onClick={() => setPreviewType("error")}
                      >
                        Error
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className={previewType === "warning" ? "border-yellow-500 bg-yellow-500/10" : ""}
                        onClick={() => setPreviewType("warning")}
                      >
                        Warning
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className={previewType === "info" ? "border-blue-500 bg-blue-500/10" : ""}
                        onClick={() => setPreviewType("info")}
                      >
                        Info
                      </Button>
                    </div>
                    
                    <Button 
                      variant="secondary" 
                      className="w-full" 
                      onClick={() => {
                        setShowNotificationPreview(true);
                        
                        // Auto-hide the preview after 3 seconds
                        setTimeout(() => {
                          setShowNotificationPreview(false);
                        }, 3000);
                        
                        // Play sound if enabled
                        if (preferences.notifications.soundNotifications) {
                          const audio = new Audio("/notification-sound.mp3");
                          audio.volume = 0.5;
                          audio.play().catch(e => console.log("Audio play failed:", e));
                        }
                      }}
                    >
                      Test Notification
                    </Button>
                    
                    <AnimatePresence>
                      {showNotificationPreview && (
                        <motion.div
                          className="fixed bottom-4 right-4 max-w-sm w-full bg-card shadow-lg rounded-lg border z-50 overflow-hidden"
                          initial={{ opacity: 0, y: 50, scale: 0.3 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                          transition={{ type: "spring", damping: 15 }}
                        >
                          <div className={`h-1 ${{
                            success: "bg-green-500",
                            error: "bg-red-500",
                            warning: "bg-yellow-500",
                            info: "bg-blue-500"
                          }[previewType]}`}></div>
                          <div className="p-4">
                            <div className="flex items-start gap-3">
                              <div className={`p-2 rounded-full ${{
                                success: "bg-green-100 text-green-600",
                                error: "bg-red-100 text-red-600",
                                warning: "bg-yellow-100 text-yellow-600",
                                info: "bg-blue-100 text-blue-600"
                              }[previewType]}`}>
                                {{
                                  success: <CheckCircle className="h-4 w-4" />,
                                  error: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>,
                                  warning: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
                                  info: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                                }[previewType]}
                              </div>
                              <div className="space-y-1">
                                <h5 className="font-medium">
                                  {{
                                    success: "Operation Successful",
                                    error: "Error Occurred",
                                    warning: "Warning Alert",
                                    info: "Information Notice"
                                  }[previewType]}
                                </h5>
                                <p className="text-sm text-muted-foreground">
                                  {{
                                    success: "The operation was completed successfully.",
                                    error: "An error occurred while processing your request.",
                                    warning: "Low inventory detected for multiple items.",
                                    info: "New prescription ready for review."
                                  }[previewType]}
                                </p>
                                <p className="text-xs text-muted-foreground/70 pt-1">Just now</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications via email
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Switch 
                    id="email-notifications" 
                    checked={preferences.notifications.email} 
                    onCheckedChange={(checked) => handlePreferenceChange("notifications", "email", checked)}
                    className="data-[state=checked]:bg-primary/90" 
                  />
                </motion.div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="browser-notifications">Browser Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications in your browser
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Switch 
                    id="browser-notifications" 
                    checked={preferences.notifications.browser} 
                    onCheckedChange={(checked) => handlePreferenceChange("notifications", "browser", checked)}
                    className="data-[state=checked]:bg-primary/90" 
                  />
                </motion.div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="low-stock-alerts">Low Stock Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified when inventory items are running low
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Switch 
                    id="low-stock-alerts" 
                    checked={preferences.notifications.lowStock} 
                    onCheckedChange={(checked) => handlePreferenceChange("notifications", "lowStock", checked)}
                    className="data-[state=checked]:bg-primary/90" 
                  />
                </motion.div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="expiry-alerts">Expiry Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified about products nearing expiration
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Switch 
                    id="expiry-alerts" 
                    checked={preferences.notifications.expiryAlerts} 
                    onCheckedChange={(checked) => handlePreferenceChange("notifications", "expiryAlerts", checked)}
                    className="data-[state=checked]:bg-primary/90" 
                  />
                </motion.div>
              </div>
            </CardContent>
            <CardFooter>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={saveSettings} 
                  className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary transition-all duration-300"
                >
                  <motion.div
                    animate={{ rotate: [0, 15, 0] }}
                    transition={{ duration: 0.5, repeat: 0 }}
                  >
                    <Save className="h-4 w-4" />
                  </motion.div>
                  Save Changes
                </Button>
              </motion.div>
            </CardFooter>
          </Card>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="appearance">
          <motion.div
            key="appearance-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-2 border-primary/10 hover:border-primary/30 shadow-md hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    initial={{ rotate: -10 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Palette className="h-5 w-5 text-primary" />
                  </motion.div>
                  Appearance Settings
                </CardTitle>
                <CardDescription>
                  Customize the look and feel of the application
                </CardDescription>
              </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="theme" className="mb-4 block">Theme</Label>
                <div className="flex flex-col space-y-4">
                  <motion.div 
                    className={`flex items-center justify-between p-3 rounded-lg border ${preferences.appearance.theme === 'light' ? 'bg-primary/10 border-primary' : 'bg-background border-input'}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      handlePreferenceChange("appearance", "theme", "light")
                      setTheme("light")
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Sun className="h-5 w-5 text-yellow-500" />
                      <span>Light</span>
                    </div>
                    <div className="h-4 w-4 rounded-full border border-primary flex items-center justify-center">
                      {preferences.appearance.theme === 'light' && <div className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className={`flex items-center justify-between p-3 rounded-lg border ${preferences.appearance.theme === 'dark' ? 'bg-primary/10 border-primary' : 'bg-background border-input'}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      handlePreferenceChange("appearance", "theme", "dark")
                      setTheme("dark")
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Moon className="h-5 w-5 text-blue-500" />
                      <span>Dark</span>
                    </div>
                    <div className="h-4 w-4 rounded-full border border-primary flex items-center justify-center">
                      {preferences.appearance.theme === 'dark' && <div className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className={`flex items-center justify-between p-3 rounded-lg border ${preferences.appearance.theme === 'system' ? 'bg-primary/10 border-primary' : 'bg-background border-input'}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      handlePreferenceChange("appearance", "theme", "system")
                      setTheme("system")
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Laptop className="h-5 w-5 text-gray-500" />
                      <span>System</span>
                    </div>
                    <div className="h-4 w-4 rounded-full border border-primary flex items-center justify-center">
                      {preferences.appearance.theme === 'system' && <div className="h-2 w-2 rounded-full bg-primary" />}
                    </div>
                  </motion.div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="font-size">Font Size</Label>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Select 
                    value={preferences.appearance.fontSize} 
                    onValueChange={(value) => {
                      handlePreferenceChange("appearance", "fontSize", value)
                      applyFontSize(value)
                    }}
                  >
                  <SelectTrigger id="font-size">
                    <SelectValue placeholder="Select font size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
                </motion.div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="compact-mode">Compact Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Use a more compact layout to fit more content on screen
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Switch 
                    id="compact-mode" 
                    checked={preferences.appearance.compactMode} 
                    onCheckedChange={(checked) => {
                      handlePreferenceChange("appearance", "compactMode", checked)
                      applyCompactMode(checked)
                    }}
                    className="data-[state=checked]:bg-primary/90" 
                  />
                </motion.div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="high-contrast">High Contrast</Label>
                  <p className="text-sm text-muted-foreground">
                    Increase contrast for better visibility
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Switch 
                    id="high-contrast" 
                    checked={preferences.appearance.highContrast} 
                    onCheckedChange={(checked) => {
                      handlePreferenceChange("appearance", "highContrast", checked)
                      applyHighContrast(checked)
                    }}
                    className="data-[state=checked]:bg-primary/90" 
                  />
                </motion.div>
              </div>
            </CardContent>
            <CardFooter>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={saveSettings} 
                  className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary transition-all duration-300"
                >
                  <motion.div
                    animate={{ rotate: [0, 15, 0] }}
                    transition={{ duration: 0.5, repeat: 0 }}
                  >
                    <Save className="h-4 w-4" />
                  </motion.div>
                  Save Changes
                </Button>
              </motion.div>
            </CardFooter>
          </Card>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="security">
          <motion.div
            key="security-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-2 border-primary/10 hover:border-primary/30 shadow-md hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    initial={{ rotate: -10 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Shield className="h-5 w-5 text-primary" />
                  </motion.div>
                  Security Settings
                </CardTitle>
                <CardDescription>
                  Manage your account security and privacy
                </CardDescription>
              </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="two-factor-auth">Two-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Switch 
                    id="two-factor-auth" 
                    checked={preferences.security.twoFactorAuth} 
                    onCheckedChange={(checked) => handlePreferenceChange("security", "twoFactorAuth", checked)}
                    className="data-[state=checked]:bg-primary/90" 
                  />
                </motion.div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                >
                  <Select 
                    value={preferences.security.sessionTimeout} 
                    onValueChange={(value) => handlePreferenceChange("security", "sessionTimeout", value)}
                  >
                  <SelectTrigger id="session-timeout">
                    <SelectValue placeholder="Select timeout" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="240">4 hours</SelectItem>
                  </SelectContent>
                </Select>
                </motion.div>
              </div>
              
              <div className="pt-4">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button 
                    variant="outline" 
                    className="w-full border-primary/20 hover:border-primary/40 transition-all duration-300"
                    onClick={handleChangePassword}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <motion.div animate={{ rotate: [0, -5, 0, 5, 0] }} transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}>
                        <Shield className="h-4 w-4" />
                      </motion.div>
                      Change Password
                    </span>
                  </Button>
                </motion.div>
              </div>
              
              <div className="pt-2">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button 
                    variant="destructive" 
                    className="w-full hover:bg-destructive/90 transition-all duration-300"
                    onClick={handleDeleteAccount}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <motion.div whileHover={{ rotate: [0, -10, 0, 10, 0] }} transition={{ duration: 0.5 }}>
                        <Shield className="h-4 w-4" />
                      </motion.div>
                      Delete Account
                    </span>
                  </Button>
                </motion.div>
              </div>
            </CardContent>
            <CardFooter>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={saveSettings} 
                  className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary transition-all duration-300"
                >
                  <motion.div
                    animate={{ rotate: [0, 15, 0] }}
                    transition={{ duration: 0.5, repeat: 0 }}
                  >
                    <Save className="h-4 w-4" />
                  </motion.div>
                  Save Changes
                </Button>
              </motion.div>
            </CardFooter>
          </Card>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="backup">
          <motion.div
            key="backup-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-2 border-primary/10 hover:border-primary/30 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  Backup & Restore Settings
                </CardTitle>
                <CardDescription>
                  Export your settings to a file or import settings from a previous backup
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 md:space-y-6 px-4 md:px-6">
                <div className="space-y-4">
                  <div className="p-4 bg-muted/50 rounded-lg border border-border">
                    <h3 className="text-lg font-medium mb-2">Export Settings</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      Save all your current settings to a JSON file that you can use to restore your settings later or on another device.
                    </p>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button 
                        onClick={exportSettings}
                        disabled={isExporting}
                        variant="outline" 
                        className="w-full border-primary/20 hover:border-primary/40 transition-all duration-300"
                      >
                        <span className="flex items-center justify-center gap-2">
                          {isExporting ? (
                            <>
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              >
                                <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              </motion.div>
                              <span>Exporting...</span>
                            </>
                          ) : (
                            <>
                              <motion.div
                                animate={{ y: [0, -2, 0, 2, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
                              >
                                <Download className="h-4 w-4" />
                              </motion.div>
                              <span>Export Settings</span>
                            </>
                          )}
                        </span>
                      </Button>
                    </motion.div>
                  </div>
                  
                  <div className="p-4 bg-muted/50 rounded-lg border border-border">
                    <h3 className="text-lg font-medium mb-2">Import Settings</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      Restore your settings from a previously exported JSON file. This will override all your current settings.
                    </p>
                    <div className="space-y-4">
                      <div className="flex items-center justify-center w-full">
                        <label htmlFor="settings-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 border-primary/20 hover:border-primary/40 transition-all duration-300">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            {isImporting ? (
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              >
                                <svg className="h-8 w-8 text-primary mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              </motion.div>
                            ) : (
                              <motion.div
                                animate={{ y: [0, 2, 0, -2, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
                              >
                                <Upload className="h-8 w-8 text-primary mb-2" />
                              </motion.div>
                            )}
                            <p className="mb-2 text-sm text-center">
                              <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-muted-foreground text-center">
                              JSON file exported from Pharmacy Management System
                            </p>
                          </div>
                          <input 
                            id="settings-file" 
                            type="file" 
                            className="hidden" 
                            accept=".json" 
                            onChange={importSettings}
                            disabled={isImporting}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="px-4 md:px-6 pb-4 md:pb-6">
                <p className="text-xs text-muted-foreground">
                  Note: Importing settings will override all your current preferences and require a page refresh to take full effect.
                </p>
              </CardFooter>
            </Card>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="activity">
          <motion.div
            key="activity-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-2 border-primary/10 hover:border-primary/30 shadow-md hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    initial={{ rotate: -10 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Activity className="h-5 w-5 text-primary" />
                  </motion.div>
                  Activity Log
                </CardTitle>
                <CardDescription>
                  View your recent account activity and actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium">Recent Activity</h3>
                    <Select 
                      value={activityFilter} 
                      onValueChange={setActivityFilter}
                    >
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Filter by type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Activities</SelectItem>
                        <SelectItem value="login">Login Events</SelectItem>
                        <SelectItem value="settings">Settings Changes</SelectItem>
                        <SelectItem value="security">Security Events</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your recent account activity is shown below. We keep logs for up to 90 days.
                  </p>
                </div>
                
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {activityLog
                    .filter(log => activityFilter === 'all' || log.type === activityFilter)
                    .map((log) => (
                      <motion.div 
                        key={log.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="p-3 border rounded-lg hover:bg-muted/50 transition-all duration-300"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-full ${
                              log.type === 'login' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 
                              log.type === 'settings' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 
                              'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400'
                            }`}>
                              {log.type === 'login' && <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>}
                              {log.type === 'settings' && <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>}
                              {log.type === 'security' && <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
                            </div>
                            <div>
                              <p className="font-medium">{log.description}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                <span>{new Date(log.timestamp).toLocaleString()}</span>
                                <span>•</span>
                                <span>IP: {log.ip}</span>
                                <span>•</span>
                                <span>{log.device}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                </div>
                
                {activityLog.filter(log => activityFilter === 'all' || log.type === activityFilter).length === 0 && (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                    <h3 className="text-lg font-medium">No activity found</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      No {activityFilter !== 'all' ? activityFilter : ''} activity has been recorded yet.
                    </p>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex flex-col items-start gap-4">
                <div className="w-full">
                  <Button 
                    variant="outline" 
                    className="w-full border-primary/20 hover:border-primary/40 transition-all duration-300"
                    onClick={() => {
                      // In a real app, this would download a CSV or PDF report
                      toast({
                        title: "Activity log exported",
                        description: "Your activity log has been exported successfully.",
                      })
                      addActivityLog('settings', 'Exported activity log')
                    }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Download className="h-4 w-4" />
                      <span>Export Activity Log</span>
                    </span>
                  </Button>
                </div>
                
                <div className="flex items-center justify-between w-full">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-muted-foreground hover:text-foreground transition-all duration-300"
                    onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  >
                    <span className="flex items-center gap-1">
                      <Settings className="h-3 w-3" />
                      <span>Advanced Settings</span>
                    </span>
                  </Button>
                  
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-destructive hover:text-destructive/80 transition-all duration-300"
                    onClick={() => {
                      // Clear activity log
                      if (confirm('Are you sure you want to clear your activity log? This cannot be undone.')) {
                        setActivityLog([])
                        localStorage.removeItem('activityLogs')
                        toast({
                          title: "Activity log cleared",
                          description: "Your activity log has been cleared successfully.",
                        })
                      }
                    }}
                  >
                    <span className="flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                      <span>Clear Log</span>
                    </span>
                  </Button>
                </div>
                
                <AnimatePresence>
                  {showAdvancedSettings && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="w-full overflow-hidden"
                    >
                      <div className="border-t pt-4 w-full space-y-4">
                        <h3 className="text-lg font-medium">Advanced Log Settings</h3>
                        
                        <div className="space-y-2">
                          <Label htmlFor="data-retention">Data Retention Period</Label>
                          <Select 
                            value={advancedSettings.dataRetentionDays} 
                            onValueChange={(value) => setAdvancedSettings({...advancedSettings, dataRetentionDays: value})}
                          >
                            <SelectTrigger id="data-retention">
                              <SelectValue placeholder="Select retention period" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="30">30 days</SelectItem>
                              <SelectItem value="60">60 days</SelectItem>
                              <SelectItem value="90">90 days</SelectItem>
                              <SelectItem value="180">180 days</SelectItem>
                              <SelectItem value="365">365 days</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="log-level">Log Level</Label>
                          <Select 
                            value={advancedSettings.logLevel} 
                            onValueChange={(value) => setAdvancedSettings({...advancedSettings, logLevel: value})}
                          >
                            <SelectTrigger id="log-level">
                              <SelectValue placeholder="Select log level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="error">Error only</SelectItem>
                              <SelectItem value="warning">Warning & Error</SelectItem>
                              <SelectItem value="info">Info & above</SelectItem>
                              <SelectItem value="debug">Debug & above</SelectItem>
                              <SelectItem value="trace">Trace (all logs)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <Button 
                          onClick={() => {
                            toast({
                              title: "Advanced settings saved",
                              description: "Your advanced log settings have been updated.",
                            })
                            addActivityLog('settings', 'Updated advanced log settings')
                            setShowAdvancedSettings(false)
                          }} 
                          className="w-full"
                        >
                          Save Advanced Settings
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardFooter>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
      </motion.div>

      {/* Change Password Dialog */}
      <Dialog open={showChangePasswordDialog} onOpenChange={setShowChangePasswordDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Change Password
            </DialogTitle>
            <DialogDescription>
              Update your password to keep your account secure.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                className={passwordErrors.currentPassword ? "border-destructive" : ""}
              />
              {passwordErrors.currentPassword && (
                <p className="text-sm text-destructive">{passwordErrors.currentPassword}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                className={passwordErrors.newPassword ? "border-destructive" : ""}
              />
              {passwordErrors.newPassword && (
                <p className="text-sm text-destructive">{passwordErrors.newPassword}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                className={passwordErrors.confirmPassword ? "border-destructive" : ""}
              />
              {passwordErrors.confirmPassword && (
                <p className="text-sm text-destructive">{passwordErrors.confirmPassword}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowChangePasswordDialog(false)}>Cancel</Button>
            <Button onClick={handlePasswordSubmit}>Update Password</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={showDeleteAccountDialog} onOpenChange={setShowDeleteAccountDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete Account
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your account and remove your data from our servers.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Please type <strong>DELETE</strong> to confirm.
            </p>
            <Input 
              className="mt-2" 
              placeholder="Type DELETE to confirm" 
              id="delete-confirmation"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteAccountDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDeleteAccount}>Delete Account</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
