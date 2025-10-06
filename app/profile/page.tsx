"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useSession } from "next-auth/react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, CheckIcon, ClockIcon, UserIcon } from "lucide-react"


export default function ProfilePage() {
  const { toast } = useToast()
  const { data: session, update } = useSession()
  
  // Profile state
  const [profile, setProfile] = useState({
    name: session?.user?.name || "",
    email: session?.user?.email || "",
    phone: "+1 (555) 123-4567",
    bio: "Experienced pharmacist with over 5 years in retail pharmacy settings. Specializing in medication therapy management and patient counseling.",
    role: session?.user?.role || "pharmacist",
    department: "Pharmacy",
    joinDate: "2022-05-15",
    address: "123 Main Street, Anytown, USA",
    emergencyContact: "Jane Doe, +1 (555) 987-6543",
    qualifications: "PharmD, Board Certified",
    languages: ["English", "Spanish"],
    avatar: session?.user?.image || "",
  })
  
  // Activity history (would come from database in real app)
  const activityHistory = [
    { id: 1, action: "Logged in", timestamp: "2023-10-15T09:30:00Z" },
    { id: 2, action: "Processed prescription #12345", timestamp: "2023-10-15T10:15:00Z" },
    { id: 3, action: "Updated inventory for Amoxicillin", timestamp: "2023-10-15T11:45:00Z" },
    { id: 4, action: "Completed daily report", timestamp: "2023-10-15T16:30:00Z" },
    { id: 5, action: "Logged out", timestamp: "2023-10-15T17:00:00Z" },
  ]
  
  // Handle profile changes
  const handleProfileChange = (field: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      [field]: value,
    }))
  }
  
  // Save profile
  const saveProfile = async () => {
    try {
      // In a real app, this would save to the database
      // await fetch('/api/profile', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(profile),
      // })
      
      // Update session
      await update({
        ...session,
        user: {
          ...session?.user,
          name: profile.name,
          email: profile.email,
        },
      })
      
      toast({
        title: "Profile updated",
        description: "Your profile information has been saved successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      })
    }
  }
  
  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground mt-2">
          View and manage your personal information
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Summary Card */}
        <Card className="md:col-span-1">
          <CardHeader className="text-center">
            <Avatar className="w-24 h-24 mx-auto mb-4">
              <AvatarImage src={profile.avatar || ""} alt={profile.name} />
              <AvatarFallback>
                {profile.name?.split(" ").map(n => n[0]).join("") || <UserIcon />}
              </AvatarFallback>
            </Avatar>
            <CardTitle>{profile.name}</CardTitle>
            <CardDescription className="flex flex-col items-center gap-2">
              <span>{profile.email}</span>
              <Badge variant="outline" className="capitalize">{profile.role}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Joined {new Date(profile.joinDate).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Department: {profile.department}</span>
            </div>
            <div className="pt-4">
              <Button variant="outline" className="w-full">Change Avatar</Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Main Content */}
        <div className="md:col-span-2">
          <Tabs defaultValue="details" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="details">Personal Details</TabsTrigger>
              <TabsTrigger value="activity">Activity History</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>
                    Update your personal details and contact information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input 
                        id="name" 
                        value={profile.name} 
                        onChange={(e) => handleProfileChange("name", e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={profile.email} 
                        onChange={(e) => handleProfileChange("email", e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input 
                        id="phone" 
                        type="tel" 
                        value={profile.phone} 
                        onChange={(e) => handleProfileChange("phone", e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Input 
                        id="department" 
                        value={profile.department} 
                        onChange={(e) => handleProfileChange("department", e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="address">Address</Label>
                      <Input 
                        id="address" 
                        value={profile.address} 
                        onChange={(e) => handleProfileChange("address", e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="emergency">Emergency Contact</Label>
                      <Input 
                        id="emergency" 
                        value={profile.emergencyContact} 
                        onChange={(e) => handleProfileChange("emergencyContact", e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="qualifications">Qualifications</Label>
                      <Input 
                        id="qualifications" 
                        value={profile.qualifications} 
                        onChange={(e) => handleProfileChange("qualifications", e.target.value)} 
                      />
                    </div>
                    
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea 
                        id="bio" 
                        value={profile.bio} 
                        onChange={(e) => handleProfileChange("bio", e.target.value)} 
                        rows={4}
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={saveProfile}>Save Changes</Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="activity">
              <Card>
                <CardHeader>
                  <CardTitle>Activity History</CardTitle>
                  <CardDescription>
                    Recent actions and system activity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-8">
                    {activityHistory.map((activity) => (
                      <div key={activity.id} className="flex">
                        <div className="mr-4 flex flex-col items-center">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            <CheckIcon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="h-full w-px bg-border" />
                        </div>
                        <div className="space-y-1 pt-1">
                          <p className="text-sm font-medium leading-none">
                            {activity.action}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(activity.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline">View Full History</Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>
                    Manage your account security and password
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Current Password</Label>
                    <Input id="current-password" type="password" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input id="new-password" type="password" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                    <Input id="confirm-password" type="password" />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col items-start gap-4">
                  <Button>Change Password</Button>
                  <div className="text-sm text-muted-foreground">
                    <p>Password requirements:</p>
                    <ul className="list-disc list-inside">
                      <li>Minimum 8 characters</li>
                      <li>At least one uppercase letter</li>
                      <li>At least one number</li>
                      <li>At least one special character</li>
                    </ul>
                  </div>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
